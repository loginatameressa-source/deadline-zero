const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const { getProgress } = require("../controllers/progressController");

// Require login to access progress
router.use(protect);

// Get task progress
router.get("/", getProgress);

module.exports = router;