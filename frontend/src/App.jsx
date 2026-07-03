import { useContext, useState } from 'react'
import { FiSettings, FiLogOut } from 'react-icons/fi'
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
    <div className="min-h-screen bg-gray-100">
      <header className="bg-white shadow">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">File Management System</h1>
            <p className="text-sm text-gray-600">Logged in as: <strong>{user?.username}</strong></p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setConfigOpen(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition flex items-center gap-2"
            >
              <FiSettings size={20} />
              Settings
            </button>
            <button
              onClick={logout}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition flex items-center gap-2"
            >
              <FiLogOut size={20} />
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Upload Section */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Upload Files</h2>
              <FileUpload onUploadSuccess={handleUploadSuccess} />
            </div>
          </div>

          {/* File List Section */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4">Your Files</h2>
              <FileList refreshTrigger={refreshTrigger} />
            </div>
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
      <div className="min-h-screen flex items-center justify-center bg-gray-100">
        <div className="text-gray-600 text-lg">Loading...</div>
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
