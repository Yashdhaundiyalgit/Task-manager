const express = require("express");
const { signup, login, getMe, getAdminSlot } = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/admin-slot", getAdminSlot);
router.post("/signup", signup);
router.post("/login", login);
router.get("/me", protect, getMe);

module.exports = router;
