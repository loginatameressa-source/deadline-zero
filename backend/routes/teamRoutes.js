const express = require("express");
const router = express.Router();

const {
  createTeam,
  getMyTeams,
  inviteMember,
  getMyInvitations,
  respondToInvitation,
  deleteTeam
} = require("../controllers/teamController");

const protect = require("../middleware/authMiddleware");

// Every team route needs a logged-in user

// My teams
router.get("/", protect, getMyTeams);

// Create a team
router.post("/", protect, createTeam);

// My pending invitations (before "/:id", so "invitations" is not read as an id)
router.get("/invitations", protect, getMyInvitations);

// Invite a classmate by email
router.post("/:id/invite", protect, inviteMember);

// Accept or reject an invitation
router.put("/:id/invitation", protect, respondToInvitation);

// Delete a team
router.delete("/:id", protect, deleteTeam);

module.exports = router;
