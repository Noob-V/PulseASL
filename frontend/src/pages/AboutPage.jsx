import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import { ASLCartoonFigure, ASLHandSign } from '../components/ASLFigures'

function Ico({ d, size = 20, color = 'currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}
const IC = {
  cpu:'M9 3v2 M15 3v2 M9 19v2 M15 19v2 M3 9h2 M3 15h2 M19 9h2 M19 15h2 M7 7h10v10H7z',
  palette:'M12 2a10 10 0 000 20c1 0 2-1 2-2a2 2 0 014 0c0 1 1 2 2 2a10 10 0 000-20z M8 14a1 1 0 100-2 1 1 0 000 2z M12 10a1 1 0 100-2 1 1 0 000 2z M16 14a1 1 0 100-2 1 1 0 000 2z',
  gear:'M12 15a3 3 0 100-6 3 3 0 000 6z M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 01-2.83 2.83l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09a1.65 1.65 0 00-1.08-1.51 1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06a1.65 1.65 0 00.33-1.82 1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09a1.65 1.65 0 001.51-1.08',
  hand:'M18 11V6a2 2 0 00-4 0v5 M14 10V4a2 2 0 00-4 0v6 M10 10.5V6a2 2 0 00-4 0v9',
  camera:'M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 13a4 4 0 100 8 4 4 0 000-8z',
  brain:'M12 2a7 7 0 017 7c0 3-2 5-4 7l-3 4-3-4c-2-2-4-4-4-7a7 7 0 017-7z',
  quiz:'M9 11l3 3 8-8 M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11',
  book:'M2 3h6a4 4 0 014 0 4 4 0 014 0h6v18h-6a4 4 0 00-4 0 4 4 0 00-4 0H2z',
  volume:'M11 5L6 9H2v6h4l5 4V5z M19.07 4.93a10 10 0 010 14.14 M15.54 8.46a5 5 0 010 7.07',
  chart:'M18 20V10 M12 20V4 M6 20v-6',
  globe:'M12 2a10 10 0 100 20 10 10 0 000-20z M2 12h20 M12 2a15 15 0 014 10 15 15 0 01-4 10 M12 2a15 15 0 00-4 10 15 15 0 004 10',
  grad:'M22 10l-10-5L2 10l10 5 10-5z M6 12v5c3 3 9 3 12 0v-5',
  teach:'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 11a4 4 0 100-8 4 4 0 000 8z M23 21v-2a4 4 0 00-3-3.87',
  ear:'M3 18v-6a9 9 0 0118 0v6 M21 19a2 2 0 01-2 2h-1a2 2 0 01-2-2v-3a2 2 0 012-2h3z M3 19a2 2 0 002 2h1a2 2 0 002-2v-3a2 2 0 00-2-2H3z',
  family:'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2 M9 7a4 4 0 100-8 4 4 0 000 8z M23 21v-2a4 4 0 00-3-4 M16 3a4 4 0 010 8',
}

/* -- PulseASL SVG Logo (reused from Navbar) -- */
function PulseLogo({ size = 52 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none">
      <circle cx="24" cy="24" r="23" fill="#2d6a4f"/>
      <rect x="16" y="26" width="16" height="11" rx="4" fill="white" opacity="0.95"/>
      <rect x="28" y="13" width="5" height="15" rx="2.5" fill="white" opacity="0.95"/>
      <rect x="15" y="13" width="5" height="15" rx="2.5" fill="white" opacity="0.95"/>
      <rect x="9" y="22" width="7" height="5" rx="2.5" fill="white" opacity="0.95"/>
      <rect x="21" y="21" width="6" height="8" rx="2" fill="#2d6a4f" opacity="0.6"/>
      <circle cx="37" cy="11" r="3.5" fill="#e76f51"/>
    </svg>
  )
}

const FEATURES = [
  { icon: IC.camera, title: 'Real-Time Sign Recognition', desc: 'Hold a letter sign in front of your webcam and our AI instantly tells you which ASL letter it detected -- with a live confidence score.', col: '#2d6a4f' },
  { icon: IC.hand, title: 'Practice Any Letter', desc: 'Select any of the 26 letters to practise. The system gives instant correct / incorrect feedback and tracks your accuracy over time.', col: '#e76f51' },
  { icon: IC.quiz, title: 'Quiz Yourself', desc: 'Take multiple-choice and camera-based quizzes. Scores are saved so you can watch your progress week by week.', col: '#c9a227' },
  { icon: IC.book, title: 'Alphabet Reference', desc: 'Study each of the 26 ASL fingerspelling letters with animated cartoon guides, difficulty ratings, and personal accuracy overlays.', col: '#2d6a4f' },
  { icon: IC.volume, title: 'Live Translation', desc: 'Build words letter by letter in front of the camera. PulseASL assembles them into text and reads them aloud -- bridging signed and spoken language.', col: '#e76f51' },
  { icon: IC.chart, title: 'Personalised Progress', desc: 'Per-letter accuracy charts, streak counters, achievement badges, and an adaptive engine that automatically focuses on your weakest letters.', col: '#c9a227' },
]

function FeatureCard({ feature, i }) {
  return (
    <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }} transition={{ delay: i * 0.08 }}
      whileHover={{ y: -5, boxShadow: '0 16px 40px rgba(45,106,79,0.12)' }}
      style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
               borderRadius: 20, padding: '28px 22px',
               boxShadow: '0 2px 10px rgba(26,26,46,0.05)' }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, marginBottom: 12,
                    background: `${feature.col || '#2d6a4f'}18`, display: 'flex',
                    alignItems: 'center', justifyContent: 'center' }}>
        <Ico d={feature.icon} size={22} color={feature.col || '#2d6a4f'} />
      </div>
      <h3 style={{ fontFamily: 'var(--mono)', fontSize: '0.95rem', fontWeight: 700,
                   marginBottom: 8, color: 'var(--ink)' }}>{feature.title}</h3>
      <p style={{ color: 'var(--dim)', fontSize: '0.875rem', lineHeight: 1.75 }}>{feature.desc}</p>
    </motion.div>
  )
}

