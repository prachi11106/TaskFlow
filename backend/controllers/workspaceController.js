
const Workspace = require("../models/Workspace");
const TeamMember = require("../models/TeamMember");
const User = require("../models/User");
const crypto = require("crypto");

// CREATE WORKSPACE
const createWorkspace = async (req, res) => {
  try {
    const { name, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Workspace name is required.",
      });
    }

    const ownedWorkspace = await Workspace.findOne({
      owner: req.user._id,
    });

    const activeMembership = await TeamMember.findOne({
      user: req.user._id,
      status: "active",
    });

    if (ownedWorkspace || activeMembership) {
      return res.status(409).json({
        message: "You already belong to a workspace.",
      });
    }

    const workspace = await Workspace.create({
      name: name.trim(),
      description: description || "",
      owner: req.user._id,
      members: [{ user: req.user._id }],
    });

    await User.findByIdAndUpdate(req.user._id, {
      role: "workspace_owner",
    });

    await TeamMember.create({
      user: req.user._id,
      workspace: workspace._id,
      role: "workspace_owner",
      status: "active",
    });

    await workspace.populate("owner", "name email");
    await workspace.populate("members.user", "name email");

    return res.status(201).json({
      message: "Workspace created successfully!",
      workspace,
    });
  } catch (error) {
    console.error("CREATE WORKSPACE ERROR:", error);

    return res.status(500).json({
      message: "Failed to create workspace.",
      error: error.message,
    });
  }
};

// JOIN WORKSPACE USING INVITATION CODE
const joinWorkspace = async (req, res) => {
  try {
    const { inviteCode } = req.body;

    if (!inviteCode || !inviteCode.trim()) {
      return res.status(400).json({
        message: "Please enter an invitation code.",
      });
    }

    const normalizedCode = inviteCode.trim().toUpperCase();

    const workspace = await Workspace.findOne({
      inviteCode: normalizedCode,
    });

    if (!workspace) {
      return res.status(404).json({
        message: "Invalid invitation code.",
      });
    }

    if (
      workspace.owner.toString() === req.user._id.toString()
    ) {
      return res.status(400).json({
        message: "You are already the workspace owner.",
      });
    }

    const ownedWorkspace = await Workspace.findOne({
      owner: req.user._id,
    });

    const activeMembership = await TeamMember.findOne({
      user: req.user._id,
      status: "active",
    });

    if (ownedWorkspace || activeMembership) {
      return res.status(409).json({
        message: "You already belong to a workspace.",
      });
    }

    let membership = await TeamMember.findOne({
      user: req.user._id,
      workspace: workspace._id,
    });

    if (membership) {
      membership.role = "team_member";
      membership.status = "active";
      membership.joinedAt = new Date();
      await membership.save();
    } else {
      membership = await TeamMember.create({
        user: req.user._id,
        workspace: workspace._id,
        role: "team_member",
        status: "active",
      });
    }

    const alreadyInWorkspace = workspace.members.some(
      (member) =>
        member.user.toString() === req.user._id.toString()
    );

    if (!alreadyInWorkspace) {
      workspace.members.push({
        user: req.user._id,
      });

      await workspace.save();
    }

    await User.findByIdAndUpdate(req.user._id, {
      role: "team_member",
    });

    await workspace.populate("owner", "name email");

    return res.status(200).json({
      message: `You successfully joined ${workspace.name}!`,
      workspace,
      membership,
    });
  } catch (error) {
    console.error("JOIN WORKSPACE ERROR:", error);

    return res.status(500).json({
      message: "Failed to join workspace.",
      error: error.message,
    });
  }
};

// GET LOGGED-IN USER'S WORKSPACE
const getMyWorkspace = async (req, res) => {
  try {
    let workspace = await Workspace.findOne({
      owner: req.user._id,
    });

    if (!workspace) {
      const membership = await TeamMember.findOne({
        user: req.user._id,
        status: "active",
      });

      if (membership) {
        workspace = await Workspace.findOne({
          _id: membership.workspace,
          "members.user": req.user._id,
        });
      }
    }

    if (!workspace) {
      return res.status(404).json({
        message: "No workspace found. Create or join a workspace.",
      });
    }

    // Generate a code for older workspaces that don't have one.
    if (!workspace.inviteCode) {
      workspace.inviteCode = crypto
        .randomBytes(4)
        .toString("hex")
        .toUpperCase();

      await workspace.save();
    }

    await workspace.populate("owner", "name email");
    await workspace.populate("members.user", "name email");

    return res.status(200).json({
      workspace,
    });
  } catch (error) {
    console.error("GET WORKSPACE ERROR:", error);

    return res.status(500).json({
      message: "Failed to fetch workspace.",
      error: error.message,
    });
  }
};

module.exports = {
  createWorkspace,
  joinWorkspace,
  getMyWorkspace,
};
