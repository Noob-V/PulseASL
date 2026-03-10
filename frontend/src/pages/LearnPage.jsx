import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { Link } from 'react-router-dom'
import Navbar from '../components/Navbar'
import ASLSignImage from '../components/ASLSignImage'

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('')

const LETTER_INFO = {
  A: { tip: 'Closed fist, thumb rests against the side of the index finger -- not on top, not tucked under.', difficulty: 'easy', emoji: String.fromCodePoint(0x270A) },
  B: { tip: 'Flat hand, all four fingers straight up and pressed together. Thumb folds tightly across the palm.', difficulty: 'easy', emoji: String.fromCodePoint(0x270B) },
  C: { tip: 'Curve all fingers and thumb into a C-shape, like wrapping your hand around a cup. Fingers don\'t touch the thumb.', difficulty: 'easy', emoji: String.fromCodePoint(0x1FAF4) },
  D: { tip: 'Index finger points straight up. Middle, ring, and pinky curl down so their tips touch the thumb tip, forming a circle at the base.', difficulty: 'medium', emoji: String.fromCodePoint(0x261D) },
  E: { tip: 'All four fingertips curl down to press against the top of the palm. Thumb tucks underneath the fingers.', difficulty: 'hard', emoji: String.fromCodePoint(0x1F44A) },
  F: { tip: 'Thumb and index finger touch in a circle (like an OK sign). The other three fingers fan straight up and apart.', difficulty: 'medium', emoji: String.fromCodePoint(0x1F44C) },
  G: { tip: 'Index finger and thumb extend horizontally, pointing to the side -- like a pinching motion held sideways. Other fingers curled.', difficulty: 'medium', emoji: String.fromCodePoint(0x1F90F) },
  H: { tip: 'Index and middle fingers extend horizontally together, pointing sideways. Ring, pinky, and thumb are tucked in.', difficulty: 'medium', emoji: String.fromCodePoint(0x1F449) },
  I: { tip: 'Make a fist and raise only the pinky finger straight up. Thumb rests against the other fingers.', difficulty: 'easy', emoji: String.fromCodePoint(0x1F91F) },
  J: { tip: 'Start in the I handshape (pinky up), then trace the shape of a J downward and curving -- the only letter with motion.', difficulty: 'hard', emoji: String.fromCodePoint(0x270D) },
  K: { tip: 'Index finger points up, middle finger angles forward. Thumb presses flat against the middle finger between the two.', difficulty: 'hard', emoji: String.fromCodePoint(0x1FAF0) },
  L: { tip: 'Index finger points up, thumb extends straight out to the side -- forming an L-shape. Other fingers curl into the palm.', difficulty: 'easy', emoji: String.fromCodePoint(0x1F446) },
  M: { tip: 'Drape the index, middle, and ring fingers over the thumb, tucking it underneath all three. Pinky curls in.', difficulty: 'hard', emoji: String.fromCodePoint(0x1F91B) },
  N: { tip: 'Drape the index and middle fingers over the thumb, tucking it underneath both. Ring and pinky curl in.', difficulty: 'hard', emoji: String.fromCodePoint(0x1F91C) },
  O: { tip: 'All fingertips curve inward and touch the thumb tip, forming a round O-shape. Keep the circle as even as possible.', difficulty: 'easy', emoji: String.fromCodePoint(0x1F90C) },
  P: { tip: 'Same handshape as K, but rotate the wrist so the hand points downward. Middle finger faces the floor.', difficulty: 'hard', emoji: String.fromCodePoint(0x1F447) },
  Q: { tip: 'Same handshape as G (pinch grip), but rotate the wrist so the fingers point downward.', difficulty: 'medium', emoji: String.fromCodePoint(0x1FAF3) },
  R: { tip: 'Cross your index finger over your middle finger, both pointing up. Other fingers curl in, thumb holds them.', difficulty: 'medium', emoji: String.fromCodePoint(0x1F91E) },
  S: { tip: 'Closed fist with the thumb wrapped tightly across the front of the curled fingers (unlike A, where the thumb is on the side).', difficulty: 'easy', emoji: String.fromCodePoint(0x270A) },
  T: { tip: 'Make a fist and poke the thumb between the index and middle fingers so the thumb tip peeks out.', difficulty: 'medium', emoji: String.fromCodePoint(0x1F44A) },
  U: { tip: 'Index and middle fingers point straight up, held together (not spread). Thumb holds ring and pinky down.', difficulty: 'easy', emoji: String.fromCodePoint(0x1FAF1) },
  V: { tip: 'Index and middle fingers point up and spread apart into a V-shape -- the classic peace/victory sign.', difficulty: 'easy', emoji: String.fromCodePoint(0x270C) },
  W: { tip: 'Index, middle, and ring fingers spread apart pointing up. Thumb holds pinky curled against the palm.', difficulty: 'medium', emoji: String.fromCodePoint(0x1F596) },
  X: { tip: 'Make a fist, then raise the index finger and hook/curl it downward like a question mark or a hook.', difficulty: 'medium', emoji: String.fromCodePoint(0x261D) },
  Y: { tip: 'Extend the thumb and pinky outward (hang-loose shape). Index, middle, and ring fingers fold into the palm.', difficulty: 'easy', emoji: String.fromCodePoint(0x1F919) },
  Z: { tip: 'Point your index finger up (like the number 1), then draw the letter Z in the air -- the only other letter with motion.', difficulty: 'hard', emoji: String.fromCodePoint(0x270D) },
}

