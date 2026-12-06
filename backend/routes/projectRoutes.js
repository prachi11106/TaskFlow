
const express = require("express");

const {
  createProject,
  getProjects,
  getProjectStats,
  updateProject,
  deleteProject,
} = require("../controllers/projectController");

const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// All authenticated users can view projects and statistics.
router.get("/stats", getProjectStats);
router.get("/", getProjects);

// Only workspace owners and admins can modify projects for now.
// Project-manager permissions will be handled in a later update.
router.post(
  "/",
  authorizeRoles("workspace_owner", "admin", "project_manager"),
  createProject
);

router.put(
  "/:id",
  authorizeRoles("workspace_owner", "admin", "project_manager"),
  updateProject
);

router.delete(
  "/:id",
  authorizeRoles("workspace_owner", "admin", "project_manager"),
  deleteProject
);

module.exports = router;
