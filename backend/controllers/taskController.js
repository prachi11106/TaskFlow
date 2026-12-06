
const Task = require("../models/Task");
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const TeamMember = require("../models/TeamMember");
const Notification = require("../models/Notification");

// Create notifications without interrupting the main task operation.
const sendNotifications = async ({
  recipients,
  workspace,
  title,
  message,
  type,
  relatedTask,
  excludeUser,
}) => {
  try {
    const uniqueRecipients = [
      ...new Set(
        recipients
          .filter(Boolean)
          .map((id) => id.toString())
          .filter((id) => id !== excludeUser?.toString())
      ),
    ];

    if (!uniqueRecipients.length) return;

    await Notification.insertMany(
      uniqueRecipients.map((recipient) => ({
        recipient,
        workspace,
        title,
        message,
        type,
        relatedTask: relatedTask || null,
      }))
    );
  } catch (error) {
    console.error("NOTIFICATION ERROR:", error);
  }
};

// Find the workspace accessible to the logged-in user.
const getWorkspaceAccess = async (userId) => {
  const membership = await TeamMember.findOne({
    user: userId,
    status: "active",
  });

  if (membership) {
    const workspace = await Workspace.findOne({
      _id: membership.workspace,
      "members.user": userId,
    });

    if (workspace) {
      return {
        workspace,
        role: membership.role,
        canManageTasks: membership.role === "project_manager",
      };
    }
  }

  const ownedWorkspace = await Workspace.findOne({
    owner: userId,
  });

  if (ownedWorkspace) {
    return {
      workspace: ownedWorkspace,
      role: "workspace_owner",
      canManageTasks: true,
    };
  }

  return null;
};

// Check whether a user is an active member of a workspace.
const isWorkspaceMember = async (userId, workspaceId, ownerId) => {
  if (userId.toString() === ownerId.toString()) {
    return true;
  }

  const membership = await TeamMember.findOne({
    user: userId,
    workspace: workspaceId,
    status: "active",
  });

  return Boolean(membership);
};

// Create a new task.
const createTask = async (req, res) => {
  try {
    const {
      title,
      description,
      project,
      assignedTo,
      priority,
      status,
      dueDate,
    } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({
        message: "Task title is required",
      });
    }

    if (!project) {
      return res.status(400).json({
        message: "Please select a project",
      });
    }

    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "You do not belong to an active workspace",
      });
    }

    if (!access.canManageTasks) {
      return res.status(403).json({
        message: "You are not allowed to create tasks",
      });
    }

    const { workspace } = access;

    const selectedProject = await Project.findOne({
      _id: project,
      workspace: workspace._id,
    });

    if (!selectedProject) {
      return res.status(404).json({
        message: "Project not found in your workspace",
      });
    }

    if (assignedTo) {
      const validMember = await isWorkspaceMember(
        assignedTo,
        workspace._id,
        workspace.owner
      );

      if (!validMember) {
        return res.status(400).json({
          message: "Assigned user is not an active workspace member",
        });
      }
    }

    const task = await Task.create({
      title: title.trim(),
      description: description || "",
      project: selectedProject._id,
      workspace: workspace._id,
      assignedTo: assignedTo || null,
      createdBy: req.user._id,
      priority: priority || "medium",
      status: status || "todo",
      dueDate: dueDate || null,
    });

    // Notify the newly assigned member.
    if (assignedTo) {
      await sendNotifications({
        recipients: [assignedTo],
        workspace: workspace._id,
        title: "New task assigned",
        message: `You have been assigned the task "${task.title}".`,
        type: "task_assigned",
        relatedTask: task._id,
        excludeUser: req.user._id,
      });
    }

    await task.populate("assignedTo", "name email");
    await task.populate("project", "name");

    return res.status(201).json({
      message: "Task created successfully",
      task,
    });
  } catch (error) {
    console.error("CREATE TASK ERROR:", error);

    return res.status(500).json({
      message: "Failed to create task",
      error: error.message,
    });
  }
};

// Get all tasks in the user's workspace.
const getTasks = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    console.log("TASK ACCESS USER:", req.user._id.toString());
    console.log(
      "TASK ACTIVE WORKSPACE:",
      access?.workspace?._id?.toString() || "NOT FOUND"
    );

    if (!access) {
      return res.status(404).json({
        message: "You do not belong to an active workspace",
      });
    }

    const filter = {
      workspace: access.workspace._id,
    };

    if (req.query.project) filter.project = req.query.project;
    if (req.query.status) filter.status = req.query.status;

    const tasks = await Task.find(filter)
      .populate("assignedTo", "name email")
      .populate("createdBy", "name email")
      .populate("project", "name")
      .populate("comments.user", "name email")
      .sort({ createdAt: -1 });

    console.log("TASKS FOUND:", tasks.length);

    return res.status(200).json({
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("GET TASKS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch tasks",
      error: error.message,
    });
  }
};

