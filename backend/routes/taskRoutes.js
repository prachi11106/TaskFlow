
const express = require("express");

const {
  createTask,
  getTasks,
  updateTask,
  deleteTask,
  addTaskComment,
  getTaskComments,
} = require("../controllers/taskController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// Every task endpoint requires a valid login.
// Workspace membership and action permissions are checked
// inside the task controller.
router.use(protect);

// Task routes
router.post("/", createTask);
router.get("/", getTasks);
router.put("/:id", updateTask);
router.delete("/:id", deleteTask);

// Task comment routes
router.post("/:id/comments", addTaskComment);
router.get("/:id/comments", getTaskComments);

module.exports = router;
