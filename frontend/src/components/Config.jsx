import { useContext, useState } from 'react'
import { FiCopy, FiSettings } from 'react-icons/fi'
import { AuthContext } from '../context/AuthContext'

export default function Config({ isOpen, onClose }) {
  const { user, apiKey } = useContext(AuthContext)
  const [copied, setCopied] = useState(false)

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-96 shadow-lg">
        <div className="flex items-center gap-2 mb-4">
          <FiSettings className="text-xl" />
          <h2 className="text-lg font-bold">Settings</h2>
        </div>
        <div className="mb-4 space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Username</label>
            <input
              type="text"
              value={user?.username || ''}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">API Key</label>
            <input
              type="password"
              value={apiKey || ''}
              readOnly
              className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-100 text-gray-600 font-mono text-xs"
            />
            <div className="flex items-center justify-between mt-2">
              <p className="text-xs text-gray-500">Stored in this browser for API requests.</p>
              <button
                onClick={async () => {
                  await navigator.clipboard.writeText(apiKey || '')
                  setCopied(true)
                  setTimeout(() => setCopied(false), 1500)
                }}
                className="text-blue-600 hover:text-blue-800 inline-flex items-center gap-1 text-xs"
              >
                <FiCopy size={14} />
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={onClose}
          className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
        >
          Close
        </button>
      </div>
    </div>
  )
}
