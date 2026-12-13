const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  getAssignableUsers,
  getTasks,
  createTask,
  assignTask,
  updateAssignmentStatus
} = require("../controllers/taskController");

// All assignment routes require the user to be logged in (JWT token)
router.use(protect);

router.get("/users", getAssignableUsers);
router.get("/", getTasks);
router.post("/", createTask);
router.patch("/:id/assign", assignTask);
router.patch("/:id/status", updateAssignmentStatus);

module.exports = router;const express = require("express");
const router = express.Router();
const protect = require("../middleware/authMiddleware");
const {
  getAssignableUsers,
  getTasks,
  createTask,
  assignTask,
  updateAssignmentStatus
} = require("../controllers/taskController");

// All assignment routes require the user to be logged in (JWT token)
router.use(protect);

router.get("/users", getAssignableUsers);
router.get("/", getTasks);
router.post("/", createTask);
router.patch("/:id/assign", assignTask);
router.patch("/:id/status", updateAssignmentStatus);

module.exports = router;
