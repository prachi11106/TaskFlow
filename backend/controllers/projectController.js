
const Project = require("../models/Project");
const Workspace = require("../models/Workspace");
const TeamMember = require("../models/TeamMember");

// Find the workspace accessible to the logged-in user.
const getWorkspaceAccess = async (userId) => {
  // First, check whether the user has an active membership.
  const membership = await TeamMember.findOne({
    user: userId,
    status: "active",
  });

  if (membership) {
    const workspace = await Workspace.findById(
      membership.workspace
    );

    if (workspace) {
      const isOwner =
        workspace.owner.toString() === userId.toString();

      const role = isOwner
        ? "workspace_owner"
        : membership.role;

      return {
        workspace,
        role,
        canManageProjects:
          isOwner || role === "project_manager",
      };
    }
  }

  // If no active membership is found, check workspace ownership.
  const ownedWorkspace = await Workspace.findOne({
    owner: userId,
  });

  if (ownedWorkspace) {
    return {
      workspace: ownedWorkspace,
      role: "workspace_owner",
      canManageProjects: true,
    };
  }

  return null;
};

// Create a new project.
const createProject = async (req, res) => {
  try {
    const {
      name,
      description,
      priority,
      status,
      startDate,
      dueDate,
    } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Project name is required",
      });
    }

    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "Active workspace not found",
      });
    }

    if (!access.canManageProjects) {
      return res.status(403).json({
        message: "You are not allowed to create projects",
      });
    }

    const project = await Project.create({
      name: name.trim(),
      description,
      priority,
      status,
      startDate,
      dueDate,
      workspace: access.workspace._id,
      owner: req.user._id,
      members: [req.user._id],
    });

    return res.status(201).json({
      message: "Project created successfully",
      project,
    });
  } catch (error) {
    console.error("CREATE PROJECT ERROR:", error);

    return res.status(500).json({
      message: "Failed to create project",
      error: error.message,
    });
  }
};

// Get all projects in the user's active workspace.
const getProjects = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    console.log(
      "ACTIVE WORKSPACE:",
      access?.workspace?._id?.toString() || "NOT FOUND"
    );

    if (!access) {
      return res.status(404).json({
        message: "Active workspace not found",
      });
    }

    const projects = await Project.find({
      workspace: access.workspace._id,
    })
      .populate("owner", "name email")
      .populate("members", "name email")
      .sort({ createdAt: -1 });

    console.log("PROJECTS FOUND:", projects.length);

    return res.status(200).json({
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("GET PROJECTS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch projects",
      error: error.message,
    });
  }
};

// Get project statistics for Dashboard.
const getProjectStats = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "Active workspace not found",
      });
    }

    const stats = await Project.aggregate([
      {
        $match: {
          workspace: access.workspace._id,
        },
      },
      {
        $group: {
          _id: "$status",
          count: { $sum: 1 },
        },
      },
    ]);

    const summary = {
      totalProjects: 0,
      planning: 0,
      inProgress: 0,
      completed: 0,
      onHold: 0,
    };

    stats.forEach((item) => {
      summary.totalProjects += item.count;

      if (item._id === "planning") {
        summary.planning = item.count;
      } else if (item._id === "in-progress") {
        summary.inProgress = item.count;
      } else if (item._id === "completed") {
        summary.completed = item.count;
      } else if (item._id === "on-hold") {
        summary.onHold = item.count;
      }
    });

    return res.status(200).json({
      message: "Project statistics fetched successfully",
      summary,
    });
  } catch (error) {
    console.error("PROJECT STATS ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch project statistics",
      error: error.message,
    });
  }
};

// Update a project.
const updateProject = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "Active workspace not found",
      });
    }

    if (!access.canManageProjects) {
      return res.status(403).json({
        message: "You are not allowed to update projects",
      });
    }

    const project = await Project.findOne({
      _id: req.params.id,
      workspace: access.workspace._id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    const allowedFields = [
      "name",
      "description",
      "status",
      "priority",
      "startDate",
      "dueDate",
      "progress",
    ];

    allowedFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        project[field] = req.body[field];
      }
    });

    await project.save();

    return res.status(200).json({
      message: "Project updated successfully",
      project,
    });
  } catch (error) {
    console.error("UPDATE PROJECT ERROR:", error);

    return res.status(500).json({
      message: "Failed to update project",
      error: error.message,
    });
  }
};

// Delete a project.
const deleteProject = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "Active workspace not found",
      });
    }

    if (!access.canManageProjects) {
      return res.status(403).json({
        message: "You are not allowed to delete projects",
      });
    }

    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      workspace: access.workspace._id,
    });

    if (!project) {
      return res.status(404).json({
        message: "Project not found",
      });
    }

    return res.status(200).json({
      message: "Project deleted successfully",
    });
  } catch (error) {
    console.error("DELETE PROJECT ERROR:", error);

    return res.status(500).json({
      message: "Failed to delete project",
      error: error.message,
    });
  }
};

module.exports = {
  createProject,
  getProjects,
  getProjectStats,
  updateProject,
  deleteProject,
};
