const mongoose = require("mongoose");

// One team: who made it, who is in it, and who has been invited
const teamSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  // The user who created the team
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true
  },
  // Everyone in the team, the creator included
  members: [
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User"
    }
  ],
  // Every invitation sent, and its answer
  invitations: [
    {
      user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      status: {
        type: String,
        enum: ["Pending", "Accepted", "Rejected"],
        default: "Pending"
      }
    }
  ]
});

module.exports = mongoose.model("Team", teamSchema);
