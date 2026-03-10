import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import toast from 'react-hot-toast'
import useAuth from '../context/AuthContext'
import Navbar from '../components/Navbar'
import { AVATARS, AvatarSVG } from '../components/Avatars'
import { ASLCartoonFigure, ASLHandSign } from '../components/ASLFigures'

/* -- SVG icon helper -- */
function Icon({ d, size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
      <path d={d} />
    </svg>
  )
}
const P = {
  user: "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 3a4 4 0 100 8 4 4 0 000-8z",
  mail: "M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z M22 6l-10 7L2 6",
  cal:  "M16 2v4 M8 2v4 M3 10h18 M5 4h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2z",
  lock: "M19 11H5a2 2 0 00-2 2v7a2 2 0 002 2h14a2 2 0 002-2v-7a2 2 0 00-2-2z M7 11V7a5 5 0 0110 0v4",
  eye:  "M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z M12 9a3 3 0 100 6 3 3 0 000-6z",
  eyeOff: "M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24 M1 1l22 22",
  arrow: "M5 12h14 M12 5l7 7-7 7",
  back: "M19 12H5 M12 19l-7-7 7-7",
  check: "M20 6L9 17l-5-5",
  shield: "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  spark: "M12 2v4 M12 18v4 M4.93 4.93l2.83 2.83 M16.24 16.24l2.83 2.83 M2 12h4 M18 12h4 M4.93 19.07l2.83-2.83 M16.24 7.76l2.83-2.83",
}

/* -- Progress Step Indicator -- */
function StepIndicator({ current, total }) {
  const labels = ['Info', 'Password', 'Avatar']
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0, marginBottom: 36 }}>
      {Array.from({ length: total }, (_, i) => (
        <div key={i} style={{ display: 'flex', alignItems: 'center' }}>
          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
            <motion.div
              animate={{
                scale: i === current ? 1.1 : 1,
                boxShadow: i === current ? '0 0 20px rgba(45,106,79,0.3)' : '0 0 0 transparent',
              }}
              transition={{ type: 'spring', stiffness: 300 }}
              style={{
                width: 40, height: 40, borderRadius: '50%',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                background: i < current
                  ? 'linear-gradient(135deg, #2d6a4f, #40926a)'
                  : i === current
                    ? 'linear-gradient(135deg, #2d6a4f, #40926a)'
                    : 'rgba(45,106,79,0.06)',
                border: i <= current ? 'none' : '1.5px solid rgba(45,106,79,0.12)',
                color: i <= current ? '#fff' : 'var(--dim)',
                fontFamily: 'var(--mono)', fontSize: '0.85rem', fontWeight: 700,
                transition: 'all 0.4s',
              }}>
              {i < current ? <Icon d={P.check} size={16} color="#fff" /> : i + 1}
            </motion.div>
            <span style={{
              fontSize: '0.7rem', fontWeight: 600,
              color: i <= current ? '#2d6a4f' : 'var(--dim)',
              fontFamily: 'var(--mono)', letterSpacing: 0.5,
            }}>{labels[i]}</span>
          </div>
          {i < total - 1 && (
            <div style={{
              width: 50, height: 2, borderRadius: 1, margin: '0 6px', marginBottom: 20,
              background: i < current
                ? 'linear-gradient(90deg, #2d6a4f, #40926a)'
                : 'rgba(45,106,79,0.08)',
              transition: 'background 0.5s',
            }} />
          )}
        </div>
      ))}
    </div>
  )
}

