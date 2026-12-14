import { useState } from 'react'

function formatTimestamp(isoString) {
  if (!isoString) return ''
  const date = new Date(isoString)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })
}

export default function TaskItem({ task, busy, onToggle, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(task.title)
  const [editDescription, setEditDescription] = useState(task.description || '')
  const [validationError, setValidationError] = useState('')

  const startEditing = () => {
    setEditTitle(task.title)
    setEditDescription(task.description || '')
    setValidationError('')
    setIsEditing(true)
  }

  const cancelEditing = () => {
    setValidationError('')
    setIsEditing(false)
  }

  const handleSave = async (event) => {
    event.preventDefault()
    const trimmedTitle = editTitle.trim()
    if (!trimmedTitle) {
      setValidationError('Task title cannot be empty.')
      return
    }

    const updated = await onUpdate(task.id, {
      title: trimmedTitle,
      description: editDescription,
      is_completed: task.is_completed,
    })

    if (updated) {
      setIsEditing(false)
      setValidationError('')
    }
  }

  if (isEditing) {
    return (
      <li className="task-item task-item--editing">
        <form className="task-edit-form" onSubmit={handleSave}>
          <div className="task-edit-fields">
            <label className="field-label" htmlFor={`edit-title-${task.id}`}>
              Title
            </label>
            <input
              id={`edit-title-${task.id}`}
              type="text"
              className="input"
              value={editTitle}
              onChange={(e) => {
                setEditTitle(e.target.value)
                if (validationError) setValidationError('')
              }}
              onKeyDown={(e) => {
                if (e.key === 'Escape') cancelEditing()
              }}
              maxLength={200}
              placeholder="Task title"
              disabled={busy}
              autoFocus
            />
            <label className="field-label" htmlFor={`edit-desc-${task.id}`}>
              Description
            </label>
            <input
              id={`edit-desc-${task.id}`}
              type="text"
              className="input input--secondary"
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') cancelEditing()
              }}
              placeholder="Description (optional)"
              disabled={busy}
            />
            {validationError && (
              <p className="field-error" role="alert">
                {validationError}
              </p>
            )}
          </div>
          <div className="task-actions">
            <button type="submit" className="btn btn--primary btn--sm" disabled={busy}>
              Save
            </button>
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={cancelEditing}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </form>
      </li>
    )
  }

  const createdLabel = formatTimestamp(task.created_at)

  return (
    <li className={`task-item ${task.is_completed ? 'task-item--completed' : ''}`}>
      <div className="task-main">
        <input
          type="checkbox"
          className="task-checkbox"
          checked={task.is_completed}
          onChange={() => onToggle(task)}
          disabled={busy}
          aria-label={
            task.is_completed
              ? `Mark "${task.title}" as incomplete`
              : `Mark "${task.title}" as complete`
          }
        />
        <div className="task-content">
          <div className="task-title-row">
            <span className="task-title">{task.title}</span>
            <span
              className={`status-pill ${
                task.is_completed ? 'status-pill--done' : 'status-pill--active'
              }`}
            >
              {task.is_completed ? 'Completed' : 'Active'}
            </span>
          </div>
          {task.description && <p className="task-description">{task.description}</p>}
          {createdLabel && <span className="task-meta">Added {createdLabel}</span>}
        </div>
      </div>

      <div className="task-actions">
        <button
          type="button"
          className="btn btn--ghost btn--sm"
          onClick={startEditing}
          disabled={busy}
        >
          <svg
            className="btn-icon"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M13.586 3.586a2 2 0 112.828 2.828l-8.5 8.5L4 16l1.086-3.914 8.5-8.5z"
            />
          </svg>
          Edit
        </button>
        <button
          type="button"
          className="btn btn--danger btn--sm"
          onClick={() => onDelete(task.id)}
          disabled={busy}
        >
          <svg
            className="btn-icon"
            viewBox="0 0 20 20"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M6 7h8m-7 0v8a1 1 0 001 1h4a1 1 0 001-1V7M8 7V5a1 1 0 011-1h2a1 1 0 011 1v2"
            />
          </svg>
          Delete
        </button>
      </div>
    </li>
  )
}
