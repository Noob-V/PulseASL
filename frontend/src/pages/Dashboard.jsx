import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import axios from 'axios'
import useAuth from '../context/AuthContext'
import Navbar from '../components/Navbar'
import { AvatarSVG } from '../components/Avatars'
import { downloadReport } from '../utils/reportUtils'

/* -- SVG icon helper -- */
function Ico({ d, size = 20, color = '#2d6a4f' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}

const IC = {
  target: "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 18a6 6 0 100-12 6 6 0 000 12z M12 14a2 2 0 100-4 2 2 0 000 4z",
  file:   "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6",
  flame:  "M12 22c-4-2-8-6-8-11a8.1 8.1 0 0116 0c0 5-4 9-8 11z M12 22c2-1 4-3 4-6a4 4 0 00-8 0c0 3 2 5 4 6z",
  hand:   "M18 11V6a1 1 0 00-2 0V3a1 1 0 00-2 0v3a1 1 0 00-2 0v3a1 1 0 00-2 0v6l-2.5-2.5a1 1 0 00-1.5 0L7.5 14 12 20h7a2 2 0 002-2v-4a4 4 0 00-3-3.87",
  chart:  "M18 20V10 M12 20V4 M6 20v-6",
  clip:   "M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8",
  brain:  "M12 2a5 5 0 015 5v2a5 5 0 01-10 0V7a5 5 0 015-5z M12 14v8 M8 18h8",
  camera: "M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 13a4 4 0 100 8 4 4 0 000-8z",
  book:     "M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z",
  user:     "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 3a4 4 0 100 8 4 4 0 000-8z",
  download: "M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3",
}

function StatCard({ icon, value, label, color = '#2d6a4f', delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
      transition={{ delay }} whileHover={{ y: -4 }}
      style={{ background: 'var(--card)', border: `1px solid ${color}25`,
               borderRadius: 16, padding: '20px 22px', position: 'relative', overflow: 'hidden',
               boxShadow: '0 2px 12px rgba(26,26,46,0.05)' }}>
      <div style={{ position: 'absolute', top: -10, right: -10, opacity: 0.07 }}>{icon}</div>
      <div style={{ marginBottom: 4 }}>{icon}</div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: '1.6rem', fontWeight: 700, color }}>{value}</div>
      <div style={{ color: 'var(--text2)', fontSize: '0.8rem', marginTop: 2 }}>{label}</div>
    </motion.div>
  )
}