// Update a task.
const updateTask = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "You do not belong to an active workspace",
      });
    }

    const { workspace, canManageTasks } = access;

    const task = await Task.findOne({
      _id: req.params.id,
      workspace: workspace._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    const previousStatus = task.status;
    const previousAssignee = task.assignedTo?.toString() || null;

    // Team members can update only the status of tasks assigned to them.
    if (!canManageTasks) {
      const requestedFields = Object.keys(req.body);

      const isOnlyStatusUpdate =
        requestedFields.length === 1 &&
        requestedFields[0] === "status";

      if (!isOnlyStatusUpdate) {
        return res.status(403).json({
          message: "Team members can only update task status",
        });
      }

      if (
        !task.assignedTo ||
        task.assignedTo.toString() !== req.user._id.toString()
      ) {
        return res.status(403).json({
          message: "You can only update tasks assigned to you",
        });
      }

      const validStatuses = [
        "todo",
        "in-progress",
        "review",
        "completed",
      ];

      if (!validStatuses.includes(req.body.status)) {
        return res.status(400).json({
          message: "Invalid task status",
        });
      }

      task.status = req.body.status;
    } else {
      const allowedFields = [
        "title",
        "description",
        "priority",
        "status",
        "dueDate",
      ];

      allowedFields.forEach((field) => {
        if (req.body[field] !== undefined) {
          task[field] = req.body[field];
        }
      });

      if (req.body.project !== undefined) {
        const selectedProject = await Project.findOne({
          _id: req.body.project,
          workspace: workspace._id,
        });

        if (!selectedProject) {
          return res.status(404).json({
            message: "Project not found in your workspace",
          });
        }

        task.project = selectedProject._id;
      }

      if (req.body.assignedTo !== undefined) {
        if (req.body.assignedTo === null || req.body.assignedTo === "") {
          task.assignedTo = null;
        } else {
          const validMember = await isWorkspaceMember(
            req.body.assignedTo,
            workspace._id,
            workspace.owner
          );

          if (!validMember) {
            return res.status(400).json({
              message: "Assigned user is not an active workspace member",
            });
          }

          task.assignedTo = req.body.assignedTo;
        }
      }
    }

    if (req.body.status === "completed") {
      task.completedAt = task.completedAt || new Date();
    } else if (req.body.status !== undefined) {
      task.completedAt = null;
    }

    await task.save();

    const newAssignee = task.assignedTo?.toString() || null;

    // Notify the new assignee when assignment changes.
    if (newAssignee && newAssignee !== previousAssignee) {
      await sendNotifications({
        recipients: [newAssignee],
        workspace: workspace._id,
        title: "New task assigned",
        message: `You have been assigned the task "${task.title}".`,
        type: "task_assigned",
        relatedTask: task._id,
        excludeUser: req.user._id,
      });
    }

    // Notify task participants when its status actually changes.
    if (req.body.status !== undefined && previousStatus !== task.status) {
      await sendNotifications({
        recipients: [task.createdBy, task.assignedTo],
        workspace: workspace._id,
        title: "Task status updated",
        message: `"${task.title}" is now ${task.status.replaceAll("-", " ")}.`,
        type: "task_updated",
        relatedTask: task._id,
        excludeUser: req.user._id,
      });
    }

    await task.populate("assignedTo", "name email");
    await task.populate("project", "name");

    return res.status(200).json({
      message: "Task updated successfully",
      task,
    });
  } catch (error) {
    console.error("UPDATE TASK ERROR:", error);

    return res.status(500).json({
      message: "Failed to update task",
      error: error.message,
    });
  }
};

// Delete a task.
const deleteTask = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "You do not belong to an active workspace",
      });
    }

    if (!access.canManageTasks) {
      return res.status(403).json({
        message: "You are not allowed to delete tasks",
      });
    }

    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      workspace: access.workspace._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (error) {
    console.error("DELETE TASK ERROR:", error);

    return res.status(500).json({
      message: "Failed to delete task",
      error: error.message,
    });
  }
};

// Add a comment to a task.
const addTaskComment = async (req, res) => {
  try {
    const { text } = req.body;

    if (!text || !text.trim()) {
      return res.status(400).json({
        message: "Comment cannot be empty",
      });
    }

    if (text.trim().length > 1000) {
      return res.status(400).json({
        message: "Comment cannot exceed 1000 characters",
      });
    }

    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "You do not belong to an active workspace",
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      workspace: access.workspace._id,
    });

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    task.comments.push({
      user: req.user._id,
      text: text.trim(),
    });

    await task.save();

    // Notify the task creator and assignee about the new comment.
    await sendNotifications({
      recipients: [task.createdBy, task.assignedTo],
      workspace: access.workspace._id,
      title: "New task comment",
      message: `${req.user.name} commented on "${task.title}".`,
      type: "task_comment",
      relatedTask: task._id,
      excludeUser: req.user._id,
    });

    await task.populate("comments.user", "name email");

    const newComment = task.comments[task.comments.length - 1];

    return res.status(201).json({
      message: "Comment added successfully",
      comment: newComment,
    });
  } catch (error) {
    console.error("ADD TASK COMMENT ERROR:", error);

    return res.status(500).json({
      message: "Failed to add comment",
      error: error.message,
    });
  }
};

// Get all comments for a task.
const getTaskComments = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "You do not belong to an active workspace",
      });
    }

    const task = await Task.findOne({
      _id: req.params.id,
      workspace: access.workspace._id,
    }).populate("comments.user", "name email");

    if (!task) {
      return res.status(404).json({
        message: "Task not found",
      });
    }

    return res.status(200).json({
      count: task.comments.length,
      comments: task.comments,
    });
  } catch (error) {
    console.error("GET TASK COMMENTS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch comments",
      error: error.message,
    });
  }
};

module.exports = {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  addTaskComment,
  getTaskComments,
};
 