import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import useAuth from '../context/AuthContext'
import Navbar from '../components/Navbar'
import { ASLHandSign, ASLCartoonFigure } from '../components/ASLFigures'

/* -- Morphing hand background -- */
function HandGrid() {
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')
  return (
    <div style={{
      position: 'absolute', inset: 0, overflow: 'hidden', opacity: 0.06,
      display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 12,
      padding: 20, pointerEvents: 'none',
    }}>
      {letters.map((l, i) => (
        <motion.div key={l}
          initial={{ opacity: 0 }}
          animate={{ opacity: [0.3, 0.7, 0.3] }}
          transition={{ duration: 4 + i * 0.2, repeat: Infinity, delay: i * 0.15 }}
          style={{ display: 'flex', justifyContent: 'center' }}>
          <ASLHandSign letter={l} size={44} />
        </motion.div>
      ))}
    </div>
  )
}

/* -- Floating SVG icon -- */
function SvgIcon({ d, size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const ICON_MAIL = "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6"
const ICON_LOCK = "M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4"
const ICON_EYE = "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z"
const ICON_EYE_OFF = "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22"
const ICON_ARROW = "M5 12h14 M12 5l7 7-7 7"

export default function LoginPage() {
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd]   = useState(false)
  const [loading, setLoading]   = useState(false)
  const [focused, setFocused]   = useState(null)
  const { login }               = useAuth()
  const navigate                = useNavigate()

  /* cycle through showcase letters */
  const showcase = ['H', 'I']
  const [showIdx, setShowIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setShowIdx(i => (i + 1) % 5), 2400)
    return () => clearInterval(t)
  }, [])
  const demoLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    const emailRe = /^(?!.*\.\.)[a-zA-Z0-9][a-zA-Z0-9._%+\-]{0,62}(?<!\.)@(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/
    if (!email || !password) { toast.error('Please fill in all fields'); return }
    if (!emailRe.test(email.trim())) { toast.error('Please enter a valid email address.'); return }
    setLoading(true)
    try {
      const user = await login(email, password)
      toast.success(`Welcome back, ${user.username}!`)
      navigate(user.role === 'admin' ? '/admin' : '/dashboard')
    } catch (err) {
      if (err?.response?.data?.denied) {
        navigate('/access-denied')
        return
      }
      toast.error(err?.response?.data?.error || 'Invalid credentials')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)', position: 'relative', overflow: 'hidden' }}>
      <Navbar />

      {/* Soft gradient blobs */}
      <div style={{ position: 'fixed', top: '10%', left: '-5%', width: 500, height: 500,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,106,79,0.08), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none' }} />
      <div style={{ position: 'fixed', bottom: '5%', right: '-5%', width: 400, height: 400,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(231,111,81,0.06), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none' }} />

      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', padding: '100px 24px 48px', position: 'relative', zIndex: 1,
      }}>
        <div style={{
          width: '100%', maxWidth: 1060, display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 56, alignItems: 'center',
        }}>
          {/* ------ LEFT: Visual showcase ------ */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{ position: 'relative' }}
          >
            <HandGrid />

            <div style={{ position: 'relative', zIndex: 2, textAlign: 'center' }}>
              {/* Animated character duo */}
              <div style={{ display: 'flex', gap: 20, justifyContent: 'center', marginBottom: 32 }}>
                {showcase.map((l, i) => (
                  <motion.div key={l}
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.5, ease: 'easeInOut' }}>
                    <ASLCartoonFigure letter={l} size={110} animated={false} />
                  </motion.div>
                ))}
              </div>

              <motion.h2
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                style={{
                  fontSize: 'clamp(1.5rem, 3vw, 2rem)', fontWeight: 800,
                  marginBottom: 10, lineHeight: 1.3, color: 'var(--ink)',
                }}
              >
                Welcome back to{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #2d6a4f, #e76f51)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>PulseASL</span>
              </motion.h2>

              <p style={{ color: 'var(--dim)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 360, margin: '0 auto 28px' }}>
                Continue your sign language journey. Your progress, accuracy, and streaks are waiting.
              </p>

              {/* Feature pills */}
              <div style={{ display: 'flex', gap: 8, justifyContent: 'center', flexWrap: 'wrap' }}>
                {['Streak Tracking', 'Per-letter Stats', 'AI Feedback'].map((f, i) => (
                  <motion.span key={f}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 + i * 0.1 }}
                    style={{
                      background: 'rgba(45,106,79,0.07)',
                      border: '1px solid rgba(45,106,79,0.15)',
                      borderRadius: 50, padding: '6px 14px', fontSize: '0.78rem',
                      color: '#2d6a4f', fontWeight: 600,
                    }}>{f}</motion.span>
                ))}
              </div>
            </div>
          </motion.div>

          {/* ------ RIGHT: Login form ------ */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div style={{
              background: 'var(--card)',
              border: '1px solid rgba(45,106,79,0.12)',
              borderRadius: 28,
              padding: '44px 36px',
              boxShadow: '0 20px 60px rgba(26,26,46,0.07), 0 1px 3px rgba(45,106,79,0.08)',
              position: 'relative', overflow: 'hidden',
            }}>
              {/* Top accent line */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 4,
                background: 'linear-gradient(90deg, #2d6a4f, #e76f51, #c9a227)',
                borderRadius: '28px 28px 0 0',
              }} />

              <div style={{ marginBottom: 32 }}>
                <h1 style={{
                  fontSize: '1.65rem', fontWeight: 800, marginBottom: 6,
                  fontFamily: 'var(--mono)', color: 'var(--ink)',
                }}>Sign In</h1>
                <p style={{ color: 'var(--dim)', fontSize: '0.88rem' }}>
                  Don't have an account?{' '}
                  <Link to="/register" style={{ color: '#2d6a4f', fontWeight: 700, textDecoration: 'none' }}>
                    Create one free
                  </Link>
                </p>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>
                {/* Email */}
                <div>
                  <label style={{
                    display: 'block', fontSize: '0.82rem', fontWeight: 600,
                    color: focused === 'email' ? '#2d6a4f' : 'var(--dim)',
                    marginBottom: 8, transition: 'color 0.2s',
                    fontFamily: 'var(--mono)', letterSpacing: 0.5,
                  }}>EMAIL</label>
                  <motion.div
                    animate={{ borderColor: focused === 'email' ? '#2d6a4f' : 'rgba(45,106,79,0.15)' }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '0 16px', borderRadius: 14,
                      border: '1.5px solid rgba(45,106,79,0.15)',
                      background: '#fff',
                      boxShadow: focused === 'email' ? '0 0 0 3px rgba(45,106,79,0.08)' : 'none',
                      transition: 'box-shadow 0.2s',
                    }}>
                    <SvgIcon d={ICON_MAIL} size={18} color={focused === 'email' ? '#2d6a4f' : '#bbb'} />
                    <input
                      type="email" value={email}
                      onChange={e => setEmail(e.target.value)}
                      onFocus={() => setFocused('email')}
                      onBlur={() => setFocused(null)}
                      placeholder="you@example.com"
                      style={{
                        flex: 1, padding: '14px 0', border: 'none', outline: 'none',
                        background: 'transparent', fontSize: '0.92rem',
                        color: 'var(--ink)', fontFamily: 'var(--font)',
                      }}
                    />
                  </motion.div>
                </div>

                {/* Password */}
                <div>
                  <label style={{
                    display: 'block', fontSize: '0.82rem', fontWeight: 600,
                    color: focused === 'pwd' ? '#2d6a4f' : 'var(--dim)',
                    marginBottom: 8, transition: 'color 0.2s',
                    fontFamily: 'var(--mono)', letterSpacing: 0.5,
                  }}>PASSWORD</label>
                  <motion.div
                    animate={{ borderColor: focused === 'pwd' ? '#2d6a4f' : 'rgba(45,106,79,0.15)' }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 12,
                      padding: '0 16px', borderRadius: 14,
                      border: '1.5px solid rgba(45,106,79,0.15)',
                      background: '#fff',
                      boxShadow: focused === 'pwd' ? '0 0 0 3px rgba(45,106,79,0.08)' : 'none',
                      transition: 'box-shadow 0.2s',
                    }}>
                    <SvgIcon d={ICON_LOCK} size={18} color={focused === 'pwd' ? '#2d6a4f' : '#bbb'} />
                    <input
                      type={showPwd ? 'text' : 'password'}
                      value={password}
                      onChange={e => setPassword(e.target.value)}
                      onFocus={() => setFocused('pwd')}
                      onBlur={() => setFocused(null)}
                      placeholder="Enter your password"
                      style={{
                        flex: 1, padding: '14px 0', border: 'none', outline: 'none',
                        background: 'transparent', fontSize: '0.92rem',
                        color: 'var(--ink)', fontFamily: 'var(--font)',
                      }}
                    />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} style={{
                      background: 'none', border: 'none', cursor: 'pointer',
                      padding: 4, display: 'flex', opacity: 0.5,
                    }}>
                      <SvgIcon d={showPwd ? ICON_EYE_OFF : ICON_EYE} size={18} color="var(--dim)" />
                    </button>
                  </motion.div>
                </div>

                {/* Submit */}
                <motion.button
                  type="submit" disabled={loading}
                  whileHover={!loading ? { scale: 1.01, boxShadow: '0 8px 30px rgba(45,106,79,0.25)' } : {}}
                  whileTap={!loading ? { scale: 0.98 } : {}}
                  style={{
                    width: '100%', padding: '15px',
                    background: loading
                      ? 'rgba(45,106,79,0.4)'
                      : 'linear-gradient(135deg, #2d6a4f, #40926a)',
                    border: 'none', borderRadius: 14, color: '#fff',
                    fontSize: '0.95rem', fontWeight: 700,
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontFamily: 'var(--font)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10,
                    transition: 'all 0.3s',
                    marginTop: 4,
                  }}
                >
                  {loading ? (
                    <>
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                        style={{
                          width: 18, height: 18, borderRadius: '50%',
                          border: '2px solid transparent', borderTopColor: '#fff',
                        }}
                      />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In
                      <SvgIcon d={ICON_ARROW} size={18} color="#fff" />
                    </>
                  )}
                </motion.button>
              </form>

              {/* Divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 14, margin: '28px 0' }}>
                <div style={{ flex: 1, height: 1, background: 'rgba(45,106,79,0.08)' }} />
                <span style={{ color: 'var(--dim)', fontSize: '0.78rem', fontFamily: 'var(--mono)' }}>OR</span>
                <div style={{ flex: 1, height: 1, background: 'rgba(45,106,79,0.08)' }} />
              </div>

              <Link to="/learn" style={{ textDecoration: 'none' }}>
                <motion.button whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.98 }}
                  style={{
                    width: '100%', padding: '13px',
                    background: 'rgba(45,106,79,0.04)',
                    border: '1.5px solid rgba(45,106,79,0.15)',
                    borderRadius: 14, color: '#2d6a4f',
                    fontSize: '0.88rem', fontWeight: 600,
                    cursor: 'pointer', fontFamily: 'var(--font)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}>
                  <ASLHandSign letter="L" size={20} />
                  Browse Alphabet Without Account
                </motion.button>
              </Link>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
