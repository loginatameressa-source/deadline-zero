const Task = require("../models/Task");
const User = require("../models/User");

const VALID_STATUSES = ["Unassigned", "Assigned", "In Progress", "Completed"];

// Get all users so the frontend can show a list of team members to assign
const getAssignableUsers = async (req, res) => {
  try {
    const users = await User.find({}, "_id name email").sort({ name: 1 });
    return res.status(200).json({ users });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load users", error: error.message });
  }
};

// Get all tasks along with who each task is assigned to
const getTasks = async (req, res) => {
  try {
    const tasks = await Task.find()
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({ tasks });
  } catch (error) {
    return res.status(500).json({ message: "Failed to load tasks", error: error.message });
  }
};

// Create a task (optionally assigned right away)
const createTask = async (req, res) => {
  try {
    const { title, description, assignedTo, assignmentStatus } = req.body;

    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Task title is required" });
    }

    let assigneeId = null;
    if (assignedTo) {
      const userExists = await User.findById(assignedTo);
      if (!userExists) {
        return res.status(404).json({ message: "Assigned user not found" });
      }
      assigneeId = userExists._id;
    }

    let statusToSave = "Unassigned";
    if (assignmentStatus) {
      if (!VALID_STATUSES.includes(assignmentStatus)) {
        return res.status(400).json({ message: "Invalid assignment status" });
      }
      statusToSave = assignmentStatus;
    } else if (assigneeId) {
      statusToSave = "Assigned";
    }

    const created = await Task.create({
      title: title.trim(),
      description: description ? description.trim() : "",
      assignedTo: assigneeId,
      assignedBy: assigneeId ? req.user.id : null,
      assignmentStatus: statusToSave
    });

    const populatedTask = await Task.findById(created._id)
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name email");

    return res.status(201).json({
      message: "Task created successfully",
      task: populatedTask
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to create task", error: error.message });
  }
};

// Assign or reassign a task to a team member (or unassign with assignedTo: null)
const assignTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedTo, assignmentStatus } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    if (assignedTo === null || assignedTo === "") {
      task.assignedTo = null;
      task.assignedBy = null;
      task.assignmentStatus = assignmentStatus && VALID_STATUSES.includes(assignmentStatus)
        ? assignmentStatus
        : "Unassigned";
    } else if (assignedTo !== undefined) {
      const userExists = await User.findById(assignedTo);
      if (!userExists) {
        return res.status(404).json({ message: "Selected user does not exist" });
      }
      task.assignedTo = userExists._id;
      task.assignedBy = req.user.id;
      if (assignmentStatus) {
        if (!VALID_STATUSES.includes(assignmentStatus)) {
          return res.status(400).json({ message: "Invalid assignment status" });
        }
        task.assignmentStatus = assignmentStatus;
      } else if (task.assignmentStatus === "Unassigned") {
        task.assignmentStatus = "Assigned";
      }
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name email");

    return res.status(200).json({
      message: "Task assignment updated",
      task: updatedTask
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update assignment", error: error.message });
  }
};

// Update only the assignment status (Unassigned, Assigned, In Progress, Completed)
const updateAssignmentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignmentStatus } = req.body;

    if (!VALID_STATUSES.includes(assignmentStatus)) {
      return res.status(400).json({
        message: "Status must be one of: Unassigned, Assigned, In Progress, Completed"
      });
    }

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    task.assignmentStatus = assignmentStatus;
    if (assignmentStatus === "Unassigned") {
      task.assignedTo = null;
      task.assignedBy = null;
    }

    await task.save();

    const updatedTask = await Task.findById(task._id)
      .populate("assignedTo", "name email")
      .populate("assignedBy", "name email");

    return res.status(200).json({
      message: "Assignment status updated",
      task: updatedTask
    });
  } catch (error) {
    return res.status(500).json({ message: "Failed to update status", error: error.message });
  }
};

module.exports = {
  getAssignableUsers,
  getTasks,
  createTask,
  assignTask,
  updateAssignmentStatus
};