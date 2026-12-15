
import { useEffect, useState } from 'react'
import './MissionManagement.css'

function MissionManagement({ token }) {
  const [missions, setMissions] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [deadline, setDeadline] = useState('')
  const [priority, setPriority] = useState('Medium')
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)

  const fetchMissions = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/missions', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not load missions')
      setMissions(data)
    } catch (error) {
      setMessage(error.message)
    }
  }

  useEffect(() => {
    if (token) fetchMissions()
  }, [token])

  const resetForm = () => {
    setTitle('')
    setDescription('')
    setDeadline('')
    setPriority('Medium')
    setEditingId(null)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')

    const isEditing = Boolean(editingId)
    const url = isEditing
      ? `http://localhost:3000/api/missions/${editingId}`
      : 'http://localhost:3000/api/missions'

    try {
      const response = await fetch(url, {
        method: isEditing ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ title, description, deadline, priority }),
      })

      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not save mission')

      resetForm()
      setMessage(isEditing ? 'Mission updated successfully!' : 'Mission created successfully!')
      await fetchMissions()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleEdit = (mission) => {
    setEditingId(mission._id)
    setTitle(mission.title || '')
    setDescription(mission.description || '')
    setDeadline(mission.deadline ? new Date(mission.deadline).toISOString().slice(0, 10) : '')
    setPriority(mission.priority || 'Medium')
    setMessage('Editing mission. Update the fields and save.')
  }

  const handleUpdateStatus = async (mission) => {
    const newStatus = mission.status === 'Completed' ? 'Pending' : 'Completed'

    try {
      const response = await fetch(`http://localhost:3000/api/missions/${mission._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not update status')
      setMessage('Mission status updated!')
      await fetchMissions()
    } catch (error) {
      setMessage(error.message)
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this mission?')) return

    try {
      const response = await fetch(`http://localhost:3000/api/missions/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await response.json()
      if (!response.ok) throw new Error(data.message || 'Could not delete mission')

      setMessage('Mission deleted successfully!')
      if (editingId === id) resetForm()
      await fetchMissions()
    } catch (error) {
      setMessage(error.message)
    }
  }

  return (
    <section className="mission-section">
      <h2>Mission Management</h2>
      <p>Create and manage your missions.</p>

      <form onSubmit={handleSubmit} className="mission-form">
        <input
          type="text"
          placeholder="Mission title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />

        <textarea
          placeholder="Mission description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />

        <label>Deadline</label>
        <input
          type="date"
          value={deadline}
          onChange={(e) => setDeadline(e.target.value)}
          required
        />

        <label>Priority</label>
        <select value={priority} onChange={(e) => setPriority(e.target.value)}>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
        </select>

        <button type="submit">
          {editingId ? 'Save Changes' : 'Create Mission'}
        </button>

        {editingId && (
          <button type="button" onClick={resetForm}>
            Cancel Edit
          </button>
        )}
      </form>

      {message && <p className="mission-message">{message}</p>}

      <div className="mission-list">
        <h3>My Missions</h3>

        {missions.length === 0 ? (
          <p>No missions yet.</p>
        ) : (
          missions.map((mission) => (
            <div className="mission-card" key={mission._id}>
              <h3>{mission.title}</h3>
              <p>{mission.description}</p>
              <p>Deadline: {mission.deadline ? new Date(mission.deadline).toLocaleDateString() : 'Not set'}</p>
              <p>Priority: {mission.priority}</p>
              <p>Status: {mission.status}</p>

              <button type="button" onClick={() => handleEdit(mission)}>
                Edit
              </button>

              <button type="button" onClick={() => handleUpdateStatus(mission)}>
                {mission.status === 'Completed' ? 'Mark Pending' : 'Mark Completed'}
              </button>

              <button type="button" onClick={() => handleDelete(mission._id)}>
                Delete
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  )
}

export default MissionManagement
