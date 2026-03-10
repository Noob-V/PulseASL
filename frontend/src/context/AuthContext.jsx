import { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const stored = localStorage.getItem('asl_user')
    if (stored) {
      try {
        const parsed = JSON.parse(stored)
        setUser(parsed)
        axios.defaults.headers.common['Authorization'] = `Bearer ${parsed.token}`
      } catch { localStorage.removeItem('asl_user') }
    }
    setLoading(false)
  }, [])

  const login = async (email, password) => {
    const res = await axios.post('/api/auth/login', { email, password })
    const { token, user: profile } = res.data
    const userData = { token, ...profile }
    setUser(userData)
    localStorage.setItem('asl_user', JSON.stringify(userData))
    axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
    return userData
  }

  const register = async (formData) => {
    const res = await axios.post('/api/auth/register', formData)
    return res.data
  }

  const logout = () => {
    setUser(null)
    localStorage.removeItem('asl_user')
    delete axios.defaults.headers.common['Authorization']
  }

  const updateUser = (updatedProfile) => {
    const userData = { ...user, ...updatedProfile }
    setUser(userData)
    localStorage.setItem('asl_user', JSON.stringify(userData))
  }

  return (
    <AuthContext.Provider value={{ user, login, register, logout, updateUser, loading }}>
      {children}
    </AuthContext.Provider>
  )
}

export default function useAuth() {
  return useContext(AuthContext)
}
