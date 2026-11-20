const express = require("express");
const router = express.Router();

const {
  register,
  login,
  getMe
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");

// Registration
router.post("/register", register);

// Login
router.post("/login", login);

// Protected profile route
router.get("/me", protect, getMe);

module.exports = router;