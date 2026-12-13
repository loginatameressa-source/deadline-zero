const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");

const {
  createMission,
  getMissions,
  updateMission,
  deleteMission
} = require("../controllers/missionController");

router.post("/", protect, createMission);
router.get("/", protect, getMissions);
router.put("/:id", protect, updateMission);
router.delete("/:id", protect, deleteMission);

module.exports = router;