/* -- Styled input wrapper -- */
function FormField({ label, icon, error, children }) {
  return (
    <div>
      <label style={{
        display: 'block', fontSize: '0.8rem', fontWeight: 600,
        color: 'var(--dim)', marginBottom: 8,
        fontFamily: 'var(--mono)', letterSpacing: 0.5,
        textTransform: 'uppercase',
      }}>{label}</label>
      <div style={{
        display: 'flex', alignItems: 'center', gap: 12,
        padding: '0 16px', borderRadius: 14,
        border: `1.5px solid ${error ? 'rgba(239,68,68,0.5)' : 'rgba(45,106,79,0.15)'}`,
        background: '#fff',
        transition: 'all 0.2s',
      }}>
        <Icon d={icon} size={18} color={error ? '#ef4444' : '#bbb'} />
        {children}
      </div>
      <AnimatePresence>
        {error && (
          <motion.p initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
            style={{ color: '#ef4444', fontSize: '0.75rem', marginTop: 6, fontWeight: 500 }}>
            {error}
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  )
}

/* -- Avatar Picker -- */
function AvatarPicker({ selected, onSelect }) {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? AVATARS : AVATARS.filter(a => a.gender === filter)

  const tabs = [
    { val: 'all', lbl: 'All' },
    { val: 'boy', lbl: 'Boys' },
    { val: 'girl', lbl: 'Girls' },
  ]

  return (
    <div>
      <div style={{ display: 'flex', gap: 6, marginBottom: 16, justifyContent: 'center' }}>
        {tabs.map(t => (
          <motion.button key={t.val} onClick={() => setFilter(t.val)}
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
            style={{
              background: filter === t.val ? 'linear-gradient(135deg, #2d6a4f, #40926a)' : 'rgba(45,106,79,0.05)',
              border: `1.5px solid ${filter === t.val ? 'transparent' : 'rgba(45,106,79,0.12)'}`,
              color: filter === t.val ? '#fff' : 'var(--dim)',
              borderRadius: 50, padding: '7px 18px', cursor: 'pointer',
              fontFamily: 'var(--font)', fontSize: '0.82rem', fontWeight: 600,
              transition: 'all 0.2s',
            }}>{t.lbl}</motion.button>
        ))}
      </div>

      <div style={{
        display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 10,
        maxHeight: 260, overflowY: 'auto', padding: '4px 2px',
      }}>
        {filtered.map(avatar => (
          <motion.div
            key={avatar.id}
            whileHover={{ scale: 1.06, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => onSelect(avatar.id)}
            style={{
              cursor: 'pointer', borderRadius: 16, padding: 8, textAlign: 'center',
              background: selected === avatar.id ? 'rgba(45,106,79,0.1)' : '#fff',
              border: `2px solid ${selected === avatar.id ? '#2d6a4f' : 'rgba(45,106,79,0.08)'}`,
              transition: 'all 0.2s',
              boxShadow: selected === avatar.id
                ? '0 4px 20px rgba(45,106,79,0.2)'
                : '0 1px 4px rgba(0,0,0,0.04)',
            }}>
            <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 4 }}>
              <AvatarSVG avatarId={avatar.id} size={46} />
            </div>
            <div style={{
              fontSize: '0.62rem', color: selected === avatar.id ? '#2d6a4f' : 'var(--dim)',
              fontWeight: 600, transition: 'color 0.2s',
            }}>{avatar.name}</div>
            {selected === avatar.id && (
              <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }}
                style={{ marginTop: 2 }}>
                <Icon d={P.check} size={14} color="#2d6a4f" />
              </motion.div>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  )
}

/* -- Password strength meter -- */
function StrengthMeter({ password }) {
  if (!password) return null
  const rules = [
    { label: 'At least 8 characters',       pass: password.length >= 8 },
    { label: 'One uppercase letter (A–Z)',   pass: /[A-Z]/.test(password) },
    { label: 'One number (0–9)',             pass: /[0-9]/.test(password) },
    { label: 'One special character (!@#…)', pass: /[^A-Za-z0-9]/.test(password) },
  ]
  const score  = rules.filter(r => r.pass).length
  const label  = ['Weak', 'Fair', 'Good', 'Strong'][score - 1] || 'Weak'
  const colors = ['#ef4444', '#f59e0b', '#10b981', '#2d6a4f']
  const color  = colors[Math.max(score - 1, 0)]

  return (
    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }}
      style={{
        padding: '12px 14px', background: 'rgba(45,106,79,0.04)',
        border: '1px solid rgba(45,106,79,0.1)', borderRadius: 12,
      }}>
      {/* Bar */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 8 }}>
        {[0, 1, 2, 3].map(i => (
          <motion.div key={i}
            animate={{ background: i < score ? color : 'rgba(45,106,79,0.08)' }}
            style={{ flex: 1, height: 4, borderRadius: 2, transition: 'background 0.4s' }}
          />
        ))}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
        <span style={{ fontSize: '0.75rem', color: color, fontWeight: 700 }}>{label}</span>
        <span style={{ fontSize: '0.7rem', color: 'var(--dim)' }}>{score}/4 criteria</span>
      </div>
      {/* Per-rule checklist */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
        {rules.map(r => (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            <span style={{ fontSize: '0.7rem', color: r.pass ? '#10b981' : '#ef4444', fontWeight: 700, minWidth: 12 }}>
              {r.pass ? '✓' : '✗'}
            </span>
            <span style={{ fontSize: '0.72rem', color: r.pass ? '#10b981' : 'var(--dim)' }}>{r.label}</span>
          </div>
        ))}
      </div>
    </motion.div>
  )
}

/* ------------------- REGISTER PAGE ------------------- */
export default function RegisterPage() {
  const [step, setStep] = useState(0)
  const [form, setForm] = useState({
    username: '', email: '', age: '', password: '', confirmPassword: '', avatar_id: 1,
  })
  const [showPwd, setShowPwd]         = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [loading, setLoading]         = useState(false)
  const [errors, setErrors]           = useState({})
  const [focused, setFocused]         = useState(null)
  const { register }                  = useAuth()
  const navigate                      = useNavigate()

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))
  const clearErr = (key) => setErrors(e => ({ ...e, [key]: '' }))

  const validateStep0 = () => {
    const e = {}
    if (!form.username || form.username.length < 2) e.username = 'Name must be at least 2 characters'
    const emailRe = /^(?!.*\.\.)[a-zA-Z0-9][a-zA-Z0-9._%+\-]{0,62}(?<!\.)@(?:[a-zA-Z0-9](?:[a-zA-Z0-9\-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/
    if (!form.email || !emailRe.test(form.email.trim())) e.email = 'Please enter a valid email address (e.g. name@example.com)'
    if (!form.age || Number(form.age) < 5 || Number(form.age) > 120) e.age = 'Age must be between 5 and 120'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const validateStep1 = () => {
    const e = {}
    if (!form.password || form.password.length < 8)      e.password = 'Password must be at least 8 characters'
    else if (!/[A-Z]/.test(form.password))               e.password = 'Password must contain at least one uppercase letter'
    else if (!/[0-9]/.test(form.password))               e.password = 'Password must contain at least one number'
    else if (!/[^A-Za-z0-9]/.test(form.password))        e.password = 'Password must contain at least one special character (!@#$%…)'
    if (form.password !== form.confirmPassword)           e.confirmPassword = 'Passwords do not match'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const nextStep = () => {
    if (step === 0 && !validateStep0()) return
    if (step === 1 && !validateStep1()) return
    setStep(s => s + 1)
  }

  const handleSubmit = async () => {
    setLoading(true)
    try {
      await register({
        username: form.username.trim(),
        email: form.email.trim(),
        age: Number(form.age),
        password: form.password,
        avatar_id: form.avatar_id,
      })
      toast.success('Account created! Please log in.')
      navigate('/login')
    } catch (err) {
      const data  = err?.response?.data || {}
      const msg   = data.error || 'Registration failed'
      // `fields` is a dict e.g. { username: '...', email: '...' } — covers 1 or 2 conflicts
      if (data.fields && Object.keys(data.fields).length > 0) {
        setErrors(data.fields)
        setStep(0) // jump back to the info step so both highlighted fields are visible
        toast.error(msg)
      } else {
        toast.error(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  const stepTitles    = ['Your Info', 'Set Password', 'Pick Avatar']
  const stepSubtitles = ['Tell us about yourself', 'Create a secure password', 'Choose your character']

  const inputStyle = {
    flex: 1, padding: '14px 0', border: 'none', outline: 'none',
    background: 'transparent', fontSize: '0.92rem',
    color: 'var(--ink)', fontFamily: 'var(--font)',
  }

  return (
    <div style={{ minHeight: '100vh', background: 'var(--paper)', position: 'relative', overflow: 'hidden' }}>
      <Navbar />

      {/* Soft glow blobs */}
      <div style={{
        position: 'fixed', top: '10%', left: '-5%', width: 500, height: 500,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,106,79,0.07), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
      }} />
      <div style={{
        position: 'fixed', bottom: '5%', right: '-5%', width: 400, height: 400,
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(231,111,81,0.05), transparent 70%)',
        filter: 'blur(60px)', pointerEvents: 'none',
      }} />

      {/* Faint floating ASL figures */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {['P', 'U', 'L'].map((l, i) => (
          <motion.div key={l}
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 5, repeat: Infinity, delay: i * 1.2, ease: 'easeInOut' }}
            style={{
              position: 'absolute', opacity: 0.05,
              top: `${18 + i * 28}%`,
              left: i % 2 === 0 ? '3%' : '89%',
            }}>
            <ASLCartoonFigure letter={l} size={80} animated={false} />
          </motion.div>
        ))}
      </div>

      <div style={{
        position: 'relative', zIndex: 1,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        minHeight: '100vh', padding: '100px 24px 48px',
      }}>
        <div style={{
          width: '100%', maxWidth: 1060, display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: 56, alignItems: 'center',
        }}>

          {/* -------- LEFT: Visual panel -------- */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            style={{ textAlign: 'center' }}
          >
            {/* Character trio */}
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginBottom: 32 }}>
              {['A', 'S', 'L'].map((l, i) => (
                <motion.div key={l}
                  animate={{ y: [0, -8, 0] }}
                  transition={{ duration: 2.5, repeat: Infinity, delay: i * 0.4, ease: 'easeInOut' }}>
                  <ASLCartoonFigure letter={l} size={100} animated={false} />
                </motion.div>
              ))}
            </div>

            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              style={{
                fontSize: 'clamp(1.4rem, 3vw, 1.9rem)', fontWeight: 800,
                marginBottom: 10, lineHeight: 1.3, color: 'var(--ink)',
              }}
            >
              Start your{' '}
              <span style={{
                background: 'linear-gradient(135deg, #2d6a4f, #e76f51)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
              }}>ASL Journey</span>
            </motion.h2>

            <p style={{
              color: 'var(--dim)', fontSize: '0.92rem', lineHeight: 1.7,
              maxWidth: 360, margin: '0 auto 28px',
            }}>
              Learn fingerspelling with real-time AI feedback, track your progress,
              and master the ASL alphabet at your own pace.
            </p>

            {/* Feature cards */}
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
              {[
                { icon: P.spark, label: 'AI-Powered' },
                { icon: P.shield, label: 'Secure' },
                { icon: P.user, label: 'Personalized' },
              ].map((f, i) => (
                <motion.div key={f.label}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.1 }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 6,
                    background: 'rgba(45,106,79,0.06)',
                    border: '1px solid rgba(45,106,79,0.12)',
                    borderRadius: 50, padding: '7px 16px',
                  }}>
                  <Icon d={f.icon} size={14} color="#2d6a4f" />
                  <span style={{ fontSize: '0.78rem', color: '#2d6a4f', fontWeight: 600 }}>{f.label}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* -------- RIGHT: Registration card -------- */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          >
            <div style={{
              background: 'var(--card)',
              border: '1px solid rgba(45,106,79,0.12)',
              borderRadius: 28,
              padding: '40px 34px',
              boxShadow: '0 20px 60px rgba(26,26,46,0.07), 0 1px 3px rgba(45,106,79,0.08)',
              position: 'relative', overflow: 'hidden',
            }}>
              {/* Top accent bar */}
              <div style={{
                position: 'absolute', top: 0, left: 0, right: 0, height: 4,
                background: 'linear-gradient(90deg, #2d6a4f, #e76f51, #c9a227)',
                borderRadius: '28px 28px 0 0',
              }} />

              {/* Header */}
              <div style={{ marginBottom: 8, textAlign: 'center' }}>
                <h1 style={{
                  fontSize: '1.55rem', fontWeight: 800,
                  fontFamily: 'var(--mono)', color: 'var(--ink)', marginBottom: 6,
                }}>Create Account</h1>
                <p style={{ color: 'var(--dim)', fontSize: '0.85rem' }}>
                  Already have an account?{' '}
                  <Link to="/login" style={{ color: '#2d6a4f', fontWeight: 700, textDecoration: 'none' }}>
                    Sign in
                  </Link>
                </p>
              </div>

              {/* Step indicator */}
              <StepIndicator current={step} total={3} />

              {/* Step header */}
              <motion.div key={`header-${step}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                style={{ marginBottom: 22, textAlign: 'center' }}
              >
                <h2 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--ink)' }}>
                  {stepTitles[step]}
                </h2>
                <p style={{ color: 'var(--dim)', fontSize: '0.82rem', marginTop: 3 }}>
                  {stepSubtitles[step]}
                </p>
              </motion.div>

              <AnimatePresence mode="wait">
                {/* -- STEP 0: Personal Info -- */}
                {step === 0 && (
                  <motion.div key="s0"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                    <FormField label="Full Name" icon={P.user} error={errors.username}>
                      <input style={inputStyle}
                        value={form.username}
                        onChange={e => { set('username', e.target.value); clearErr('username') }}
                        placeholder="Your name" />
                    </FormField>

                    <FormField label="Email Address" icon={P.mail} error={errors.email}>
                      <input type="email" style={inputStyle}
                        value={form.email}
                        onChange={e => { set('email', e.target.value); clearErr('email') }}
                        placeholder="you@example.com" />
                    </FormField>

                    <FormField label="Age" icon={P.cal} error={errors.age}>
                      <input type="number" min="5" max="120" style={inputStyle}
                        value={form.age}
                        onChange={e => { set('age', e.target.value); clearErr('age') }}
                        placeholder="Your age" />
                    </FormField>
                  </motion.div>
                )}

                {/* -- STEP 1: Password -- */}
                {step === 1 && (
                  <motion.div key="s1"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}
                    style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>

                    <StrengthMeter password={form.password} />

                    <FormField label="Password" icon={P.lock} error={errors.password}>
                      <input type={showPwd ? 'text' : 'password'} style={inputStyle}
                        value={form.password}
                        onChange={e => { set('password', e.target.value); clearErr('password') }}
                        placeholder="Min 6 characters" />
                      <button type="button" onClick={() => setShowPwd(!showPwd)} style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', opacity: 0.5,
                      }}>
                        <Icon d={showPwd ? P.eyeOff : P.eye} size={18} color="var(--dim)" />
                      </button>
                    </FormField>

                    <FormField label="Confirm Password" icon={P.lock} error={errors.confirmPassword}>
                      <input type={showConfirm ? 'text' : 'password'} style={inputStyle}
                        value={form.confirmPassword}
                        onChange={e => { set('confirmPassword', e.target.value); clearErr('confirmPassword') }}
                        placeholder="Repeat password" />
                      <button type="button" onClick={() => setShowConfirm(!showConfirm)} style={{
                        background: 'none', border: 'none', cursor: 'pointer', padding: 4, display: 'flex', opacity: 0.5,
                      }}>
                        <Icon d={showConfirm ? P.eyeOff : P.eye} size={18} color="var(--dim)" />
                      </button>
                    </FormField>
                  </motion.div>
                )}

                {/* -- STEP 2: Avatar Picker -- */}
                {step === 2 && (
                  <motion.div key="s2"
                    initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -30 }} transition={{ duration: 0.3 }}>
                    <AvatarPicker selected={form.avatar_id} onSelect={id => set('avatar_id', id)} />

                    <AnimatePresence>
                      {form.avatar_id && (
                        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                          style={{
                            marginTop: 18, padding: '14px 16px', borderRadius: 14,
                            background: 'rgba(45,106,79,0.05)',
                            border: '1px solid rgba(45,106,79,0.12)',
                            display: 'flex', alignItems: 'center', gap: 12,
                          }}>
                          <AvatarSVG avatarId={form.avatar_id} size={48} />
                          <div>
                            <div style={{ fontWeight: 700, fontSize: '0.88rem', color: 'var(--ink)' }}>
                              {AVATARS.find(a => a.id === form.avatar_id)?.name}
                            </div>
                            <div style={{ color: 'var(--dim)', fontSize: '0.76rem' }}>
                              {form.username || 'Your'}&apos;s avatar
                              <Icon d={P.check} size={12} color="#2d6a4f" />
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Navigation buttons */}
              <div style={{ display: 'flex', gap: 12, marginTop: 28 }}>
                {step > 0 && (
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                    onClick={() => setStep(s => s - 1)}
                    style={{
                      flex: 1, padding: '14px',
                      background: 'rgba(45,106,79,0.04)',
                      border: '1.5px solid rgba(45,106,79,0.12)', borderRadius: 14,
                      color: 'var(--ink)', cursor: 'pointer',
                      fontFamily: 'var(--font)', fontSize: '0.9rem', fontWeight: 600,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                    }}>
                    <Icon d={P.back} size={16} color="var(--ink)" />
                    Back
                  </motion.button>
                )}

                {step < 2 ? (
                  <motion.button
                    whileHover={{ scale: 1.01, boxShadow: '0 8px 30px rgba(45,106,79,0.25)' }}
                    whileTap={{ scale: 0.98 }}
                    onClick={nextStep}
                    style={{
                      flex: step > 0 ? 2 : 1, padding: '14px',
                      background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                      border: 'none', borderRadius: 14, color: '#fff',
                      fontSize: '0.95rem', fontWeight: 700, cursor: 'pointer',
                      fontFamily: 'var(--font)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}>
                    Continue
                    <Icon d={P.arrow} size={16} color="#fff" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={!loading ? { scale: 1.01, boxShadow: '0 8px 30px rgba(45,106,79,0.25)' } : {}}
                    whileTap={!loading ? { scale: 0.98 } : {}}
                    onClick={handleSubmit} disabled={loading}
                    style={{
                      flex: 2, padding: '14px',
                      background: loading
                        ? 'rgba(45,106,79,0.35)'
                        : 'linear-gradient(135deg, #2d6a4f, #40926a)',
                      border: 'none', borderRadius: 14, color: '#fff',
                      fontSize: '0.95rem', fontWeight: 700,
                      cursor: loading ? 'not-allowed' : 'pointer',
                      fontFamily: 'var(--font)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    }}>
                    {loading ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 0.8, repeat: Infinity, ease: 'linear' }}
                          style={{
                            width: 18, height: 18, borderRadius: '50%',
                            border: '2px solid transparent', borderTopColor: '#fff',
                          }} />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        Create Account
                        <Icon d={P.check} size={16} color="#fff" />
                      </>
                    )}
                  </motion.button>
                )}
              </div>
            </div>

            <p style={{
              textAlign: 'center', marginTop: 18,
              color: 'var(--dim)', fontSize: '0.75rem', lineHeight: 1.6,
            }}>
              By creating an account you agree to our Terms of Service.
              <br />Your data is stored securely and never sold.
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  )
}
