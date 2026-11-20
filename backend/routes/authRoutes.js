const express = require("express");
const router = express.Router();

const {
  register,
  login
} = require("../controllers/authController");

const protect = require("../middleware/authMiddleware");
const User = require("../models/User");

// Registration
router.post("/register", register);

// Login
router.post("/login", login);

// Protected profile route
router.get("/me", protect, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");

    if (!user) {
      return res.status(404).json({
        message: "User not found"
      });
    }

    res.status(200).json({ user });

  } catch (error) {
    res.status(500).json({
      message: "Server error"
    });
  }
});

module.exports = router;