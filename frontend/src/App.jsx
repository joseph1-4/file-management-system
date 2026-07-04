import { useContext, useState } from 'react'
import { FiSettings, FiLogOut, FiUploadCloud, FiShield, FiZap, FiCheckCircle } from 'react-icons/fi'
import { AuthContext, AuthProvider } from './context/AuthContext'
import Login from './components/Login'
import FileUpload from './components/FileUpload'
import FileList from './components/FileList'
import Config from './components/Config'
import './App.css'

function Dashboard() {
  const { user, logout } = useContext(AuthContext)
  const [configOpen, setConfigOpen] = useState(false)
  const [refreshTrigger, setRefreshTrigger] = useState(0)

  const handleUploadSuccess = () => {
    setRefreshTrigger(prev => prev + 1)
  }

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-white/10 bg-slate-900/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 py-5 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-400">Secure file workspace</p>
            <h1 className="text-2xl font-bold">File Management System</h1>
            <p className="text-sm text-slate-400">Welcome back, <span className="font-semibold text-white">{user?.username}</span></p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setConfigOpen(true)}
              className="bg-slate-800 text-white px-4 py-2 rounded-lg hover:bg-slate-700 transition flex items-center gap-2"
            >
              <FiSettings size={18} />
              Settings
            </button>
            <button
              onClick={logout}
              className="bg-rose-600 text-white px-4 py-2 rounded-lg hover:bg-rose-700 transition flex items-center gap-2"
            >
              <FiLogOut size={18} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8 space-y-6">
        <section className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-cyan-500/10 via-slate-900 to-slate-900 p-6 shadow-2xl shadow-cyan-500/10">
            <div className="flex items-center gap-2 text-cyan-400 mb-3">
              <FiUploadCloud size={20} />
              <span className="font-semibold">Fast, secure uploads</span>
            </div>
            <h2 className="text-2xl font-semibold mb-2">Organize every document in one polished workspace.</h2>
            <p className="text-slate-400 max-w-xl">Upload files, track them instantly, and keep your shared archive tidy with a modern experience built for speed and clarity.</p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl">
            <div className="flex items-center gap-3 mb-4">
              <FiShield className="text-emerald-400" size={22} />
              <h3 className="text-lg font-semibold">Why teams love it</h3>
            </div>
            <ul className="space-y-3 text-sm text-slate-400">
              <li className="flex gap-2"><FiCheckCircle className="mt-0.5 text-emerald-400" />Protected access with API-key based requests</li>
              <li className="flex gap-2"><FiZap className="mt-0.5 text-cyan-400" />Instant file refresh after every upload</li>
              <li className="flex gap-2"><FiCheckCircle className="mt-0.5 text-emerald-400" />Clean management for downloads and deletion</li>
            </ul>
          </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-[0.95fr_1.35fr] gap-6">
          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Upload Files</h2>
            <FileUpload onUploadSuccess={handleUploadSuccess} />
          </div>

          <div className="rounded-2xl border border-white/10 bg-slate-900/70 p-6 shadow-xl">
            <h2 className="text-xl font-semibold mb-4">Your Files</h2>
            <FileList refreshTrigger={refreshTrigger} />
          </div>
        </div>
      </main>

      <Config isOpen={configOpen} onClose={() => setConfigOpen(false)} />
    </div>
  )
}

function AppContent() {
  const { user, loading } = useContext(AuthContext)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-950 text-slate-100">
        <div className="text-slate-300 text-lg">Loading workspace...</div>
      </div>
    )
  }

  if (!user) {
    return <Login onLoginSuccess={() => {}} />
  }

  return <Dashboard />
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}

export default App
