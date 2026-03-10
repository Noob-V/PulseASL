import { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import useAuth from '../context/AuthContext'
import { AvatarSVG } from './Avatars'

const navLinks = [
  { label: 'Home', path: '/' },
  { label: 'About Us', path: '/about' },
  { label: 'Learn Alphabet', path: '/learn' },
]

const getAuthedLinks = (user) => [
  { label: 'Dashboard', path: user?.role === 'admin' ? '/admin' : '/dashboard' },
  { label: 'Practice', path: '/practice' },
  { label: 'Learn', path: '/learn' },
  { label: 'Quiz', path: '/quiz' },
  { label: 'Translate', path: '/translate' },
  { label: 'YouTube → ASL', path: '/youtube' },
]

/* -- PulseASL SVG Logo -- */
function PulseLogo({ size = 34 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="24" cy="24" r="23" fill="#2d6a4f"/>
      {/* Palm */}
      <rect x="16" y="26" width="16" height="11" rx="4" fill="white" opacity="0.95"/>
      {/* Index finger */}
      <rect x="28" y="13" width="5" height="15" rx="2.5" fill="white" opacity="0.95"/>
      {/* Pinky finger */}
      <rect x="15" y="13" width="5" height="15" rx="2.5" fill="white" opacity="0.95"/>
      {/* Thumb */}
      <rect x="9" y="22" width="7" height="5" rx="2.5" fill="white" opacity="0.95"/>
      {/* Middle+ring folded */}
      <rect x="21" y="21" width="6" height="8" rx="2" fill="#2d6a4f" opacity="0.6"/>
      {/* Pulse dot */}
      <circle cx="37" cy="11" r="3.5" fill="#e76f51"/>
    </svg>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const { user, logout } = useAuth()
  const location = useLocation()
  const navigate = useNavigate()

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20)
    window.addEventListener('scroll', handler)
    return () => window.removeEventListener('scroll', handler)
  }, [])

  useEffect(() => setMenuOpen(false), [location.pathname])

  const handleLogout = () => { logout(); navigate('/') }

  const links = user ? getAuthedLinks(user) : navLinks

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.6, ease: 'easeOut' }}
      style={{
        position: 'fixed', top: 0, left: 0, right: 0, zIndex: 1000,
        padding: '0 24px',
        background: scrolled ? 'rgba(245,240,232,0.96)' : 'transparent',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
        borderBottom: scrolled ? '1px solid rgba(45,106,79,0.15)' : 'none',
        boxShadow: scrolled ? '0 2px 12px rgba(26,26,46,0.06)' : 'none',
        transition: 'all 0.4s ease',
      }}
    >
      <nav style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', alignItems: 'center', height: 70 }}>
        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none', flex: 1 }}>
          <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
            <PulseLogo size={36} />
          </motion.div>
          <div style={{ lineHeight: 1.15 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: '1.05rem', fontWeight: 700, color: '#2d6a4f', letterSpacing: '-0.5px' }}>
              Pulse<span style={{ color: '#e76f51' }}>ASL</span>
            </span>
            <div style={{ fontFamily: 'var(--font)', fontSize: '0.6rem', color: 'var(--dim)', fontWeight: 400, letterSpacing: 1 }}>SIGN LANGUAGE</div>
          </div>
        </Link>

        {/* Desktop Links */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }} className="nav-desktop">
          {links.map(link => (
            <NavItem key={link.path} link={link} active={location.pathname === link.path} />
          ))}
          {!user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginLeft: 4 }}>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Link to="/login" style={{
                  color: '#2d6a4f', padding: '8px 20px', borderRadius: 50,
                  fontWeight: 700, fontSize: '0.88rem',
                  border: '1.5px solid rgba(45,106,79,0.35)',
                  fontFamily: 'var(--font)', background: 'transparent',
                }}>Login</Link>
              </motion.div>
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}>
                <Link to="/register" style={{
                  background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                  color: '#fff', padding: '9px 20px', borderRadius: 50,
                  fontWeight: 700, fontSize: '0.88rem',
                  boxShadow: '0 4px 14px rgba(45,106,79,0.35)',
                  fontFamily: 'var(--font)',
                }}>Get Started</Link>
              </motion.div>
            </div>
          )}
          {user && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginLeft: 8 }}>
              <Link to="/profile">
                <motion.div whileHover={{ scale: 1.1 }} style={{
                  width: 38, height: 38, borderRadius: '50%',
                  overflow: 'hidden', cursor: 'pointer',
                  boxShadow: '0 2px 10px rgba(45,106,79,0.35)',
                }}>
                  <AvatarSVG avatarId={user.avatar_id || 1} size={38} />
                </motion.div>
              </Link>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                onClick={handleLogout}
                style={{ background: 'rgba(192,57,43,0.08)', border: '1px solid rgba(192,57,43,0.25)',
                         color: '#c0392b', padding: '7px 16px', borderRadius: 50,
                         cursor: 'pointer', fontFamily: 'var(--font)', fontSize: '0.85rem', fontWeight: 600 }}>
                Logout
              </motion.button>
            </div>
          )}
        </div>

        {/* Mobile Hamburger */}
        <motion.button
          onClick={() => setMenuOpen(!menuOpen)}
          className="hamburger"
          whileTap={{ scale: 0.9 }}
          style={{ display: 'none', background: 'none', border: 'none', cursor: 'pointer',
                   color: 'var(--ink)', fontSize: '1.5rem' }}>
          {menuOpen ? 'x' : '='}
        </motion.button>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            style={{ background: 'rgba(245,240,232,0.98)', borderTop: '1px solid rgba(45,106,79,0.12)',
                     padding: '16px 24px', display: 'flex', flexDirection: 'column', gap: 4 }}>
            {links.map(link => (
              <Link key={link.path} to={link.path} style={{
                padding: '12px 0', color: location.pathname === link.path ? '#2d6a4f' : 'var(--ink)',
                borderBottom: '1px solid rgba(45,106,79,0.08)', fontWeight: 600,
              }}>{link.label}</Link>
            ))}
            {user && (
              <button onClick={handleLogout} style={{
                marginTop: 8, background: 'none', border: '1px solid rgba(192,57,43,0.35)',
                color: '#c0392b', padding: '10px', borderRadius: 8, cursor: 'pointer',
                fontFamily: 'var(--font)', fontWeight: 600 }}>Logout</button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <style>{`
        @media (max-width: 768px) {
          .nav-desktop { display: none !important; }
          .hamburger { display: block !important; }
        }
      `}</style>
    </motion.header>
  )
}

function NavItem({ link, active }) {
  return (
    <Link to={link.path} style={{ position: 'relative', padding: '8px 14px', borderRadius: 50,
                                  color: active ? '#2d6a4f' : 'var(--dim)', fontWeight: active ? 700 : 500,
                                  transition: 'color 0.3s', fontSize: '0.92rem', fontFamily: 'var(--font)' }}
      onMouseEnter={e => { if (!active) e.currentTarget.style.color = 'var(--ink)' }}
      onMouseLeave={e => { if (!active) e.currentTarget.style.color = 'var(--dim)' }}>
      {link.label}
      {active && (
        <motion.span layoutId="nav-active"
          style={{ position: 'absolute', inset: 0, background: 'rgba(45,106,79,0.1)',
                   borderRadius: 50, border: '1px solid rgba(45,106,79,0.22)' }} />
      )}
    </Link>
  )
}
