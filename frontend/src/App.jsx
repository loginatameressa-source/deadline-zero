
import { useState } from 'react'
import './App.css'
import TaskAssignment from './TaskAssignment'
import TeamManagement from './TeamManagement'
import MissionManagement from './MissionManagement'
import ProgressTracking from './ProgressTracking'
import TaskManagement from "./TaskManagement";

function App() {
  const [isRegister, setIsRegister] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [user, setUser] = useState(null)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setMessage('')
    setLoading(true)

    try {
      const endpoint = isRegister ? 'register' : 'login'

      const response = await fetch(
        `http://localhost:3000/api/auth/${endpoint}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(
            isRegister
              ? { name, email, password }
              : { email, password }
          ),
        }
      )

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.message || 'Something went wrong')
      }

      localStorage.setItem('token', data.token)
      setUser(data.user)
      setMessage(data.message)

    } catch (error) {
      setMessage(error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setUser(null)
    setName('')
    setEmail('')
    setPassword('')
    setMessage('')
  }

  if (user) {
    const token = localStorage.getItem('token')

    return (
      <div className="auth-container">
        <div className="auth-card">
          <h1>DEADLINE ZERO</h1>
          <h2>Welcome, {user.name}!</h2>
          <p>You are successfully logged in.</p>

          <button onClick={handleLogout}>Log Out</button>

          <TaskAssignment token={localStorage.getItem('token')} />
          <TeamManagement token={token} user={user} />
          <MissionManagement token={localStorage.getItem('token')} />
          <TaskManagement token={token} />

          <ProgressTracking token={token} />
        </div>
      </div>
    )
  }

  return (
    <div className="auth-container">
      <div className="auth-card">
        <h1 id="project-name">DEADLINE ZERO</h1>
        <p className="subtitle">Your goals. Your plan. Your progress.</p>

        <h2>{isRegister ? 'Create Account' : 'Welcome Back'}</h2>

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <input
              type="text"
              placeholder="Full Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          )}

          <input
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <button type="submit" disabled={loading}>
            {loading
              ? 'Please wait...'
              : isRegister
                ? 'Create Account'
                : 'Log In'}
          </button>
        </form>

        {message && <p className="message">{message}</p>}

        <p className="switch-text">
          {isRegister
            ? 'Already have an account?'
            : "Don't have an account?"}

          <button
            className="switch-button"
            onClick={() => {
              setIsRegister(!isRegister)
              setMessage('')
            }}
          >
            {isRegister ? 'Log In' : 'Register'}
          </button>
        </p>
      </div>
    </div>
  )
}

export default App
