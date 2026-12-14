import { useEffect, useMemo, useState } from 'react'
import {
  checkHealth,
  createTask,
  deleteTask,
  extractErrorMessage,
  fetchTasks,
  updateTask,
} from './api/tasks'
import Navbar from './components/Navbar'
import TaskItem from './components/TaskItem'
import './App.css'

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'active', label: 'Active' },
  { key: 'completed', label: 'Completed' },
]

function TaskGroup({ title, badgeCount, tasks, busyTaskId, onToggle, onUpdate, onDelete }) {
  if (tasks.length === 0) return null

  return (
    <section className="task-group" aria-label={title}>
      <div className="task-group-header">
        <h2 className="task-group-title">{title}</h2>
        <span className="task-group-count">{badgeCount}</span>
      </div>
      <ul className="task-list">
        {tasks.map((task) => (
          <TaskItem
            key={task.id}
            task={task}
            busy={busyTaskId === task.id}
            onToggle={onToggle}
            onUpdate={onUpdate}
            onDelete={onDelete}
          />
        ))}
      </ul>
    </section>
  )
}

function App() {
  const [tasks, setTasks] = useState([])
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [filter, setFilter] = useState('all')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [busyTaskId, setBusyTaskId] = useState(null)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [healthStatus, setHealthStatus] = useState('checking')

  useEffect(() => {
    let active = true

    async function loadInitialData() {
      setLoading(true)
      setError('')
      try {
        const data = await fetchTasks()
        if (active) {
          setTasks(Array.isArray(data) ? data : [])
          setHealthStatus('ok')
        }
      } catch (err) {
        if (active) {
          setError(extractErrorMessage(err, 'Failed to load tasks.'))
          setHealthStatus('error')
        }
      } finally {
        if (active) {
          setLoading(false)
        }
      }

      try {
        await checkHealth()
        if (active) setHealthStatus('ok')
      } catch {
        if (active) setHealthStatus('error')
      }
    }

    loadInitialData()
    return () => {
      active = false
    }
  }, [])

  const { activeTasks, completedTasks, counts, completionPercent } = useMemo(() => {
    const activeList = tasks.filter((task) => !task.is_completed)
    const completedList = tasks.filter((task) => task.is_completed)
    const total = tasks.length
    const percent = total === 0 ? 0 : Math.round((completedList.length / total) * 100)

    return {
      activeTasks: activeList,
      completedTasks: completedList,
      counts: {
        all: total,
        active: activeList.length,
        completed: completedList.length,
      },
      completionPercent: percent,
    }
  }, [tasks])

  const filteredTasks = useMemo(() => {
    if (filter === 'active') return activeTasks
    if (filter === 'completed') return completedTasks
    return tasks
  }, [filter, tasks, activeTasks, completedTasks])

  const handleAddTask = async (event) => {
    event.preventDefault()
    const trimmedTitle = title.trim()
    if (!trimmedTitle) {
      setFormError('Task title cannot be empty.')
      return
    }

    setSubmitting(true)
    setFormError('')
    setError('')
    try {
      const created = await createTask({
        title: trimmedTitle,
        description: description.trim(),
      })
      setTasks((prev) => [created, ...prev])
      setTitle('')
      setDescription('')
      setHealthStatus('ok')
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to create task.'))
    } finally {
      setSubmitting(false)
    }
  }

  const handleToggleTask = async (task) => {
    setBusyTaskId(task.id)
    setError('')
    try {
      const updated = await updateTask(task.id, {
        title: task.title,
        description: task.description || '',
        is_completed: !task.is_completed,
      })
      setTasks((prev) => prev.map((item) => (item.id === task.id ? updated : item)))
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task.'))
    } finally {
      setBusyTaskId(null)
    }
  }

  const handleUpdateTask = async (id, payload) => {
    setBusyTaskId(id)
    setError('')
    try {
      const updated = await updateTask(id, payload)
      setTasks((prev) => prev.map((item) => (item.id === id ? updated : item)))
      return true
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to update task.'))
      return false
    } finally {
      setBusyTaskId(null)
    }
  }

  const handleDeleteTask = async (id) => {
    setBusyTaskId(id)
    setError('')
    try {
      await deleteTask(id)
      setTasks((prev) => prev.filter((item) => item.id !== id))
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to delete task.'))
    } finally {
      setBusyTaskId(null)
    }
  }

  const emptyMessage =
    filter === 'active'
      ? 'All caught up! No active tasks remaining.'
      : filter === 'completed'
        ? 'No completed tasks yet.'
        : 'No tasks yet. Add your first task above!'

  return (
    <div className="page-wrapper">
      <Navbar counts={counts} healthStatus={healthStatus} />

      <main className="app-shell">
        <section className="composer-card" aria-label="Create a task">
          <div className="section-heading">
            <h1>My Tasks</h1>
            <p className="subtitle">Plan, track, and organize your work in one place.</p>
          </div>

          <form className="task-form" onSubmit={handleAddTask} noValidate>
            <div className="task-form-inputs">
              <label className="sr-only" htmlFor="new-task-title">
                Task title
              </label>
              <input
                id="new-task-title"
                type="text"
                className="input"
                placeholder="Add a new task..."
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value)
                  if (formError) setFormError('')
                }}
                maxLength={200}
                disabled={submitting}
              />
              <label className="sr-only" htmlFor="new-task-description">
                Task description
              </label>
              <input
                id="new-task-description"
                type="text"
                className="input input--secondary"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                disabled={submitting}
              />
            </div>
            <button type="submit" className="btn btn--primary btn--add" disabled={submitting}>
              {submitting ? 'Adding...' : 'Add Task'}
            </button>
          </form>

          {formError && (
            <p className="field-error" role="alert">
              {formError}
            </p>
          )}

          {error && (
            <div className="alert-error" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="alert-dismiss"
                onClick={() => setError('')}
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}
        </section>

        <section className="tasks-card" aria-label="Task list">
          <div className="tasks-toolbar">
            <div className="filter-bar" role="group" aria-label="Filter tasks">
              {FILTERS.map((item) => (
                <button
                  key={item.key}
                  type="button"
                  className={`filter-btn ${filter === item.key ? 'filter-btn--active' : ''}`}
                  onClick={() => setFilter(item.key)}
                  aria-pressed={filter === item.key}
                >
                  {item.label} <span className="filter-count">{counts[item.key]}</span>
                </button>
              ))}
            </div>

            <div className="progress-summary" aria-label="Completion progress">
              <div className="progress-text">
                <span>
                  {counts.completed} of {counts.all} completed
                </span>
                <span>{completionPercent}%</span>
              </div>
              <div className="progress-track" role="progressbar" aria-valuenow={completionPercent} aria-valuemin={0} aria-valuemax={100}>
                <div
                  className="progress-fill"
                  style={{ width: `${completionPercent}%` }}
                />
              </div>
            </div>
          </div>

          {loading ? (
            <div className="status-state" role="status">
              Loading tasks...
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="status-state status-state--empty">
              <p>{emptyMessage}</p>
            </div>
          ) : filter === 'all' ? (
            <div className="task-groups">
              <TaskGroup
                title="Active Tasks"
                badgeCount={activeTasks.length}
                tasks={activeTasks}
                busyTaskId={busyTaskId}
                onToggle={handleToggleTask}
                onUpdate={handleUpdateTask}
                onDelete={handleDeleteTask}
              />
              <TaskGroup
                title="Completed Tasks"
                badgeCount={completedTasks.length}
                tasks={completedTasks}
                busyTaskId={busyTaskId}
                onToggle={handleToggleTask}
                onUpdate={handleUpdateTask}
                onDelete={handleDeleteTask}
              />
            </div>
          ) : (
            <TaskGroup
              title={filter === 'active' ? 'Active Tasks' : 'Completed Tasks'}
              badgeCount={filteredTasks.length}
              tasks={filteredTasks}
              busyTaskId={busyTaskId}
              onToggle={handleToggleTask}
              onUpdate={handleUpdateTask}
              onDelete={handleDeleteTask}
            />
          )}
        </section>
      </main>
    </div>
  )
}

export default App
