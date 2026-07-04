import axios from 'axios'

const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/'

const api = axios.create({
  baseURL: apiBaseUrl,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add API key to requests dynamically
api.interceptors.request.use((config) => {
  const apiKey = localStorage.getItem('apiKey')
  if (apiKey) {
    config.headers['X-API-Key'] = apiKey
  }
  return config
})

export const uploadFile = (file) => {
  const formData = new FormData()
  formData.append('file', file)
  return api.post('files', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const listFiles = (limit = 100, offset = 0) => {
  return api.get(`files?limit=${limit}&offset=${offset}`)
}

export const downloadFile = (fileId) => {
  return api.get(`files/${fileId}`, { responseType: 'blob' })
}

export const deleteFile = (fileId) => {
  return api.delete(`files/${fileId}`)
}

export default api
