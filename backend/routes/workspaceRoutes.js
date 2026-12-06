
const express = require("express");

const {
  createWorkspace,
  joinWorkspace,
  getMyWorkspace,
} = require("../controllers/workspaceController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All workspace routes require authentication.
router.use(protect);

// Create a workspace.
router.post("/", createWorkspace);

// Join an existing workspace using its invitation code.
router.post("/join", joinWorkspace);

// Get the logged-in user's workspace.
router.get("/my-workspace", getMyWorkspace);

module.exports = router;
