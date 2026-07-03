import { createContext, useState, useEffect } from 'react'

export const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [apiKey, setApiKey] = useState(null)
  const [loading, setLoading] = useState(true)

  // Load from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem('user')
    const storedKey = localStorage.getItem('apiKey')
    if (stored && storedKey) {
      try {
        setUser(JSON.parse(stored))
        setApiKey(storedKey)
      } catch (e) {
        console.error('Failed to restore session', e)
      }
    }
    setLoading(false)
  }, [])

  const login = (userData, key) => {
    setUser(userData)
    setApiKey(key)
    localStorage.setItem('user', JSON.stringify(userData))
    localStorage.setItem('apiKey', key)
  }

  const logout = () => {
    setUser(null)
    setApiKey(null)
    localStorage.removeItem('user')
    localStorage.removeItem('apiKey')
  }

  return (
    <AuthContext.Provider value={{ user, apiKey, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  )
}
