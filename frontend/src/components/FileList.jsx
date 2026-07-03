import { useState, useEffect } from 'react'
import { FiDownload, FiRefreshCw, FiTrash2 } from 'react-icons/fi'
import { listFiles, downloadFile, deleteFile } from '../api/fileService'

export default function FileList({ refreshTrigger }) {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    fetchFiles()
  }, [refreshTrigger])

  const fetchFiles = async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await listFiles()
      setFiles(response.data.items || [])
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch files')
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async (file) => {
    try {
      const response = await downloadFile(file.id)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', file.original_name || `file-${file.id}`)
      document.body.appendChild(link)
      link.click()
      link.parentNode.removeChild(link)
      window.URL.revokeObjectURL(url)
    } catch (err) {
      alert('Download failed: ' + (err.response?.data?.error || err.message))
    }
  }

  const formatBytes = (bytes) => {
    if (!bytes) return '0 B'
    const units = ['B', 'KB', 'MB', 'GB']
    const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
    return `${(bytes / Math.pow(1024, index)).toFixed(index === 0 ? 0 : 1)} ${units[index]}`
  }

  const handleDelete = async (fileId) => {
    if (!window.confirm('Are you sure you want to delete this file?')) return
    try {
      await deleteFile(fileId)
      setFiles(files.filter(f => f.id !== fileId))
    } catch (err) {
      alert('Delete failed: ' + (err.response?.data?.error || err.message))
    }
  }

  if (loading) return <div className="text-center text-gray-600">Loading files...</div>
  if (error) return <div className="text-center text-red-600">{error}</div>
  if (files.length === 0) {
    return (
      <div className="text-center text-gray-600">
        <p>No files uploaded yet</p>
        <button onClick={fetchFiles} className="mt-3 text-blue-600 hover:text-blue-800 inline-flex items-center gap-2">
          <FiRefreshCw size={16} />
          Refresh
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-gray-500">{files.length} file{files.length === 1 ? '' : 's'}</p>
        <button onClick={fetchFiles} className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-2 text-sm">
          <FiRefreshCw size={16} />
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
      <table className="w-full text-sm text-left text-gray-600">
        <thead className="bg-gray-100 border-b">
          <tr>
            <th className="px-4 py-2">Filename</th>
            <th className="px-4 py-2">Size</th>
            <th className="px-4 py-2">Type</th>
            <th className="px-4 py-2">Uploaded</th>
            <th className="px-4 py-2">Actions</th>
          </tr>
        </thead>
        <tbody>
          {files.map(file => (
            <tr key={file.id} className="border-b hover:bg-gray-50">
              <td className="px-4 py-2 font-medium">{file.original_name || file.filename}</td>
              <td className="px-4 py-2">{formatBytes(Number(file.file_size))}</td>
              <td className="px-4 py-2 text-xs text-gray-500">{file.mime_type}</td>
              <td className="px-4 py-2 text-xs">
                {new Date(file.created_at).toLocaleString()}
              </td>
              <td className="px-4 py-2 flex gap-2">
                <button
                  onClick={() => handleDownload(file)}
                  className="text-blue-600 hover:text-blue-800 p-1"
                  title="Download"
                >
                  <FiDownload size={18} />
                </button>
                <button
                  onClick={() => handleDelete(file.id)}
                  className="text-red-600 hover:text-red-800 p-1"
                  title="Delete"
                >
                  <FiTrash2 size={18} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      </div>
    </div>
  )
}