const difficultyColor = { easy: '#10b981', medium: '#f59e0b', hard: '#ef4444' }

function AlphabetCard({ letter, onClick, mastered, weak }) {
  const info = LETTER_INFO[letter]
  return (
    <motion.div
      whileHover={{ y: -6, boxShadow: '0 20px 40px rgba(45,106,79,0.22)' }}
      whileTap={{ scale: 0.97 }}
      onClick={() => onClick(letter)}
      style={{
        background: mastered ? 'rgba(16,185,129,0.1)' : weak ? 'rgba(239,68,68,0.08)' : 'var(--card)',
        border: `1px solid ${mastered ? 'rgba(16,185,129,0.3)' : weak ? 'rgba(239,68,68,0.3)' : 'rgba(45,106,79,0.18)'}`,
        borderRadius: 16, padding: '14px 8px', textAlign: 'center',
        cursor: 'pointer', position: 'relative', overflow: 'hidden',
      }}>
      {/* Difficulty dot */}
      <div style={{
        position: 'absolute', top: 8, right: 8,
        width: 8, height: 8, borderRadius: '50%',
        background: difficultyColor[info?.difficulty || 'easy'],
        boxShadow: `0 0 6px ${difficultyColor[info?.difficulty || 'easy']}`,
      }} />
      {mastered && <div style={{ position: 'absolute', top: 6, left: 6 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
      </div>}
      {weak && !mastered && <div style={{ position: 'absolute', top: 6, left: 6 }}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4 M12 17h.01 M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
      </div>}

      <div style={{ marginBottom: 4, display: 'flex', justifyContent: 'center' }}>
        <ASLSignImage letter={letter} size={48} animated={false} />
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: '1.3rem', fontWeight: 800,
                    color: mastered ? '#10b981' : weak ? '#f59e0b' : 'var(--ink)' }}>{letter}</div>
      <div style={{ fontSize: '0.6rem', color: difficultyColor[info?.difficulty], marginTop: 2,
                    fontWeight: 600, textTransform: 'uppercase', letterSpacing: 0.5 }}>
        {info?.difficulty}
      </div>
    </motion.div>
  )
}