function QuickAction({ to, icon, label, color, delay = 0 }) {
  return (
    <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
      transition={{ delay }} whileHover={{ scale: 1.04, boxShadow: `0 20px 40px ${color}30` }}
      whileTap={{ scale: 0.97 }}>
      <Link to={to} style={{
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10,
        background: `linear-gradient(135deg, ${color}18, ${color}08)`,
        border: `1px solid ${color}30`, borderRadius: 20, padding: '24px 16px',
        textDecoration: 'none',
      }}>
        <div style={{ width: 52, height: 52, borderRadius: '50%',
                      background: `linear-gradient(135deg, ${color}, ${color}aa)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      boxShadow: `0 0 20px ${color}50` }}>{icon}</div>
        <span style={{ fontFamily: 'var(--mono)', fontWeight: 600, color: 'var(--ink)' }}>{label}</span>
      </Link>
    </motion.div>
  )
}

export default function Dashboard() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)
  const [weekData, setWeekData] = useState([])
  const [recentSessions, setRecentSessions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [statsRes, sessionsRes] = await Promise.all([
          axios.get('/api/dashboard/stats'),
          axios.get('/api/practice/sessions?limit=10'),
        ])
        setStats(statsRes.data)
        setWeekData(statsRes.data.weekly || [])
        setRecentSessions(sessionsRes.data.sessions || [])
      } catch (e) { console.error('Dashboard fetch error:', e) }
      setLoading(false)
    }
    load()
  }, [])

  const handleSessionReport = (s) => {
    downloadReport({
      subMode: s.sub_mode || 'sequential',
      sessionLetters: s.letter_results || [],
      durationSec: s.duration_sec || 0,
      date: new Date(s.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
    })
  }

  const avgAcc = stats?.avg_accuracy ?? 0
  const totalSessions = stats?.total_sessions ?? 0
  const streak = stats?.streak ?? 0
  const mastered = stats?.mastered ?? 0
  const masteredLetters = stats?.mastered_letters ?? []

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '90px 24px 60px' }}>
        {/* Welcome */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 36 }}>
          <AvatarSVG avatarId={user?.avatar_id || 1} size={56} />
          <div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: 800 }}>
              Hello, <span className="gradient-text">{user?.username || 'Learner'}</span>!
            </h1>
            <p style={{ color: 'var(--text2)', fontSize: '0.9rem' }}>
              {loading ? 'Loading your stats...'
                : streak > 0 ? `Ready to practice today? You're on a ${streak}-day streak!`
                : 'Ready to start practicing ASL today?'}
            </p>
          </div>
        </motion.div>

        {/* Stats Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))', gap: 16, marginBottom: 36 }}>
          <StatCard icon={<Ico d={IC.target} size={28} color="#2d6a4f" />}
            value={loading ? '--' : `${avgAcc}%`} label="Avg Accuracy" color="#2d6a4f" delay={0} />
          <StatCard icon={<Ico d={IC.file} size={28} color="#e76f51" />}
            value={loading ? '--' : totalSessions} label="Sessions" color="#e76f51" delay={0.05} />
          <StatCard icon={<Ico d={IC.flame} size={28} color="#c9a227" />}
            value={loading ? '--' : streak} label="Day Streak" color="#c9a227" delay={0.1} />
          <StatCard icon={<Ico d={IC.hand} size={28} color="#2d6a4f" />}
            value={loading ? '--' : `${mastered} letters`} label="Mastered" color="#2d6a4f" delay={0.15} />
        </div>

        {/* Chart + Recent Attempts */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24, marginBottom: 36 }}>
          {/* Chart */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
                     borderRadius: 20, padding: '24px', boxShadow: '0 2px 12px rgba(26,26,46,0.05)' }}>
            <h3 style={{ marginBottom: 16, fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico d={IC.chart} size={16} color="#2d6a4f" /> Weekly Accuracy
            </h3>
            {weekData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={weekData}>
                  <XAxis dataKey="day" stroke="#bbb" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke="#bbb" tick={{ fontSize: 11, fill: '#888' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#fffdf7', border: '1px solid #2d6a4f40', borderRadius: 8, color: '#1a1a2e', boxShadow: '0 4px 12px rgba(26,26,46,0.1)' }} />
                  <Bar dataKey="accuracy" fill="url(#barGrad)" radius={[4,4,0,0]} />
                  <defs>
                    <linearGradient id="barGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#2d6a4f" /><stop offset="100%" stopColor="#40926a" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text2)', fontSize: '0.85rem' }}>
                {loading ? 'Loading...' : 'No session data yet. Start practicing!'}
              </div>
            )}
          </motion.div>

          {/* Recent Practice Sessions */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }}
            style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
                     borderRadius: 20, padding: '24px', boxShadow: '0 2px 12px rgba(26,26,46,0.05)' }}>
            <h3 style={{ marginBottom: 16, fontSize: '0.95rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico d={IC.clip} size={16} color="#2d6a4f" /> Recent Sessions
            </h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {recentSessions.length > 0 ? recentSessions.map((s, i) => {
                const subLabel = { sequential: 'Sequential', shuffle: 'Shuffle', weak: 'Weak Focus', timed: 'Timed' }[s.sub_mode] || s.sub_mode
                const subColor = { sequential: '#2d6a4f', shuffle: '#7c3aed', weak: '#e76f51', timed: '#f59e0b' }[s.sub_mode] || '#2d6a4f'
                const date = new Date(s.created_at)
                const timeAgo = (() => {
                  const diff = Math.floor((Date.now() - date.getTime()) / 1000)
                  if (diff < 60) return 'just now'
                  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`
                  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`
                  return `${Math.floor(diff / 86400)}d ago`
                })()
                const mins = Math.floor((s.duration_sec || 0) / 60)
                const secs = (s.duration_sec || 0) % 60
                const durStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
                return (
                  <motion.div key={s.id || i} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.3 + i * 0.05 }}
                    style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px',
                             borderRadius: 12, background: 'rgba(45,106,79,0.04)',
                             border: '1px solid rgba(45,106,79,0.1)' }}>
                    {/* Mode badge */}
                    <div style={{
                      padding: '3px 9px', borderRadius: 20, flexShrink: 0,
                      background: `${subColor}18`, border: `1px solid ${subColor}40`,
                      fontSize: '0.7rem', fontWeight: 700, color: subColor,
                    }}>{subLabel}</div>
                    {/* Accuracy bar */}
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)' }}>
                          {s.score}/{(s.letter_results || []).length || s.score} correct
                        </span>
                        <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#2d6a4f' }}>
                          {Math.round(s.accuracy)}%
                        </span>
                      </div>
                      <div style={{ height: 4, background: 'rgba(45,106,79,0.1)', borderRadius: 2, overflow: 'hidden' }}>
                        <div style={{ height: '100%', borderRadius: 2,
                                      background: s.accuracy >= 70 ? '#10b981' : s.accuracy >= 50 ? '#f59e0b' : '#ef4444',
                                      width: `${Math.round(s.accuracy)}%`, transition: 'width 0.6s' }} />
                      </div>
                    </div>
                    {/* Time */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text2)' }}>{timeAgo}</div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text2)', opacity: 0.7 }}>{durStr}</div>
                    </div>
                    {/* Download */}
                    <button onClick={() => handleSessionReport(s)}
                      title="Download report"
                      style={{ background: 'none', border: '1px solid rgba(45,106,79,0.25)', borderRadius: 8,
                               padding: '4px 6px', cursor: 'pointer', flexShrink: 0,
                               display: 'flex', alignItems: 'center', color: '#2d6a4f' }}>
                      <Ico d={IC.download} size={14} color="#2d6a4f" />
                    </button>
                  </motion.div>
                )
              }) : (
                <p style={{ color: 'var(--text2)', fontSize: '0.85rem', textAlign: 'center', padding: 20 }}>
                  {loading ? 'Loading...' : 'No sessions yet. Try practice mode!'}
                </p>
              )}
            </div>
          </motion.div>
        </div>

        {/* Quick Actions */}
        <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, color: 'var(--text2)' }}>
          Quick Actions
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: 14 }}>
          <QuickAction to="/practice" icon={<Ico d={IC.hand} size={22} color="#fff" />} label="Practice" color="#2d6a4f" delay={0.3} />
          <QuickAction to="/quiz" icon={<Ico d={IC.brain} size={22} color="#fff" />} label="Quiz" color="#e76f51" delay={0.35} />
          <QuickAction to="/translate" icon={<Ico d={IC.camera} size={22} color="#fff" />} label="Translate" color="#c9a227" delay={0.4} />
          <QuickAction to="/learn" icon={<Ico d={IC.book} size={22} color="#fff" />} label="Learn" color="#2d6a4f" delay={0.45} />
          <QuickAction to="/profile" icon={<Ico d={IC.user} size={22} color="#fff" />} label="Profile" color="#e76f51" delay={0.5} />
        </div>

        {/* Mastered Letters */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          style={{ marginTop: 32, background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
                   borderRadius: 20, padding: '24px', boxShadow: '0 2px 12px rgba(26,26,46,0.05)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, marginBottom: 4,
                       display: 'flex', alignItems: 'center', gap: 8 }}>
            <Ico d={IC.hand} size={16} color="#2d6a4f" /> Mastered Letters
            <span style={{ marginLeft: 'auto', fontFamily: 'var(--mono)', fontSize: '0.88rem',
                           color: masteredLetters.length > 0 ? '#40926a' : 'var(--dim)', fontWeight: 700 }}>
              {loading ? '--' : `${masteredLetters.length} / 26`}
            </span>
          </h3>
          <p style={{ color: 'var(--text2)', fontSize: '0.72rem', marginBottom: 14 }}>
            Letters you've mastered (≥ 80% accuracy, ≥ 5 attempts across all modes).
          </p>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').map(l => {
              const isMastered = masteredLetters.includes(l)
              return (
                <div key={l}
                  style={{
                    width: 36, height: 36, borderRadius: 8,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.9rem',
                    background: isMastered
                      ? 'linear-gradient(135deg, #2d6a4f, #40926a)'
                      : 'rgba(45,106,79,0.06)',
                    border: isMastered ? '1px solid #40926a' : '1px solid rgba(45,106,79,0.12)',
                    color: isMastered ? '#fff' : 'var(--dim)',
                    boxShadow: isMastered ? '0 2px 8px rgba(45,106,79,0.35)' : 'none',
                    transition: 'all 0.3s',
                  }}>{l}</div>
              )
            })}
          </div>
        </motion.div>

        {/* Practice Reports */}
        {recentSessions.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
            style={{ marginTop: 40 }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 16, color: 'var(--text2)',
                         display: 'flex', alignItems: 'center', gap: 8 }}>
              <Ico d={IC.clip} size={16} color="#2d6a4f" /> Practice Reports
            </h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: 14 }}>
              {recentSessions.map((s, i) => {
                const subLabel = { sequential: 'Sequential', shuffle: 'Shuffle', weak: 'Weak Focus', timed: 'Timed' }[s.sub_mode] || (s.sub_mode || 'Practice')
                const subColor = { sequential: '#2d6a4f', shuffle: '#7c3aed', weak: '#e76f51', timed: '#f59e0b' }[s.sub_mode] || '#2d6a4f'
                const acc = Math.round(s.accuracy || 0)
                const medal = acc >= 90 ? String.fromCodePoint(0x1F3C6) : acc >= 70 ? String.fromCodePoint(0x1F948) : acc >= 50 ? String.fromCodePoint(0x1F44F) : String.fromCodePoint(0x1F4AA)
                const total = (s.letter_results || []).length || s.score || 0
                const correct = s.score || 0
                const mins = Math.floor((s.duration_sec || 0) / 60)
                const secs = (s.duration_sec || 0) % 60
                const durStr = mins > 0 ? `${mins}m ${secs}s` : `${secs}s`
                const dateStr = new Date(s.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
                return (
                  <motion.div key={s.id || i}
                    initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.55 + i * 0.04 }}
                    style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.12)',
                             borderRadius: 18, padding: '18px 18px 14px', display: 'flex', flexDirection: 'column', gap: 10,
                             boxShadow: '0 2px 12px rgba(26,26,46,0.04)' }}>
                    {/* Header row */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                      <span style={{ fontSize: '1.5rem' }}>{medal}</span>
                      <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: '0.7rem', fontWeight: 700,
                                     background: `${subColor}18`, border: `1px solid ${subColor}40`, color: subColor }}>
                        {subLabel}
                      </span>
                    </div>
                    {/* Accuracy big */}
                    <div style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 800,
                                  color: acc >= 70 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444',
                                  lineHeight: 1 }}>
                      {acc}%
                    </div>
                    <div style={{ height: 5, background: 'rgba(45,106,79,0.1)', borderRadius: 3, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 3, width: `${acc}%`,
                                    background: acc >= 70 ? '#10b981' : acc >= 50 ? '#f59e0b' : '#ef4444',
                                    transition: 'width 0.6s' }} />
                    </div>
                    {/* Meta */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.78rem', color: 'var(--text2)' }}>
                      <span>{correct}/{total} correct</span>
                      <span>{durStr}</span>
                    </div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text2)', opacity: 0.7 }}>{dateStr}</div>
                    {/* Download button */}
                    <button onClick={() => handleSessionReport(s)}
                      style={{ marginTop: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                               background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                               color: '#fff', border: 'none', borderRadius: 10, padding: '9px 14px',
                               fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                               boxShadow: '0 2px 10px rgba(45,106,79,0.3)' }}>
                      <Ico d={IC.download} size={14} color="#fff" />
                      Download Report
                    </button>
                  </motion.div>
                )
              })}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
