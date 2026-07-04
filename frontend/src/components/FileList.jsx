import { useState, useEffect } from 'react'
import { FiDownload, FiRefreshCw, FiTrash2, FiFileText, FiImage, FiArchive } from 'react-icons/fi'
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

  const getFileIcon = (mimeType = '') => {
    if (mimeType.startsWith('image/')) return <FiImage className="text-cyan-400" size={18} />
    if (mimeType.includes('pdf')) return <FiFileText className="text-rose-400" size={18} />
    if (mimeType.includes('zip') || mimeType.includes('archive')) return <FiArchive className="text-amber-400" size={18} />
    return <FiFileText className="text-slate-400" size={18} />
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

  if (loading) return <div className="text-center text-slate-400 py-6">Loading files...</div>
  if (error) return <div className="text-center text-rose-400 py-6">{error}</div>
  if (files.length === 0) {
    return (
      <div className="text-center text-slate-400 py-8">
        <p className="mb-3">No files uploaded yet</p>
        <button onClick={fetchFiles} className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-2">
          <FiRefreshCw size={16} />
          Refresh
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm text-slate-400">{files.length} file{files.length === 1 ? '' : 's'}</p>
        <button onClick={fetchFiles} className="text-cyan-400 hover:text-cyan-300 inline-flex items-center gap-2 text-sm">
          <FiRefreshCw size={16} />
          Refresh
        </button>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-left text-slate-300">
          <thead className="bg-slate-800/80 text-slate-400">
            <tr>
              <th className="px-3 py-2">File</th>
              <th className="px-3 py-2">Size</th>
              <th className="px-3 py-2">Type</th>
              <th className="px-3 py-2">Uploaded</th>
              <th className="px-3 py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {files.map(file => (
              <tr key={file.id} className="border-b border-white/10 hover:bg-slate-800/50">
                <td className="px-3 py-3 font-medium text-white">
                  <div className="flex items-center gap-2">
                    {getFileIcon(file.mime_type)}
                    <span>{file.original_name || file.filename}</span>
                  </div>
                </td>
                <td className="px-3 py-3">{formatBytes(Number(file.file_size))}</td>
                <td className="px-3 py-3 text-xs text-slate-400">{file.mime_type}</td>
                <td className="px-3 py-3 text-xs text-slate-400">{new Date(file.created_at).toLocaleString()}</td>
                <td className="px-3 py-3 flex gap-2">
                  <button
                    onClick={() => handleDownload(file)}
                    className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 p-2 text-cyan-300 hover:bg-cyan-500/20"
                    title="Download"
                  >
                    <FiDownload size={16} />
                  </button>
                  <button
                    onClick={() => handleDelete(file.id)}
                    className="rounded-lg border border-rose-500/40 bg-rose-500/10 p-2 text-rose-300 hover:bg-rose-500/20"
                    title="Delete"
                  >
                    <FiTrash2 size={16} />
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
