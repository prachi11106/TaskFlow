
const mongoose = require("mongoose");
const crypto = require("crypto");

const workspaceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Workspace name is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      trim: true,
      maxlength: 500,
      default: "",
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    inviteCode: {
      type: String,
      unique: true,
      sparse: true,
      default: () =>
        crypto.randomBytes(4).toString("hex").toUpperCase(),
    },

    members: [
      {
        user: {
          type: mongoose.Schema.Types.ObjectId,
          ref: "User",
        },

        joinedAt: {
          type: Date,
          default: Date.now,
        },
      },
    ],
  },
  { timestamps: true }
);

workspaceSchema.index({
  _id: 1,
  "members.user": 1,
});

const Workspace = mongoose.model(
  "Workspace",
  workspaceSchema
);

module.exports = Workspace;
