import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, useInView } from 'framer-motion'
import Navbar from '../components/Navbar'
import { ASLCartoonFigure, ASLHandSign } from '../components/ASLFigures'

/* -- Stars Background -- */
function Stars() {
  const stars = Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2.5 + 0.5,
    dur: Math.random() * 4 + 2,
    delay: Math.random() * 5,
  }))
  return (
    <div className="stars-bg">
      {stars.map(s => (
        <div key={s.id} className="star" style={{
          left: `${s.x}%`, top: `${s.y}%`,
          width: s.size * 3, height: s.size * 3,
          '--dur': `${s.dur}s`, '--delay': `${s.delay}s`,
        }} />
      ))}
    </div>
  )
}

function HeroShowcase({ letters = ['P','U','L','S','E'], activeIdx = 0 }) {
  const activeLetter = letters[activeIdx % letters.length]

  const orbitLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

  /* Particle burst seeds */
  const particles = Array.from({ length: 12 }, (_, i) => ({
    id: i,
    angle: (i / 12) * 360,
    dist: 90 + Math.random() * 50,
    size: Math.random() * 6 + 3,
    color: i % 3 === 0 ? '#2d6a4f' : i % 3 === 1 ? '#e76f51' : '#c9a227',
  }))

  return (
    <div style={{ position: 'relative', width: 380, height: 440, display: 'flex',
                  alignItems: 'center', justifyContent: 'center' }}>

      {/* Spinning orbit ring */}
      <div style={{
        position: 'absolute', width: 340, height: 340,
        borderRadius: '50%', border: '1px dashed rgba(45,106,79,0.15)',
        animation: 'hero-orbit 30s linear infinite',
      }}>
        {orbitLetters.filter((_, i) => i % 3 === 0).map((l, i, arr) => {
          const angle = (i / arr.length) * 360
          return (
            <div key={l} style={{
              position: 'absolute', top: '50%', left: '50%',
              transform: `rotate(${angle}deg) translateX(170px) rotate(-${angle}deg)`,
              fontFamily: 'var(--mono)', fontSize: '0.65rem', fontWeight: 700,
              color: l === activeLetter ? '#2d6a4f' : 'rgba(45,106,79,0.25)',
              transition: 'color 0.4s, transform 0.4s',
              ...(l === activeLetter ? { transform: `rotate(${angle}deg) translateX(170px) rotate(-${angle}deg) scale(1.8)` } : {}),
            }}>{l}</div>
          )
        })}
      </div>

      {/* Pulsing glow rings */}
      <motion.div
        key={`ring-${activeIdx}`}
        initial={{ scale: 0.8, opacity: 0.6 }}
        animate={{ scale: [0.8, 1.3, 0.8], opacity: [0.6, 0, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          position: 'absolute', width: 220, height: 220, borderRadius: '50%',
          border: '2px solid rgba(45,106,79,0.15)', pointerEvents: 'none',
        }}
      />
      <motion.div
        key={`ring2-${activeIdx}`}
        initial={{ scale: 0.9, opacity: 0.4 }}
        animate={{ scale: [0.9, 1.5, 0.9], opacity: [0.4, 0, 0.4] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut', delay: 0.5 }}
        style={{
          position: 'absolute', width: 220, height: 220, borderRadius: '50%',
          border: '2px solid rgba(231,111,81,0.12)', pointerEvents: 'none',
        }}
      />

      {/* Particle burst on letter change */}
      {particles.map(p => (
        <motion.div key={`p-${p.id}-${activeIdx}`}
          initial={{ x: 0, y: 0, scale: 1, opacity: 0.9 }}
          animate={{
            x: Math.cos(p.angle * Math.PI / 180) * p.dist,
            y: Math.sin(p.angle * Math.PI / 180) * p.dist,
            scale: 0, opacity: 0,
          }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
          style={{
            position: 'absolute', width: p.size, height: p.size,
            borderRadius: '50%', background: p.color, pointerEvents: 'none',
          }}
        />
      ))}

      {/* Central card with active letter */}
      <motion.div
        key={`card-${activeLetter}`}
        initial={{ rotateY: 90, scale: 0.7, opacity: 0 }}
        animate={{ rotateY: 0, scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 180, damping: 18 }}
        style={{
          width: 180, height: 220, borderRadius: 28, position: 'relative',
          background: 'linear-gradient(145deg, #fffdf7, #f0ebe0)',
          border: '2px solid rgba(45,106,79,0.25)',
          boxShadow: '0 24px 60px rgba(45,106,79,0.18), 0 0 40px rgba(45,106,79,0.06)',
          display: 'flex', flexDirection: 'column', alignItems: 'center',
          justifyContent: 'center', gap: 8, zIndex: 5,
        }}
      >
        {/* Top accent bar */}
        <div style={{
          position: 'absolute', top: -1, left: -1, right: -1, height: 5,
          background: 'linear-gradient(90deg, #2d6a4f, #e76f51)',
          borderRadius: '28px 28px 0 0',
        }} />

        <ASLHandSign letter={activeLetter} size={80} />

        <span style={{
          fontFamily: 'var(--mono)', fontSize: 28, fontWeight: 800,
          background: 'linear-gradient(135deg, #2d6a4f, #e76f51)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>{activeLetter}</span>

        {/* Confidence bar */}
        <div style={{ width: '70%', height: 4, borderRadius: 4, background: 'rgba(45,106,79,0.1)', overflow: 'hidden' }}>
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: '100%' }}
            transition={{ duration: 1, ease: 'easeOut', delay: 0.3 }}
            style={{ height: '100%', borderRadius: 4, background: 'linear-gradient(90deg, #2d6a4f, #40926a)' }}
          />
        </div>
        <span style={{ fontSize: '0.6rem', fontFamily: 'var(--mono)', color: 'var(--dim)',
                       letterSpacing: 2, textTransform: 'uppercase' }}>detected</span>
      </motion.div>

      {/* Spelled-out letters trail at bottom */}
      <div style={{
        position: 'absolute', bottom: 10, left: '50%', transform: 'translateX(-50%)',
        display: 'flex', gap: 6, zIndex: 10,
      }}>
        {letters.map((l, i) => (
          <motion.div key={l + i}
            animate={{
              scale: i === activeIdx % letters.length ? 1.25 : 0.9,
              y: i === activeIdx % letters.length ? -6 : 0,
            }}
            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            style={{
              width: 36, height: 36, borderRadius: 10,
              background: i === activeIdx % letters.length
                ? 'linear-gradient(135deg, #2d6a4f, #40926a)'
                : i <= activeIdx % letters.length
                  ? 'rgba(45,106,79,0.15)'
                  : 'rgba(45,106,79,0.06)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.8rem',
              color: i === activeIdx % letters.length ? '#fff' : i <= activeIdx % letters.length ? '#2d6a4f' : 'var(--dim)',
              boxShadow: i === activeIdx % letters.length ? '0 4px 16px rgba(45,106,79,0.3)' : 'none',
              transition: 'background 0.3s, color 0.3s',
            }}
          >{l}</motion.div>
        ))}
      </div>

      {/* Cartoon character dancing alongside */}
      <div style={{
        position: 'absolute', bottom: -5, right: -15, zIndex: 15,
      }}>
        <motion.div
          key={`char-${activeIdx}`}
          initial={{ scale: 0, rotate: -20, opacity: 0 }}
          animate={{ scale: 1, rotate: 0, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.15 }}
        >
          <ASLCartoonFigure letter={activeLetter} size={80} animated />
        </motion.div>
      </div>

      {/* Orbit keyframe */}
      <style>{`@keyframes hero-orbit { from { transform: rotate(0deg) } to { transform: rotate(360deg) } }`}</style>
    </div>
  )
}

/* -- Mini SVG icon helper -- */
function Ico({ d, size = 24, color = '#2d6a4f', bg }) {
  const icon = (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color}
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
  if (!bg) return icon
  return (
    <div style={{
      width: size + 20, height: size + 20, borderRadius: 14,
      background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>{icon}</div>
  )
}

const ICO = {
  hand:    "M18 11V6a1 1 0 00-2 0V3a1 1 0 00-2 0v3a1 1 0 00-2 0v3a1 1 0 00-2 0v6l-2.5-2.5a1 1 0 00-1.5 0L7.5 14 12 20h7a2 2 0 002-2v-4a4 4 0 00-3-3.87",
  camera:  "M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 13a4 4 0 100 8 4 4 0 000-8z",
  target:  "M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 18a6 6 0 100-12 6 6 0 000 12z M12 14a2 2 0 100-4 2 2 0 000 4z",
  spark:   "M12 2v4 M12 18v4 M4.93 4.93l2.83 2.83 M16.24 16.24l2.83 2.83 M2 12h4 M18 12h4 M4.93 19.07l2.83-2.83 M16.24 7.76l2.83-2.83",
  cpu:     "M18 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2z M9 9h6v6H9z M9 1v3 M15 1v3 M9 20v3 M15 20v3 M20 9h3 M20 14h3 M1 9h3 M1 14h3",
  book:    "M2 3h6a4 4 0 014 4v14a3 3 0 00-3-3H2z M22 3h-6a4 4 0 00-4 4v14a3 3 0 013-3h7z",
  brain:   "M12 2a5 5 0 015 5v2a5 5 0 01-10 0V7a5 5 0 015-5z M12 14v8 M8 18h8",
  chart:   "M18 20V10 M12 20V4 M6 20v-6",
  volume:  "M11 5L6 9H2v6h4l5 4V5z M19.07 4.93a10 10 0 010 14.14 M15.54 8.46a5 5 0 010 7.07",
  grad:    "M2 7l10-5 10 5-10 5z M6 9v6c0 2 3 4 6 4s6-2 6-4V9",
  user:    "M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2 M12 3a4 4 0 100 8 4 4 0 000-8z",
  shield:  "M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z",
  phone:   "M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.127.96.361 1.903.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0122 16.92z",
  free:    "M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.501 5.501 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z",
  leaf:    "M11 20A7 7 0 019.8 6.9C15.5 4.9 20 2 20 2s-1 4.5-3 10.1A7 7 0 0111 20z M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 12 13",
  arrow:   "M5 12h14 M12 5l7 7-7 7",
  trophy:  "M6 9H4.5a2.5 2.5 0 010-5H6 M18 9h1.5a2.5 2.5 0 000-5H18 M4 22h16 M10 22V9 M14 22V9 M8 2h8v7a4 4 0 01-8 0V2z",
}

/* -- Feature Card -- */
function FeatureCard({ icon, title, desc, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true, margin: '-80px' })
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, y: 40 }}
      animate={inView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(45,106,79,0.15)' }}
      style={{
        background: 'var(--card)',
        border: '1px solid rgba(45,106,79,0.18)',
        borderRadius: 20, padding: '28px 24px',
        cursor: 'default', transition: 'box-shadow 0.3s',
        boxShadow: '0 2px 12px rgba(26,26,46,0.06)',
      }}>
      <div style={{ marginBottom: 14 }}>{icon}</div>
      <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 8, fontFamily: 'var(--mono)', color: 'var(--ink)' }}>{title}</h3>
      <p style={{ color: 'var(--text2)', fontSize: '0.9rem', lineHeight: 1.7 }}>{desc}</p>
    </motion.div>
  )
}

/* -- Step Card -- */
function StepCard({ num, title, desc, icon, delay = 0 }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  return (
    <motion.div ref={ref}
      initial={{ opacity: 0, x: num % 2 === 0 ? 40 : -40 }}
      animate={inView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.6, delay }}
      style={{ display: 'flex', gap: 20, alignItems: 'flex-start' }}>
      <div style={{
        width: 50, height: 50, borderRadius: '50%', flexShrink: 0,
        background: 'linear-gradient(135deg, #2d6a4f, #e76f51)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '1.1rem', color: '#fff',
        boxShadow: '0 4px 14px rgba(45,106,79,0.35)',
      }}>{num}</div>
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
          {icon}
          <h3 style={{ fontWeight: 700, fontSize: '1rem' }}>{title}</h3>
        </div>
        <p style={{ color: 'var(--text2)', fontSize: '0.875rem', lineHeight: 1.7 }}>{desc}</p>
      </div>
    </motion.div>
  )
}

