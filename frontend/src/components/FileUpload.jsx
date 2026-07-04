import { useState } from 'react'
import { FiUpload, FiCheckCircle } from 'react-icons/fi'
import { uploadFile } from '../api/fileService'

export default function FileUpload({ onUploadSuccess }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState(null)
  const [successMessage, setSuccessMessage] = useState(null)

  const handleDragOver = (e) => {
    e.preventDefault()
    setIsDragging(true)
  }

  const handleDragLeave = () => {
    setIsDragging(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setIsDragging(false)
    const files = Array.from(e.dataTransfer.files)
    handleUpload(files)
  }

  const handleFileInput = (e) => {
    const files = Array.from(e.target.files)
    handleUpload(files)
    e.target.value = ''
  }

  const handleUpload = async (files) => {
    if (!files.length) return

    setError(null)
    setSuccessMessage(null)
    setIsUploading(true)
    try {
      await Promise.all(files.map(file => uploadFile(file)))
      setSuccessMessage(`${files.length} file${files.length > 1 ? 's' : ''} uploaded successfully.`)
      onUploadSuccess()
    } catch (err) {
      setError(err.response?.data?.error || 'Upload failed')
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={`p-8 border-2 border-dashed rounded-2xl text-center cursor-pointer transition ${
        isDragging
          ? 'border-cyan-400 bg-cyan-500/10'
          : 'border-slate-700 bg-slate-800/70 hover:border-cyan-400 hover:bg-slate-800'
      }`}
    >
      <FiUpload className="mx-auto mb-3 text-4xl text-cyan-400" />
      <p className="text-slate-200 font-medium mb-2">Drag files here, or choose files to upload</p>
      <p className="text-sm text-slate-400 mb-4">PDFs, images, and text documents are supported.</p>
      <input
        type="file"
        multiple
        onChange={handleFileInput}
        className="hidden"
        id="file-input"
        disabled={isUploading}
      />
      <label htmlFor="file-input" className="inline-flex items-center justify-center rounded-lg bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-cyan-400 cursor-pointer">
        {isUploading ? 'Uploading...' : 'Select files'}
      </label>
      {error && <p className="text-rose-400 mt-3 text-sm">{error}</p>}
      {successMessage && <p className="text-emerald-400 mt-3 text-sm flex items-center justify-center gap-2"><FiCheckCircle />{successMessage}</p>}
    </div>
  )
}
