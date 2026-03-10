import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import Navbar from '../components/Navbar'
import useAuth from '../context/AuthContext'

export default function AccessDeniedPage() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)', display: 'flex', flexDirection: 'column' }}>
      <Navbar />

      {/* Soft background blobs */}
      <div style={{
        position: 'fixed', top: '5%', right: '-8%', width: 480, height: 480,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(192,57,43,0.06), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '5%', left: '-5%', width: 380, height: 380,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,106,79,0.06), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
      }} />

      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '100px 24px 60px',
      }}>
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{
            maxWidth: 480, width: '100%', textAlign: 'center',
            background: 'rgba(255,255,255,0.7)',
            border: '1.5px solid rgba(192,57,43,0.18)',
            borderRadius: 24, padding: '52px 40px',
            boxShadow: '0 8px 40px rgba(192,57,43,0.08)',
            backdropFilter: 'blur(12px)',
          }}
        >
          {/* Shield / lock icon */}
          <motion.div
            initial={{ scale: 0.7, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.1, type: 'spring', stiffness: 260 }}
            style={{
              width: 88, height: 88, borderRadius: '50%',
              background: 'linear-gradient(135deg, rgba(192,57,43,0.12), rgba(192,57,43,0.06))',
              border: '1.5px solid rgba(192,57,43,0.25)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              margin: '0 auto 28px',
            }}
          >
            <svg width={40} height={40} viewBox="0 0 24 24" fill="none"
              stroke="#c0392b" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <circle cx="12" cy="15" r="1" fill="#c0392b" stroke="none" />
            </svg>
          </motion.div>

          {/* Error code */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            style={{
              fontFamily: 'var(--mono)', fontSize: '0.78rem', fontWeight: 700,
              letterSpacing: 3, color: 'rgba(192,57,43,0.6)',
              textTransform: 'uppercase', marginBottom: 12,
            }}
          >
            403 · Access Denied
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.25 }}
            style={{
              fontFamily: 'var(--mono)', fontSize: '1.6rem', fontWeight: 800,
              color: 'var(--ink)', margin: '0 0 14px', lineHeight: 1.2,
            }}
          >
            You don't have<br />access to this page.
          </motion.h1>

          {/* Sub-message */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            style={{
              fontFamily: 'var(--font)', fontSize: '0.93rem',
              color: 'var(--dim)', lineHeight: 1.6, margin: '0 0 36px',
            }}
          >
            {user
              ? `You're signed in as ${user.username}, but this area requires admin privileges.`
              : 'This area is restricted to admin accounts. Please log in with an admin account to continue.'}
          </motion.p>

          {/* Divider */}
          <div style={{
            height: 1, background: 'rgba(192,57,43,0.1)', marginBottom: 28,
          }} />

          {/* Action buttons */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.35 }}
            style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}
          >
            {user ? (
              <>
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  onClick={handleLogout}
                  style={{
                    background: 'linear-gradient(135deg, #c0392b, #e74c3c)',
                    color: '#fff', border: 'none', borderRadius: 50,
                    padding: '11px 26px', fontFamily: 'var(--font)',
                    fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(192,57,43,0.35)',
                  }}
                >
                  Log Out
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/dashboard')}
                  style={{
                    background: 'rgba(45,106,79,0.07)', color: '#2d6a4f',
                    border: '1.5px solid rgba(45,106,79,0.25)', borderRadius: 50,
                    padding: '11px 26px', fontFamily: 'var(--font)',
                    fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  Go to Dashboard
                </motion.button>
              </>
            ) : (
              <>
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/login')}
                  style={{
                    background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                    color: '#fff', border: 'none', borderRadius: 50,
                    padding: '11px 26px', fontFamily: 'var(--font)',
                    fontSize: '0.9rem', fontWeight: 700, cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(45,106,79,0.35)',
                  }}
                >
                  Log In
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
                  onClick={() => navigate('/')}
                  style={{
                    background: 'rgba(45,106,79,0.07)', color: '#2d6a4f',
                    border: '1.5px solid rgba(45,106,79,0.25)', borderRadius: 50,
                    padding: '11px 26px', fontFamily: 'var(--font)',
                    fontSize: '0.9rem', fontWeight: 600, cursor: 'pointer',
                  }}
                >
                  Go Home
                </motion.button>
              </>
            )}
          </motion.div>
        </motion.div>
      </div>
    </div>
  )
}
