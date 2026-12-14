import axios from 'axios'

const rawApiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
export const API_BASE_URL = rawApiUrl.replace(/\/+$/, '')

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  const data = error?.response?.data
  if (typeof data === 'string' && data.trim()) {
    return data
  }
  if (data && typeof data === 'object') {
    if (typeof data.detail === 'string') {
      return data.detail
    }
    const firstKey = Object.keys(data)[0]
    if (firstKey) {
      const value = data[firstKey]
      if (Array.isArray(value) && value.length > 0) {
        return String(value[0])
      }
      if (typeof value === 'string') {
        return value
      }
    }
  }
  if (error?.message) {
    return error.message
  }
  return fallback
}

export async function fetchTasks() {
  const response = await apiClient.get('/tasks/')
  return response.data
}

export async function createTask({ title, description = '' }) {
  const response = await apiClient.post('/tasks/', { title, description })
  return response.data
}

export async function updateTask(id, { title, description = '', is_completed }) {
  const response = await apiClient.put(`/tasks/${id}/`, {
    title,
    description,
    is_completed,
  })
  return response.data
}

export async function deleteTask(id) {
  await apiClient.delete(`/tasks/${id}/`)
}

export async function checkHealth() {
  const response = await apiClient.get('/health/')
  return response.data
}
