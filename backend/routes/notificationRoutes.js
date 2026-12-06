
const express = require("express");

const {
  getNotifications,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
} = require("../controllers/notificationController");

const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

// All notification routes require login
router.use(protect);

// Get all notifications
router.get("/", getNotifications);

// Mark all notifications as read
router.put("/read-all", markAllNotificationsRead);

// Mark one notification as read
router.put("/:id/read", markNotificationRead);

// Delete one notification
router.delete("/:id", deleteNotification);

module.exports = router;