/* -- Stat Counter -- */
function StatItem({ value, label, icon }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const target = parseInt(value)

  useEffect(() => {
    if (!inView || isNaN(target)) return
    let start = 0
    const step = target / 60
    const timer = setInterval(() => {
      start += step
      if (start >= target) { setCount(target); clearInterval(timer) }
      else setCount(Math.floor(start))
    }, 16)
    return () => clearInterval(timer)
  }, [inView, target])

  return (
    <div ref={ref} style={{ textAlign: 'center' }}>
      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 8 }}>{icon}</div>
      <div style={{
        fontFamily: 'var(--mono)', fontSize: '2.2rem', fontWeight: 700,
        background: 'linear-gradient(135deg, #2d6a4f, #e76f51)',
        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
      }}>{isNaN(target) ? value : count.toLocaleString()}{isNaN(target) ? '' : '+'}</div>
      <div style={{ color: 'var(--text2)', fontSize: '0.875rem', marginTop: 4 }}>{label}</div>
    </div>
  )
}

/* ------------------- LANDING PAGE ------------------- */
export default function LandingPage() {
  const [activeLetterIdx, setActiveLetterIdx] = useState(0)
  const heroLetters = ['P','U','L','S','E']

  useEffect(() => {
    const timer = setInterval(() => {
      setActiveLetterIdx(i => (i + 1) % heroLetters.length)
    }, 1800)
    return () => clearInterval(timer)
  }, [])

  return (
    <div style={{ position: 'relative', overflowX: 'hidden' }}>
      <Stars />
      <Navbar />

      {/* -- HERO -- */}
      <section style={{
        minHeight: '100vh', display: 'flex', alignItems: 'center',
        justifyContent: 'center', position: 'relative',
        padding: '100px 24px 60px',
      }}>
        {/* Background glow blobs */}
        <div style={{ position: 'absolute', top: '20%', left: '10%', width: 380, height: 380,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(45,106,79,0.1), transparent 70%)',
          filter: 'blur(40px)', pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', bottom: '20%', right: '10%', width: 280, height: 280,
          borderRadius: '50%', background: 'radial-gradient(circle, rgba(231,111,81,0.1), transparent 70%)',
          filter: 'blur(40px)', pointerEvents: 'none' }} />

        <div style={{ maxWidth: 1100, width: '100%', display: 'grid',
                      gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
                      gap: 60, alignItems: 'center' }}>
          {/* Left: Text */}
          <div>
            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7 }}>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8,
                background: 'rgba(45,106,79,0.1)', border: '1px solid rgba(45,106,79,0.25)',
                borderRadius: 50, padding: '6px 16px', marginBottom: 24,
                fontSize: '0.8rem', color: '#2d6a4f', fontWeight: 700, fontFamily: 'var(--mono)',
              }}>
                <Ico d={ICO.hand} size={16} color="#2d6a4f" />
                Now with AI-powered sign recognition
              </div>
            </motion.div>

            <motion.h1 initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.1 }}
              style={{ fontSize: 'clamp(2.4rem, 5vw, 4rem)', fontWeight: 800,
                       lineHeight: 1.15, marginBottom: 20 }}>
              Learn ASL with{' '}
              <span style={{
                background: 'linear-gradient(135deg, #2d6a4f, #e76f51)',
                WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                backgroundSize: '200% auto', animation: 'gradient-shift 3s linear infinite',
              }}>Confidence</span>
              <br />& Real-Time{' '}
              <span style={{ color: '#e76f51' }}>AI Feedback</span>
            </motion.h1>

            <motion.p initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.2 }}
              style={{ color: 'var(--text2)', fontSize: '1.05rem', lineHeight: 1.8,
                       maxWidth: 480, marginBottom: 36 }}>
              PulseASL uses your camera and AI to recognise your hand signs in real time.
              Practice, quiz, and master all 26 ASL letters at your own pace.
            </motion.p>

            <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.3 }}
              style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
              <Link to="/register">
                <motion.button whileHover={{ scale: 1.05, boxShadow: '0 8px 30px rgba(45,106,79,0.45)' }}
                  whileTap={{ scale: 0.97 }}
                  style={{ background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                           padding: '14px 32px', borderRadius: 50, border: 'none',
                           color: '#fff', fontSize: '1rem', fontWeight: 700,
                           cursor: 'pointer', fontFamily: 'var(--font)',
                           boxShadow: '0 4px 20px rgba(45,106,79,0.35)' }}>
                  Start Learning Free
                </motion.button>
              </Link>
              <Link to="/learn">
                <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                  style={{ background: 'transparent', padding: '14px 28px', borderRadius: 50,
                           border: '1.5px solid rgba(231,111,81,0.5)', color: '#e76f51',
                           fontSize: '1rem', fontWeight: 600, cursor: 'pointer',
                           fontFamily: 'var(--font)', transition: 'all 0.3s' }}>
                  View Alphabet
                </motion.button>
              </Link>
            </motion.div>

            {/* Trust badges */}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
              transition={{ duration: 0.7, delay: 0.5 }}
              style={{ display: 'flex', gap: 20, marginTop: 36, flexWrap: 'wrap' }}>
              {[[ICO.free,'Free Forever','#10b981'],[ICO.cpu,'AI Recognition','#2d6a4f'],[ICO.phone,'Works on Mobile','#e76f51'],[ICO.shield,'Privacy First','#c9a227']].map(([path, lbl, col]) => (
                <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 6,
                                         fontSize: '0.8rem', color: 'var(--text2)' }}>
                  <Ico d={path} size={15} color={col} /><span>{lbl}</span>
                </div>
              ))}
            </motion.div>
          </div>

          {/* Right: Hand Showcase */}
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.3 }}
            style={{ display: 'flex', justifyContent: 'center', alignItems: 'center',
                     position: 'relative', minHeight: 380 }}>
            <HeroShowcase letters={heroLetters} activeIdx={activeLetterIdx} />
          </motion.div>
        </div>
      </section>

      {/* -- ASL CHARACTER SHOWCASE -- */}
      <section style={{ padding: '60px 24px', position: 'relative', overflow: 'hidden' }}>
        <div style={{
          position: 'absolute', inset: 0,
          background: 'linear-gradient(180deg, transparent, rgba(45,106,79,0.04), transparent)',
          pointerEvents: 'none',
        }} />
        <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          style={{ textAlign: 'center', marginBottom: 40 }}>
          <p style={{ color: 'var(--text2)', fontFamily: 'var(--mono)', fontSize: '0.8rem',
                       letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8 }}>
            meet the alphabet
          </p>
          <h2 style={{ fontSize: 'clamp(1.6rem, 3vw, 2.4rem)', fontWeight: 800 }}>
            All 26 Letters, <span className="gradient-text">Animated</span>
          </h2>
        </motion.div>

        {/* Horizontal scroll strip */}
        <div style={{ overflow: 'hidden', position: 'relative' }}>
          <div style={{
            display: 'flex', gap: 24, padding: '20px 0',
            animation: 'scroll-left 30s linear infinite',
          }}>
            {[...'ABCDEFGHIJKLMNOPQRSTUVWXYZ',...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map((l, i) => (
              <motion.div key={i}
                whileHover={{ scale: 1.1, zIndex: 10 }}
                style={{
                  flexShrink: 0,
                  background: 'var(--card)',
                  border: '1px solid rgba(45,106,79,0.15)',
                  borderRadius: 16, padding: '12px 8px',
                  textAlign: 'center', minWidth: 80,
                  cursor: 'pointer',
                  boxShadow: '0 2px 8px rgba(26,26,46,0.05)',
                }}>
                <ASLCartoonFigure letter={l} size={60} animated={false} />
              </motion.div>
            ))}
          </div>
        </div>
        <style>{`@keyframes scroll-left { 0%{transform:translateX(0)} 100%{transform:translateX(-50%)} }`}</style>
      </section>

      {/* -- STATS -- */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <div style={{
            background: 'linear-gradient(135deg, rgba(45,106,79,0.08), rgba(231,111,81,0.06))',
            border: '1px solid rgba(45,106,79,0.18)',
            borderRadius: 24, padding: '56px 40px',
            display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
            gap: 40,
          }}>
            <StatItem value="26" label="ASL Letters" icon={<Ico d={ICO.hand} size={28} color="#2d6a4f" />} />
            <StatItem value="1000" label="Practice Attempts" icon={<Ico d={ICO.target} size={28} color="#e76f51" />} />
            <StatItem value="98" label="% Free Features" icon={<Ico d={ICO.spark} size={28} color="#c9a227" />} />
            <StatItem value="AI" label="Real-Time Detection" icon={<Ico d={ICO.cpu} size={28} color="#2d6a4f" />} />
          </div>
        </div>
      </section>

      {/* -- FEATURES -- */}
      <section style={{ padding: '80px 24px' }}>
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
            <p style={{ color: '#2d6a4f', fontFamily: 'var(--mono)', fontSize: '0.8rem',
                         letterSpacing: 3, textTransform: 'uppercase', marginBottom: 10 }}>
              features
            </p>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.8rem)', fontWeight: 800 }}>
              Everything You Need to <span className="gradient-text">Master ASL</span>
            </h2>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 24 }}>
            <FeatureCard icon={<Ico d={ICO.camera} size={28} color="#2d6a4f" bg="rgba(45,106,79,0.08)" />} title="Live Sign Recognition" delay={0}
              desc="Just hold up your hand and our AI instantly reads your sign -- you'll see live feedback on every letter you show." />
            <FeatureCard icon={<Ico d={ICO.grad} size={28} color="#e76f51" bg="rgba(231,111,81,0.08)" />} title="Interactive Practice Mode" delay={0.1}
              desc="Adaptive engine focuses on your weak letters. Show the sign, get instant feedback. Progress bar tracks your session." />
            <FeatureCard icon={<Ico d={ICO.brain} size={28} color="#c9a227" bg="rgba(201,162,39,0.08)" />} title="Smart Quiz Mode" delay={0.2}
              desc="Multiple-choice + camera quizzes with a live score tracker, word auto-suggest, and confetti on perfect scores." />
            <FeatureCard icon={<Ico d={ICO.book} size={28} color="#2d6a4f" bg="rgba(45,106,79,0.08)" />} title="Alphabet Guide" delay={0.3}
              desc="GIF animations for every letter, organised by difficulty, with your personal accuracy overlaid from previous sessions." />
            <FeatureCard icon={<Ico d={ICO.volume} size={28} color="#e76f51" bg="rgba(231,111,81,0.08)" />} title="Text ? ASL Translation" delay={0.4}
              desc="Type any word, watch animated signs play in sequence. Text-to-speech reads the word aloud. Truly bidirectional." />
            <FeatureCard icon={<Ico d={ICO.chart} size={28} color="#c9a227" bg="rgba(201,162,39,0.08)" />} title="Accuracy Dashboard" delay={0.5}
              desc="Per-letter accuracy bars, weekly charts, PDF export, and an adaptive engine that routes you to exactly where you need work." />
          </div>
        </div>
      </section>

      {/* -- HOW IT WORKS -- */}
      <section style={{ padding: '80px 24px', background: 'rgba(45,106,79,0.03)' }}>
        <div style={{ maxWidth: 760, margin: '0 auto' }}>
          <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }} style={{ textAlign: 'center', marginBottom: 56 }}>
            <h2 style={{ fontSize: 'clamp(1.8rem, 3.5vw, 2.6rem)', fontWeight: 800 }}>
              How It <span className="gradient-text">Works</span>
            </h2>
          </motion.div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 36 }}>
            <StepCard num="01" icon={<Ico d={ICO.user} size={20} color="#2d6a4f" />} title="Create your account" delay={0}
              desc="Pick a cartoon avatar, set your name and age. Your profile tracks every session." />
            <StepCard num="02" icon={<Ico d={ICO.camera} size={20} color="#e76f51" />} title="Enable your camera" delay={0.1}
              desc="Allow camera access and you're ready to go. Your video stays on your device -- nothing is ever uploaded or stored." />
            <StepCard num="03" icon={<Ico d={ICO.cpu} size={20} color="#c9a227" />} title="AI detects your signs" delay={0.2}
              desc="Our AI watches your hand and instantly tells you which letter you're signing, so you always know how you're doing." />
            <StepCard num="04" icon={<Ico d={ICO.chart} size={20} color="#2d6a4f" />} title="Track your progress" delay={0.3}
              desc="Every practice attempt is saved to your profile. The app spots which letters you find tricky and helps you focus on those first." />
          </div>
        </div>
      </section>

      {/* -- CTA BANNER -- */}
      <section style={{ padding: '100px 24px' }}>
        <motion.div initial={{ opacity: 0, scale: 0.96 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{
            maxWidth: 860, margin: '0 auto', borderRadius: 28,
            background: 'linear-gradient(135deg, rgba(45,106,79,0.12), rgba(231,111,81,0.08))',
            border: '1px solid rgba(45,106,79,0.2)',
            padding: '70px 48px', textAlign: 'center', position: 'relative', overflow: 'hidden',
          }}>
          {/* Floating hand signs */}
          {['P','U','L','S','E'].map((l, i) => (
            <div key={i} style={{
              position: 'absolute', opacity: 0.1,
              top: `${15 + i * 18}%`, left: i % 2 === 0 ? `${5 + i * 3}%` : `${85 - i * 3}%`,
              animation: `float${i % 2 + 1} ${3 + i}s ease-in-out infinite`,
            }}><ASLHandSign letter={l} size={40} /></div>
          ))}

          <div style={{ marginBottom: 16, display: 'inline-block' }}>
            <ASLHandSign letter="Y" size={56} />
          </div>
          <h2 style={{ fontSize: 'clamp(1.8rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 16 }}>
            Ready to Start Signing?
          </h2>
          <p style={{ color: 'var(--text2)', fontSize: '1.05rem', maxWidth: 500, margin: '0 auto 36px' }}>
            Join thousands learning ASL. Free forever. No credit card needed.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register">
              <motion.button whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(124,58,237,0.7)' }}
                whileTap={{ scale: 0.97 }}
                style={{ background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                           padding: '16px 40px', borderRadius: 50, border: 'none',
                           color: '#fff', fontSize: '1.05rem', fontWeight: 700,
                           cursor: 'pointer', fontFamily: 'var(--font)',
                           boxShadow: '0 6px 24px rgba(45,106,79,0.4)',
                         }}>
                Sign Up Free
              </motion.button>
            </Link>
            <Link to="/learn">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                style={{
                  background: 'rgba(45,106,79,0.08)', border: '1.5px solid rgba(45,106,79,0.25)',
                  padding: '16px 32px', borderRadius: 50, color: 'var(--ink)',
                  fontSize: '1.05rem', fontWeight: 600, cursor: 'pointer',
                  fontFamily: 'var(--font)',
                }}>
                View Alphabet
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* -- FOOTER -- */}
      <footer style={{
        borderTop: '1px solid rgba(45,106,79,0.15)',
        padding: '40px 24px',
        textAlign: 'center',
        color: 'var(--dim)', fontSize: '0.85rem',
        background: 'var(--card)',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 14 }}>
          <svg width="28" height="28" viewBox="0 0 48 48" fill="none">
            <circle cx="24" cy="24" r="23" fill="#2d6a4f"/>
            <rect x="16" y="26" width="16" height="11" rx="4" fill="white" opacity="0.95"/>
            <rect x="28" y="13" width="5" height="15" rx="2.5" fill="white" opacity="0.95"/>
            <rect x="15" y="13" width="5" height="15" rx="2.5" fill="white" opacity="0.95"/>
            <rect x="9" y="22" width="7" height="5" rx="2.5" fill="white" opacity="0.95"/>
            <rect x="21" y="21" width="6" height="8" rx="2" fill="#2d6a4f" opacity="0.6"/>
            <circle cx="37" cy="11" r="3.5" fill="#e76f51"/>
          </svg>
          <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: '#2d6a4f', fontSize: '1rem' }}>
            Pulse<span style={{ color: '#e76f51' }}>ASL</span>
          </span>
        </div>
        <p style={{ color: 'var(--dim)', fontSize: '0.83rem', maxWidth: 420, margin: '0 auto 16px', lineHeight: 1.7 }}>
          Making American Sign Language fingerspelling accessible to everyone -- learners, educators, and the deaf community.
        </p>
        <div style={{ display: 'flex', gap: 24, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 16 }}>
          {[['/', 'Home'],['/about','About'],['/learn','Alphabet'],['/login','Login'],['/register','Register']].map(([to, lbl]) => (
            <Link key={to} to={to} style={{ color: 'var(--dim)', transition: 'color 0.3s', fontWeight: 500 }}
              onMouseEnter={e => e.target.style.color = '#2d6a4f'}
              onMouseLeave={e => e.target.style.color = 'var(--dim)'}>{lbl}</Link>
          ))}
        </div>
        <p style={{ color: 'var(--line)', fontSize: '0.78rem' }}>(c) 2026 PulseASL -- Bridging communication through sign language</p>
      </footer>
    </div>
  )
}
