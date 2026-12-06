
const TeamMember = require("../models/TeamMember");
const Workspace = require("../models/Workspace");
const User = require("../models/User");

// Find the workspace accessible to the logged-in user.
const getWorkspaceAccess = async (userId) => {
  const ownedWorkspace = await Workspace.findOne({
    owner: userId,
  });

  if (ownedWorkspace) {
    return {
      workspace: ownedWorkspace,
      role: "workspace_owner",
      isOwner: true,
    };
  }

  const membership = await TeamMember.findOne({
    user: userId,
    status: "active",
  });

  if (!membership) {
    return null;
  }

  const workspace = await Workspace.findOne({
    _id: membership.workspace,
    "members.user": userId,
  });

  if (!workspace) {
    return null;
  }

  return {
    workspace,
    role: membership.role,
    isOwner: false,
  };
};

// Add a member to the workspace using their registered email.
const addTeamMember = async (req, res) => {
  try {
    const { email, role } = req.body;

    if (!email || !email.trim()) {
      return res.status(400).json({
        message: "Member email is required",
      });
    }

    const access = await getWorkspaceAccess(req.user._id);

    if (!access || !access.isOwner) {
      return res.status(403).json({
        message: "Only the workspace owner can add members",
      });
    }

    const memberUser = await User.findOne({
      email: email.trim().toLowerCase(),
    });

    if (!memberUser) {
      return res.status(404).json({
        message: "No registered user found with this email",
      });
    }

    if (
      memberUser._id.toString() ===
      req.user._id.toString()
    ) {
      return res.status(400).json({
        message: "You are already the workspace owner",
      });
    }

    const allowedRoles = [
      "project_manager",
      "team_member",
    ];

    const memberRole = role || "team_member";

    if (!allowedRoles.includes(memberRole)) {
      return res.status(400).json({
        message: "Invalid team member role",
      });
    }

    const existingMember = await TeamMember.findOne({
      user: memberUser._id,
      workspace: access.workspace._id,
    });

    if (
      existingMember &&
      existingMember.status !== "removed"
    ) {
      return res.status(409).json({
        message: "This user is already a workspace member",
      });
    }

    let teamMember;

    if (existingMember) {
      existingMember.role = memberRole;
      existingMember.status = "active";
      existingMember.joinedAt = new Date();

      teamMember = await existingMember.save();
    } else {
      teamMember = await TeamMember.create({
        user: memberUser._id,
        workspace: access.workspace._id,
        role: memberRole,
        status: "active",
      });
    }

    // Keep Workspace.members synchronized.
    const alreadyInWorkspace = access.workspace.members.some(
      (member) =>
        member.user.toString() === memberUser._id.toString()
    );

    if (!alreadyInWorkspace) {
      access.workspace.members.push({
        user: memberUser._id,
      });

      await access.workspace.save();
    }

    await teamMember.populate("user", "name email");

    return res.status(201).json({
      message: "Team member added successfully",
      member: teamMember,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to add team member",
      error: error.message,
    });
  }
};

// Get all members of the accessible workspace.
const getTeamMembers = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access) {
      return res.status(404).json({
        message: "Active workspace not found",
      });
    }

    const members = await TeamMember.find({
      workspace: access.workspace._id,
      status: "active",
    })
      .populate("user", "name email")
      .sort({ joinedAt: -1 });

    return res.status(200).json({
      count: members.length,
      members,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to fetch team members",
      error: error.message,
    });
  }
};

// Update a member's workspace role.
const updateMemberRole = async (req, res) => {
  try {
    const { role } = req.body;

    const allowedRoles = [
      "project_manager",
      "team_member",
    ];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid team member role",
      });
    }

    const access = await getWorkspaceAccess(req.user._id);

    if (!access || !access.isOwner) {
      return res.status(403).json({
        message: "Only the workspace owner can update member roles",
      });
    }

    const member = await TeamMember.findOne({
      _id: req.params.id,
      workspace: access.workspace._id,
      status: "active",
    });

    if (!member) {
      return res.status(404).json({
        message: "Team member not found",
      });
    }

    member.role = role;
    await member.save();

    await member.populate("user", "name email");

    return res.status(200).json({
      message: "Member role updated successfully",
      member,
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to update member role",
      error: error.message,
    });
  }
};

// Remove a member from the workspace.
const removeTeamMember = async (req, res) => {
  try {
    const access = await getWorkspaceAccess(req.user._id);

    if (!access || !access.isOwner) {
      return res.status(403).json({
        message: "Only the workspace owner can remove members",
      });
    }

    const member = await TeamMember.findOne({
      _id: req.params.id,
      workspace: access.workspace._id,
      status: "active",
    });

    if (!member) {
      return res.status(404).json({
        message: "Team member not found",
      });
    }

    member.status = "removed";
    await member.save();

    await Workspace.updateOne(
      { _id: access.workspace._id },
      {
        $pull: {
          members: {
            user: member.user,
          },
        },
      }
    );

    return res.status(200).json({
      message: "Team member removed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to remove team member",
      error: error.message,
    });
  }
};

module.exports = {
  addTeamMember,
  getTeamMembers,
  updateMemberRole,
  removeTeamMember,
};
