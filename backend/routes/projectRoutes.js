const express = require("express");
const {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getProjectAssignees,
  getUsersForMembers,
} = require("../controllers/projectController");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/users/list", requireAdmin, getUsersForMembers);
router.post("/", requireAdmin, createProject);
router.get("/", getProjects);
// Stable path (nested /:id/assignees breaks in some setups; use query instead)
router.get("/assignment-users", requireAdmin, getProjectAssignees);
router.get("/:id", getProjectById);
router.put("/:id", requireAdmin, updateProject);
router.delete("/:id", requireAdmin, deleteProject);

module.exports = router;
