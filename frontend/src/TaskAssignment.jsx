import { useEffect, useState } from 'react'

const API_BASE = 'http://localhost:3000/api/tasks'
const STATUSES = ['Unassigned', 'Assigned', 'In Progress', 'Completed']

function TaskAssignment({ token }) {
  const [tasks, setTasks] = useState([])
  const [users, setUsers] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [newAssigneeId, setNewAssigneeId] = useState('')
  const [newStatus, setNewStatus] = useState('Unassigned')
  const [statusMessage, setStatusMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)

  const authHeaders = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  }

  const loadData = async () => {
    setLoading(true)
    try {
      const [tasksRes, usersRes] = await Promise.all([
        fetch(API_BASE, { headers: authHeaders }),
        fetch(`${API_BASE}/users`, { headers: authHeaders }),
      ])

      const tasksData = await tasksRes.json()
      const usersData = await usersRes.json()

      if (!tasksRes.ok) {
        throw new Error(tasksData.message || 'Could not load tasks')
      }
      if (!usersRes.ok) {
        throw new Error(usersData.message || 'Could not load users')
      }

      setTasks(tasksData.tasks || [])
      setUsers(usersData.users || [])
    } catch (err) {
      setStatusMessage(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (token) {
      loadData()
    }
  }, [token])

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!title.trim()) return

    setSubmitting(true)
    setStatusMessage('')
    try {
      const res = await fetch(API_BASE, {
        method: 'POST',
        headers: authHeaders,
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim(),
          assignedTo: newAssigneeId || null,
          assignmentStatus: newAssigneeId && newStatus === 'Unassigned' ? 'Assigned' : newStatus,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Failed to create task')
      }

      setTasks((prev) => [data.task, ...prev])
      setTitle('')
      setDescription('')
      setNewAssigneeId('')
      setNewStatus('Unassigned')
      setStatusMessage(data.message || 'Task created')
    } catch (err) {
      setStatusMessage(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  const handleAssignChange = async (taskId, assigneeId) => {
    setStatusMessage('')
    try {
      const res = await fetch(`${API_BASE}/${taskId}/assign`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          assignedTo: assigneeId || null,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update assignment')
      }

      setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)))
      setStatusMessage(data.message || 'Task assignment updated')
    } catch (err) {
      setStatusMessage(err.message)
    }
  }

  const handleStatusChange = async (taskId, nextStatus) => {
    setStatusMessage('')
    try {
      const res = await fetch(`${API_BASE}/${taskId}/status`, {
        method: 'PATCH',
        headers: authHeaders,
        body: JSON.stringify({
          assignmentStatus: nextStatus,
        }),
      })
      const data = await res.json()
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update status')
      }

      setTasks((prev) => prev.map((t) => (t._id === taskId ? data.task : t)))
      setStatusMessage(data.message || 'Assignment status updated')
    } catch (err) {
      setStatusMessage(err.message)
    }
  }

  return (
    <div className="assignment-section">
      <h2>Task Assignment</h2>
      <p>Assign tasks to team members, change assignees, and update assignment statuses.</p>

      {statusMessage && <p className="message">{statusMessage}</p>}

      <form onSubmit={handleCreateTask} className="assignment-create-form">
        <input
          type="text"
          placeholder="New task title (e.g., Build API docs)"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          required
        />
        <input
          type="text"
          placeholder="Short note (optional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
        <select
          value={newAssigneeId}
          onChange={(e) => setNewAssigneeId(e.target.value)}
        >
          <option value="">Assign to: Unassigned</option>
          {users.map((member) => (
            <option key={member._id} value={member._id}>
              {member.name} ({member.email})
            </option>
          ))}
        </select>
        <select
          value={newStatus}
          onChange={(e) => setNewStatus(e.target.value)}
        >
          {STATUSES.map((st) => (
            <option key={st} value={st}>
              Status: {st}
            </option>
          ))}
        </select>
        <button type="submit" disabled={submitting}>
          {submitting ? 'Saving...' : 'Add & Assign Task'}
        </button>
      </form>

      {loading ? (
        <p>Loading tasks and team members...</p>
      ) : tasks.length === 0 ? (
        <p>No tasks yet. Create one above to test task assignment.</p>
      ) : (
        <div className="assignment-list">
          {tasks.map((task) => (
            <div key={task._id} className="assignment-card">
              <div>
                <strong>{task.title}</strong>
                {task.description && <p>{task.description}</p>}
                <p>
                  Current Assignee:{' '}
                  <strong>
                    {task.assignedTo
                      ? `${task.assignedTo.name} (${task.assignedTo.email})`
                      : 'Unassigned'}
                  </strong>{' '}
                  | Status: <strong>{task.assignmentStatus}</strong>
                </p>
              </div>

              <div className="assignment-controls">
                <label>
                  Assignee:{' '}
                  <select
                    value={task.assignedTo?._id || ''}
                    onChange={(e) => handleAssignChange(task._id, e.target.value)}
                  >
                    <option value="">Unassigned</option>
                    {users.map((member) => (
                      <option key={member._id} value={member._id}>
                        {member.name}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Assignment Status:{' '}
                  <select
                    value={task.assignmentStatus}
                    onChange={(e) => handleStatusChange(task._id, e.target.value)}
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default TaskAssignment