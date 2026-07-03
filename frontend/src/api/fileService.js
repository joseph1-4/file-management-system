import axios from 'axios'

const api = axios.create({
  baseURL: '/files',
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
  return api.post('', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  })
}

export const listFiles = (limit = 100, offset = 0) => {
  return api.get(`?limit=${limit}&offset=${offset}`)
}

export const downloadFile = (fileId) => {
  return api.get(`/${fileId}`, { responseType: 'blob' })
}

export const deleteFile = (fileId) => {
  return api.delete(`/${fileId}`)
}

export default api
