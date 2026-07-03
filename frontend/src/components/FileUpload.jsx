import { useState } from 'react'
import { FiUpload } from 'react-icons/fi'
import { uploadFile } from '../api/fileService'

export default function FileUpload({ onUploadSuccess }) {
  const [isDragging, setIsDragging] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [error, setError] = useState(null)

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
    setIsUploading(true)
    try {
      await Promise.all(files.map(file => uploadFile(file)))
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
      className={`p-8 border-2 border-dashed rounded-lg text-center cursor-pointer transition ${
        isDragging
          ? 'border-blue-500 bg-blue-50'
          : 'border-gray-300 bg-gray-50 hover:border-blue-400'
      }`}
    >
      <FiUpload className="mx-auto mb-2 text-4xl text-gray-400" />
      <p className="text-gray-600 mb-2">Drag files here, or choose files to upload</p>
      <input
        type="file"
        multiple
        onChange={handleFileInput}
        className="hidden"
        id="file-input"
        disabled={isUploading}
      />
      <label htmlFor="file-input" className="text-blue-600 hover:underline cursor-pointer">
        {isUploading ? 'Uploading...' : 'Select files'}
      </label>
      {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
    </div>
  )
}
