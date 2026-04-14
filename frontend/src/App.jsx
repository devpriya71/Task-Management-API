import { useState, useEffect } from 'react'
import './index.css'

const API_BASE = 'http://127.0.0.1:8000/api/v1'

function App() {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(null)
  
  const [isLogin, setIsLogin] = useState(true)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [tasks, setTasks] = useState([])
  const [newTaskTitle, setNewTaskTitle] = useState('')
  const [newTaskDesc, setNewTaskDesc] = useState('')

  useEffect(() => {
    if (token) {
      fetchUser()
      fetchTasks()
    }
  }, [token])

  const fetchUser = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setUser(data)
      } else {
        handleLogout()
      }
    } catch (err) {
      console.error(err)
    }
  }

  const fetchTasks = async () => {
    try {
      const res = await fetch(`${API_BASE}/tasks/`, {
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        const data = await res.json()
        setTasks(data)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleAuth = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess('')
    
    if (isLogin) {
      try {
        const formData = new URLSearchParams()
        formData.append('username', username)
        formData.append('password', password)

        const res = await fetch(`${API_BASE}/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formData
        })
        
        const data = await res.json()
        if (res.ok) {
          localStorage.setItem('token', data.access_token)
          setToken(data.access_token)
          setSuccess('Logged in successfully!')
        } else {
          setError(data.detail || 'Login failed')
        }
      } catch (err) {
        setError('Network error - Is backend running on port 8000?')
      }
    } else {
      try {
        const res = await fetch(`${API_BASE}/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        })
        const data = await res.json()
        if (res.ok) {
          setSuccess('Registered successfully! You can now log in.')
          setIsLogin(true)
        } else {
          if (Array.isArray(data.detail)) {
              setError(data.detail[0].msg)
          } else {
              setError(data.detail || 'Registration failed')
          }
        }
      } catch (err) {
        setError('Network error - Is backend running on port 8000?')
      }
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('token')
    setToken(null)
    setUser(null)
    setTasks([])
    setUsername('')
    setPassword('')
  }

  const handleCreateTask = async (e) => {
    e.preventDefault()
    if (!newTaskTitle) return

    try {
      const res = await fetch(`${API_BASE}/tasks/`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ title: newTaskTitle, description: newTaskDesc, completed: false })
      })
      if (res.ok) {
        setNewTaskTitle('')
        setNewTaskDesc('')
        fetchTasks()
        setSuccess('Task created!')
        setTimeout(() => setSuccess(''), 3000)
      }
    } catch (err) {
      setError('Failed to create task')
    }
  }

  const handleToggleTask = async (task) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${task.id}`, {
        method: 'PATCH',
        headers: { 
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}` 
        },
        body: JSON.stringify({ completed: !task.completed })
      })
      if (res.ok) {
        fetchTasks()
      } else {
          const data = await res.json()
          setError(data.detail || "Not authorized to update this task")
          setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      console.error(err)
    }
  }

  const handleDeleteTask = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/tasks/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` }
      })
      if (res.ok) {
        fetchTasks()
        setSuccess('Task deleted!')
        setTimeout(() => setSuccess(''), 3000)
      } else {
          setError("Not authorized to delete this task")
          setTimeout(() => setError(''), 3000)
      }
    } catch (err) {
      console.error(err)
    }
  }

  if (!token) {
    return (
      <div className="container">
        <div className="card" style={{ maxWidth: '400px', margin: '4rem auto' }}>
          <h1>{isLogin ? 'Login' : 'Register'}</h1>
          <p className="text-center" style={{fontSize: '0.875rem'}}>Note: The first user registered becomes an Admin.</p>
          {error && <div className="error-message">{error}</div>}
          {success && <div className="success-message">{success}</div>}
          <form onSubmit={handleAuth}>
            <input 
              type="text" 
              placeholder="Username" 
              value={username} 
              onChange={e => setUsername(e.target.value)} 
              required 
            />
            <input 
              type="password" 
              placeholder="Password" 
              value={password} 
              onChange={e => setPassword(e.target.value)} 
              required 
            />
            <button type="submit" className="w-full mb-4">
              {isLogin ? 'Sign In' : 'Sign Up'}
            </button>
          </form>
          <p className="text-center" style={{ fontSize: '0.875rem' }}>
            {isLogin ? "Don't have an account? " : "Already have an account? "}
            <span 
              onClick={() => setIsLogin(!isLogin)} 
              style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '500' }}
            >
              {isLogin ? 'Register here' : 'Login here'}
            </span>
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="flex justify-between items-center mb-4">
        <div>
          <h2 style={{ marginBottom: "0.25rem" }}>PrimeTrade Task Management</h2>
          {user && (
            <p style={{ margin: 0 }}>
              Logged in as <strong>{user.username}</strong>{' '}
              <span className={`badge ${user.role === 'admin' ? 'badge-admin' : 'badge-user'}`}>
                {user.role}
              </span>
            </p>
          )}
        </div>
        <button className="outline" onClick={handleLogout}>Logout</button>
      </div>

      {error && <div className="error-message">{error}</div>}
      {success && <div className="success-message">{success}</div>}

      <div className="card mb-4">
        <h3>Create New Task</h3>
        <form onSubmit={handleCreateTask} className="mt-4 flex">
          <div style={{ flex: 1 }}>
            <input 
              type="text" 
              placeholder="Task Title" 
              value={newTaskTitle} 
              onChange={e => setNewTaskTitle(e.target.value)} 
              required 
            />
            <input 
              type="text" 
              placeholder="Description (optional)" 
              value={newTaskDesc} 
              onChange={e => setNewTaskDesc(e.target.value)} 
              style={{ marginBottom: 0 }}
            />
          </div>
          <button type="submit" style={{ height: 'fit-content' }}>Add Task</button>
        </form>
      </div>

      <div className="task-list">
        {tasks.length === 0 ? (
          <p className="text-center mt-4">No tasks found. Create one above!</p>
        ) : (
          tasks.map(task => (
            <div key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
              <div className="task-content">
                <div className="task-title">
                  {task.title}
                  {user?.role === 'admin' && task.owner_id !== user.id && (
                     <span style={{fontSize: '0.75rem', marginLeft: '8px', color: 'var(--warning)'}}>
                        (User #{task.owner_id})
                     </span>
                  )}
                </div>
                {task.description && <p style={{ margin: 0, fontSize: '0.875rem' }}>{task.description}</p>}
              </div>
              <div className="task-actions">
                <button 
                  className={task.completed ? 'outline' : ''} 
                  onClick={() => handleToggleTask(task)}
                >
                  {task.completed ? 'Undo' : 'Complete'}
                </button>
                <button className="danger" onClick={() => handleDeleteTask(task.id)}>
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

export default App
