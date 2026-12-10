import { useEffect, useState } from 'react'
import './TeamManagement.css'

const API_BASE = 'http://localhost:3000/api/teams'

// Use case 4: create teams, invite classmates, see members and invitations
function TeamManagement({ token, user }) {
  const [teams, setTeams] = useState([])
  const [invitations, setInvitations] = useState([])
  const [teamName, setTeamName] = useState('')
  // One email box per team: { teamId: 'email typed' }
  const [inviteEmails, setInviteEmails] = useState({})
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  // Send a request to the team API, and throw the API's message if it fails
  const request = async (path, options = {}) => {
    const res = await fetch(`${API_BASE}${path}`, { headers: authHeaders, ...options })
    const data = await res.json()
    if (!res.ok) {
      throw new Error(data.message || 'Something went wrong')
    }
    return data
  }

  // Load my teams and my pending invitations
  const loadData = async () => {
    setLoading(true)
    try {
      const teamsData = await request('')
      const invitationsData = await request('/invitations')
      setTeams(teamsData.teams)
      setInvitations(invitationsData.invitations)
    } catch (err) {
      setMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  // Once, when the component opens
  useEffect(() => {
    if (token) {
      loadData()
    }
  }, [token])

  // Swap one team in the list for the updated one the API sent back
  const replaceTeam = (updatedTeam) => {
    setTeams((prev) => prev.map((t) => (t._id === updatedTeam._id ? updatedTeam : t)))
  }

  const handleCreateTeam = async (e) => {
    e.preventDefault()
    setMessage('')
    try {
      const data = await request('', {
        method: 'POST',
        body: JSON.stringify({ name: teamName }),
      })
      setTeams((prev) => [...prev, data.team])
      setTeamName('')
      setMessage(data.message)
    } catch (err) {
      setMessage(err.message)
    }
  }

  const handleInvite = async (e, teamId) => {
    e.preventDefault()
    setMessage('')
    try {
      const data = await request(`/${teamId}/invite`, {
        method: 'POST',
        body: JSON.stringify({ email: inviteEmails[teamId] || '' }),
      })
      replaceTeam(data.team)
      setInviteEmails({ ...inviteEmails, [teamId]: '' })
      setMessage(data.message)
    } catch (err) {
      setMessage(err.message)
    }
  }

  const handleRespond = async (teamId, status) => {
    setMessage('')
    try {
      const data = await request(`/${teamId}/invitation`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      })
      // The invitation is answered: take it off the list
      setInvitations((prev) => prev.filter((inv) => inv.teamId !== teamId))
      // Accepted: the team now appears under "My teams"
      if (status === 'Accepted') {
        setTeams((prev) => [...prev, data.team])
      }
      setMessage(data.message)
    } catch (err) {
      setMessage(err.message)
    }
  }

  const handleDelete = async (teamId) => {
    if (!confirm('Delete this team?')) return
    setMessage('')
    try {
      const data = await request(`/${teamId}`, { method: 'DELETE' })
      setTeams((prev) => prev.filter((t) => t._id !== teamId))
      setMessage(data.message)
    } catch (err) {
      setMessage(err.message)
    }
  }

  if (loading) {
    return <p className="team-section">Loading teams...</p>
  }

  return (
    <div className="team-section">
      <h2>Team Management</h2>

      {message && <p className="message">{message}</p>}

      {/* Invitations other teams sent me */}
      {invitations.length > 0 && (
        <div className="team-box">
          <h3>Invitations for you</h3>
          {invitations.map((inv) => (
            <div key={inv.teamId} className="invitation-row">
              <span>
                <strong>{inv.teamName}</strong> (from {inv.invitedBy})
              </span>
              <div className="row-buttons">
                <button onClick={() => handleRespond(inv.teamId, 'Accepted')}>Accept</button>
                <button className="secondary" onClick={() => handleRespond(inv.teamId, 'Rejected')}>
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create a team */}
      <form onSubmit={handleCreateTeam}>
        <input
          type="text"
          placeholder="New team name"
          value={teamName}
          onChange={(e) => setTeamName(e.target.value)}
          required
        />
        <button type="submit">Create Team</button>
      </form>

      {/* My teams */}
      <h3>My teams</h3>
      {teams.length === 0 && <p className="muted">You are not in any team yet.</p>}

      {teams.map((team) => {
        // Only the creator sees the invite form and the delete button
        const isCreator = team.creator._id === user.id

        return (
          <div key={team._id} className="team-box">
            <h3>{team.name}</h3>
            <p className="muted">Created by {team.creator.name}</p>

            <h4>Members</h4>
            <ul>
              {team.members.map((member) => (
                <li key={member._id}>
                  {member.name} <span className="muted">({member.email})</span>
                </li>
              ))}
            </ul>

            {team.invitations.length > 0 && (
              <>
                <h4>Invitations</h4>
                <ul>
                  {team.invitations.map((inv) => (
                    <li key={inv._id}>
                      {inv.user.name}{' '}
                      <span className={`status status-${inv.status.toLowerCase()}`}>{inv.status}</span>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {isCreator && (
              <>
                <form onSubmit={(e) => handleInvite(e, team._id)}>
                  <input
                    type="email"
                    placeholder="Classmate's email"
                    value={inviteEmails[team._id] || ''}
                    onChange={(e) => setInviteEmails({ ...inviteEmails, [team._id]: e.target.value })}
                    required
                  />
                  <button type="submit">Invite</button>
                </form>
                <button className="danger" onClick={() => handleDelete(team._id)}>
                  Delete team
                </button>
              </>
            )}
          </div>
        )
      })}
    </div>
  )
}

export default TeamManagement