function LetterModal({ letter, onClose }) {
  const info = LETTER_INFO[letter]
  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={onClose}
      style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
               backdropFilter: 'blur(8px)', zIndex: 9999,
               display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <motion.div
        initial={{ scale: 0.85, y: 30 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.85, y: 30 }}
        onClick={e => e.stopPropagation()}
        style={{
          background: 'linear-gradient(135deg, #fffdf7, #f0ebe0)',
          border: '1px solid rgba(45,106,79,0.35)',
          borderRadius: 28, padding: '40px 36px', maxWidth: 420, width: '100%',
          boxShadow: '0 8px 60px rgba(45,106,79,0.18)', textAlign: 'center',
        }}>
        <button onClick={onClose} style={{ position: 'absolute', top: 16, right: 20,
          background: 'none', border: 'none', color: 'var(--text2)', fontSize: '1.4rem',
          cursor: 'pointer', lineHeight: 1 }}>x</button>

        <ASLSignImage letter={letter} size={160} animated />

        <div style={{ marginTop: 20 }}>
          <h2 style={{ fontSize: '2.2rem', fontFamily: 'var(--mono)', fontWeight: 800,
                       background: 'linear-gradient(135deg, #40926a, #e76f51)',
                       WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Letter {letter}
          </h2>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8,
                        padding: '4px 12px', borderRadius: 50,
                        background: `${difficultyColor[info?.difficulty]}20`,
                        border: `1px solid ${difficultyColor[info?.difficulty]}50` }}>
            <div style={{ width: 7, height: 7, borderRadius: '50%',
                          background: difficultyColor[info?.difficulty] }} />
            <span style={{ fontSize: '0.75rem', color: difficultyColor[info?.difficulty], fontWeight: 700,
                           textTransform: 'uppercase' }}>{info?.difficulty}</span>
          </div>

          <div style={{ marginTop: 20, padding: '16px', background: 'rgba(45,106,79,0.09)',
                        border: '1px solid rgba(45,106,79,0.18)', borderRadius: 14, textAlign: 'left' }}>
            <p style={{ fontSize: '0.75rem', color: '#40926a', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#40926a" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v4 M12 18v4 M4.93 4.93l2.83 2.83 M16.24 16.24l2.83 2.83 M2 12h4 M18 12h4" /></svg>
              HOW TO SIGN
            </p>
            <p style={{ color: 'var(--text2)', fontSize: '0.9rem', lineHeight: 1.7 }}>{info?.tip}</p>
          </div>

          <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
            <Link to="/practice" style={{ flex: 1 }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                style={{ width: '100%', padding: '12px', borderRadius: 12,
                         background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                         border: 'none', color: '#fff', fontWeight: 700,
                         cursor: 'pointer', fontFamily: 'var(--font)' }}>
                Practice {letter}
              </motion.button>
            </Link>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={onClose}
              style={{ padding: '12px 18px', borderRadius: 12,
                       background: 'rgba(45,106,79,0.08)', border: '1px solid rgba(45,106,79,0.12)',
                       color: 'var(--text)', cursor: 'pointer', fontFamily: 'var(--font)' }}>
              {'<- Back'}
            </motion.button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function LearnPage() {
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const [search, setSearch] = useState('')

  const mastered = ['A','B','C','E','G','K']
  const weak = ['F','P','D']

  const filtered = ALPHABET.filter(l => {
    if (search) return l === search.toUpperCase()
    if (filter === 'mastered') return mastered.includes(l)
    if (filter === 'weak') return weak.includes(l)
    if (filter === 'easy') return LETTER_INFO[l]?.difficulty === 'easy'
    if (filter === 'hard') return LETTER_INFO[l]?.difficulty === 'hard'
    return true
  })

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '90px 24px 60px' }}>
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ marginBottom: 10, display: 'inline-block' }}>
            <ASLSignImage letter="Y" size={64} animated={false} />
          </div>
          <h1 style={{ fontSize: 'clamp(2rem, 4vw, 3rem)', fontWeight: 800, marginBottom: 8 }}>
            ASL <span className="gradient-text">Alphabet Guide</span>
          </h1>
          <p style={{ color: 'var(--text2)', maxWidth: 500, margin: '0 auto', fontSize: '0.95rem' }}>
            Click any letter to see the hand sign, difficulty, and tips. Your progress is tracked automatically.
          </p>
        </motion.div>

        {/* Legend */}
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 24 }}>
          {[['#10b981','Easy'],['#f59e0b','Medium'],['#ef4444','Hard']].map(([color, lbl]) => (
            <div key={lbl} style={{ display: 'flex', alignItems: 'center', gap: 6,
                                     fontSize: '0.78rem', color: 'var(--text2)' }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: color }} />
              <span>{lbl}</span>
            </div>
          ))}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text2)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#10b981" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5" /></svg>
            <span>Mastered</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', color: 'var(--text2)' }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 9v4 M12 17h.01 M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
            <span>Needs Work</span>
          </div>
        </div>

        {/* Filters + Search */}
        <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', justifyContent: 'center', marginBottom: 28 }}>
          {[['all','All 26'],['easy','Easy'],['hard','Hard'],['mastered','Mastered'],['weak','Needs Work']].map(([val, lbl]) => (
            <button key={val} onClick={() => { setFilter(val); setSearch('') }}
              style={{
                background: filter === val ? 'rgba(45,106,79,0.22)' : 'var(--card)',
                border: `1px solid ${filter === val ? '#2d6a4f' : 'rgba(45,106,79,0.1)'}`,
                color: filter === val ? '#40926a' : 'var(--text2)',
                borderRadius: 50, padding: '7px 18px', cursor: 'pointer',
                fontFamily: 'var(--font)', fontSize: '0.82rem', fontWeight: 600,
                transition: 'all 0.2s',
              }}>{lbl}</button>
          ))}
          <input value={search} onChange={e => { setSearch(e.target.value.toUpperCase().slice(0,1)); setFilter('all') }}
            placeholder="Jump to letter..." maxLength={1}
            className="input-field"
            style={{ width: 140, padding: '7px 14px', fontSize: '0.82rem' }} />
        </div>

        {/* Grid */}
        <motion.div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(90px, 1fr))', gap: 12 }}>
          <AnimatePresence>
            {filtered.map((letter, i) => (
              <motion.div key={letter}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.8 }}
                transition={{ delay: i * 0.02 }}>
                <AlphabetCard letter={letter} onClick={setSelected}
                  mastered={mastered.includes(letter)} weak={weak.includes(letter)} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Modal */}
        <AnimatePresence>
          {selected && (
            <LetterModal letter={selected} onClose={() => setSelected(null)} />
          )}
        </AnimatePresence>
      </div>
    </div>
  )
}
