import { Navigate } from 'react-router-dom'
import useAuth from '../context/AuthContext'

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { user, loading } = useAuth()
  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', background:'var(--bg)' }}>
      <div style={{ width:50, height:50, borderRadius:'50%', border:'3px solid transparent',
                    borderTopColor:'var(--primary)', animation:'spin-slow 0.8s linear infinite' }} />
    </div>
  )
  if (!user) return <Navigate to="/login" replace />
  if (adminOnly && user.role !== 'admin') return <Navigate to="/access-denied" replace />
  return children
}
