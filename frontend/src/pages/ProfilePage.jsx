import { useState, useEffect, useRef, useMemo } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, LineChart, Line, CartesianGrid } from 'recharts'
import axios from 'axios'
import { useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import useAuth from '../context/AuthContext'
import { AvatarSVG } from '../components/Avatars'
import { downloadReport } from '../utils/reportUtils'

function Ico({ d, size = 20, color = 'currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}
const P = {
  medal:'M12 2l2.09 6.26L20 9.27l-4.91 3.82L16.18 20 12 16.77 7.82 20l1.09-6.91L4 9.27l5.91-1.01z',
  flame:'M12 22c-4-2-8-6-8-11a8.1 8.1 0 0116 0c0 5-4 9-8 11z',
  hand:'M18 11V6a2 2 0 00-4 0v5 M14 10V4a2 2 0 00-4 0v6 M10 10.5V6a2 2 0 00-4 0v9',
  trophy:'M6 9H4a1 1 0 01-1-1V5a1 1 0 011-1h2 M18 9h2a1 1 0 001-1V5a1 1 0 00-1-1h-2 M4 22h16 M10 22v-4h4v4 M8 2h8v10a4 4 0 01-8 0V2z',
  star:'M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z',
  target:'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 18a6 6 0 100-12 6 6 0 000 12z M12 14a2 2 0 100-4 2 2 0 000 4z',
  brain:'M12 2a7 7 0 017 7c0 3-2 5-4 7l-3 4-3-4c-2-2-4-4-4-7a7 7 0 017-7z',
  camera:'M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 13a4 4 0 100 8 4 4 0 000-8z',
  chart:'M18 20V10 M12 20V4 M6 20v-6',
  pen:'M17 3a2.83 2.83 0 114 4L7.5 20.5 2 22l1.5-5.5z',
  grad:'M22 10l-10-5L2 10l10 5 10-5z M6 12v5c3 3 9 3 12 0v-5',
  check100:'M22 11.08V12a10 10 0 11-5.93-9.14 M22 4L12 14.01l-3-3',
  quiz:'M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  users:'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M23 21v-2a4 4 0 00-3-3.87 M16 3.13a4 4 0 010 7.75 M9 7a4 4 0 100 8 4 4 0 000-8z',
  zap:'M13 2L3 14h9l-1 8 10-12h-9l1-8z',
  shield:'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  activity:'M22 12h-4l-3 9L9 3l-3 9H2',
  arrow:'M5 12h14 M12 5l7 7-7 7',
}

function formatDate(iso) {
  if (!iso) return ''
  const d = new Date(iso)
  return d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })
}

function modeIcon(mode) {
  if (mode === 'quiz') return { ico: P.brain, col: '#e76f51', label: 'Quiz' }
  if (mode === 'translate') return { ico: P.camera, col: '#c9a227', label: 'Translate' }
  return { ico: P.target, col: '#2d6a4f', label: 'Practice' }
}

export default function ProfilePage() {
  const { user, updateUser } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'admin'
  const [activeTab, setActiveTab] = useState(isAdmin ? 'overview' : 'stats')
  const [stats, setStats] = useState(null)
  const [letterStats, setLetterStats] = useState({})
  const [sessions, setSessions] = useState([])
  const [quizHistory, setQuizHistory] = useState([])
  const [studentLeaderboard, setStudentLeaderboard] = useState([])
  const [lbSortStudent, setLbSortStudent] = useState('sessions')
  const [loading, setLoading] = useState(true)
  
  // Edit profile state
  const [editMode, setEditMode] = useState(false)
  const [editForm, setEditForm] = useState({ username: '', email: '', avatar_id: 1 })
  const [saving, setSaving] = useState(false)
  const [editError, setEditError] = useState('')
  
  // Admin stats state
  const [adminStats, setAdminStats] = useState(null)
  const [adminActivity, setAdminActivity] = useState([])
  const [adminLeaderboard, setAdminLeaderboard] = useState([])
  const [adminWeekly, setAdminWeekly] = useState([])
  const [lbSort, setLbSort] = useState('sessions')

  // Achievement toast state
  const [achievementToast, setAchievementToast] = useState(null)
  const previousAchievementsRef = useRef(null)

  // Initialize edit form when user loads
  useEffect(() => {
    if (user) {
      setEditForm({ username: user.username || '', email: user.email || '', avatar_id: user.avatar_id || 1 })
    }
  }, [user])

  // Save profile changes
  const handleSaveProfile = async () => {
    if (!editForm.username.trim() || !editForm.email.trim()) {
      setEditError('Username and email are required')
      return
    }
    setEditError('')
    setSaving(true)
    try {
      const res = await axios.put('/api/user/profile', editForm)
      updateUser(res.data.user)
      setEditMode(false)
    } catch (e) {
      setEditError(e.response?.data?.error || 'Failed to update profile')
    }
    setSaving(false)
  }

  useEffect(() => {
    const load = async () => {
      try {
        if (isAdmin) {
          const [sRes, aRes, lbRes, wRes] = await Promise.all([
            axios.get('/api/admin/stats'),
            axios.get('/api/admin/activity?limit=20'),
            axios.get('/api/admin/leaderboard?limit=10&sort=sessions'),
            axios.get('/api/admin/weekly'),
          ])
          setAdminStats(sRes.data)
          setAdminActivity(aRes.data.activity || [])
          setAdminLeaderboard(lbRes.data.leaderboard || [])
          setAdminWeekly(wRes.data.weekly || [])
        } else {
          const [dashRes, practiceRes, sessRes, quizRes, lbRes] = await Promise.all([
            axios.get('/api/dashboard/stats'),
            axios.get('/api/practice/stats'),
            axios.get('/api/sessions'),
            axios.get('/api/quiz/history'),
            axios.get('/api/user/leaderboard?limit=50&sort=sessions'),
          ])
          setStats(dashRes.data)
          setLetterStats(practiceRes.data.letter_stats || {})
          setSessions(sessRes.data.sessions || [])
          setQuizHistory(quizRes.data.results || [])
          setStudentLeaderboard(lbRes.data.leaderboard || [])
        }
      } catch (e) { console.error('Profile fetch error:', e) }
      setLoading(false)
    }
    load()
  }, [isAdmin])

  const avgAcc = stats?.avg_accuracy ?? 0
  const totalSessions = stats?.total_sessions ?? 0
  const streak = stats?.streak ?? 0
  const mastered = stats?.mastered ?? 0
  const totalQuizzes = stats?.total_quizzes ?? 0
  const totalAttempts = Object.values(letterStats).reduce((s, v) => s + (v.total || 0), 0)

  // Derive mastered letters from letter_stats (accuracy >= 80%, attempts >= 3)
  const masteredLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(l =>
    (letterStats[l]?.total || 0) >= 3 && (letterStats[l]?.accuracy || 0) >= 80
  )

  // Build per-letter accuracy chart from real data
  const accuracyData = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => ({
    letter: l,
    accuracy: letterStats[l]?.accuracy ?? 0,
  }))

  // Derive achievements from real stats
  const achievements = useMemo(() => [
    // Getting Started
    { id: 1, ico: P.medal, title: 'First Steps', earned: totalSessions >= 1, desc: 'Completed first session', col: '#c9a227' },
    { id: 2, ico: P.target, title: 'First Letter', earned: totalAttempts >= 1, desc: 'Made your first attempt', col: '#10b981' },
    { id: 3, ico: P.hand, title: 'First Word', earned: totalAttempts >= 5, desc: 'Spelled your first word (5+ attempts)', col: '#2d6a4f' },
    
    // Quiz Achievements
    { id: 4, ico: P.quiz, title: 'Quiz Starter', earned: totalQuizzes >= 1, desc: 'Completed your first quiz', col: '#e76f51' },
    { id: 5, ico: P.quiz, title: 'Quiz Regular', earned: totalQuizzes >= 5, desc: 'Completed 5 quizzes', col: '#f59e0b' },
    { id: 6, ico: P.quiz, title: 'Quiz Master', earned: totalQuizzes >= 20, desc: 'Completed 20 quizzes', col: '#8b5cf6' },
    
    // Practice Milestones
    { id: 7, ico: P.brain, title: 'Dedicated Learner', earned: totalSessions >= 10, desc: 'Completed 10 sessions', col: '#e76f51' },
    { id: 8, ico: P.grad, title: 'Practice Pro', earned: totalSessions >= 25, desc: 'Completed 25 sessions', col: '#8b5cf6' },
    { id: 9, ico: P.trophy, title: 'Session Master', earned: totalSessions >= 50, desc: 'Completed 50 sessions', col: '#c9a227' },
    { id: 10, ico: P.check100, title: 'Century Club', earned: totalSessions >= 100, desc: 'Completed 100 sessions', col: '#2d6a4f' },
    
    // Streak Achievements
    { id: 11, ico: P.flame, title: 'Getting Started', earned: streak >= 3, desc: '3-day streak', col: '#f59e0b' },
    { id: 12, ico: P.flame, title: 'Week Warrior', earned: streak >= 7, desc: '7-day streak', col: '#f59e0b' },
    { id: 13, ico: P.flame, title: 'Two Week Streak', earned: streak >= 14, desc: '14-day streak', col: '#ef4444' },
    { id: 14, ico: P.flame, title: 'Monthly Master', earned: streak >= 30, desc: '30-day streak', col: '#dc2626' },
    { id: 15, ico: P.flame, title: 'Unstoppable', earned: streak >= 60, desc: '60-day streak', col: '#b91c1c' },
    
    // Letter Mastery
    { id: 16, ico: P.hand, title: 'Beginner', earned: mastered >= 5, desc: 'Mastered 5 letters', col: '#10b981' },
    { id: 17, ico: P.hand, title: 'Half Way', earned: mastered >= 13, desc: 'Mastered 13+ letters', col: '#2d6a4f' },
    { id: 18, ico: P.check100, title: 'Full Alphabet', earned: mastered >= 24, desc: 'All 24 letters', col: '#2d6a4f' },
    
    // Accuracy Achievements
    { id: 19, ico: P.star, title: 'Warming Up', earned: avgAcc >= 50, desc: '50%+ accuracy', col: '#94a3b8' },
    { id: 20, ico: P.star, title: 'Getting Good', earned: avgAcc >= 70, desc: '70%+ accuracy', col: '#64748b' },
    { id: 21, ico: P.star, title: 'Sharp Hands', earned: avgAcc >= 90, desc: '90%+ accuracy', col: '#c9a227' },
    { id: 22, ico: P.trophy, title: 'Perfect Score', earned: avgAcc >= 100, desc: '100% accuracy', col: '#e76f51' },
    
    // Attempt Milestones
    { id: 23, ico: P.target, title: 'Practicing', earned: totalAttempts >= 50, desc: '50 total attempts', col: '#06b6d4' },
    { id: 24, ico: P.target, title: 'Persistent', earned: totalAttempts >= 200, desc: '200 total attempts', col: '#0891b2' },
    { id: 25, ico: P.target, title: 'Determined', earned: totalAttempts >= 500, desc: '500 total attempts', col: '#0e7490' },
    { id: 26, ico: P.target, title: 'Relentless', earned: totalAttempts >= 1000, desc: '1000 total attempts', col: '#155e75' },
    
    // Special Achievements
    { id: 27, ico: P.camera, title: 'Translator', earned: totalSessions >= 5 && mastered >= 10, desc: 'Used translation mode', col: '#8b5cf6' },
  ], [avgAcc, totalSessions, streak, mastered, totalQuizzes, totalAttempts])

  // Check for newly earned achievements
  useEffect(() => {
    if (loading || !achievements.length) return

    const currentEarned = achievements.filter(a => a.earned).map(a => a.id)

    if (previousAchievementsRef.current !== null) {
      const newlyEarned = achievements.filter(a =>
        a.earned && !previousAchievementsRef.current.includes(a.id)
      )
      if (newlyEarned.length > 0) {
        setAchievementToast(newlyEarned[0])
        setTimeout(() => setAchievementToast(null), 4000)
      }
    }

    previousAchievementsRef.current = currentEarned
  }, [achievements, loading])

  const MODE_COLOR = { practice: '#10b981', quiz: '#e76f51', translate: '#6366f1', learn: '#8b5cf6' }
  const timeAgo = (iso) => {
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000)
    if (s < 60) return 'just now'
    if (s < 3600) return `${Math.floor(s / 60)}m ago`
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`
    return `${Math.floor(s / 86400)}d ago`
  }

  const ADMIN_QUICK_LINKS = [
    { label: 'Manage Users', desc: 'Search, filter, edit roles', tab: 'users', icon: P.grad, color: '#2d6a4f' },
    { label: 'Analytics', desc: 'Letter accuracy heatmap', tab: 'analytics', icon: P.chart, color: '#6366f1' },
    { label: 'Activity Feed', desc: 'Recent sessions across all users', tab: 'activity', icon: P.target, color: '#e76f51' },
    { label: 'System Overview', desc: 'Stats, models, weekly chart', tab: 'overview', icon: P.trophy, color: '#f59e0b' },
  ]

  const tabs = isAdmin ? ['overview', 'leaderboard', 'activity'] : ['stats', 'achievements', 'leaderboard', 'history']

  // Compute current student's rank positions (1-indexed) across all leaderboard sorts
  const myRanks = useMemo(() => {
    if (!user || isAdmin || !studentLeaderboard.length) return {}
    const byField = (field) => {
      const sorted = [...studentLeaderboard].sort((a, b) => b[field] - a[field])
      const idx = sorted.findIndex(u => u.id === user.id)
      return idx >= 0 ? idx + 1 : null
    }
    return {
      sessions: byField('sessions'),
      accuracy: byField('avg_acc'),
      mastered: byField('mastered'),
    }
  }, [studentLeaderboard, user, isAdmin])

  const topRanks = !isAdmin && Object.entries(myRanks).filter(([, r]) => r !== null && r <= 3)

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '90px 24px 60px' }}>
        {/* Profile header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 20, marginBottom: 36,
                   background: 'var(--card)', border: '1px solid rgba(45,106,79,0.22)',
                   borderRadius: 24, padding: '24px', flexWrap: 'wrap' }}>
          <AvatarSVG avatarId={user?.avatar_id || 1} size={72} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontSize: '1.6rem', fontWeight: 800 }}>{user?.username || 'Learner'}</h1>
            <p style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>
              {user?.email}{user?.created_at ? ` \u00B7 Joined ${formatDate(user.created_at)}` : ''}
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 8, flexWrap: 'wrap' }}>
              {streak > 0 && (
                <span style={{ background: 'rgba(245,158,11,0.15)', border: '1px solid rgba(245,158,11,0.3)',
                               color: '#f59e0b', borderRadius: 50, padding: '3px 12px', fontSize: '0.78rem', fontWeight: 600,
                               display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                  <Ico d={P.flame} size={14} color="#f59e0b" /> {streak}-Day Streak
                </span>
              )}
              <span style={{ background: 'rgba(45,106,79,0.14)', border: '1px solid rgba(45,106,79,0.28)',
                             color: '#40926a', borderRadius: 50, padding: '3px 12px', fontSize: '0.78rem', fontWeight: 600,
                             display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                <Ico d={P.grad} size={14} color="#40926a" /> {user?.role === 'admin' ? 'Admin' : 'Student'}
              </span>
              {/* Top-3 rank badges */}
              {!isAdmin && topRanks && topRanks.map(([field, rank]) => {
                const rankEmoji = rank === 1 ? '\uD83E\uDD47' : rank === 2 ? '\uD83E\uDD48' : '\uD83E\uDD49'
                const rankColors = ['#c9a227', '#9ca3af', '#cd7f32']
                const col = rankColors[rank - 1]
                const fieldLabel = { sessions: 'Sessions', accuracy: 'Accuracy', mastered: 'Mastery' }[field]
                return (
                  <motion.span key={field}
                    initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', stiffness: 300 }}
                    style={{
                      background: `${col}20`, border: `1px solid ${col}55`,
                      color: col, borderRadius: 50, padding: '3px 12px', fontSize: '0.78rem', fontWeight: 700,
                      display: 'inline-flex', alignItems: 'center', gap: 5,
                      boxShadow: `0 2px 10px ${col}30`,
                    }}>
                    <span style={{ fontSize: '1rem' }}>{rankEmoji}</span> #{rank} {fieldLabel}
                  </motion.span>
                )
              })}
            </div>
          </div>
          {/* Edit Profile Button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setEditMode(true)}
            style={{
              padding: '10px 18px', borderRadius: 12,
              background: 'rgba(45,106,79,0.1)', border: '1px solid rgba(45,106,79,0.25)',
              color: '#2d6a4f', fontWeight: 600, fontSize: '0.85rem',
              cursor: 'pointer', fontFamily: 'var(--font)',
              display: 'flex', alignItems: 'center', gap: 6
            }}
          >
            <Ico d={P.pen} size={14} color="#2d6a4f" /> Edit Profile
          </motion.button>
        </motion.div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 28,
                       background: 'var(--card)', borderRadius: 12, padding: 4, width: 'fit-content' }}>
          {tabs.map(t => (
            <button key={t} onClick={() => setActiveTab(t)}
              style={{
                padding: '8px 20px', borderRadius: 10, border: 'none', cursor: 'pointer',
                background: activeTab === t ? 'rgba(45,106,79,0.28)' : 'transparent',
                color: activeTab === t ? '#40926a' : 'var(--text2)',
                fontFamily: 'var(--font)', fontWeight: 600, fontSize: '0.85rem',
                textTransform: 'capitalize', transition: 'all 0.2s',
              }}>{t}</button>
          ))}
        </div>

        {/* ---- ADMIN TABS ---- */}
        {isAdmin && activeTab === 'overview' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 22 }}>

            {/* Stat cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 14 }}>
              {[
                { v: loading ? '...' : (adminStats?.total_users ?? 0), l: 'Total Users', c: '#2d6a4f', ico: P.users },
                { v: loading ? '...' : (adminStats?.total_sessions ?? 0), l: 'All Sessions', c: '#e76f51', ico: P.chart },
                { v: loading ? '...' : (adminStats?.total_quizzes ?? 0), l: 'Quizzes Taken', c: '#8b5cf6', ico: P.brain },
                { v: loading ? '...' : Number(adminStats?.total_attempts ?? 0).toLocaleString(), l: 'Attempts', c: '#6366f1', ico: P.target },
                { v: loading ? '...' : `${adminStats?.avg_accuracy ?? 0}%`, l: 'Avg Accuracy', c: '#10b981', ico: P.star },
                { v: loading ? '...' : (adminStats?.new_users_week ?? 0), l: 'New This Week', c: '#f59e0b', ico: P.zap },
                { v: loading ? '...' : (adminStats?.sessions_today ?? 0), l: 'Sessions Today', c: '#06b6d4', ico: P.activity },
              ].map(({ v, l, c, ico }) => (
                <motion.div key={l} whileHover={{ y: -3, boxShadow: `0 8px 24px ${c}20` }}
                  style={{ background: 'var(--card)', border: `1px solid ${c}25`, borderRadius: 16,
                            padding: '18px 14px', textAlign: 'center', transition: 'box-shadow 0.2s' }}>
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 6 }}>
                    <Ico d={ico} size={20} color={c} />
                  </div>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', fontWeight: 800, color: c }}>{v}</div>
                  <div style={{ color: 'var(--text2)', fontSize: '0.75rem', marginTop: 2 }}>{l}</div>
                </motion.div>
              ))}
            </div>

            {/* Weekly chart + active model */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
              {/* Sessions this week chart */}
              <div style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)', borderRadius: 20, padding: '22px' }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, marginBottom: 14, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ico d={P.chart} size={16} color="#2d6a4f" /> Activity This Week
                </h3>
                {adminWeekly.length > 0 ? (
                  <ResponsiveContainer width="100%" height={160}>
                    <BarChart data={adminWeekly} margin={{ top: 0, right: 0, left: -28, bottom: 0 }}>
                      <XAxis dataKey="day" stroke="#bbb" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
                      <YAxis stroke="#bbb" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
                      <Tooltip contentStyle={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.3)', borderRadius: 8, fontSize: '0.78rem' }}
                        formatter={(v, name) => [v, name === 'sessions' ? 'Sessions' : 'New Users']} />
                      <Bar dataKey="sessions" fill="#2d6a4f" radius={[4,4,0,0]} />
                      <Bar dataKey="new_users" fill="#e76f51" radius={[4,4,0,0]} />
                      <defs>
                        <linearGradient id="adminBarGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#40926a" /><stop offset="100%" stopColor="#2d6a4f" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                ) : (
                  <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)', fontSize: '0.85rem' }}>
                    {loading ? 'Loading...' : 'No session data this week'}
                  </div>
                )}
                <div style={{ display: 'flex', gap: 14, marginTop: 10 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text2)' }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: '#2d6a4f', display: 'inline-block' }} /> Sessions
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: '0.72rem', color: 'var(--text2)' }}>
                    <span style={{ width: 10, height: 10, borderRadius: 2, background: '#e76f51', display: 'inline-block' }} /> New Users
                  </span>
                </div>
              </div>

              {/* Platform health */}
              <div style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)', borderRadius: 20, padding: '22px', display: 'flex', flexDirection: 'column', gap: 14 }}>
                <h3 style={{ fontSize: '0.9rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                  <Ico d={P.shield} size={16} color="#10b981" /> Platform Health
                </h3>

                {/* Active model */}
                {adminStats?.active_model ? (
                  <div style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 14, padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{ width: 10, height: 10, borderRadius: '50%', background: '#10b981', boxShadow: '0 0 8px #10b981', flexShrink: 0 }} />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.85rem' }}>{adminStats.active_model.name}</div>
                      <div style={{ color: 'var(--text2)', fontSize: '0.72rem' }}>Model accuracy: {adminStats.active_model.accuracy ? `${adminStats.active_model.accuracy}%` : 'N/A'}</div>
                    </div>
                    <span style={{ fontSize: '0.7rem', padding: '3px 10px', borderRadius: 20, background: 'rgba(16,185,129,0.15)', color: '#10b981', fontWeight: 700 }}>ACTIVE</span>
                  </div>
                ) : (
                  <div style={{ fontSize: '0.82rem', color: 'var(--text2)', padding: '10px 0' }}>No active model configured.</div>
                )}

                {/* Quick navigation cards */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 4 }}>
                  {[
                    { label: 'Manage Users', ico: P.users, color: '#2d6a4f', tab: 'users' },
                    { label: 'Analytics', ico: P.chart, color: '#6366f1', tab: 'analytics' },
                    { label: 'Activity', ico: P.activity, color: '#e76f51', tab: 'activity' },
                    { label: 'System', ico: P.trophy, color: '#f59e0b', tab: 'overview' },
                  ].map(link => (
                    <motion.div key={link.label} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/admin', { state: { tab: link.tab } })}
                      style={{ background: `${link.color}10`, border: `1px solid ${link.color}28`, borderRadius: 12,
                                padding: '10px 12px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
                      <Ico d={link.ico} size={14} color={link.color} />
                      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: link.color }}>{link.label}</span>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {isAdmin && activeTab === 'leaderboard' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
            {/* Sort controls */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {[['sessions', 'Sessions', '#e76f51'], ['accuracy', 'Accuracy', '#10b981'], ['mastered', 'Mastered Letters', '#2d6a4f']].map(([key, label, color]) => (
                <motion.button key={key} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={async () => {
                    setLbSort(key)
                    try {
                      const res = await axios.get(`/api/admin/leaderboard?limit=10&sort=${key}`)
                      setAdminLeaderboard(res.data.leaderboard || [])
                    } catch {}
                  }}
                  style={{
                    padding: '7px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
                    background: lbSort === key ? `linear-gradient(135deg, ${color}, ${color}bb)` : `${color}14`,
                    color: lbSort === key ? '#fff' : color,
                    fontFamily: 'var(--font)', fontWeight: 700, fontSize: '0.8rem',
                    border: `1px solid ${color}40`,
                  }}>{label}</motion.button>
              ))}
            </div>

            {/* Leaderboard list */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {loading ? (
                <p style={{ color: 'var(--text2)', textAlign: 'center', padding: 40 }}>Loading...</p>
              ) : adminLeaderboard.length === 0 ? (
                <p style={{ color: 'var(--text2)', textAlign: 'center', padding: 40 }}>No student data yet.</p>
              ) : adminLeaderboard.map((u, i) => {
                const rankColors = ['#c9a227', '#9ca3af', '#cd7f32']
                const rankColor = rankColors[i] || 'var(--dim)'
                const rankEmoji = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null
                const accColor = u.avg_acc >= 80 ? '#10b981' : u.avg_acc >= 60 ? '#f59e0b' : '#ef4444'
                return (
                  <motion.div key={u.id}
                    initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    whileHover={{ x: 3 }}
                    style={{ background: 'var(--card)', border: `1px solid ${i < 3 ? rankColor + '35' : 'rgba(45,106,79,0.12)'}`,
                              borderRadius: 16, padding: '14px 18px',
                              display: 'flex', alignItems: 'center', gap: 14,
                              boxShadow: i < 3 ? `0 2px 12px ${rankColor}18` : 'none' }}>
                    {/* Rank */}
                    <div style={{ width: 32, textAlign: 'center', flexShrink: 0 }}>
                      {rankEmoji
                        ? <span style={{ fontSize: '1.4rem' }}>{rankEmoji}</span>
                        : <span style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1rem', color: 'var(--dim)' }}>#{i + 1}</span>}
                    </div>
                    {/* Avatar + name */}
                    <AvatarSVG avatarId={u.avatar_id || 1} size={38} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.9rem', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{u.username}</div>
                      <div style={{ color: 'var(--text2)', fontSize: '0.7rem', marginTop: 2 }}>
                        {u.sessions} session{u.sessions !== 1 ? 's' : ''} &middot; {u.mastered} mastered
                      </div>
                    </div>
                    {/* Accuracy bar */}
                    <div style={{ minWidth: 90 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: '0.68rem', color: 'var(--text2)' }}>Accuracy</span>
                        <span style={{ fontSize: '0.72rem', fontWeight: 800, color: accColor }}>{u.avg_acc}%</span>
                      </div>
                      <div style={{ height: 5, background: 'rgba(45,106,79,0.1)', borderRadius: 3 }}>
                        <div style={{ height: '100%', borderRadius: 3, background: accColor, width: `${u.avg_acc}%`, transition: 'width 0.6s' }} />
                      </div>
                    </div>
                    {/* Link to admin */}
                    <motion.button whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}
                      onClick={() => navigate('/admin', { state: { tab: 'users' } })}
                      style={{ background: 'none', border: '1px solid rgba(45,106,79,0.25)', borderRadius: 8,
                                padding: '6px 8px', cursor: 'pointer', flexShrink: 0 }}>
                      <Ico d={P.arrow} size={14} color="#2d6a4f" />
                    </motion.button>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}

        {isAdmin && activeTab === 'activity' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {loading ? (
              <p style={{ color: 'var(--text2)', textAlign: 'center', padding: 40 }}>Loading...</p>
            ) : adminActivity.length > 0 ? adminActivity.map((s, i) => {
              const modeClr = { practice: '#10b981', quiz: '#e76f51', translate: '#c9a227' }
              const modeIco = { practice: P.target, quiz: P.brain, translate: P.camera }
              const col = modeClr[s.mode] || '#6366f1'
              const acc = Math.round(s.accuracy || 0)
              const mins = Math.floor((s.duration_sec || 0) / 60)
              const secs = (s.duration_sec || 0) % 60
              return (
                <motion.div key={s.id}
                  initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.03 }}
                  whileHover={{ x: 2 }}
                  style={{ background: 'var(--card)', border: `1px solid ${col}20`,
                            borderRadius: 14, padding: '12px 16px',
                            display: 'flex', alignItems: 'center', gap: 12 }}>
                  {/* Mode icon */}
                  <div style={{ width: 36, height: 36, borderRadius: 10, flexShrink: 0,
                                 background: `${col}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Ico d={modeIco[s.mode] || P.target} size={17} color={col} />
                  </div>
                  {/* User + mode */}
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 7, flexWrap: 'wrap' }}>
                      <span style={{ fontWeight: 700, fontSize: '0.88rem' }}>{s.username}</span>
                      <span style={{ fontSize: '0.65rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                                     background: `${col}18`, color: col, border: `1px solid ${col}30` }}>
                        {(s.mode || '').toUpperCase()}
                      </span>
                    </div>
                    <div style={{ color: 'var(--text2)', fontSize: '0.7rem', marginTop: 2 }}>
                      {s.score != null ? `Score: ${s.score}` : ''}
                      {s.duration_sec ? ` · ${mins > 0 ? `${mins}m ${secs}s` : `${secs}s`}` : ''}
                    </div>
                  </div>
                  {/* Accuracy */}
                  <div style={{ minWidth: 70, textAlign: 'right' }}>
                    <div style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.92rem',
                                   color: acc >= 70 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444' }}>
                      {acc > 0 ? `${acc}%` : '--'}
                    </div>
                    <div style={{ fontSize: '0.65rem', color: 'var(--dim)' }}>{timeAgo(s.created_at)}</div>
                  </div>
                </motion.div>
              )
            }) : (
              <p style={{ color: 'var(--text2)', fontSize: '0.85rem', textAlign: 'center', padding: 40 }}>No activity yet.</p>
            )}
          </motion.div>
        )}

        {/* ---- STUDENT TABS ---- */}
        {!isAdmin && activeTab === 'stats' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* Summary stats */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                           gap: 14, marginBottom: 28 }}>
              {[
                [loading ? '--' : `${avgAcc}%`, 'Avg Accuracy', '#2d6a4f'],
                [loading ? '--' : totalSessions, 'Sessions', '#e76f51'],
                [loading ? '--' : totalAttempts, 'Attempts', '#10b981'],
                [loading ? '--' : `${mastered} letters`, 'Mastered', '#f59e0b'],
              ].map(([v, l, c]) => (
                <div key={l} style={{ background: 'var(--card)', border: `1px solid ${c}25`,
                                       borderRadius: 16, padding: '16px', textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', fontWeight: 800, color: c }}>{v}</div>
                  <div style={{ color: 'var(--text2)', fontSize: '0.78rem', marginTop: 2 }}>{l}</div>
                </div>
              ))}
            </div>

            {/* Mastered Letters Grid */}
            <div style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.18)',
                           borderRadius: 20, padding: '24px', marginBottom: 20 }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Ico d={P.hand} size={18} color="#2d6a4f" /> Mastered Letters
                <span style={{ marginLeft: 'auto', fontFamily: 'var(--mono)', color: '#40926a', fontSize: '0.9rem' }}>
                  {masteredLetters.length} / 26
                </span>
              </h3>
              <p style={{ color: 'var(--text2)', fontSize: '0.72rem', marginBottom: 14 }}>
                Letters with ≥ 80% accuracy and at least 5 attempts across all modes.
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => {
                  const acc = letterStats[l]?.accuracy || 0
                  const total = letterStats[l]?.total || 0
                  const isMastered = total >= 5 && acc >= 80
                  const hasTried = total > 0
                  return (
                    <div key={l} title={hasTried ? `${l}: ${acc}% (${total} attempts)` : `${l}: Not attempted`}
                      style={{
                        width: 36, height: 36, borderRadius: 8,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.95rem',
                        background: isMastered
                          ? 'linear-gradient(135deg, #2d6a4f, #40926a)'
                          : hasTried ? `rgba(${acc >= 60 ? '245,158,11' : '239,68,68'},0.12)` : 'rgba(45,106,79,0.06)',
                        border: isMastered
                          ? '1px solid #40926a'
                          : hasTried ? `1px solid rgba(${acc >= 60 ? '245,158,11' : '239,68,68'},0.3)` : '1px solid rgba(45,106,79,0.12)',
                        color: isMastered ? '#fff'
                          : hasTried ? (acc >= 60 ? '#f59e0b' : '#ef4444') : 'var(--dim)',
                        cursor: 'default', transition: 'all 0.2s',
                        boxShadow: isMastered ? '0 2px 8px rgba(45,106,79,0.35)' : 'none',
                      }}>{l}</div>
                  )
                })}
              </div>
            </div>

            {/* Per-letter accuracy chart */}
            <div style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.18)',
                           borderRadius: 20, padding: '24px' }}>
              <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Ico d={P.chart} size={18} color="#2d6a4f" /> Per-Letter Accuracy
              </h3>
              {loading ? (
                <div style={{ height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)' }}>
                  Loading...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={accuracyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                    <XAxis dataKey="letter" stroke="#666" tick={{ fontSize: 9, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                    <YAxis domain={[0, 100]} stroke="#666" tick={{ fontSize: 9, fill: 'var(--dim)' }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ background: '#fffdf7', border: '1px solid #2d6a4f', borderRadius: 8, color: 'var(--ink)', fontSize: '0.78rem' }}
                      formatter={v => [`${v}%`]} />
                    <Bar dataKey="accuracy" fill="url(#barGrad2)" radius={[3, 3, 0, 0]} />
                    <defs>
                      <linearGradient id="barGrad2" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#40926a" /><stop offset="100%" stopColor="#2d6a4f" />
                      </linearGradient>
                    </defs>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>
          </motion.div>
        )}

        {!isAdmin && activeTab === 'leaderboard' && (() => {
          const sortByField = async (key) => {
            setLbSortStudent(key)
            try {
              const res = await axios.get(`/api/user/leaderboard?limit=50&sort=${key}`)
              setStudentLeaderboard(res.data.leaderboard || [])
            } catch {}
          }
          const sortedBoard = [...studentLeaderboard].sort((a, b) => {
            if (lbSortStudent === 'accuracy') return b.avg_acc - a.avg_acc
            if (lbSortStudent === 'mastered') return b.mastered - a.mastered
            return b.sessions - a.sessions
          })
          return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
              {/* Header */}
              <div style={{ background: 'linear-gradient(135deg, rgba(45,106,79,0.08), rgba(201,162,39,0.06))',
                             border: '1px solid rgba(45,106,79,0.18)', borderRadius: 20, padding: '20px 24px',
                             display: 'flex', alignItems: 'center', gap: 16 }}>
                <span style={{ fontSize: '2.2rem' }}>🏆</span>
                <div>
                  <div style={{ fontWeight: 800, fontSize: '1.1rem' }}>Student Leaderboard</div>
                  <div style={{ color: 'var(--text2)', fontSize: '0.78rem', marginTop: 2 }}>See how you rank among all learners on PulseASL.</div>
                </div>
              </div>

              {/* Sort controls */}
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[['sessions', 'Sessions', '#e76f51'], ['accuracy', 'Accuracy', '#10b981'], ['mastered', 'Mastered Letters', '#2d6a4f']].map(([key, label, color]) => (
                  <motion.button key={key} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                    onClick={() => sortByField(key)}
                    style={{
                      padding: '7px 16px', borderRadius: 20, cursor: 'pointer',
                      background: lbSortStudent === key ? `linear-gradient(135deg, ${color}, ${color}bb)` : `${color}14`,
                      color: lbSortStudent === key ? '#fff' : color,
                      fontFamily: 'var(--font)', fontWeight: 700, fontSize: '0.8rem',
                      border: `1px solid ${color}40`,
                    }}>{label}</motion.button>
                ))}
              </div>

              {/* Board rows */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {loading ? (
                  <p style={{ color: 'var(--text2)', textAlign: 'center', padding: 40 }}>Loading...</p>
                ) : sortedBoard.length === 0 ? (
                  <p style={{ color: 'var(--text2)', textAlign: 'center', padding: 40 }}>No data yet.</p>
                ) : sortedBoard.map((u, i) => {
                  const isMe = u.id === user?.id
                  const rankEmoji = i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : null
                  const rankColors = ['#c9a227', '#9ca3af', '#cd7f32']
                  const rankColor = rankColors[i] || 'var(--dim)'
                  const accColor = u.avg_acc >= 80 ? '#10b981' : u.avg_acc >= 60 ? '#f59e0b' : '#ef4444'
                  return (
                    <motion.div key={u.id}
                      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      whileHover={{ x: isMe ? 0 : 3 }}
                      style={{
                        background: isMe
                          ? 'linear-gradient(135deg, rgba(45,106,79,0.12), rgba(64,146,106,0.06))'
                          : 'var(--card)',
                        border: isMe
                          ? '2px solid rgba(45,106,79,0.45)'
                          : `1px solid ${i < 3 ? rankColor + '35' : 'rgba(45,106,79,0.12)'}`,
                        borderRadius: 16, padding: '14px 18px',
                        display: 'flex', alignItems: 'center', gap: 14,
                        boxShadow: isMe ? '0 4px 20px rgba(45,106,79,0.15)' : i < 3 ? `0 2px 12px ${rankColor}18` : 'none',
                        position: 'relative',
                      }}>
                      {isMe && (
                        <div style={{ position: 'absolute', top: -1, right: 12,
                                       background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                                       color: '#fff', fontSize: '0.62rem', fontWeight: 800,
                                       padding: '2px 10px', borderRadius: '0 0 8px 8px', letterSpacing: 1 }}>YOU</div>
                      )}
                      {/* Rank */}
                      <div style={{ width: 32, textAlign: 'center', flexShrink: 0 }}>
                        {rankEmoji
                          ? <span style={{ fontSize: '1.4rem' }}>{rankEmoji}</span>
                          : <span style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1rem', color: 'var(--dim)' }}>#{i + 1}</span>}
                      </div>
                      {/* Avatar + name */}
                      <AvatarSVG avatarId={u.avatar_id || 1} size={38} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontWeight: isMe ? 800 : 700, fontSize: '0.9rem',
                                       overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                                       color: isMe ? '#2d6a4f' : 'var(--ink)' }}>
                          {u.username}{isMe ? ' (You)' : ''}
                        </div>
                        <div style={{ color: 'var(--text2)', fontSize: '0.7rem', marginTop: 2 }}>
                          {u.sessions} session{u.sessions !== 1 ? 's' : ''} · {u.mastered} mastered
                        </div>
                      </div>
                      {/* Accuracy mini bar */}
                      <div style={{ minWidth: 88 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                          <span style={{ fontSize: '0.65rem', color: 'var(--text2)' }}>Accuracy</span>
                          <span style={{ fontSize: '0.72rem', fontWeight: 800, color: accColor }}>{u.avg_acc}%</span>
                        </div>
                        <div style={{ height: 5, background: 'rgba(45,106,79,0.1)', borderRadius: 3 }}>
                          <div style={{ height: '100%', borderRadius: 3, background: accColor,
                                         width: `${u.avg_acc}%`, transition: 'width 0.6s' }} />
                        </div>
                      </div>
                    </motion.div>
                  )
                })}
              </div>
            </motion.div>
          )
        })()}

        {!isAdmin && activeTab === 'achievements' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: 14 }}>
            {achievements.filter(a => a.earned).length > 0 ? (
              achievements.filter(a => a.earned).map((a, i) => (
                <motion.div key={a.id} initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.06 }}
                  style={{ background: 'rgba(45,106,79,0.09)',
                            border: '1px solid rgba(45,106,79,0.28)',
                            borderRadius: 16, padding: '20px 16px', textAlign: 'center' }}>
                  <div style={{ width: 48, height: 48, borderRadius: '50%', marginBottom: 8,
                                background: `${a.col}18`, display: 'flex',
                                alignItems: 'center', justifyContent: 'center', margin: '0 auto 8px' }}>
                    <Ico d={a.ico} size={24} color={a.col} />
                  </div>
                  <div style={{ fontWeight: 700, fontSize: '0.9rem', marginBottom: 4 }}>{a.title}</div>
                  <div style={{ color: 'var(--text2)', fontSize: '0.75rem' }}>{a.desc}</div>
                  <div style={{ marginTop: 8, color: '#40926a', fontSize: '0.72rem', fontWeight: 700 }}>Earned</div>
                </motion.div>
              ))
            ) : (
              <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40, color: 'var(--text2)' }}>
                <Ico d={P.trophy} size={48} color="var(--dim)" />
                <p style={{ marginTop: 12, fontSize: '0.9rem' }}>No achievements yet. Start practicing to earn badges!</p>
              </div>
            )}
          </motion.div>
        )}

        {!isAdmin && activeTab === 'history' && (() => {
          // Merge sessions + quiz results, sort by date desc
          const quizEntries = quizHistory.map(q => ({
            _type: 'quiz',
            id: `q${q.id}`,
            mode: 'quiz',
            sub_mode: null,
            score: q.score,
            total: q.total,
            accuracy: q.pct,
            duration_sec: null,
            letter_results: [],
            created_at: q.created_at,
          }))
          const sessionEntries = sessions.map(s => ({ _type: 'session', ...s }))
          const all = [...sessionEntries, ...quizEntries]
            .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

          const subLabel = { sequential: 'Sequential', shuffle: 'Shuffle', weak: 'Weak Focus', timed: 'Timed' }
          const subColor = { sequential: '#2d6a4f', shuffle: '#7c3aed', weak: '#e76f51', timed: '#f59e0b' }

          return (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {all.length > 0 ? all.map((s, i) => {
                const mi = modeIcon(s.mode)
                const acc = Math.round(s.accuracy || 0)
                const total = s._type === 'quiz' ? s.total : (s.letter_results || []).length || 0
                const correct = s._type === 'quiz' ? s.score : (s.score || 0)
                const mins = Math.floor((s.duration_sec || 0) / 60)
                const secs = (s.duration_sec || 0) % 60
                const durStr = s.duration_sec ? (mins > 0 ? `${mins}m ${secs}s` : `${secs}s`) : null
                const dateStr = s.created_at
                  ? new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                  : ''
                const medal = acc >= 90 ? '🏆' : acc >= 70 ? '🥈' : acc >= 50 ? '👏' : '💪'
                const hasReport = s._type === 'session' && (s.letter_results || []).length > 0

                return (
                  <motion.div key={s.id || i} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.14)',
                              borderRadius: 16, padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                    {/* Top row */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                      <span style={{ fontSize: '1.4rem' }}>{medal}</span>
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                          <span style={{ fontWeight: 700, fontSize: '0.9rem' }}>{mi.label} Session</span>
                          {s.sub_mode && (
                            <span style={{ padding: '2px 9px', borderRadius: 20, fontSize: '0.68rem', fontWeight: 700,
                                           background: `${subColor[s.sub_mode] || '#2d6a4f'}18`,
                                           border: `1px solid ${subColor[s.sub_mode] || '#2d6a4f'}40`,
                                           color: subColor[s.sub_mode] || '#2d6a4f' }}>
                              {subLabel[s.sub_mode] || s.sub_mode}
                            </span>
                          )}
                        </div>
                        <div style={{ color: 'var(--text2)', fontSize: '0.72rem', marginTop: 2 }}>
                          {dateStr}{durStr ? ` · ${durStr}` : ''}
                        </div>
                      </div>
                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1rem',
                                       color: acc >= 70 ? '#40926a' : acc >= 50 ? '#f59e0b' : '#ef4444' }}>
                          {acc}%
                        </div>
                        {total > 0 && (
                          <div style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>
                            {correct}/{total} correct
                          </div>
                        )}
                      </div>
                      {hasReport && (
                        <button
                          title="Download session report"
                          onClick={() => downloadReport({
                            subMode: s.sub_mode || 'sequential',
                            sessionLetters: s.letter_results || [],
                            durationSec: s.duration_sec || 0,
                            date: dateStr,
                          })}
                          style={{ background: 'none', border: '1px solid rgba(45,106,79,0.25)',
                                    borderRadius: 8, padding: '6px 8px', cursor: 'pointer',
                                    color: '#2d6a4f', flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                          <Ico d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3" size={15} color="#2d6a4f" />
                        </button>
                      )}
                    </div>
                    {/* Accuracy bar */}
                    <div>
                      <div style={{ height: 5, background: 'rgba(45,106,79,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: 3,
                                       background: acc >= 70 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444',
                                       width: `${acc}%`, transition: 'width 0.6s' }} />
                      </div>
                    </div>
                  </motion.div>
                )
              }) : (
                <p style={{ color: 'var(--text2)', fontSize: '0.85rem', textAlign: 'center', padding: 40 }}>
                  {loading ? 'Loading...' : 'No sessions yet. Start practicing!'}
                </p>
              )}
            </motion.div>
          )
        })()}
      </div>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {editMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditMode(false)}
            style={{
              position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)',
              backdropFilter: 'blur(6px)', zIndex: 9999,
              display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={e => e.stopPropagation()}
              style={{
                background: 'var(--card)', border: '1px solid rgba(45,106,79,0.3)',
                borderRadius: 24, padding: '32px', maxWidth: 420, width: '100%',
                boxShadow: '0 12px 48px rgba(26,26,46,0.25)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                <h2 style={{ fontSize: '1.3rem', fontWeight: 700 }}>Edit Profile</h2>
                <button
                  onClick={() => setEditMode(false)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.5rem', color: 'var(--dim)' }}
                >x</button>
              </div>

              {/* Avatar Selection */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 10, color: 'var(--text2)' }}>
                  Select Avatar
                </label>
                <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
                  {[1, 2, 3, 4, 5, 6].map(id => (
                    <motion.div
                      key={id}
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => setEditForm(f => ({ ...f, avatar_id: id }))}
                      style={{
                        cursor: 'pointer', borderRadius: '50%', padding: 4,
                        border: editForm.avatar_id === id ? '3px solid #2d6a4f' : '3px solid transparent',
                        background: editForm.avatar_id === id ? 'rgba(45,106,79,0.1)' : 'transparent'
                      }}
                    >
                      <AvatarSVG avatarId={id} size={48} />
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Username Field */}
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>
                  Username
                </label>
                <input
                  type="text"
                  value={editForm.username}
                  onChange={e => setEditForm(f => ({ ...f, username: e.target.value }))}
                  style={{
                    width: '100%', padding: '12px 14px', borderRadius: 12,
                    border: '1px solid rgba(45,106,79,0.25)', background: 'var(--bg)',
                    fontFamily: 'var(--font)', fontSize: '0.95rem', color: 'var(--ink)', outline: 'none'
                  }}
                />
              </div>

              {/* Email Field */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: 'block', fontSize: '0.82rem', fontWeight: 600, marginBottom: 6, color: 'var(--text2)' }}>
                  Email
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  onChange={e => setEditForm(f => ({ ...f, email: e.target.value }))}
                  style={{
                    width: '100%', padding: '12px 14px', borderRadius: 12,
                    border: '1px solid rgba(45,106,79,0.25)', background: 'var(--bg)',
                    fontFamily: 'var(--font)', fontSize: '0.95rem', color: 'var(--ink)', outline: 'none'
                  }}
                />
              </div>

              {/* Error Message */}
              {editError && (
                <p style={{ color: '#ef4444', fontSize: '0.82rem', marginBottom: 16 }}>{editError}</p>
              )}

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: 12 }}>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={() => setEditMode(false)}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 12,
                    background: 'rgba(45,106,79,0.08)', border: '1px solid rgba(45,106,79,0.2)',
                    color: 'var(--text)', fontWeight: 600, fontSize: '0.9rem',
                    cursor: 'pointer', fontFamily: 'var(--font)'
                  }}
                >
                  Cancel
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={handleSaveProfile}
                  disabled={saving}
                  style={{
                    flex: 1, padding: '12px', borderRadius: 12,
                    background: 'linear-gradient(135deg, #2d6a4f, #40926a)', border: 'none',
                    color: '#fff', fontWeight: 700, fontSize: '0.9rem',
                    cursor: saving ? 'not-allowed' : 'pointer', fontFamily: 'var(--font)',
                    opacity: saving ? 0.7 : 1
                  }}
                >
                  {saving ? 'Saving...' : 'Save Changes'}
                </motion.button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Achievement Toast Notification */}
      <AnimatePresence>
        {achievementToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 50, scale: 0.9 }}
            style={{
              position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
              background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
              borderRadius: 16, padding: '16px 24px',
              display: 'flex', alignItems: 'center', gap: 16,
              boxShadow: '0 8px 32px rgba(45,106,79,0.4)',
              zIndex: 1000, minWidth: 280
            }}
          >
            <div style={{
              width: 48, height: 48, borderRadius: '50%',
              background: `${achievementToast.col}30`,
              display: 'flex', alignItems: 'center', justifyContent: 'center'
            }}>
              <Ico d={achievementToast.ico} size={24} color={achievementToast.col} />
            </div>
            <div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem' }}>
                {String.fromCodePoint(0x1F389)} Achievement Unlocked!
              </div>
              <div style={{ color: 'rgba(255,255,255,0.9)', fontSize: '0.85rem', marginTop: 2 }}>
                {achievementToast.title}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