export default function AboutPage() {
  return (
    <div style={{ background: 'var(--paper)', minHeight: '100vh' }}>
      {/* Subtle ink dots */}
      <div style={{ position: 'fixed', inset: 0, pointerEvents: 'none', zIndex: 0 }}>
        {Array.from({ length: 30 }, (_, i) => (
          <div key={i} style={{ position: 'absolute', borderRadius: '50%',
                                background: 'rgba(45,106,79,0.12)',
                                width: Math.random() * 6 + 3, height: Math.random() * 6 + 3,
                                left: `${Math.random() * 100}%`, top: `${Math.random() * 100}%`,
                                animation: `twinkle ${Math.random() * 4 + 3}s ease-in-out infinite`,
                                animationDelay: `${Math.random() * 5}s` }} />
        ))}
      </div>

      <Navbar />
      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1000, margin: '0 auto', padding: '90px 24px 60px' }}>

        {/* -- Hero -- */}
        <motion.div initial={{ opacity: 0, y: -30 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 72 }}>
          <div style={{ display: 'flex', justifyContent: 'center', gap: 20, marginBottom: 24, flexWrap: 'wrap', alignItems: 'flex-end' }}>
            {['A','S','L'].map((l, i) => (
              <motion.div key={l} animate={{ y: [0, -12, 0] }}
                transition={{ duration: 2, repeat: Infinity, delay: i * 0.35, ease: 'easeInOut' }}>
                <ASLCartoonFigure letter={l} size={90} animated={false} />
              </motion.div>
            ))}
          </div>
          {/* Logo + name */}
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, marginBottom: 16 }}>
            <PulseLogo size={52} />
            <span style={{ fontFamily: 'var(--mono)', fontSize: '2.2rem', fontWeight: 700,
                            color: '#2d6a4f', letterSpacing: '-1px' }}>
              Pulse<span style={{ color: '#e76f51' }}>ASL</span>
            </span>
          </div>
          <p style={{ color: 'var(--dim)', maxWidth: 560, margin: '0 auto', fontSize: '1rem', lineHeight: 1.9 }}>
            An AI-powered platform for learning and practising American Sign Language fingerspelling --
            built for learners of all levels, educators, and the deaf and hard-of-hearing community.
          </p>
        </motion.div>

        {/* -- Mission -- */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ background: 'linear-gradient(135deg, rgba(45,106,79,0.08), rgba(231,111,81,0.06))',
                   border: '1px solid rgba(45,106,79,0.2)', borderRadius: 24, padding: '40px 36px',
                   marginBottom: 72, textAlign: 'center' }}>
          <div style={{ width: 56, height: 56, borderRadius: '50%', margin: '0 auto 12px',
                        background: 'rgba(45,106,79,0.12)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center' }}>
            <Ico d={IC.globe} size={30} color="#2d6a4f" />
          </div>
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.5rem', fontWeight: 700, marginBottom: 14 }}>Our Mission</h2>
          <p style={{ color: 'var(--dim)', maxWidth: 580, margin: '0 auto', fontSize: '0.97rem', lineHeight: 1.9 }}>
            Communication is a human right. PulseASL makes ASL fingerspelling accessible to everyone --
            whether you're a student learning to communicate with deaf classmates, an interpreter building
            fluency, a parent of a deaf child, or simply someone curious about sign language.
            We lower the barrier with instant AI feedback, so every learner can practise anywhere, anytime.
          </p>
        </motion.div>

        {/* -- What PulseASL Does -- */}
        <div style={{ marginBottom: 72 }}>
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            style={{ textAlign: 'center', marginBottom: 40 }}>
            <p style={{ fontFamily: 'var(--mono)', color: '#2d6a4f', fontSize: '0.75rem',
                         letterSpacing: 3, textTransform: 'uppercase', marginBottom: 8 }}>what we do</p>
            <h2 style={{ fontFamily: 'var(--mono)', fontSize: 'clamp(1.5rem,3vw,2rem)', fontWeight: 700 }}>
              Six Ways PulseASL <span className="gradient-text">Helps You Sign</span>
            </h2>
          </motion.div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(270px, 1fr))', gap: 18 }}>
            {FEATURES.map((f, i) => <FeatureCard key={f.title} feature={f} i={i} />)}
          </div>
        </div>

        {/* -- Who It's For -- */}
        <motion.div initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          style={{ marginBottom: 72, background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
                   borderRadius: 24, padding: '40px 36px',
                   boxShadow: '0 2px 16px rgba(26,26,46,0.05)' }}>
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 700, marginBottom: 28, textAlign: 'center' }}>
            Who Is PulseASL For?
          </h2>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 20 }}>
            {[
              { ico: IC.grad, audience: 'Students', desc: 'Learn ASL to communicate with deaf peers or fulfil a course requirement.', col: '#2d6a4f' },
              { ico: IC.teach, audience: 'Educators', desc: 'Teach fingerspelling in class with an interactive, trackable tool.', col: '#e76f51' },
              { ico: IC.ear, audience: 'Deaf & HoH', desc: 'Practice letter recognition and build a shared fingerspelling vocabulary.', col: '#c9a227' },
              { ico: IC.family, audience: 'Families', desc: 'Connect with a deaf family member by learning the letters they use every day.', col: '#2d6a4f' },
            ].map(({ ico, audience, desc, col }) => (
              <div key={audience} style={{ textAlign: 'center', padding: '12px 8px' }}>
                <div style={{ width: 48, height: 48, borderRadius: '50%', margin: '0 auto 8px',
                              background: `${col}18`, display: 'flex',
                              alignItems: 'center', justifyContent: 'center' }}>
                  <Ico d={ico} size={24} color={col} />
                </div>
                <div style={{ fontFamily: 'var(--mono)', fontWeight: 700, marginBottom: 6, fontSize: '0.95rem' }}>{audience}</div>
                <p style={{ color: 'var(--dim)', fontSize: '0.82rem', lineHeight: 1.7 }}>{desc}</p>
              </div>
            ))}
          </div>
        </motion.div>

        {/* -- CTA -- */}
        <motion.div initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          style={{ textAlign: 'center', padding: '56px 24px',
                   background: 'linear-gradient(135deg, rgba(45,106,79,0.08), rgba(231,111,81,0.06))',
                   border: '1px solid rgba(45,106,79,0.18)', borderRadius: 24 }}>
          <div style={{ marginBottom: 14, display: 'inline-block', animation: 'wave-hand 2.5s infinite' }}>
            <ASLHandSign letter="Y" size={52} />
          </div>
          <h2 style={{ fontFamily: 'var(--mono)', fontSize: '1.8rem', fontWeight: 700, marginBottom: 10 }}>
            Ready to start signing?
          </h2>
          <p style={{ color: 'var(--dim)', marginBottom: 28, maxWidth: 380, margin: '0 auto 28px' }}>
            Free forever. No credit card needed.
          </p>
          <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/register">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                style={{ padding: '14px 32px', borderRadius: 50,
                         background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                         border: 'none', color: '#fff', fontWeight: 700,
                         cursor: 'pointer', fontFamily: 'var(--font)', fontSize: '1rem',
                         boxShadow: '0 6px 20px rgba(45,106,79,0.35)' }}>
                Create Free Account
              </motion.button>
            </Link>
            <Link to="/learn">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.97 }}
                style={{ padding: '14px 28px', borderRadius: 50,
                         background: 'transparent', border: '1.5px solid rgba(231,111,81,0.45)',
                         color: '#e76f51', fontWeight: 600, cursor: 'pointer',
                         fontFamily: 'var(--font)', fontSize: '1rem' }}>
                Browse Alphabet
              </motion.button>
            </Link>
          </div>
        </motion.div>
      </div>

      {/* Footer */}
      <footer style={{ borderTop: '1px solid rgba(45,106,79,0.12)', padding: '32px 24px',
                        textAlign: 'center', color: 'var(--dim)', fontSize: '0.82rem', background: 'var(--card)' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, marginBottom: 10 }}>
          <PulseLogo size={26} />
          <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: '#2d6a4f' }}>
            Pulse<span style={{ color: '#e76f51' }}>ASL</span>
          </span>
        </div>
        <p>Making ASL fingerspelling accessible to everyone &copy; 2026 PulseASL</p>
      </footer>
    </div>
  )
}
