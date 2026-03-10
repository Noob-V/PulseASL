import { useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import Navbar from '../components/Navbar'
import ASLSignImage from '../components/ASLSignImage'

function Ico({ d, size = 20, color = 'currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}
const QI = {
  trophy:'M6 9H4a1 1 0 01-1-1V5a1 1 0 011-1h2 M18 9h2a1 1 0 001-1V5a1 1 0 00-1-1h-2 M4 22h16 M10 22v-4h4v4 M8 2h8v10a4 4 0 01-8 0V2z',
  refresh:'M23 4v6h-6 M1 20v-6h6 M3.51 9a9 9 0 0114.85-3.36L23 10 M1 14l4.64 4.36A9 9 0 0020.49 15',
  history:'M12 8v4l3 3 M3.05 11a9 9 0 0117.9 0 M3.05 13a9 9 0 0017.9 0',
}
const ALL_LETTERS = 'ABCDEFGHIKLMNOPQRSTUVWXY'.split('')
const QUIZ_SIZE = 10

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function generateQuestions() {
  const letters = shuffle(ALL_LETTERS).slice(0, QUIZ_SIZE)
  return letters.map(letter => {
    const distractors = shuffle(ALL_LETTERS.filter(l => l !== letter)).slice(0, 3)
    const options = shuffle([letter, ...distractors])
    return { letter, options, correct: letter }
  })
}

export default function QuizPage() {
  const [questions, setQuestions] = useState(() => generateQuestions())
  const [qIdx, setQIdx] = useState(0)
  const [selected, setSelected] = useState(null)
  const [score, setScore] = useState(0)
  const [done, setDone] = useState(false)
  const [revealed, setRevealed] = useState(false)
  const [answers, setAnswers] = useState([])
  const [saving, setSaving] = useState(false)
  const [history, setHistory] = useState([])
  const [showHistory, setShowHistory] = useState(false)
  const [achievementToast, setAchievementToast] = useState(null)
  const [initialHistoryCount, setInitialHistoryCount] = useState(null)

  const q = questions[qIdx]
  const progress = (qIdx / questions.length) * 100

  // Fetch quiz history on mount
  useEffect(() => {
    axios.get('/api/quiz/history').then(r => {
      const results = r.data.results || []
      setHistory(results)
      setInitialHistoryCount(results.length)
    }).catch(() => {})
  }, [])

  const pick = (option) => {
    if (revealed) return
    setSelected(option)
    setRevealed(true)
    const isCorrect = option === q.correct
    if (isCorrect) setScore(s => s + 1)
    setAnswers(prev => [...prev, { letter: q.correct, picked: option, correct: isCorrect }])
  }

  // Submit quiz results to backend
  const submitQuiz = useCallback(async (finalScore, finalAnswers) => {
    setSaving(true)
    try {
      await axios.post('/api/quiz/submit', { score: finalScore, total: questions.length, answers: finalAnswers })
      const r = await axios.get('/api/quiz/history')
      const newResults = r.data.results || []
      setHistory(newResults)
      
      // Check for first quiz achievement
      if (initialHistoryCount === 0 && newResults.length >= 1) {
        setAchievementToast({ title: 'Quiz Starter', desc: 'Completed your first quiz!', col: '#e76f51' })
        setTimeout(() => setAchievementToast(null), 5000)
      } else if (initialHistoryCount === 4 && newResults.length >= 5) {
        setAchievementToast({ title: 'Quiz Regular', desc: 'Completed 5 quizzes!', col: '#f59e0b' })
        setTimeout(() => setAchievementToast(null), 5000)
      } else if (initialHistoryCount === 19 && newResults.length >= 20) {
        setAchievementToast({ title: 'Quiz Master', desc: 'Completed 20 quizzes!', col: '#8b5cf6' })
        setTimeout(() => setAchievementToast(null), 5000)
      }
    } catch (e) { console.error('Quiz submit error:', e) }
    setSaving(false)
  }, [questions.length, initialHistoryCount])

  const next = () => {
    if (qIdx + 1 >= questions.length) {
      setDone(true)
      submitQuiz(score, answers)
      return
    }
    setQIdx(i => i + 1)
    setSelected(null)
    setRevealed(false)
  }

  const restart = () => {
    setQuestions(generateQuestions())
    setQIdx(0); setScore(0); setDone(false); setRevealed(false); setSelected(null)
    setAnswers([]); setShowHistory(false)
  }

  if (done) return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                    minHeight: '80vh', padding: '24px' }}>
        <motion.div initial={{ scale: 0.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 180 }}
          style={{ textAlign: 'center', background: 'var(--card)',
                   border: '1px solid rgba(45,106,79,0.28)', borderRadius: 28, padding: '48px 40px',
                   maxWidth: 440 }}>
          <div style={{ marginBottom: 8, display: 'flex', justifyContent: 'center' }}>
            <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'rgba(45,106,79,0.12)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Ico d={QI.trophy} size={32} color="#c9a227" />
            </div>
          </div>
          <h2 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 6 }}>Quiz Complete!</h2>
          <div style={{ fontFamily: 'var(--mono)', fontSize: '3rem', fontWeight: 800,
                        background: 'linear-gradient(135deg, #40926a, #e76f51)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {score}/{questions.length}
          </div>
          <p style={{ color: 'var(--text2)', marginTop: 4, fontSize: '0.88rem' }}>
            {Math.round((score / questions.length) * 100)}% correct
          </p>
          <p style={{ color: 'var(--text2)', marginTop: 8 }}>
            {score >= questions.length * 0.8 ? 'Excellent! You really know your signs!' : score >= questions.length * 0.5 ? 'Good effort! Keep practising!' : 'Keep learning, you\'ll get there!'}
          </p>
          {saving && <p style={{ color: 'var(--text2)', fontSize: '0.75rem', marginTop: 8 }}>Saving results...</p>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center', marginTop: 24, flexWrap: 'wrap' }}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={restart}
              style={{ padding: '13px 32px', borderRadius: 50,
                       background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                       border: 'none', color: '#fff', fontFamily: 'var(--font)',
                       fontWeight: 700, cursor: 'pointer', fontSize: '1rem',
                       display: 'inline-flex', alignItems: 'center', gap: 8 }}>
              <Ico d={QI.refresh} size={18} color="#fff" /> New Quiz
            </motion.button>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => setShowHistory(!showHistory)}
              style={{ padding: '13px 24px', borderRadius: 50,
                       background: 'rgba(45,106,79,0.08)', border: '1px solid rgba(45,106,79,0.18)',
                       color: 'var(--text)', fontFamily: 'var(--font)',
                       fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem',
                       display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <Ico d={QI.history} size={16} color="var(--dim)" /> History
            </motion.button>
          </div>
        </motion.div>

        {/* Quiz history */}
        <AnimatePresence>
        {showHistory && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            style={{ marginTop: 24, maxWidth: 480, width: '100%' }}>

            {/* ── This quiz answers ── */}
            {answers.length > 0 && (
              <>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                             letterSpacing: 1, color: 'var(--text2)', marginBottom: 10 }}>This Quiz</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 22 }}>
                  {answers.map((a, i) => (
                    <motion.div key={i}
                      initial={{ opacity: 0, x: -16 }} animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: i * 0.04 }}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 12,
                        background: a.correct ? 'rgba(16,185,129,0.07)' : 'rgba(239,68,68,0.07)',
                        border: `1px solid ${a.correct ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.22)'}`,
                        borderRadius: 14, padding: '10px 14px',
                      }}>
                      {/* Q number */}
                      <div style={{
                        minWidth: 26, height: 26, borderRadius: 8,
                        background: 'rgba(45,106,79,0.1)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontFamily: 'var(--mono)', fontSize: '0.7rem', fontWeight: 700, color: 'var(--text2)',
                      }}>Q{i + 1}</div>

                      {/* Sign image */}
                      <ASLSignImage letter={a.letter} size={38} animated={false}
                        style={{ borderRadius: 8, boxShadow: 'none', background: 'rgba(255,255,255,0.7)' }} />

                      {/* Correct letter */}
                      <div style={{ flex: 1 }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 2 }}>Letter shown</div>
                        <div style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1.1rem',
                                      color: 'var(--ink)' }}>{a.letter}</div>
                      </div>

                      {/* User's pick */}
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 2 }}>You picked</div>
                        <div style={{
                          fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1.1rem',
                          color: a.correct ? '#10b981' : '#ef4444',
                        }}>{a.picked}</div>
                      </div>

                      {/* Result badge */}
                      <div style={{
                        minWidth: 28, height: 28, borderRadius: 50,
                        background: a.correct ? '#10b981' : '#ef4444',
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                      }}>
                        {a.correct
                          ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 6L9 17l-5-5"/></svg>
                          : <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6L6 18M6 6l12 12"/></svg>
                        }
                      </div>
                    </motion.div>
                  ))}
                </div>
              </>
            )}

            {/* ── Past quizzes ── */}
            {history.length > 0 && (
              <>
                <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase',
                             letterSpacing: 1, color: 'var(--text2)', marginBottom: 10 }}>Previous Quizzes</p>
                {history.slice(0, 8).map((h, i) => (
                  <div key={h.id || i} style={{
                    background: 'var(--card)', border: '1px solid rgba(45,106,79,0.12)',
                    borderRadius: 12, padding: '10px 16px', marginBottom: 6,
                    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  }}>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text2)' }}>
                      {h.created_at ? new Date(h.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : ''}
                    </span>
                    <span style={{ fontFamily: 'var(--mono)', fontWeight: 700, color: '#40926a' }}>
                      {h.score}/{h.total} ({h.pct}%)
                    </span>
                  </div>
                ))}
              </>
            )}
          </motion.div>
        )}
        </AnimatePresence>
      </div>

      {/* Achievement Toast */}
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
              <Ico d={QI.trophy} size={24} color={achievementToast.col} />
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

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <div style={{ maxWidth: 700, margin: '0 auto', padding: '90px 24px 60px' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: '0.82rem', color: 'var(--text2)', fontWeight: 600 }}>
            Question {qIdx + 1} of {questions.length}
          </div>
          <div style={{ fontFamily: 'var(--mono)', color: '#40926a', fontWeight: 700, fontSize: '0.9rem' }}>
            Score: {score}/{questions.length}
          </div>
        </div>

        {/* Progress */}
        <div style={{ height: 6, background: 'rgba(45,106,79,0.1)', borderRadius: 3, marginBottom: 28, overflow: 'hidden' }}>
          <motion.div animate={{ width: `${progress}%` }} style={{ height: '100%',
            background: 'linear-gradient(90deg, #2d6a4f, #e76f51)', borderRadius: 3 }} />
        </div>

        {/* Question card */}
        <AnimatePresence mode="wait">
          <motion.div key={qIdx} initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            style={{ background: 'var(--card)', border: '1px solid rgba(45,106,79,0.22)',
                     borderRadius: 24, padding: '36px', textAlign: 'center', marginBottom: 24 }}>
            <p style={{ color: 'var(--text2)', fontSize: '0.88rem', marginBottom: 16 }}>What letter is this?</p>
            <ASLSignImage letter={q.letter} size={160} animated />
          </motion.div>
        </AnimatePresence>

        {/* Options */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
          {q.options.map(opt => {
            let bg = 'var(--card)', border = 'rgba(45,106,79,0.1)', color = 'var(--ink)'
            if (revealed) {
              if (opt === q.correct) { bg = 'rgba(16,185,129,0.2)'; border = 'rgba(16,185,129,0.5)'; color = '#10b981' }
              else if (opt === selected) { bg = 'rgba(239,68,68,0.2)'; border = 'rgba(239,68,68,0.5)'; color = '#ef4444' }
            } else if (selected === opt) { bg = 'rgba(45,106,79,0.18)'; border = '#2d6a4f'; color = '#40926a' }

            return (
              <motion.button key={opt} whileHover={!revealed ? { scale: 1.03 } : {}} whileTap={!revealed ? { scale: 0.97 } : {}}
                onClick={() => pick(opt)}
                style={{ padding: '16px', background: bg, border: `1.5px solid ${border}`,
                         borderRadius: 14, color, fontFamily: 'var(--mono)',
                         fontSize: '1.2rem', fontWeight: 700, cursor: revealed ? 'default' : 'pointer',
                         transition: 'all 0.25s' }}>
                {opt}
              </motion.button>
            )
          })}
        </div>

        {revealed && (
          <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
            style={{ textAlign: 'center' }}>
            <motion.button whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={next}
              style={{ padding: '13px 40px', borderRadius: 50,
                       background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                       border: 'none', color: '#fff', fontFamily: 'var(--font)',
                       fontWeight: 700, cursor: 'pointer', fontSize: '0.95rem' }}>
              {qIdx + 1 >= questions.length ? 'See Results' : 'Next Question'}
            </motion.button>
          </motion.div>
        )}
      </div>

      {/* Achievement Toast */}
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
              <Ico d={QI.trophy} size={24} color={achievementToast.col} />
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
