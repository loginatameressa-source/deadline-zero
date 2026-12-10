const mongoose = require("mongoose");
const Team = require("../models/Team");
const User = require("../models/User");

// Load a team with the names and emails of everyone in it, not just their ids
const findTeamWithPeople = (teamId) => {
  return Team.findById(teamId)
    .populate("creator", "name email")
    .populate("members", "name email")
    .populate("invitations.user", "name email");
};

// CREATE A TEAM
exports.createTeam = async (req, res) => {
  try {
    const { name } = req.body || {};

    if (!name || !name.trim()) {
      return res.status(400).json({
        message: "Please provide a team name"
      });
    }

    // The creator is whoever is logged in, and is the first member
    const team = await Team.create({
      name: name.trim(),
      creator: req.user.id,
      members: [req.user.id]
    });

    res.status(201).json({
      message: "Team created",
      team: await findTeamWithPeople(team._id)
    });

  } catch (error) {
    console.error("Create team error:", error);
    res.status(500).json({
      message: "Server error while creating the team"
    });
  }
};

// GET MY TEAMS: every team the logged-in user is a member of
exports.getMyTeams = async (req, res) => {
  try {
    const teams = await Team.find({ members: req.user.id })
      .populate("creator", "name email")
      .populate("members", "name email")
      .populate("invitations.user", "name email");

    res.status(200).json({ teams });

  } catch (error) {
    console.error("Get teams error:", error);
    res.status(500).json({
      message: "Server error while loading teams"
    });
  }
};

// INVITE A CLASSMATE by their email
exports.inviteMember = async (req, res) => {
  try {
    const { email } = req.body || {};

    if (!email || !email.trim()) {
      return res.status(400).json({
        message: "Please provide the classmate's email"
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Team not found" });
    }

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // Only the creator may invite people
    if (String(team.creator) !== req.user.id) {
      return res.status(403).json({
        message: "Only the team creator can invite members"
      });
    }

    // The classmate must already have an account
    const invitedUser = await User.findOne({
      email: email.toLowerCase().trim()
    });

    if (!invitedUser) {
      return res.status(404).json({
        message: "No user is registered with this email"
      });
    }

    const invitedId = String(invitedUser._id);

    // Already in the team?
    const isMember = team.members.some((memberId) => String(memberId) === invitedId);

    if (isMember) {
      return res.status(409).json({
        message: "This user is already a team member"
      });
    }

    // Invited before?
    const oldInvitation = team.invitations.find(
      (invitation) => String(invitation.user) === invitedId
    );

    if (oldInvitation && oldInvitation.status === "Pending") {
      return res.status(409).json({
        message: "This user already has a pending invitation"
      });
    }

    if (oldInvitation) {
      // They declined before: invite them again
      oldInvitation.status = "Pending";
    } else {
      team.invitations.push({ user: invitedUser._id, status: "Pending" });
    }

    await team.save();

    res.status(200).json({
      message: `Invitation sent to ${invitedUser.name}`,
      team: await findTeamWithPeople(team._id)
    });

  } catch (error) {
    console.error("Invite member error:", error);
    res.status(500).json({
      message: "Server error while inviting the member"
    });
  }
};

// GET MY INVITATIONS: teams that invited the logged-in user and wait for an answer
exports.getMyInvitations = async (req, res) => {
  try {
    const teams = await Team.find({
      invitations: {
        $elemMatch: { user: req.user.id, status: "Pending" }
      }
    }).populate("creator", "name email");

    // Only what the page needs: which team, and who invited you
    const invitations = teams.map((team) => ({
      teamId: team._id,
      teamName: team.name,
      invitedBy: team.creator.name
    }));

    res.status(200).json({ invitations });

  } catch (error) {
    console.error("Get invitations error:", error);
    res.status(500).json({
      message: "Server error while loading invitations"
    });
  }
};

// ANSWER AN INVITATION: Accepted or Rejected
exports.respondToInvitation = async (req, res) => {
  try {
    const { status } = req.body || {};

    if (status !== "Accepted" && status !== "Rejected") {
      return res.status(400).json({
        message: "Status must be Accepted or Rejected"
      });
    }

    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Team not found" });
    }

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    // The logged-in user's own pending invitation
    const invitation = team.invitations.find(
      (invitation) =>
        String(invitation.user) === req.user.id && invitation.status === "Pending"
    );

    if (!invitation) {
      return res.status(404).json({
        message: "You have no pending invitation to this team"
      });
    }

    invitation.status = status;

    // Accepting makes you a member
    if (status === "Accepted") {
      team.members.push(req.user.id);
    }

    await team.save();

    res.status(200).json({
      message: status === "Accepted" ? `You joined ${team.name}` : "Invitation declined",
      team: await findTeamWithPeople(team._id)
    });

  } catch (error) {
    console.error("Respond to invitation error:", error);
    res.status(500).json({
      message: "Server error while answering the invitation"
    });
  }
};

// DELETE A TEAM: only its creator
exports.deleteTeam = async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(404).json({ message: "Team not found" });
    }

    const team = await Team.findById(req.params.id);

    if (!team) {
      return res.status(404).json({ message: "Team not found" });
    }

    if (String(team.creator) !== req.user.id) {
      return res.status(403).json({
        message: "Only the team creator can delete the team"
      });
    }

    await Team.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: "Team deleted" });

  } catch (error) {
    console.error("Delete team error:", error);
    res.status(500).json({
      message: "Server error while deleting the team"
    });
  }
};
