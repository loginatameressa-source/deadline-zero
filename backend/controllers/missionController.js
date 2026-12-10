const Mission = require("../models/Mission");

// Create a mission
exports.createMission = async (req, res) => {
  try {
    const { title, description, deadline, priority } = req.body;

    const mission = await Mission.create({
      title,
      description,
      deadline,
      priority,
      owner: req.user.id
    });

    res.status(201).json(mission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get all missions belonging to the logged-in user
exports.getMissions = async (req, res) => {
  try {
    const missions = await Mission.find({ owner: req.user.id });
    res.status(200).json(missions);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update a mission
exports.updateMission = async (req, res) => {
  try {
    const mission = await Mission.findOneAndUpdate(
      { _id: req.params.id, owner: req.user.id },
      req.body,
      { new: true, runValidators: true }
    );

    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    res.status(200).json(mission);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete a mission
exports.deleteMission = async (req, res) => {
  try {
    const mission = await Mission.findOneAndDelete({
      _id: req.params.id,
      owner: req.user.id
    });

    if (!mission) {
      return res.status(404).json({ message: "Mission not found" });
    }

    res.status(200).json({ message: "Mission deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
