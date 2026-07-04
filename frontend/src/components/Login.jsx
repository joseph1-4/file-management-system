import { useState, useContext } from 'react'
import { FiLogIn, FiShield, FiUploadCloud } from 'react-icons/fi'
import { AuthContext } from '../context/AuthContext'
import axios from 'axios'

export default function Login({ onLoginSuccess }) {
  const { login } = useContext(AuthContext)
  const [username, setUsername] = useState('admin')
  const [password, setPassword] = useState('')
  const [error, setError] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError(null)
    setLoading(true)

    try {
      const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || '/'
      const response = await axios.post(`${apiBaseUrl}login`, {
        username: username.trim(),
        password: password.trim()
      })

      const { api_key, ...userData } = response.data
      login(userData, api_key)
      onLoginSuccess()
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(34,211,238,0.18),_transparent_45%),linear-gradient(135deg,_#020617,_#111827)] text-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-5xl grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-cyan-500/20 bg-slate-900/80 p-8 shadow-2xl shadow-cyan-500/10">
          <div className="flex items-center gap-3 mb-4 text-cyan-400">
            <FiUploadCloud size={24} />
            <span className="font-semibold uppercase tracking-[0.25em] text-sm">Modern file hub</span>
          </div>
          <h1 className="text-3xl font-bold mb-3">Store, review, and share files with confidence.</h1>
          <p className="text-slate-400 mb-6">A polished workspace for securely uploading documents and keeping every file within reach.</p>
          <div className="space-y-3 text-sm text-slate-300">
            <div className="flex items-center gap-2"><FiShield className="text-emerald-400" /> Secure API-key access</div>
            <div className="flex items-center gap-2"><FiShield className="text-emerald-400" /> Fast drag-and-drop uploads</div>
            <div className="flex items-center gap-2"><FiShield className="text-emerald-400" /> Clean download and delete actions</div>
          </div>
        </div>

        <div className="bg-white/95 text-slate-900 rounded-3xl shadow-2xl p-8">
          <div className="flex items-center justify-center mb-6">
            <FiLogIn className="text-3xl text-cyan-600 mr-3" />
            <h2 className="text-2xl font-bold">Welcome back</h2>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Username</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
                disabled={loading}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-500"
                required
                disabled={loading}
              />
            </div>

            {error && (
              <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-600 text-white py-2.5 rounded-lg hover:bg-cyan-700 transition font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        </div>
      </div>
    </div>
  )
}
