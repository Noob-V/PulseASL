import { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, Legend,
  LineChart, Line, CartesianGrid, Cell,
} from 'recharts'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'

/* --------- tiny SVG icon helper --------------------------------------------------------------------------------------------------------- */
function Ico({ d, size = 20, color = 'currentColor', style }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
      style={style}>
      <path d={d} />
    </svg>
  )
}

const AI = {
  users:    'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 7a4 4 0 100-8 4 4 0 000 8z M23 21v-2a4 4 0 00-3-4 M16 3a4 4 0 010 8',
  file:     'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6',
  target:   'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 18a6 6 0 100-12 6 6 0 000 12z M12 14a2 2 0 100-4 2 2 0 000 4z',
  cpu:      'M9 3v2 M15 3v2 M9 19v2 M15 19v2 M3 9h2 M3 15h2 M19 9h2 M19 15h2 M7 7h10v10H7z',
  chart:    'M18 20V10 M12 20V4 M6 20v-6',
  grid:     'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
  gear:     'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z',
  user:     'M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 7a4 4 0 100-8 4 4 0 000 8z',
  plus:     'M12 5v14 M5 12h14',
  trash:    'M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2',
  x:        'M18 6L6 18 M6 6l12 12',
  check:    'M20 6L9 17l-5-5',
  search:   'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0',
  activity: 'M22 12h-4l-3 9L9 3l-3 9H2',
  clock:    'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 6v6l4 2',
  zap:      'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  award:    'M12 15a6 6 0 100-12 6 6 0 000 12z M8.21 13.89L7 23l5-3 5 3-1.21-9.12',
  chevL:    'M15 18l-6-6 6-6',
  chevR:    'M9 18l6-6-6-6',
  info:     'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 16v-4 M12 8h.01',
  eye:      'M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z',
  pen:      'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7 M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z',
  lock:     'M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4',
}

/* --------- small reusable components ------------------------------------------------------------------------------------------------ */
function StatBox({ icon, value, label, color, sub }) {
  return (
    <motion.div whileHover={{ y: -4 }} style={{
      background: 'var(--card)', border: `1px solid ${color}28`,
      borderRadius: 16, padding: '18px 16px',
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 10, marginBottom: 10,
        background: `${color}16`, display: 'flex',
        alignItems: 'center', justifyContent: 'center',
      }}>
        {icon}
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', fontWeight: 800, color }}>
        {value}
      </div>
      <div style={{ color: 'var(--text2)', fontSize: '0.74rem', marginTop: 2 }}>{label}</div>
      {sub && (
        <div style={{ color, fontSize: '0.68rem', marginTop: 4, opacity: 0.75 }}>{sub}</div>
      )}
    </motion.div>
  )
}

function TabBtn({ label, active, onClick, icon }) {
  return (
    <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }} onClick={onClick}
      style={{
        display: 'flex', alignItems: 'center', gap: 6, padding: '8px 18px',
        borderRadius: 50, cursor: 'pointer', fontFamily: 'var(--font)',
        fontWeight: 600, fontSize: '0.82rem', border: 'none',
        background: active ? 'linear-gradient(135deg,#2d6a4f,#40926a)' : 'var(--card)',
        outline: active ? 'none' : '1px solid rgba(45,106,79,0.2)',
        color: active ? '#fff' : 'var(--text2)',
      }}>
      {icon && <Ico d={icon} size={14} color={active ? '#fff' : 'var(--dim)'} />}
      {label}
    </motion.button>
  )
}

function Badge({ text, color }) {
  return (
    <span style={{
      fontSize: '0.63rem', fontWeight: 700, color,
      background: `${color}18`, padding: '3px 10px',
      borderRadius: 50, whiteSpace: 'nowrap',
    }}>
      {text}
    </span>
  )
}

/* --------- constants / helpers ------------------------------------------------------------------------------------------------------------------ */
const TABS = [
  { id: 'overview',  label: 'Overview',  icon: AI.grid     },
  { id: 'users',     label: 'Users',     icon: AI.users    },
  { id: 'analytics', label: 'Analytics', icon: AI.chart    },
  { id: 'activity',  label: 'Activity',  icon: AI.activity },
]

const MODE_COLOR = {
  practice:  '#10b981',
  quiz:      '#e76f51',
  translate: '#6366f1',
  learn:     '#8b5cf6',
}

const accColor = (acc) => {
  if (acc == null) return 'rgba(45,106,79,0.07)'
  if (acc >= 80) return '#10b981'
  if (acc >= 60) return '#22c55e'
  if (acc >= 40) return '#f59e0b'
  if (acc >= 20) return '#e76f51'
  return '#ef4444'
}

const timeAgo = (iso) => {
  const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
  if (s < 60)    return 'just now'
  if (s < 3600)  return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  return `${Math.floor(s / 86400)}d ago`
}

const fmtDur = (sec) => {
  if (!sec) return 'N/A'
  if (sec < 60) return `${sec}s`
  return `${Math.floor(sec / 60)}m ${sec % 60}s`
}

const cardStyle = {
  background: 'var(--card)',
  border: '1px solid rgba(45,106,79,0.13)',
  borderRadius: 20, padding: '22px',
}

/* --------- custom tooltip for recharts --------------------------------------------------------------------------------------- */
const TipStyle = {
  background: 'var(--card)', border: '1px solid rgba(45,106,79,0.2)',
  borderRadius: 10, fontSize: '0.78rem', color: 'var(--ink)',
}

/* ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------
   MAIN COMPONENT
--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- */
export default function AdminDashboard() {
  /* ------ core data ------ */
  const [activeTab,   setActiveTab  ] = useState('overview')
  const [stats,       setStats      ] = useState(null)
  const [users,       setUsers      ] = useState([])
  const [usersTotal,  setUsersTotal ] = useState(0)
  const [models,      setModels     ] = useState([])
  const [weekly,      setWeekly     ] = useState([])
  const [activity,    setActivity   ] = useState([])
  const [letterStats, setLetterStats] = useState({})
  const [analyticsExtra, setAnalyticsExtra] = useState(null)
  const [loading,     setLoading    ] = useState(true)

  /* ------ users tab state ------ */
  const [search,       setSearch      ] = useState('')
  const [roleFilter,   setRoleFilter  ] = useState('all')
  const [sort,         setSort        ] = useState('newest')
  const [page,         setPage        ] = useState(1)
  const [showAddUser,  setShowAddUser ] = useState(false)
  const [newUser,      setNewUser     ] = useState({ username: '', email: '', password: '', role: 'student' })
  const [formError,    setFormError   ] = useState('')
  const [deleteTarget, setDeleteTarget] = useState(null) // { id, username }

  /* ------ user detail modal ------ */
  const [userDetail,     setUserDetail    ] = useState(null) // { user, data }
  const [detailLoading,  setDetailLoading ] = useState(false)

  /* ------ edit user modal ------ */
  const [editTarget,  setEditTarget ] = useState(null)  // user object being edited
  const [editForm,    setEditForm   ] = useState({ username: '', email: '', password: '', confirmPassword: '' })
  const [editError,   setEditError  ] = useState('')
  const [editSaving,  setEditSaving ] = useState(false)

  const searchTimer = useRef(null)

  /* ------ initial data fetch ------ */
  const fetchAll = useCallback(async () => {
    try {
      const [s, u, m, w, a, l, ax] = await Promise.all([
        axios.get('/api/admin/stats'),
        axios.get('/api/admin/users?sort=newest'),
        axios.get('/api/admin/models'),
        axios.get('/api/admin/weekly'),
        axios.get('/api/admin/activity?limit=30'),
        axios.get('/api/admin/letter-stats'),
        axios.get('/api/admin/analytics'),
      ])
      setStats(s.data)
      setUsers(u.data.users || [])
      setUsersTotal(u.data.total || u.data.users?.length || 0)
      setModels(m.data.models || [])
      setWeekly(w.data.weekly || [])
      setActivity(a.data.activity || [])
      setLetterStats(l.data.letter_stats || {})
      setAnalyticsExtra(ax.data)
    } catch (e) { console.error('Admin fetch error:', e) }
    setLoading(false)
  }, [])

  useEffect(() => { fetchAll() }, [fetchAll])

  /* ------ users: server-side search / filter / sort ------ */
  const fetchUsers = useCallback(async (s = search, r = roleFilter, so = sort, p = 1) => {
    const params = { sort: so, page: p }
    if (s) params.search = s
    if (r !== 'all') params.role = r
    try {
      const res = await axios.get('/api/admin/users', { params })
      setUsers(res.data.users || [])
      setUsersTotal(res.data.total || 0)
      setPage(p)
    } catch (e) { console.error(e) }
  }, [search, roleFilter, sort])

  const handleSearch = (val) => {
    setSearch(val)
    clearTimeout(searchTimer.current)
    searchTimer.current = setTimeout(() => fetchUsers(val, roleFilter, sort, 1), 380)
  }
  const handleRoleFilter = (val) => { setRoleFilter(val); fetchUsers(search, val, sort, 1) }
  const handleSort       = (val) => { setSort(val);        fetchUsers(search, roleFilter, val, 1) }

  /* ------ CRUD handlers ------ */
  const handleDeleteUser = async (uid) => {
    try {
      await axios.delete(`/api/admin/users/${uid}`)
      setUsers(prev => prev.filter(u => u.id !== uid))
      setUsersTotal(t => t - 1)
      setDeleteTarget(null)
      setStats(prev => prev ? { ...prev, total_users: prev.total_users - 1 } : prev)
      toast.success('User deleted successfully')
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to delete user') }
  }

  const handleToggleRole = async (uid, currentRole) => {
    const newRole = currentRole === 'admin' ? 'student' : 'admin'
    try {
      await axios.patch(`/api/admin/users/${uid}/role`, { role: newRole })
      setUsers(prev => prev.map(u => u.id === uid ? { ...u, role: newRole } : u))
      toast.success(`Role changed to ${newRole}`)
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to change role') }
  }

  const handleAddUser = async (e) => {
    e.preventDefault()
    setFormError('')
    if (!newUser.username || !newUser.email || !newUser.password) {
      setFormError('All fields are required'); return
    }
    try {
      const res = await axios.post('/api/admin/users', newUser)
      setUsers(prev => [res.data.user, ...prev])
      setUsersTotal(t => t + 1)
      setStats(prev => prev ? { ...prev, total_users: prev.total_users + 1 } : prev)
      setNewUser({ username: '', email: '', password: '', role: 'student' })
      setShowAddUser(false)
      toast.success(`User "${res.data.user.username}" created`)
    } catch (e) { setFormError(e.response?.data?.error || 'Failed to create user') }
  }

  const handleActivateModel = async (mid) => {
    try {
      await axios.post(`/api/admin/models/${mid}/activate`)
      setModels(prev => prev.map(m => ({ ...m, is_active: m.id === mid })))
      const activated = models.find(m => m.id === mid)
      toast.success(`Model "${activated?.name || 'selected'}" activated`)
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to activate model') }
  }

  const handleDeactivateModel = async (mid) => {
    try {
      await axios.post(`/api/admin/models/${mid}/deactivate`)
      setModels(prev => prev.map(m => m.id === mid ? { ...m, is_active: false } : m))
      const deactivated = models.find(m => m.id === mid)
      toast.success(`Model "${deactivated?.name || 'selected'}" deactivated`)
    } catch (e) { toast.error(e.response?.data?.error || 'Failed to deactivate model') }
  }

  const openEditUser = (user) => {
    setEditTarget(user)
    setEditForm({ username: user.username, email: user.email, password: '', confirmPassword: '' })
    setEditError('')
  }

  const handleEditUser = async (e) => {
    e.preventDefault()
    setEditError('')
    const uname = editForm.username.trim()
    const email = editForm.email.trim()
    if (!uname) {
      setEditError('Username cannot be empty'); return
    }
    if (!email) {
      setEditError('Email cannot be empty'); return
    }
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRe.test(email)) {
      setEditError('Please enter a valid email address'); return
    }
    if (editForm.password && editForm.password !== editForm.confirmPassword) {
      setEditError('Passwords do not match'); return
    }
    if (editForm.password && editForm.password.length < 6) {
      setEditError('Password must be at least 6 characters'); return
    }
    const payload = {}
    if (uname !== editTarget.username) payload.username = uname
    if (email !== editTarget.email)    payload.email    = email
    if (editForm.password)             payload.password = editForm.password
    if (!Object.keys(payload).length) { setEditTarget(null); return }
    setEditSaving(true)
    try {
      const res = await axios.patch(`/api/admin/users/${editTarget.id}`, payload)
      setUsers(prev => prev.map(u => u.id === editTarget.id ? { ...u, ...res.data.user } : u))
      setEditTarget(null)
      toast.success(`User "${res.data.user.username}" updated`)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to update user'
      setEditError(msg)
      toast.error(msg)
    }
    setEditSaving(false)
  }

  const openUserDetail = async (user) => {
    setUserDetail({ user, data: null })
    setDetailLoading(true)
    try {
      const res = await axios.get(`/api/admin/users/${user.id}/stats`)
      setUserDetail({ user, data: res.data })
    } catch (e) { console.error(e) }
    setDetailLoading(false)
  }

  /* ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ */
  /* ---- shared input style ---- */
  const inputSt = {
    width: '100%', padding: '10px 14px', boxSizing: 'border-box',
    borderRadius: 10, border: '1px solid rgba(45,106,79,0.22)',
    background: 'var(--bg)', fontFamily: 'var(--font)', fontSize: '0.85rem',
    outline: 'none', color: 'var(--ink)',
  }

  if (loading) return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '80vh', color: 'var(--text2)' }}>
        Loading admin data---
      </div>
    </div>
  )

  const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />

      {/* ====== EDIT USER MODAL ====== */}
      <AnimatePresence>
        {editTarget && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={e => { if (e.target === e.currentTarget) setEditTarget(null) }}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              zIndex: 1000, padding: '20px',
            }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }} transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              style={{
                background: 'var(--card)', borderRadius: 22,
                border: '1px solid rgba(45,106,79,0.22)',
                padding: '28px', width: '100%', maxWidth: 440,
                boxShadow: '0 24px 60px rgba(0,0,0,0.25)',
              }}>
              {/* Header */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 }}>
                <div>
                  <h2 style={{ fontSize: '1.1rem', fontWeight: 800, margin: 0 }}>Edit User</h2>
                  <p style={{ color: 'var(--text2)', fontSize: '0.75rem', margin: '4px 0 0' }}>@{editTarget.username}</p>
                </div>
                <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                  onClick={() => setEditTarget(null)}
                  style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                            borderRadius: 8, padding: '6px', cursor: 'pointer', display: 'flex' }}>
                  <Ico d={AI.x} size={16} color="#ef4444" />
                </motion.button>
              </div>

              <form onSubmit={handleEditUser} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                {/* Username */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text2)',
                                   textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                    <Ico d={AI.user} size={11} color="var(--dim)" style={{ verticalAlign: 'middle', marginRight: 4 }} />Username
                  </label>
                  <input
                    style={{ ...inputSt, borderColor: !editForm.username.trim() ? 'rgba(239,68,68,0.5)' : 'rgba(45,106,79,0.22)' }}
                    value={editForm.username}
                    onChange={e => setEditForm(p => ({ ...p, username: e.target.value }))}
                    placeholder="Username" autoComplete="off" />
                  {!editForm.username.trim() && (
                    <p style={{ color: '#ef4444', fontSize: '0.7rem', margin: '4px 0 0' }}>Username cannot be empty</p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text2)',
                                   textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                    <Ico d={AI.info} size={11} color="var(--dim)" style={{ verticalAlign: 'middle', marginRight: 4 }} />Email
                  </label>
                  {(() => {
                    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                    const val = editForm.email.trim()
                    const empty = !val
                    const invalid = val && !emailRe.test(val)
                    return (
                      <>
                        <input
                          style={{ ...inputSt, borderColor: (empty || invalid) ? 'rgba(239,68,68,0.5)' : 'rgba(45,106,79,0.22)' }}
                          type="email" value={editForm.email}
                          onChange={e => setEditForm(p => ({ ...p, email: e.target.value }))}
                          placeholder="Email address" autoComplete="off" />
                        {empty && <p style={{ color: '#ef4444', fontSize: '0.7rem', margin: '4px 0 0' }}>Email cannot be empty</p>}
                        {invalid && <p style={{ color: '#ef4444', fontSize: '0.7rem', margin: '4px 0 0' }}>Enter a valid email address</p>}
                      </>
                    )
                  })()}
                </div>

                {/* Divider */}
                <div style={{ borderTop: '1px solid rgba(45,106,79,0.1)', paddingTop: 2 }}>
                  <p style={{ color: 'var(--text2)', fontSize: '0.72rem', margin: '0 0 12px',
                               display: 'flex', alignItems: 'center', gap: 5 }}>
                    <Ico d={AI.lock} size={11} color="var(--dim)" /> Leave password fields empty to keep current password
                  </p>
                </div>

                {/* New Password */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text2)',
                                   textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                    New Password
                  </label>
                  <input style={inputSt} type="password" value={editForm.password}
                    onChange={e => setEditForm(p => ({ ...p, password: e.target.value }))}
                    placeholder="New password (min. 6 chars)" autoComplete="new-password" />
                </div>

                {/* Confirm Password */}
                <div>
                  <label style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text2)',
                                   textTransform: 'uppercase', letterSpacing: '0.05em', display: 'block', marginBottom: 6 }}>
                    Confirm Password
                  </label>
                  <input
                    style={{
                      ...inputSt,
                      borderColor: editForm.confirmPassword && editForm.password !== editForm.confirmPassword
                        ? 'rgba(239,68,68,0.5)' : 'rgba(45,106,79,0.22)',
                    }}
                    type="password" value={editForm.confirmPassword}
                    onChange={e => setEditForm(p => ({ ...p, confirmPassword: e.target.value }))}
                    placeholder="Repeat new password" autoComplete="new-password" />
                  {editForm.confirmPassword && editForm.password !== editForm.confirmPassword && (
                    <p style={{ color: '#ef4444', fontSize: '0.72rem', margin: '5px 0 0' }}>Passwords do not match</p>
                  )}
                </div>

                {editError && (
                  <p style={{ color: '#ef4444', fontSize: '0.78rem', margin: 0,
                               background: 'rgba(239,68,68,0.06)', padding: '8px 12px', borderRadius: 8 }}>
                    {editError}
                  </p>
                )}

                <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                  {(() => {
                    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
                    const formInvalid =
                      !editForm.username.trim() ||
                      !editForm.email.trim() ||
                      !emailRe.test(editForm.email.trim()) ||
                      (editForm.password && editForm.password !== editForm.confirmPassword) ||
                      (editForm.password && editForm.password.length < 6)
                    return (
                      <motion.button type="submit" disabled={editSaving || !!formInvalid}
                        whileHover={{ scale: formInvalid ? 1 : 1.03 }} whileTap={{ scale: formInvalid ? 1 : 0.97 }}
                        style={{
                          flex: 1, padding: '11px', borderRadius: 12, border: 'none',
                          cursor: formInvalid ? 'not-allowed' : 'pointer',
                          background: formInvalid
                            ? 'rgba(45,106,79,0.25)'
                            : 'linear-gradient(135deg,#2d6a4f,#40926a)',
                          color: formInvalid ? 'var(--dim)' : '#fff',
                          fontFamily: 'var(--font)', fontWeight: 700, fontSize: '0.88rem',
                          opacity: editSaving ? 0.7 : 1,
                        }}>
                        {editSaving ? 'Saving...' : 'Save Changes'}
                      </motion.button>
                    )
                  })()}
                  <motion.button type="button" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setEditTarget(null)}
                    style={{
                      padding: '11px 18px', borderRadius: 12, cursor: 'pointer',
                      background: 'transparent', border: '1px solid rgba(45,106,79,0.25)',
                      color: 'var(--text2)', fontFamily: 'var(--font)', fontWeight: 600, fontSize: '0.85rem',
                    }}>
                    Cancel
                  </motion.button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '90px 24px 60px' }}>

        {/* ------ Header ------ */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 10 }}>
            Admin <span className="gradient-text">Dashboard</span>
            <Ico d={AI.gear} size={22} color="#2d6a4f" />
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>
            System overview, user management, and analytics.
          </p>
        </motion.div>

        {/* ------ Tabs ------ */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginBottom: 28, alignItems: 'center' }}>
          {TABS.map(t => (
            <TabBtn key={t.id} label={t.label} icon={t.icon}
              active={activeTab === t.id} onClick={() => setActiveTab(t.id)} />
          ))}
          <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            onClick={fetchAll}
            style={{
              marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 5,
              padding: '8px 16px', borderRadius: 50, background: 'var(--card)',
              outline: '1px solid rgba(45,106,79,0.2)', border: 'none',
              color: 'var(--text2)', fontFamily: 'var(--font)',
              fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer',
            }}>
            <Ico d={AI.zap} size={13} color="#f59e0b" /> Refresh
          </motion.button>
        </div>

        {/* ------ Tab panels ------ */}
        <AnimatePresence mode="wait">

          {/* ------------------------------------ OVERVIEW ------------------------------------ */}
          {activeTab === 'overview' && (
            <motion.div key="overview"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* 6 stat boxes */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px,1fr))', gap: 12, marginBottom: 22 }}>
                <StatBox icon={<Ico d={AI.users} size={19} color="#2d6a4f" />}
                  value={stats?.total_users ?? 0} label="Total Users" color="#2d6a4f"
                  sub={stats?.new_users_week ? `+${stats.new_users_week} this week` : null} />
                <StatBox icon={<Ico d={AI.file} size={19} color="#e76f51" />}
                  value={stats?.total_sessions ?? 0} label="Sessions" color="#e76f51"
                  sub={stats?.sessions_today ? `${stats.sessions_today} today` : null} />
                <StatBox icon={<Ico d={AI.award} size={19} color="#8b5cf6" />}
                  value={stats?.total_quizzes ?? 0} label="Quizzes" color="#8b5cf6" />
                <StatBox icon={<Ico d={AI.zap} size={19} color="#6366f1" />}
                  value={(stats?.total_attempts ?? 0).toLocaleString()} label="Letter Attempts" color="#6366f1" />
                <StatBox icon={<Ico d={AI.target} size={19} color="#10b981" />}
                  value={`${stats?.avg_accuracy ?? 0}%`} label="Avg Accuracy" color="#10b981" />
                <StatBox icon={<Ico d={AI.cpu} size={19} color="#f59e0b" />}
                  value={stats?.active_model ? stats.active_model.name.split(' ').pop() : 'N/A'}
                  label="Active Model" color="#f59e0b"
                  sub={stats?.active_model?.accuracy ? `${stats.active_model.accuracy}% acc` : null} />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(300px,1fr))', gap: 20 }}>
                {/* Weekly chart */}
                <div style={cardStyle}>
                  <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={AI.chart} size={15} color="#2d6a4f" /> Last 7 Days
                  </h3>
                  <ResponsiveContainer width="100%" height={170}>
                    <BarChart data={weekly} barGap={3}>
                      <XAxis dataKey="day" tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={TipStyle} />
                      <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
                      <Bar dataKey="sessions"  name="Sessions"  fill="#e76f51" radius={[3,3,0,0]} />
                      <Bar dataKey="new_users" name="New Users" fill="#10b981" radius={[3,3,0,0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {/* ML Models */}
                <div style={cardStyle}>
                  <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={AI.cpu} size={15} color="#2d6a4f" /> ML Models
                  </h3>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {models.map(m => (
                      <div key={m.id} style={{
                        background: m.is_active ? 'rgba(16,185,129,0.06)' : 'transparent',
                        border: `1px solid ${m.is_active ? 'rgba(16,185,129,0.22)' : 'rgba(45,106,79,0.1)'}`,
                        borderRadius: 12, padding: '11px 14px',
                        display: 'flex', alignItems: 'center', gap: 10,
                      }}>
                        <div style={{
                          width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                          background: m.is_active ? '#10b981' : 'var(--dim)',
                          boxShadow: m.is_active ? '0 0 8px #10b981' : 'none',
                        }} />
                        <div style={{ flex: 1 }}>
                          <div style={{ fontSize: '0.8rem', fontWeight: 700 }}>{m.name}</div>
                          <div style={{ fontSize: '0.68rem', color: 'var(--text2)' }}>
                            Acc: {m.accuracy ? `${m.accuracy}%` : 'N/A'}{m.version ? ` v${m.version}` : ''}
                          </div>
                        </div>
                        {m.is_active ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                            <Badge text="ACTIVE" color="#10b981" />
                            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                              onClick={() => handleDeactivateModel(m.id)}
                              style={{ fontSize: '0.65rem', color: '#ef4444', fontWeight: 700,
                                background: 'rgba(239,68,68,0.08)', padding: '3px 10px',
                                borderRadius: 50, border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer' }}>
                              Deactivate
                            </motion.button>
                          </div>
                        ) : (
                          <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                            onClick={() => handleActivateModel(m.id)}
                            style={{ fontSize: '0.65rem', color: '#f59e0b', fontWeight: 700,
                              background: 'rgba(245,158,11,0.1)', padding: '3px 10px',
                              borderRadius: 50, border: 'none', cursor: 'pointer' }}>
                            Activate
                          </motion.button>
                        )}
                      </div>
                    ))}
                    {models.length === 0 && <p style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>No models registered.</p>}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* ------------------------------------ USERS ------------------------------------ */}
          {activeTab === 'users' && (
            <motion.div key="users"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* Toolbar */}
              <div style={{
                ...cardStyle, borderRadius: 14, padding: '14px 18px',
                marginBottom: 14, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center',
              }}>
                {/* Search */}
                <div style={{ position: 'relative', flex: '1 1 200px' }}>
                  <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none' }}>
                    <Ico d={AI.search} size={14} color="var(--dim)" />
                  </span>
                  <input value={search} onChange={e => handleSearch(e.target.value)}
                    placeholder="Search by name or email---"
                    style={{
                      width: '100%', padding: '8px 12px 8px 32px', boxSizing: 'border-box',
                      borderRadius: 10, border: '1px solid rgba(45,106,79,0.2)',
                      background: 'var(--bg)', fontFamily: 'var(--font)', fontSize: '0.82rem',
                      outline: 'none', color: 'var(--ink)',
                    }} />
                </div>
                {/* Role filter */}
                <select value={roleFilter} onChange={e => handleRoleFilter(e.target.value)}
                  style={{
                    padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(45,106,79,0.2)',
                    background: 'var(--bg)', fontFamily: 'var(--font)', fontSize: '0.82rem',
                    color: 'var(--ink)', cursor: 'pointer', outline: 'none',
                  }}>
                  <option value="all">All roles</option>
                  <option value="student">Student</option>
                  <option value="admin">Admin</option>
                </select>
                {/* Sort */}
                <select value={sort} onChange={e => handleSort(e.target.value)}
                  style={{
                    padding: '8px 12px', borderRadius: 10, border: '1px solid rgba(45,106,79,0.2)',
                    background: 'var(--bg)', fontFamily: 'var(--font)', fontSize: '0.82rem',
                    color: 'var(--ink)', cursor: 'pointer', outline: 'none',
                  }}>
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="username">Name A---Z</option>
                  <option value="sessions">Most sessions</option>
                </select>
                {/* Add user button */}
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  onClick={() => setShowAddUser(v => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 5, padding: '8px 16px',
                    borderRadius: 50, background: showAddUser
                      ? 'rgba(45,106,79,0.1)' : 'linear-gradient(135deg,#2d6a4f,#40926a)',
                    border: showAddUser ? '1px solid rgba(45,106,79,0.3)' : 'none',
                    color: showAddUser ? '#2d6a4f' : '#fff',
                    fontFamily: 'var(--font)', fontWeight: 600, fontSize: '0.8rem', cursor: 'pointer',
                  }}>
                  <Ico d={showAddUser ? AI.x : AI.plus} size={14} color={showAddUser ? '#2d6a4f' : '#fff'} />
                  {showAddUser ? 'Cancel' : 'Add User'}
                </motion.button>
              </div>

              {/* Add User form */}
              <AnimatePresence>
                {showAddUser && (
                  <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden', marginBottom: 14 }}>
                    <form onSubmit={handleAddUser} style={{
                      ...cardStyle, borderRadius: 14, padding: '18px',
                      display: 'flex', flexDirection: 'column', gap: 10,
                    }}>
                      <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>New User</span>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(160px,1fr))', gap: 10 }}>
                        {['username', 'email', 'password'].map(f => (
                          <input key={f} placeholder={f[0].toUpperCase() + f.slice(1)}
                            type={f === 'password' ? 'password' : 'text'}
                            value={newUser[f]} onChange={e => setNewUser(p => ({ ...p, [f]: e.target.value }))}
                            style={{
                              padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(45,106,79,0.2)',
                              background: 'var(--bg)', fontFamily: 'var(--font)', fontSize: '0.85rem',
                              outline: 'none', color: 'var(--ink)',
                            }} />
                        ))}
                        <select value={newUser.role} onChange={e => setNewUser(p => ({ ...p, role: e.target.value }))}
                          style={{
                            padding: '10px 14px', borderRadius: 10, border: '1px solid rgba(45,106,79,0.2)',
                            background: 'var(--bg)', fontFamily: 'var(--font)', fontSize: '0.85rem',
                            outline: 'none', color: 'var(--ink)',
                          }}>
                          <option value="student">Student</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                      {formError && <p style={{ color: '#ef4444', fontSize: '0.78rem', margin: 0 }}>{formError}</p>}
                      <motion.button type="submit" whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        style={{
                          alignSelf: 'flex-start', padding: '8px 24px', borderRadius: 50,
                          background: 'linear-gradient(135deg,#2d6a4f,#40926a)',
                          border: 'none', color: '#fff', fontFamily: 'var(--font)',
                          fontWeight: 700, fontSize: '0.85rem', cursor: 'pointer',
                        }}>
                        Create User
                      </motion.button>
                    </form>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Users table */}
              <div style={cardStyle}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
                  <span style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>
                    {usersTotal} user{usersTotal !== 1 ? 's' : ''}
                    {(search || roleFilter !== 'all') ? ' (filtered)' : ''}
                  </span>
                </div>

                {/* Header row */}
                <div style={{
                  display: 'grid', gridTemplateColumns: '2fr 2fr 80px 80px 80px 100px',
                  gap: 8, padding: '6px 8px', borderBottom: '1px solid rgba(45,106,79,0.1)',
                  fontSize: '0.7rem', fontWeight: 700, color: 'var(--dim)', textTransform: 'uppercase',
                  letterSpacing: '0.05em',
                }}>
                  <span>User</span>
                  <span>Email</span>
                  <span style={{ textAlign: 'center' }}>Role</span>
                  <span style={{ textAlign: 'center' }}>Sessions</span>
                  <span style={{ textAlign: 'center' }}>Acc%</span>
                  <span style={{ textAlign: 'right' }}>Actions</span>
                </div>

                {/* User rows */}
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                  {users.map(u => (
                    <AnimatePresence key={u.id}>
                      {deleteTarget?.id === u.id ? (
                        /* inline delete confirm */
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                          style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            padding: '12px 8px', borderBottom: '1px solid rgba(45,106,79,0.06)',
                            background: 'rgba(239,68,68,0.04)', borderRadius: 8,
                          }}>
                          <Ico d={AI.trash} size={15} color="#ef4444" />
                          <span style={{ flex: 1, fontSize: '0.82rem' }}>
                            Delete <strong>{u.username}</strong>? This cannot be undone.
                          </span>
                          <motion.button whileTap={{ scale: 0.95 }} onClick={() => handleDeleteUser(u.id)}
                            style={{
                              padding: '5px 14px', borderRadius: 8, border: 'none', cursor: 'pointer',
                              background: '#ef4444', color: '#fff', fontWeight: 700, fontSize: '0.78rem',
                              fontFamily: 'var(--font)',
                            }}>
                            Delete
                          </motion.button>
                          <motion.button whileTap={{ scale: 0.95 }} onClick={() => setDeleteTarget(null)}
                            style={{
                              padding: '5px 14px', borderRadius: 8, cursor: 'pointer',
                              background: 'var(--card)', border: '1px solid rgba(45,106,79,0.2)',
                              color: 'var(--text2)', fontWeight: 600, fontSize: '0.78rem',
                              fontFamily: 'var(--font)',
                            }}>
                            Cancel
                          </motion.button>
                        </motion.div>
                      ) : (
                        <motion.div layout
                          style={{
                            display: 'grid', gridTemplateColumns: '2fr 2fr 80px 80px 80px 100px',
                            gap: 8, alignItems: 'center',
                            padding: '10px 8px', borderBottom: '1px solid rgba(45,106,79,0.06)',
                          }}>
                          {/* Name */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8, minWidth: 0 }}>
                            <div style={{
                              width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                              background: u.role === 'admin' ? 'rgba(245,158,11,0.14)' : 'rgba(45,106,79,0.12)',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                            }}>
                              <Ico d={u.role === 'admin' ? AI.gear : AI.user} size={15}
                                color={u.role === 'admin' ? '#f59e0b' : '#2d6a4f'} />
                            </div>
                            <span style={{ fontSize: '0.82rem', fontWeight: 600, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {u.username}
                            </span>
                          </div>
                          {/* Email */}
                          <span style={{ fontSize: '0.76rem', color: 'var(--text2)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {u.email}
                          </span>
                          {/* Role toggle */}
                          <div style={{ textAlign: 'center' }}>
                            <motion.span whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.94 }}
                              onClick={() => handleToggleRole(u.id, u.role)}
                              title="Click to toggle role"
                              style={{
                                fontSize: '0.63rem', fontWeight: 700, cursor: 'pointer',
                                color: u.role === 'admin' ? '#f59e0b' : '#2d6a4f',
                                background: u.role === 'admin' ? 'rgba(245,158,11,0.12)' : 'rgba(45,106,79,0.1)',
                                padding: '3px 10px', borderRadius: 50,
                              }}>
                              {u.role}
                            </motion.span>
                          </div>
                          {/* Sessions */}
                          <span style={{ textAlign: 'center', fontSize: '0.82rem', fontFamily: 'var(--mono)', fontWeight: 600 }}>
                            {u.session_count ?? 0}
                          </span>
                          {/* Accuracy */}
                          <span style={{
                            textAlign: 'center', fontSize: '0.8rem', fontFamily: 'var(--mono)',
                            fontWeight: 600, color: accColor(u.avg_accuracy),
                          }}>
                            {u.avg_accuracy ? `${u.avg_accuracy}%` : 'N/A'}
                          </span>
                          {/* Actions */}
                          <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              title="View details" onClick={() => openUserDetail(u)}
                              style={{
                                background: 'rgba(99,102,241,0.1)', border: '1px solid rgba(99,102,241,0.25)',
                                borderRadius: 7, padding: '4px 6px', cursor: 'pointer',
                                display: 'flex', alignItems: 'center',
                              }}>
                              <Ico d={AI.eye} size={13} color="#6366f1" />
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              title="Edit user" onClick={() => openEditUser(u)}
                              style={{
                                background: 'rgba(245,158,11,0.1)', border: '1px solid rgba(245,158,11,0.25)',
                                borderRadius: 7, padding: '4px 6px', cursor: 'pointer',
                                display: 'flex', alignItems: 'center',
                              }}>
                              <Ico d={AI.pen} size={13} color="#f59e0b" />
                            </motion.button>
                            <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                              title="Delete user" onClick={() => setDeleteTarget({ id: u.id, username: u.username })}
                              style={{
                                background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)',
                                borderRadius: 7, padding: '4px 6px', cursor: 'pointer',
                                display: 'flex', alignItems: 'center',
                              }}>
                              <Ico d={AI.trash} size={13} color="#ef4444" />
                            </motion.button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  ))}
                  {users.length === 0 && (
                    <p style={{ color: 'var(--text2)', fontSize: '0.82rem', textAlign: 'center', padding: '24px 0' }}>
                      No users found.
                    </p>
                  )}
                </div>

                {/* Pagination */}
                {usersTotal > 25 && (
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginTop: 16 }}>
                    <motion.button whileTap={{ scale: 0.9 }} disabled={page <= 1}
                      onClick={() => fetchUsers(search, roleFilter, sort, page - 1)}
                      style={{ background: 'none', border: 'none', cursor: page <= 1 ? 'default' : 'pointer', opacity: page <= 1 ? 0.3 : 1 }}>
                      <Ico d={AI.chevL} size={18} color="var(--dim)" />
                    </motion.button>
                    <span style={{ fontSize: '0.8rem', color: 'var(--text2)' }}>
                      Page {page} of {Math.ceil(usersTotal / 25)}
                    </span>
                    <motion.button whileTap={{ scale: 0.9 }} disabled={page >= Math.ceil(usersTotal / 25)}
                      onClick={() => fetchUsers(search, roleFilter, sort, page + 1)}
                      style={{ background: 'none', border: 'none', cursor: page >= Math.ceil(usersTotal / 25) ? 'default' : 'pointer', opacity: page >= Math.ceil(usersTotal / 25) ? 0.3 : 1 }}>
                      <Ico d={AI.chevR} size={18} color="var(--dim)" />
                    </motion.button>
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* ------------------------------------ ANALYTICS ------------------------------------ */}
          {activeTab === 'analytics' && (
            <motion.div key="analytics"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

                {/* ── Quick analytics stat row ─────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(140px,1fr))', gap: 12 }}>
                  {[
                    { label: 'Total Attempts', value: (stats?.total_attempts ?? 0).toLocaleString(), color: '#6366f1', icon: AI.zap },
                    { label: 'Avg Accuracy',   value: `${stats?.avg_accuracy ?? 0}%`,                color: '#10b981', icon: AI.target },
                    { label: 'Quiz Avg Score', value: `${analyticsExtra?.quiz_avg_pct ?? 0}%`,       color: '#e76f51', icon: AI.award },
                    { label: 'Total Sessions', value: (stats?.total_sessions ?? 0).toLocaleString(), color: '#f59e0b', icon: AI.chart },
                  ].map(c => (
                    <motion.div key={c.label} whileHover={{ y: -3 }} style={{
                      background: 'var(--card)', border: `1px solid ${c.color}22`,
                      borderRadius: 14, padding: '16px',
                    }}>
                      <div style={{ width: 32, height: 32, borderRadius: 8, background: `${c.color}16`,
                                     display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 8 }}>
                        <Ico d={c.icon} size={16} color={c.color} />
                      </div>
                      <div style={{ fontFamily: 'var(--mono)', fontSize: '1.3rem', fontWeight: 800, color: c.color }}>{c.value}</div>
                      <div style={{ color: 'var(--text2)', fontSize: '0.72rem', marginTop: 2 }}>{c.label}</div>
                    </motion.div>
                  ))}
                </div>

                {/* ── Mode distribution ─────────────────────────────────────────── */}
                <div style={cardStyle}>
                  <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={AI.grid} size={15} color="#2d6a4f" /> Sessions by Mode
                  </h3>
                  {(() => {
                    const MODES = [
                      { key: 'practice',  label: 'Practice',  color: '#10b981', icon: AI.target  },
                      { key: 'quiz',      label: 'Quiz',      color: '#e76f51', icon: AI.award   },
                      { key: 'translate', label: 'Translate', color: '#6366f1', icon: AI.eye     },
                      { key: 'learn',     label: 'Learn',     color: '#8b5cf6', icon: AI.info    },
                    ]
                    const modeData = analyticsExtra?.mode_stats || []
                    const totalSessions = modeData.reduce((s, m) => s + m.count, 0) || 1
                    const byKey = Object.fromEntries(modeData.map(m => [m.mode, m]))
                    return (
                      <>
                        {/* 4 mode stat cards */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(170px,1fr))', gap: 12, marginBottom: 20 }}>
                          {MODES.map(({ key, label, color, icon }) => {
                            const d = byKey[key] || { count: 0, avg_acc: 0 }
                            const pct = Math.round(d.count / totalSessions * 100)
                            return (
                              <motion.div key={key} whileHover={{ y: -3 }}
                                style={{
                                  background: `${color}09`,
                                  border: `1px solid ${color}28`,
                                  borderRadius: 14, padding: '16px',
                                }}>
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                                  <div style={{ width: 30, height: 30, borderRadius: 8, background: `${color}18`,
                                                 display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Ico d={icon} size={15} color={color} />
                                  </div>
                                  <span style={{ fontWeight: 700, fontSize: '0.82rem', textTransform: 'capitalize' }}>{label}</span>
                                </div>
                                <div style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 800, color }}>
                                  {d.count.toLocaleString()}
                                </div>
                                <div style={{ color: 'var(--text2)', fontSize: '0.7rem', margin: '2px 0 10px' }}>sessions ({pct}%)</div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                                  <span style={{ fontSize: '0.66rem', color: 'var(--text2)' }}>Avg accuracy</span>
                                  <span style={{ fontSize: '0.7rem', fontWeight: 800, color }}>{d.avg_acc}%</span>
                                </div>
                                <div style={{ height: 5, background: `${color}18`, borderRadius: 3 }}>
                                  <div style={{ height: '100%', borderRadius: 3, background: color,
                                                 width: `${d.avg_acc}%`, transition: 'width 0.6s' }} />
                                </div>
                              </motion.div>
                            )
                          })}
                        </div>
                        {/* summary bar chart */}
                        <ResponsiveContainer width="100%" height={140}>
                          <BarChart data={MODES.map(({ key, label }) => ({
                            mode: label,
                            sessions: byKey[key]?.count || 0,
                            avg_acc: byKey[key]?.avg_acc || 0,
                          }))} barGap={6}>
                            <XAxis dataKey="mode" tick={{ fontSize: 11, fill: 'var(--dim)', fontWeight: 600 }} axisLine={false} tickLine={false} />
                            <YAxis tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                            <Tooltip contentStyle={TipStyle} formatter={(v, n) => [n === 'sessions' ? v : `${v}%`, n === 'sessions' ? 'Sessions' : 'Avg Acc']} />
                            <Legend wrapperStyle={{ fontSize: '0.72rem' }} />
                            <Bar dataKey="sessions" name="Sessions" radius={[4,4,0,0]}>
                              {MODES.map(({ color }, i) => <Cell key={i} fill={color} />)}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      </>
                    )
                  })()}
                </div>

                {/* ── Duration breakdown ─────────────────────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(280px,1fr))', gap: 20 }}>
                  <div style={cardStyle}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Ico d={AI.clock} size={15} color="#8b5cf6" /> Session Duration
                    </h3>
                    {analyticsExtra?.duration_dist ? (
                      <ResponsiveContainer width="100%" height={160}>
                        <BarChart data={analyticsExtra.duration_dist} barSize={32}>
                          <XAxis dataKey="bucket" tick={{ fontSize: 11, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                          <Tooltip contentStyle={TipStyle} formatter={v => [v, 'Sessions']} />
                          <Bar dataKey="count" radius={[4,4,0,0]}>
                            {(analyticsExtra.duration_dist || []).map((_, i) => (
                              <Cell key={i} fill={['#8b5cf6','#6366f1','#3b82f6','#0ea5e9'][i]} />
                            ))}
                          </Bar>
                        </BarChart>
                      </ResponsiveContainer>
                    ) : <p style={{ color: 'var(--text2)', fontSize: '0.82rem' }}>No duration data yet.</p>}
                  </div>
                </div>

                {/* ── Hourly activity line chart ─────────────────────────── */}
                <div style={cardStyle}>
                  <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={AI.clock} size={15} color="#e76f51" /> Activity by Hour of Day
                  </h3>
                  <p style={{ color: 'var(--text2)', fontSize: '0.75rem', marginBottom: 14 }}>When are users most active? (all-time, UTC)</p>
                  <ResponsiveContainer width="100%" height={160}>
                    <LineChart data={analyticsExtra?.hourly || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(45,106,79,0.08)" />
                      <XAxis dataKey="label" tick={{ fontSize: 9, fill: 'var(--dim)' }} axisLine={false} tickLine={false}
                        interval={2} />
                      <YAxis tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={TipStyle} formatter={v => [v, 'Sessions']} />
                      <Line type="monotone" dataKey="count" stroke="#e76f51" strokeWidth={2}
                        dot={false} activeDot={{ r: 5, fill: '#e76f51' }} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* ── Hardest / Easiest letters ─────────────────────────── */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(260px,1fr))', gap: 20 }}>

                  {/* Hardest */}
                  <div style={cardStyle}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Ico d={AI.zap} size={15} color="#ef4444" /> Hardest Letters
                      <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: 'var(--text2)', fontWeight: 400 }}>min 5 attempts</span>
                    </h3>
                    {analyticsExtra?.hardest?.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {analyticsExtra.hardest.map((l, i) => (
                          <div key={l.letter} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(239,68,68,0.1)',
                                           display: 'flex', alignItems: 'center', justifyContent: 'center',
                                           fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.9rem', color: '#ef4444', flexShrink: 0 }}>
                              {l.letter}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>{l.total} attempts</span>
                                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#ef4444' }}>{l.accuracy}%</span>
                              </div>
                              <div style={{ height: 5, background: 'rgba(239,68,68,0.1)', borderRadius: 3 }}>
                                <div style={{ height: '100%', borderRadius: 3, background: '#ef4444', width: `${l.accuracy}%` }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <p style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>Not enough data yet.</p>}
                  </div>

                  {/* Easiest */}
                  <div style={cardStyle}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Ico d={AI.check} size={15} color="#10b981" /> Easiest Letters
                      <span style={{ marginLeft: 'auto', fontSize: '0.68rem', color: 'var(--text2)', fontWeight: 400 }}>min 5 attempts</span>
                    </h3>
                    {analyticsExtra?.easiest?.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {analyticsExtra.easiest.map((l, i) => (
                          <div key={l.letter} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                            <div style={{ width: 28, height: 28, borderRadius: 7, background: 'rgba(16,185,129,0.1)',
                                           display: 'flex', alignItems: 'center', justifyContent: 'center',
                                           fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.9rem', color: '#10b981', flexShrink: 0 }}>
                              {l.letter}
                            </div>
                            <div style={{ flex: 1 }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                                <span style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>{l.total} attempts</span>
                                <span style={{ fontSize: '0.72rem', fontWeight: 800, color: '#10b981' }}>{l.accuracy}%</span>
                              </div>
                              <div style={{ height: 5, background: 'rgba(16,185,129,0.1)', borderRadius: 3 }}>
                                <div style={{ height: '100%', borderRadius: 3, background: '#10b981', width: `${l.accuracy}%` }} />
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : <p style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>Not enough data yet.</p>}
                  </div>

                  {/* Most attempted */}
                  <div style={cardStyle}>
                    <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <Ico d={AI.activity} size={15} color="#f59e0b" /> Most Practiced Letters
                    </h3>
                    {analyticsExtra?.top_attempted?.length > 0 ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        {analyticsExtra.top_attempted.map((l, i) => {
                          const maxTotal = analyticsExtra.top_attempted[0]?.total || 1
                          const col = accColor(l.accuracy)
                          return (
                            <div key={l.letter} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--dim)', width: 16, textAlign: 'center' }}>#{i+1}</span>
                              <div style={{ width: 28, height: 28, borderRadius: 7, background: `${col}18`,
                                             display: 'flex', alignItems: 'center', justifyContent: 'center',
                                             fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.9rem', color: col, flexShrink: 0 }}>
                                {l.letter}
                              </div>
                              <div style={{ flex: 1 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                                  <span style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>{l.total.toLocaleString()} attempts</span>
                                  <span style={{ fontSize: '0.72rem', fontWeight: 700, color: col }}>{l.accuracy}%</span>
                                </div>
                                <div style={{ height: 5, background: 'rgba(45,106,79,0.08)', borderRadius: 3 }}>
                                  <div style={{ height: '100%', borderRadius: 3, background: col,
                                                 width: `${Math.round(l.total / maxTotal * 100)}%` }} />
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    ) : <p style={{ color: 'var(--text2)', fontSize: '0.8rem' }}>Not enough data yet.</p>}
                  </div>
                </div>

                {/* ── Letter heatmap (existing) ─────────────────────────── */}
                <div style={{ ...cardStyle }}>
                  <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={AI.target} size={15} color="#2d6a4f" /> Letter Accuracy Heatmap
                  </h3>
                  <p style={{ color: 'var(--text2)', fontSize: '0.75rem', marginBottom: 18 }}>
                    System-wide recognition accuracy per letter. Gray = no data.
                  </p>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))', gap: 8 }}>
                    {LETTERS.map(letter => {
                      const s = letterStats[letter]
                      const bg = accColor(s?.accuracy)
                      const isDark = s?.accuracy != null
                      return (
                        <motion.div key={letter} whileHover={{ scale: 1.07 }}
                          title={s ? `${s.correct}/${s.total} correct (${s.accuracy}%)` : 'No data'}
                          style={{
                            background: bg,
                            borderRadius: 10, padding: '10px 4px',
                            textAlign: 'center', cursor: 'default',
                          }}>
                          <div style={{
                            fontSize: '1rem', fontWeight: 800,
                            color: isDark ? '#fff' : 'var(--dim)',
                            fontFamily: 'var(--mono)',
                          }}>
                            {letter}
                          </div>
                          <div style={{ fontSize: '0.65rem', color: isDark ? 'rgba(255,255,255,0.85)' : 'var(--dim)', marginTop: 2 }}>
                            {s ? `${s.accuracy}%` : 'N/A'}
                          </div>
                          {s && (
                            <div style={{ fontSize: '0.58rem', color: 'rgba(255,255,255,0.65)', marginTop: 1 }}>
                              {s.total} tries
                            </div>
                          )}
                        </motion.div>
                      )
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: 12, marginTop: 18, flexWrap: 'wrap' }}>
                    {[['≥80%', '#10b981'], ['≥60%', '#22c55e'], ['≥40%', '#f59e0b'], ['≥20%', '#e76f51'], ['<20%', '#ef4444'], ['No data', 'rgba(45,106,79,0.07)']].map(([label, c]) => (
                      <div key={label} style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text2)' }}>
                        <div style={{ width: 12, height: 12, borderRadius: 3, background: c, border: '1px solid rgba(255,255,255,0.1)' }} />
                        {label}
                      </div>
                    ))}
                  </div>
                </div>

                {/* ── Accuracy per letter bar chart (existing) ─────────── */}
                <div style={cardStyle}>
                  <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={AI.chart} size={15} color="#2d6a4f" /> Accuracy by Letter
                  </h3>
                  {Object.keys(letterStats).length > 0 ? (
                    <ResponsiveContainer width="100%" height={200}>
                      <BarChart data={LETTERS.map(l => ({
                        letter: l,
                        accuracy: letterStats[l]?.accuracy || 0,
                        total: letterStats[l]?.total || 0,
                      })).filter(d => d.total > 0)} barSize={18}>
                        <XAxis dataKey="letter" tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={TipStyle} formatter={(v) => [`${v}%`, 'Accuracy']} />
                        <Bar dataKey="accuracy" radius={[3,3,0,0]} fill="#2d6a4f" label={false} />
                      </BarChart>
                    </ResponsiveContainer>
                  ) : (
                    <p style={{ color: 'var(--text2)', fontSize: '0.82rem', padding: '20px 0', textAlign: 'center' }}>
                      No letter attempt data yet.
                    </p>
                  )}
                </div>

              </div>
            </motion.div>
          )}

          {/* ------------------------------------ ACTIVITY ------------------------------------ */}
          {activeTab === 'activity' && (
            <motion.div key="activity"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div style={cardStyle}>
                <h3 style={{ fontSize: '0.88rem', fontWeight: 700, marginBottom: 18, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Ico d={AI.activity} size={15} color="#2d6a4f" /> Recent Sessions
                  <span style={{ marginLeft: 'auto', fontSize: '0.72rem', fontWeight: 400, color: 'var(--text2)' }}>
                    Last {activity.length} sessions
                  </span>
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {activity.map(s => (
                    <motion.div key={s.id} whileHover={{ x: 2 }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12, padding: '10px 12px',
                        borderRadius: 10, border: '1px solid rgba(45,106,79,0.07)',
                        background: 'rgba(45,106,79,0.02)',
                      }}>
                      {/* Avatar */}
                      <div style={{
                        width: 34, height: 34, borderRadius: 8, flexShrink: 0,
                        background: `${MODE_COLOR[s.mode] || '#2d6a4f'}18`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        <Ico d={AI.user} size={16} color={MODE_COLOR[s.mode] || '#2d6a4f'} />
                      </div>
                      {/* Info */}
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontSize: '0.84rem', fontWeight: 700 }}>{s.username}</span>
                          {/* Mode badge */}
                          <span style={{
                            fontSize: '0.62rem', fontWeight: 700, padding: '2px 8px', borderRadius: 50,
                            background: `${MODE_COLOR[s.mode] || '#888'}18`,
                            color: MODE_COLOR[s.mode] || 'var(--dim)',
                          }}>
                            {(s.mode || 'session').toUpperCase()}
                          </span>
                        </div>
                        <div style={{ display: 'flex', gap: 12, marginTop: 2, flexWrap: 'wrap' }}>
                          {s.accuracy != null && (
                            <span style={{ fontSize: '0.73rem', color: accColor(s.accuracy), fontFamily: 'var(--mono)', fontWeight: 600 }}>
                              {s.accuracy}% acc
                            </span>
                          )}
                          {s.score != null && (
                            <span style={{ fontSize: '0.73rem', color: 'var(--text2)' }}>
                              Score: {s.score}
                            </span>
                          )}
                          {s.duration_sec != null && (
                            <span style={{ fontSize: '0.73rem', color: 'var(--dim)', display: 'flex', alignItems: 'center', gap: 3 }}>
                              <Ico d={AI.clock} size={11} color="var(--dim)" />
                              {fmtDur(s.duration_sec)}
                            </span>
                          )}
                        </div>
                      </div>
                      {/* Time ago */}
                      <span style={{ fontSize: '0.72rem', color: 'var(--dim)', whiteSpace: 'nowrap' }}>
                        {timeAgo(s.created_at)}
                      </span>
                    </motion.div>
                  ))}
                  {activity.length === 0 && (
                    <p style={{ color: 'var(--text2)', fontSize: '0.82rem', textAlign: 'center', padding: '24px 0' }}>
                      No session activity yet.
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          )}

        </AnimatePresence>
      </div>

      {/* ------------------------ User Detail Modal ------------------------ */}
      <AnimatePresence>
        {userDetail && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setUserDetail(null)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              padding: 20, zIndex: 1000,
            }}>
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: 'var(--card)', borderRadius: 22, padding: '28px',
                width: '100%', maxWidth: 560, maxHeight: '85vh',
                overflowY: 'auto', boxShadow: '0 25px 60px rgba(0,0,0,0.35)',
              }}>
              {/* Modal header */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{
                  width: 46, height: 46, borderRadius: 12,
                  background: userDetail.user.role === 'admin' ? 'rgba(245,158,11,0.14)' : 'rgba(45,106,79,0.14)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}>
                  <Ico d={userDetail.user.role === 'admin' ? AI.gear : AI.user} size={24}
                    color={userDetail.user.role === 'admin' ? '#f59e0b' : '#2d6a4f'} />
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 800, fontSize: '1rem' }}>{userDetail.user.username}</div>
                  <div style={{ color: 'var(--text2)', fontSize: '0.78rem' }}>{userDetail.user.email}</div>
                </div>
                <Badge text={userDetail.user.role} color={userDetail.user.role === 'admin' ? '#f59e0b' : '#2d6a4f'} />
                <motion.button whileTap={{ scale: 0.9 }} onClick={() => setUserDetail(null)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4 }}>
                  <Ico d={AI.x} size={18} color="var(--dim)" />
                </motion.button>
              </div>

              {detailLoading || !userDetail.data ? (
                <div style={{ textAlign: 'center', color: 'var(--text2)', padding: '30px 0' }}>
                  Loading stats---
                </div>
              ) : (
                <>
                  {/* Quick stats */}
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 10, marginBottom: 22 }}>
                    {[
                      ['Sessions', userDetail.data.total_sessions, '#e76f51'],
                      ['Avg Acc', `${userDetail.data.avg_accuracy}%`, '#10b981'],
                      ['Quizzes', userDetail.data.quiz_count, '#8b5cf6'],
                    ].map(([label, val, color]) => (
                      <div key={label} style={{
                        background: `${color}0d`, border: `1px solid ${color}25`,
                        borderRadius: 12, padding: '12px', textAlign: 'center',
                      }}>
                        <div style={{ fontFamily: 'var(--mono)', fontSize: '1.2rem', fontWeight: 800, color }}>{val}</div>
                        <div style={{ color: 'var(--text2)', fontSize: '0.72rem', marginTop: 2 }}>{label}</div>
                      </div>
                    ))}
                  </div>

                  {/* Letter accuracy mini-heatmap */}
                  {Object.keys(userDetail.data.letter_stats).length > 0 && (
                    <>
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 10, color: 'var(--text2)' }}>
                        Letter Accuracy
                      </h4>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(44px,1fr))', gap: 5, marginBottom: 22 }}>
                        {LETTERS.map(letter => {
                          const ls = userDetail.data.letter_stats[letter]
                          return (
                            <div key={letter} title={ls ? `${ls.correct}/${ls.total} (${ls.accuracy}%)` : 'No data'}
                              style={{
                                background: accColor(ls?.accuracy),
                                borderRadius: 7, padding: '7px 2px', textAlign: 'center',
                              }}>
                              <div style={{
                                fontSize: '0.75rem', fontWeight: 800, fontFamily: 'var(--mono)',
                                color: ls ? '#fff' : 'var(--dim)',
                              }}>
                                {letter}
                              </div>
                              <div style={{ fontSize: '0.58rem', color: ls ? 'rgba(255,255,255,0.8)' : 'var(--dim)' }}>
                                {ls ? `${ls.accuracy}%` : 'N/A'}
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    </>
                  )}

                  {/* Recent sessions */}
                  {userDetail.data.recent_sessions.length > 0 && (
                    <>
                      <h4 style={{ fontSize: '0.8rem', fontWeight: 700, marginBottom: 10, color: 'var(--text2)' }}>
                        Recent Sessions
                      </h4>
                      <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
                        {userDetail.data.recent_sessions.map(s => (
                          <div key={s.id} style={{
                            display: 'flex', alignItems: 'center', gap: 10,
                            padding: '8px 10px', borderRadius: 9,
                            background: 'rgba(45,106,79,0.04)',
                            border: '1px solid rgba(45,106,79,0.08)',
                          }}>
                            <span style={{
                              fontSize: '0.62rem', fontWeight: 700, padding: '2px 8px', borderRadius: 50,
                              background: `${MODE_COLOR[s.mode] || '#888'}18`,
                              color: MODE_COLOR[s.mode] || 'var(--dim)',
                            }}>
                              {(s.mode || 'n/a').toUpperCase()}
                            </span>
                            <span style={{ flex: 1, fontSize: '0.78rem', fontFamily: 'var(--mono)', color: accColor(s.accuracy) }}>
                              {s.accuracy != null ? `${s.accuracy}%` : 'N/A'}
                            </span>
                            {s.score != null && (
                              <span style={{ fontSize: '0.73rem', color: 'var(--text2)' }}>Score: {s.score}</span>
                            )}
                            <span style={{ fontSize: '0.7rem', color: 'var(--dim)' }}>
                              {timeAgo(s.created_at)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </>
                  )}

                  {Object.keys(userDetail.data.letter_stats).length === 0 &&
                   userDetail.data.recent_sessions.length === 0 && (
                    <p style={{ color: 'var(--text2)', fontSize: '0.82rem', textAlign: 'center', padding: '16px 0' }}>
                      No activity data for this user yet.
                    </p>
                  )}
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
