
const Task = require("../models/Task");

// Get overall task progress
const getProgress = async (req, res) => {
  try {
    const totalTasks = await Task.countDocuments();

    const completedTasks = await Task.countDocuments({
      assignmentStatus: "Completed"
    });

    const inProgressTasks = await Task.countDocuments({
      assignmentStatus: "In Progress"
    });

    const pendingTasks = await Task.countDocuments({
      assignmentStatus: { $in: ["Unassigned", "Assigned"] }
    });

    const progressPercentage = totalTasks === 0
      ? 0
      : Math.round((completedTasks / totalTasks) * 100);

    return res.status(200).json({
      totalTasks,
      completedTasks,
      pendingTasks,
      inProgressTasks,
      progressPercentage
    });
  } catch (error) {
    return res.status(500).json({
      message: "Failed to calculate progress",
      error: error.message
    });
  }
};

module.exports = { getProgress };
