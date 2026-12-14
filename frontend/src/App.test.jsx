import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import * as tasksApi from './api/tasks'

vi.mock('./api/tasks', () => ({
  fetchTasks: vi.fn(),
  createTask: vi.fn(),
  updateTask: vi.fn(),
  deleteTask: vi.fn(),
  checkHealth: vi.fn(),
  extractErrorMessage: vi.fn((err, fallback) => err?.message || fallback),
}))

describe('App', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    tasksApi.checkHealth.mockResolvedValue({ status: 'ok', database: 'ok' })
  })

  it('loads tasks, validates empty title, adds a task, and filters tasks', async () => {
    tasksApi.fetchTasks.mockResolvedValue([
      { id: 1, title: 'Set up Docker', description: '', is_completed: false },
      { id: 2, title: 'Build Django API', description: 'Done', is_completed: true },
    ])
    tasksApi.createTask.mockResolvedValue({
      id: 3,
      title: 'Write CI pipeline',
      description: 'GitHub Actions',
      is_completed: false,
    })

    render(<App />)

    expect(await screen.findByText('Set up Docker')).toBeInTheDocument()
    expect(screen.getByText('Build Django API')).toBeInTheDocument()

    // Empty title validation
    fireEvent.click(screen.getByRole('button', { name: 'Add Task' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Task title cannot be empty.')
    expect(tasksApi.createTask).not.toHaveBeenCalled()

    // Create a new task
    fireEvent.change(screen.getByPlaceholderText('Add a new task...'), {
      target: { value: 'Write CI pipeline' },
    })
    fireEvent.change(screen.getByPlaceholderText('Description (optional)'), {
      target: { value: 'GitHub Actions' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Add Task' }))

    await waitFor(() => {
      expect(tasksApi.createTask).toHaveBeenCalledWith({
        title: 'Write CI pipeline',
        description: 'GitHub Actions',
      })
    })
    expect(await screen.findByText('Write CI pipeline')).toBeInTheDocument()

    // Filter to Completed
    fireEvent.click(screen.getByRole('button', { name: /Completed/i }))
    expect(screen.getByText('Build Django API')).toBeInTheDocument()
    expect(screen.queryByText('Set up Docker')).not.toBeInTheDocument()
    expect(screen.queryByText('Write CI pipeline')).not.toBeInTheDocument()

    // Filter to Active
    fireEvent.click(screen.getByRole('button', { name: /Active/i }))
    expect(screen.getByText('Set up Docker')).toBeInTheDocument()
    expect(screen.getByText('Write CI pipeline')).toBeInTheDocument()
    expect(screen.queryByText('Build Django API')).not.toBeInTheDocument()
  })
})
