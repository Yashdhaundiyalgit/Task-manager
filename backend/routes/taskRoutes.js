const express = require("express");
const {
  createTask,
  getTasks,
  getTaskStats,
  getTaskById,
  addTaskComment,
  updateTask,
  deleteTask,
} = require("../controllers/taskController");
const { protect, requireAdmin } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);

router.get("/stats", getTaskStats);
router.post("/", requireAdmin, createTask);
router.get("/", getTasks);

router.post("/:id/comments", addTaskComment);
router.get("/:id", getTaskById);
router.put("/:id", updateTask);
router.delete("/:id", requireAdmin, deleteTask);

module.exports = router;
