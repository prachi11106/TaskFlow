
const mongoose = require("mongoose");

const teamMemberSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    workspace: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Workspace",
      required: true,
    },

    role: {
      type: String,
      enum: ["workspace_owner", "project_manager", "team_member"],
      default: "team_member",
    },

    status: {
      type: String,
      enum: ["active", "pending", "removed"],
      default: "active",
    },

    joinedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

// A user can have only one membership record per workspace.
teamMemberSchema.index(
  { user: 1, workspace: 1 },
  { unique: true }
);

module.exports = mongoose.model("TeamMember", teamMemberSchema);
