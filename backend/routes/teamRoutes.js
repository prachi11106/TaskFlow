
const express = require("express");

const {
  addTeamMember,
  getTeamMembers,
  updateMemberRole,
  removeTeamMember,
} = require("../controllers/teamController");

const {
  protect,
  authorizeRoles,
} = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

// All authenticated workspace users can view the team.
router.get("/", getTeamMembers);

// Only owners and admins can manage team membership.
router.post(
  "/",
  authorizeRoles("workspace_owner", "admin"),
  addTeamMember
);

router.put(
  "/:id",
  authorizeRoles("workspace_owner", "admin"),
  updateMemberRole
);

router.delete(
  "/:id",
  authorizeRoles("workspace_owner", "admin"),
  removeTeamMember
);

module.exports = router;
