import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import Navbar from '../components/Navbar'
import ASLSignImage from '../components/ASLSignImage'
import { downloadReport } from '../utils/reportUtils'

function Ico({ d, size = 20, color = 'currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}

// 24 supported letters (no J, Z -- they require motion)
const ALL_LETTERS = 'ABCDEFGHIKLMNOPQRSTUVWXY'.split('')

// ?"EUR?"EUR Per-letter feedback messages ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
function getFeedbackMessage(isCorrect, conf) {
  if (!isCorrect) {
    return ['Keep practicing this one!', "Try again next round!", "Don't give up -- it gets easier!"][Math.floor(Math.random() * 3)]
  }
  if (conf >= 80) return ['Perfect! Crystal clear sign.', 'Excellent form!', 'Nailed it!', 'Textbook sign!'][Math.floor(Math.random() * 4)]
  if (conf >= 60) return ['Good job! Hold a bit longer.', 'Nice! Slightly more precision.', 'Well done, getting better!'][Math.floor(Math.random() * 3)]
  return ['Detected! Work on clarity.', 'Getting there -- be more precise.', 'Recognised, keep refining!'][Math.floor(Math.random() * 3)]
}
function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

const MODES = [
  {
    id: 'sequential',
    label: 'Sequential',
    icon: 'M8 6h13 M8 12h13 M8 18h13 M3 6h.01 M3 12h.01 M3 18h.01',
    desc: 'A -> B -> C... all 26 letters in alphabetical order',
    color: '#2d6a4f',
  },
  {
    id: 'shuffle',
    label: 'Shuffle',
    icon: 'M16 3h5v5 M4 20L21 3 M21 16v5h-5 M15 15l6 6 M4 4l5 5',
    desc: 'Random order every round -- keeps you on your toes',
    color: '#7c3aed',
  },
  {
    id: 'weak',
    label: 'Weak Focus',
    icon: 'M12 20h9 M16.5 3.5a2.121 2.121 0 013 3L7 19l-4 1 1-4L16.5 3.5z',
    desc: 'Drill only the letters you struggle with most',
    color: '#e76f51',
  },
  {
    id: 'timed',
    label: 'Timed (60s)',
    icon: 'M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z M12 6v6l4 2',
    desc: '60 second speed challenge -- score as many as you can',
    color: '#f59e0b',
  },
]

export default function PracticePage() {
  // ?"EUR?"EUR phase: 'setup' | 'active' | 'done'
  const [phase, setPhase]           = useState('setup')
  const [mode, setMode]             = useState('sequential')
  const [queue, setQueue]           = useState([])
  const [currentIdx, setCurrentIdx] = useState(0)
  const [letterStatus, setLetterStatus] = useState({})   // { A: 'correct'|'skipped' }
  const [result, setResult]         = useState(null)
  const [streak, setStreak]         = useState(0)
  const [correct, setCorrect]       = useState(0)
  const [cameraActive, setCameraActive] = useState(false)
  const [predicted, setPredicted]   = useState('')
  const [confidence, setConfidence] = useState(0)
  const [timeLeft, setTimeLeft]     = useState(60)
  const [holdCount, setHoldCount]   = useState(0)
  const [feedback, setFeedback]     = useState(null)  // per-letter feedback card

  const videoRef          = useRef(null)
  const canvasRef         = useRef(null)
  const streamRef         = useRef(null)
  const intervalRef       = useRef(null)
  const timerRef          = useRef(null)
  const busyRef           = useRef(false)
  const holdRef           = useRef(0)
  const advLock           = useRef(false)  // prevent double-advance
  const sessionStartRef   = useRef(null)  // Date.now() when session starts
  const sessionLettersRef = useRef([])    // [{letter, correct, confidence}]

  // ?"EUR?"EUR Save session to backend ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const postSession = useCallback((subMode, letterResults, durationSec) => {
    const tot = letterResults.length
    const cor = letterResults.filter(r => r.correct).length
    const acc = tot ? Math.round((cor / tot) * 100) : 0
    axios.post('/api/sessions', {
      mode: 'practice', sub_mode: subMode,
      score: cor, accuracy: acc,
      duration_sec: durationSec,
      letter_results: letterResults,
    }).catch(() => {})
  }, [])

  const currentLetter = queue[currentIdx] || ''

  // ?"EUR?"EUR Camera ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 320, height: 240 } })
      streamRef.current = stream
      setCameraActive(true)
    } catch (e) {
      alert('Camera access denied')
    }
  }

  useEffect(() => {
    if (cameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
  }, [cameraActive])

  const stopCamera = useCallback(() => {
    if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null }
    if (streamRef.current)   { streamRef.current.getTracks().forEach(t => t.stop()); streamRef.current = null }
    if (videoRef.current)    { videoRef.current.srcObject = null }
    setCameraActive(false)
    setPredicted('')
    setConfidence(0)
    holdRef.current  = 0
    advLock.current  = false
    setHoldCount(0)
  }, [])

  useEffect(() => () => {
    stopCamera()
    if (timerRef.current) clearInterval(timerRef.current)
  }, [stopCamera])

  // ?"EUR?"EUR Advance to next letter ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const advance = useCallback((isCorrect, conf = 0, queueSnap, idxSnap) => {
    if (advLock.current) return
    advLock.current = true
    holdRef.current = 0
    setHoldCount(0)

    const letter = queueSnap[idxSnap]
    setLetterStatus(s => ({ ...s, [letter]: isCorrect ? 'correct' : 'skipped' }))

    if (isCorrect) {
      setCorrect(c => c + 1)
      setStreak(s => s + 1)
    } else {
      setStreak(0)
    }

    // Track per-letter results
    const entry = { letter, correct: isCorrect, confidence: conf }
    sessionLettersRef.current = [...sessionLettersRef.current, entry]
    const done   = sessionLettersRef.current
    const doneOk = done.filter(r => r.correct).length
    setFeedback({
      letter, correct: isCorrect, confidence: conf,
      doneCount: done.length, doneCorrect: doneOk,
      message: getFeedbackMessage(isCorrect, conf),
    })

    axios.post('/api/practice/attempt', {
      letter, correct: isCorrect, confidence: conf / 100, mode,
    }).catch(() => {})

    setResult(isCorrect ? 'correct' : 'skipped')

    setTimeout(() => {
      setResult(null)
      setFeedback(null)
      setPredicted('')
      setConfidence(0)
      advLock.current = false
      const next = idxSnap + 1
      if (next >= queueSnap.length) {
        if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
        const dur = sessionStartRef.current ? Math.round((Date.now() - sessionStartRef.current) / 1000) : 0
        postSession(mode, sessionLettersRef.current, dur)
        stopCamera()
        setPhase('done')
      } else {
        setCurrentIdx(next)
      }
    }, 1400)
  }, [mode, stopCamera, postSession])

  // ?"EUR?"EUR Prediction loop ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const captureAndPredict = useCallback(async (queueSnap, idxSnap) => {
    if (busyRef.current || advLock.current || !videoRef.current || !canvasRef.current) return
    busyRef.current = true
    try {
      const canvas = canvasRef.current
      canvas.width = 320; canvas.height = 240
      canvas.getContext('2d').drawImage(videoRef.current, 0, 0, 320, 240)
      const blob = await new Promise(r => canvas.toBlob(r, 'image/jpeg', 0.8))
      if (!blob) { busyRef.current = false; return }
      const fd = new FormData(); fd.append('frame', blob, 'frame.jpg')
      const res = await axios.post('/api/predict', fd)
      const pred = res.data
      if (pred.letter) {
        const conf = Math.round((pred.confidence || 0) * 100)
        setPredicted(pred.letter)
        setConfidence(conf)
        const target = queueSnap[idxSnap]
        if (pred.letter === target) {
          holdRef.current += 1
          setHoldCount(holdRef.current)
          if (holdRef.current >= 2) {
            advance(true, conf, queueSnap, idxSnap)
          }
        } else {
          holdRef.current = 0
          setHoldCount(0)
        }
      }
    } catch (_) { /* network */ }
    busyRef.current = false
  }, [advance])

  useEffect(() => {
    if (cameraActive && queue.length > 0) {
      // capture snapshot refs so the interval closure stays fresh
      const qSnap = queue
      const iSnap = { v: currentIdx }
      // update index snapshot reactively
      intervalRef.current = setInterval(() => captureAndPredict(qSnap, iSnap.v), 800)
      return () => { if (intervalRef.current) { clearInterval(intervalRef.current); intervalRef.current = null } }
    }
  }, [cameraActive, queue, currentIdx, captureAndPredict])

  // ?"EUR?"EUR 60-second countdown ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  useEffect(() => {
    if (phase === 'active' && mode === 'timed') {
      setTimeLeft(60)
      timerRef.current = setInterval(() => {
        setTimeLeft(t => {
          if (t <= 1) {
            clearInterval(timerRef.current)
            timerRef.current = null
            const dur = sessionStartRef.current ? Math.round((Date.now() - sessionStartRef.current) / 1000) : 60
            postSession('timed', sessionLettersRef.current, dur)
            stopCamera()
            setPhase('done')
            return 0
          }
          return t - 1
        })
      }, 1000)
      return () => { if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null } }
    }
  }, [phase, mode, stopCamera, postSession])

  // ?"EUR?"EUR Start session ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const startSession = async (selectedMode) => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    stopCamera()
    setMode(selectedMode)
    setCurrentIdx(0)
    setLetterStatus({})
    setStreak(0)
    setCorrect(0)
    setResult(null)
    setFeedback(null)
    setPredicted('')
    setConfidence(0)
    holdRef.current         = 0
    advLock.current         = false
    setHoldCount(0)
    sessionLettersRef.current = []
    sessionStartRef.current   = Date.now()

    let letters = [...ALL_LETTERS]
    if (selectedMode === 'shuffle' || selectedMode === 'timed') {
      letters = shuffle(ALL_LETTERS)
    } else if (selectedMode === 'weak') {
      try {
        const res = await axios.get('/api/practice/weak')
        const weak = res.data.weak_letters.map(w => w.letter)
        letters = weak.length > 0 ? shuffle(weak) : shuffle(ALL_LETTERS)
      } catch {
        letters = shuffle(ALL_LETTERS)
      }
    }

    // For timed mode give a large pool so timer always runs out first
    const finalQueue = selectedMode === 'timed'
      ? [...letters, ...shuffle(ALL_LETTERS), ...shuffle(ALL_LETTERS)]
      : letters

    setQueue(finalQueue)
    setPhase('active')
    await startCamera()
  }

  // ?"EUR?"EUR Reset to setup ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const reset = () => {
    if (timerRef.current) { clearInterval(timerRef.current); timerRef.current = null }
    stopCamera()
    setPhase('setup')
    setQueue([])
    setCurrentIdx(0)
    setLetterStatus({})
    setStreak(0)
    setCorrect(0)
    setResult(null)
    setFeedback(null)
    sessionLettersRef.current = []
    sessionStartRef.current   = null
  }

  // ?"EUR?"EUR Derived values ?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR?"EUR
  const totalDone  = Object.keys(letterStatus).length
  const accuracy   = totalDone ? Math.round((correct / totalDone) * 100) : 0
  const progress   = queue.length ? (currentIdx / queue.length) * 100 : 0

  // --------------------------------------------------------------------------------
  // SETUP SCREEN
  // --------------------------------------------------------------------------------
  if (phase === 'setup') {
    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <Navbar />
        <canvas ref={canvasRef} style={{ display: 'none' }} />
        <div style={{ maxWidth: 720, margin: '0 auto', padding: '100px 24px 60px' }}>
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 6 }}>Practice Mode</h1>
            <p style={{ color: 'var(--text2)', marginBottom: 36, fontSize: '0.9rem' }}>
              Pick a mode and start signing. Camera confirms each letter automatically.
            </p>
          </motion.div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: 14 }}>
            {MODES.map((m, i) => (
              <motion.button
                key={m.id}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.07 }}
                whileHover={{ scale: 1.03, y: -2 }} whileTap={{ scale: 0.98 }}
                onClick={() => startSession(m.id)}
                style={{
                  background: 'var(--card)', border: `1.5px solid rgba(45,106,79,0.2)`,
                  borderRadius: 20, padding: '22px', textAlign: 'left',
                  cursor: 'pointer', fontFamily: 'var(--font)',
                }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 10 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: 12, flexShrink: 0,
                    background: `${m.color}18`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Ico d={m.icon} size={20} color={m.color} />
                  </div>
                  <span style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>{m.label}</span>
                </div>
                <p style={{ color: 'var(--text2)', fontSize: '0.82rem', margin: 0 }}>{m.desc}</p>
              </motion.button>
            ))}
          </div>


        </div>
      </div>
    )
  }

  // --------------------------------------------------------------------------------
  // DONE SCREEN
  // --------------------------------------------------------------------------------
  if (phase === 'done') {
    const finalLetters = sessionLettersRef.current
    const correctCount = finalLetters.filter(r => r.correct).length
    const skippedCount = finalLetters.length - correctCount
    const finalAcc     = finalLetters.length ? Math.round((correctCount / finalLetters.length) * 100) : 0
    const TIERS = [
      { min: 100, emoji: '\uD83C\uDFC6', label: 'Legend',  color: '#f59e0b', glow: 'rgba(245,158,11,0.35)',    msg: 'Absolutely flawless!' },
      { min: 95,  emoji: '\uD83D\uDC8E', label: 'Diamond', color: '#38bdf8', glow: 'rgba(56,189,248,0.32)',   msg: 'Near-perfect — incredible!' },
      { min: 85,  emoji: '\uD83E\uDD47', label: 'Gold',    color: '#eab308', glow: 'rgba(234,179,8,0.32)',    msg: 'Outstanding performance!' },
      { min: 70,  emoji: '\uD83E\uDD48', label: 'Silver',  color: '#94a3b8', glow: 'rgba(148,163,184,0.28)', msg: 'Great work — keep it up!' },
      { min: 55,  emoji: '\uD83E\uDD49', label: 'Bronze',  color: '#cd7f32', glow: 'rgba(205,127,50,0.28)',  msg: 'Nice effort!' },
      { min: 35,  emoji: '\u2699\uFE0F',  label: 'Iron',    color: '#64748b', glow: 'rgba(100,116,139,0.22)', msg: 'Keep on practicing!' },
      { min: 0,   emoji: '\uD83C\uDF31', label: 'Rookie',  color: '#4ade80', glow: 'rgba(74,222,128,0.22)',  msg: 'Every expert was once a beginner.' },
    ]
    const tier = TIERS.find(t => finalAcc >= t.min)
    const subModeLabel = MODES.find(m => m.id === mode)?.label || mode
    const durationSec  = sessionStartRef.current ? Math.round((Date.now() - sessionStartRef.current) / 1000) : 0
    const avgConf      = finalLetters.filter(r => r.correct).length
      ? Math.round(finalLetters.filter(r => r.correct).reduce((a, r) => a + r.confidence, 0) / finalLetters.filter(r => r.correct).length)
      : 0

    const handleDownload = () => {
      downloadReport({
        subMode: mode,
        sessionLetters: finalLetters,
        durationSec,
        date: new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }),
      })
    }

    return (
      <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
        <Navbar />
        <div style={{ maxWidth: 700, margin: '0 auto', padding: '100px 24px 60px' }}>
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}
            style={{ textAlign: 'center', marginBottom: 32 }}>
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: 'spring', stiffness: 220, damping: 14, delay: 0.1 }}
              style={{
                display: 'inline-flex', flexDirection: 'column', alignItems: 'center',
                background: `linear-gradient(135deg, ${tier.color}22, ${tier.color}08)`,
                border: `2px solid ${tier.color}80`,
                borderRadius: 24, padding: '16px 48px', marginBottom: 16,
                boxShadow: `0 0 40px ${tier.glow}, 0 4px 20px rgba(0,0,0,0.08)`,
              }}>
              <div style={{ fontSize: '3.2rem', lineHeight: 1, marginBottom: 6 }}>{tier.emoji}</div>
              <div style={{
                fontSize: '1.35rem', fontWeight: 900, color: tier.color,
                letterSpacing: 3, textTransform: 'uppercase',
              }}>{tier.label}</div>
              <div style={{ fontSize: '0.76rem', color: 'var(--text2)', marginTop: 5, fontStyle: 'italic' }}>
                {tier.msg}
              </div>
            </motion.div>
            <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>
              {mode === 'timed' ? "Time's Up!" : 'Session Complete!'}
            </h1>
            <p style={{ color: 'var(--text2)', marginTop: 6, fontSize: '0.9rem' }}>
              {subModeLabel} mode ?. {Math.floor(durationSec / 60) > 0 ? `${Math.floor(durationSec / 60)}m ${durationSec % 60}s` : `${durationSec}s`}
            </p>
          </motion.div>

          {/* Stats row */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 12, marginBottom: 24 }}>
            {[
              { label: 'Accuracy',   value: `${finalAcc}%`, color: '#2d6a4f' },
              { label: 'Correct',    value: correctCount,   color: '#10b981' },
              { label: 'Skipped',    value: skippedCount,   color: '#f59e0b' },
              { label: 'Avg Conf.',  value: avgConf ? `${avgConf}%` : '--', color: '#7c3aed' },
            ].map(s => (
              <motion.div key={s.label}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                style={{
                  background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
                  borderRadius: 16, padding: '16px 8px', textAlign: 'center',
                }}>
                <div style={{ fontSize: '1.7rem', fontWeight: 800, color: s.color }}>{s.value}</div>
                <div style={{ color: 'var(--text2)', fontSize: '0.72rem', marginTop: 3 }}>{s.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Per-letter breakdown */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            style={{
              background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
              borderRadius: 16, padding: '20px 22px', marginBottom: 22,
            }}>
            <p style={{
              fontWeight: 700, marginBottom: 14, fontSize: '0.78rem',
              color: 'var(--text2)', textTransform: 'uppercase', letterSpacing: 1,
            }}>Letter-by-Letter Results</p>

            {/* Detailed list */}
            {finalLetters.length > 0 && (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))', gap: 8, marginBottom: 18 }}>
                {finalLetters.map((r, i) => (
                  <motion.div key={i}
                    initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.02 * i }}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 8,
                      padding: '8px 10px', borderRadius: 10,
                      background: r.correct ? 'rgba(16,185,129,0.08)' : 'rgba(239,68,68,0.07)',
                      border: `1px solid ${r.correct ? 'rgba(16,185,129,0.25)' : 'rgba(239,68,68,0.22)'}`,
                    }}>
                    <div style={{
                      width: 30, height: 30, borderRadius: 8, flexShrink: 0,
                      background: r.correct ? '#10b981' : '#ef4444',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '0.9rem', color: '#fff',
                    }}>{r.letter}</div>
                    <div>
                      <div style={{ fontSize: '0.73rem', fontWeight: 700, color: r.correct ? '#10b981' : '#ef4444' }}>
                        {r.correct ? 'Correct' : 'Skipped'}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text2)' }}>
                        {r.correct ? `${r.confidence}% conf.` : '--'}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}

            {/* All-letter status grid */}
            <div style={{ borderTop: '1px solid rgba(45,106,79,0.1)', paddingTop: 14 }}>
              <p style={{ fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 10 }}>Full alphabet overview</p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 7 }}>
                {ALL_LETTERS.map(l => {
                  const hit = finalLetters.find(r => r.letter === l)
                  return (
                    <div key={l} title={hit ? (hit.correct ? `Correct ?. ${hit.confidence}%` : 'Skipped') : 'Not reached'} style={{
                      width: 34, height: 34, borderRadius: 8,
                      background: hit?.correct ? 'rgba(16,185,129,0.18)' : hit ? 'rgba(239,68,68,0.14)' : 'rgba(45,106,79,0.05)',
                      border: `1.5px solid ${hit?.correct ? 'rgba(16,185,129,0.5)' : hit ? 'rgba(239,68,68,0.4)' : 'rgba(45,106,79,0.1)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '0.85rem',
                      color: hit?.correct ? '#10b981' : hit ? '#ef4444' : 'var(--text2)',
                    }}>{l}</div>
                  )
                })}
              </div>
            </div>
          </motion.div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={() => startSession(mode)}
              style={{
                flex: 1, minWidth: 120, padding: '13px',
                background: 'linear-gradient(135deg, #2d6a4f, #40926a)',
                border: 'none', borderRadius: 14, color: '#fff',
                fontFamily: 'var(--font)', fontWeight: 700, cursor: 'pointer', fontSize: '0.92rem',
              }}>
              Try Again
            </motion.button>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={handleDownload}
              style={{
                flex: 1, minWidth: 120, padding: '13px',
                background: 'rgba(124,58,237,0.1)',
                border: '1px solid rgba(124,58,237,0.3)', borderRadius: 14,
                color: '#7c3aed', fontFamily: 'var(--font)',
                fontWeight: 700, cursor: 'pointer', fontSize: '0.92rem',
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              }}>
              <Ico d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3" size={16} color="#7c3aed" />
              Download Report
            </motion.button>
            <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
              onClick={reset}
              style={{
                padding: '13px 20px', background: 'var(--card)',
                border: '1px solid rgba(45,106,79,0.22)', borderRadius: 14,
                color: 'var(--text)', fontFamily: 'var(--font)',
                fontWeight: 600, cursor: 'pointer', fontSize: '0.88rem',
              }}>
              Change Mode
            </motion.button>
          </div>
        </div>
      </div>
    )
  }

  // --------------------------------------------------------------------------------
  // ACTIVE SCREEN
  // --------------------------------------------------------------------------------
  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <div style={{ maxWidth: 820, margin: '0 auto', padding: '90px 24px 60px' }}>

        {/* ?"EUR?"EUR Header ?"EUR?"EUR */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <h1 style={{ fontSize: '1.7rem', fontWeight: 800, margin: 0 }}>Practice</h1>
              <span style={{
                fontSize: '0.73rem', padding: '3px 10px', borderRadius: 20,
                background: 'rgba(45,106,79,0.12)', color: '#2d6a4f',
                fontWeight: 700, textTransform: 'capitalize',
                border: '1px solid rgba(45,106,79,0.22)',
              }}>
                {MODES.find(m => m.id === mode)?.label}
              </span>
            </div>
            <p style={{ color: 'var(--text2)', fontSize: '0.8rem', margin: '4px 0 0' }}>
              Hold the sign steady for 2 detections to confirm.
            </p>
          </div>

          <div style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
            {/* Timer (timed mode) */}
            {mode === 'timed' && (
              <div style={{ textAlign: 'center' }}>
                <div style={{
                  fontFamily: 'var(--mono)', fontSize: '1.5rem', fontWeight: 800,
                  color: timeLeft <= 10 ? '#ef4444' : '#f59e0b',
                  transition: 'color 0.3s',
                }}>{timeLeft}s</div>
                <div style={{ color: 'var(--text2)', fontSize: '0.68rem' }}>time left</div>
              </div>
            )}
            {/* Streak */}
            <div style={{ textAlign: 'center' }}>
              <div style={{
                fontFamily: 'var(--mono)', fontSize: '1.2rem', fontWeight: 700,
                color: '#f59e0b', display: 'flex', alignItems: 'center', gap: 4,
              }}>
                {streak}
              </div>
              <div style={{ color: 'var(--text2)', fontSize: '0.68rem' }}>streak</div>
            </div>
            {/* Quit */}
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              onClick={reset}
              style={{
                padding: '7px 14px', background: 'rgba(239,68,68,0.1)',
                border: '1px solid rgba(239,68,68,0.28)', borderRadius: 10,
                color: '#ef4444', cursor: 'pointer', fontFamily: 'var(--font)',
                fontWeight: 600, fontSize: '0.78rem',
              }}>
              Quit
            </motion.button>
          </div>
        </motion.div>

        {/* ?"EUR?"EUR Progress bar (non-timed) ?"EUR?"EUR */}
        {mode !== 'timed' && (
          <>
            <div style={{ height: 7, background: 'rgba(45,106,79,0.1)', borderRadius: 4, marginBottom: 6, overflow: 'hidden' }}>
              <motion.div animate={{ width: `${progress}%` }} transition={{ duration: 0.4 }}
                style={{ height: '100%', background: 'linear-gradient(90deg, #2d6a4f, #e76f51)', borderRadius: 4 }} />
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 22 }}>
              <span>{currentIdx + 1} / {queue.length}</span>
              <span>Accuracy: {accuracy}%</span>
            </div>
          </>
        )}
        {mode === 'timed' && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 22 }}>
            <span>Correct: {correct}</span>
          </div>
        )}

        {/* ?"EUR?"EUR Main grid ?"EUR?"EUR */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 24 }}>

          {/* Left -- target letter */}
          <motion.div style={{
            background: 'var(--card)', border: '1px solid rgba(45,106,79,0.22)',
            borderRadius: 24, padding: '28px', textAlign: 'center',
          }}>
            <p style={{
              color: 'var(--text2)', fontSize: '0.8rem', fontWeight: 600,
              textTransform: 'uppercase', letterSpacing: 2, marginBottom: 12,
            }}>Sign this letter</p>

            <AnimatePresence mode="wait">
              <motion.div key={currentLetter}
                initial={{ scale: 0, rotate: -15 }} animate={{ scale: 1, rotate: 0 }}
                exit={{ scale: 0, rotate: 15 }} transition={{ type: 'spring', stiffness: 200, damping: 18 }}>
                <ASLSignImage letter={currentLetter} size={130} animated />
              </motion.div>
            </AnimatePresence>

            {/* Hold dots */}
            <div style={{ marginTop: 18, display: 'flex', justifyContent: 'center', gap: 10 }}>
              {[0, 1].map(i => (
                <motion.div
                  key={i}
                  animate={{ scale: holdCount > i ? 1.3 : 1, background: holdCount > i ? '#10b981' : 'rgba(45,106,79,0.15)' }}
                  transition={{ type: 'spring', stiffness: 400 }}
                  style={{
                    width: 13, height: 13, borderRadius: '50%',
                    border: `1.5px solid ${holdCount > i ? '#10b981' : 'rgba(45,106,79,0.25)'}`,
                  }}
                />
              ))}
            </div>
            <p style={{ color: 'var(--text2)', fontSize: '0.72rem', marginTop: 8 }}>
              {holdCount === 0 ? 'Show the sign' : holdCount === 1 ? 'Hold it--' : 'Confirmed!'}
            </p>

            {/* Letter progress tracker (non-timed) */}
            {mode !== 'timed' && queue.length <= 30 && (
              <div style={{ marginTop: 22, display: 'flex', flexWrap: 'wrap', gap: 5, justifyContent: 'center' }}>
                {queue.map((l, i) => {
                  const status = letterStatus[l]
                  const isCurrent = i === currentIdx
                  return (
                    <div key={`${l}-${i}`} style={{
                      width: 27, height: 27, borderRadius: 6,
                      background: isCurrent
                        ? 'rgba(45,106,79,0.28)'
                        : status === 'correct' ? 'rgba(16,185,129,0.18)'
                        : status === 'skipped' ? 'rgba(239,68,68,0.14)'
                        : 'rgba(45,106,79,0.06)',
                      border: `1.5px solid ${
                        isCurrent ? '#2d6a4f'
                        : status === 'correct' ? 'rgba(16,185,129,0.45)'
                        : status === 'skipped' ? 'rgba(239,68,68,0.38)'
                        : 'rgba(45,106,79,0.1)'}`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--mono)', fontWeight: 700, fontSize: '0.7rem',
                      color: isCurrent ? '#2d6a4f'
                        : status === 'correct' ? '#10b981'
                        : status === 'skipped' ? '#ef4444'
                        : 'var(--text2)',
                      transition: 'background 0.25s, border-color 0.25s',
                    }}>{l}</div>
                  )
                })}
              </div>
            )}
          </motion.div>

          {/* Right -- camera + controls */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {/* Camera feed */}
            <div style={{
              position: 'relative', background: '#000', aspectRatio: '4/3',
              border: `2px solid ${
                result === 'correct' ? 'rgba(16,185,129,0.65)'
                : result === 'skipped' ? 'rgba(239,68,68,0.55)'
                : cameraActive ? 'rgba(16,185,129,0.3)'
                : 'rgba(45,106,79,0.18)'}`,
              borderRadius: 20, overflow: 'hidden',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              transition: 'border-color 0.25s',
            }}>
              <video
                ref={videoRef} autoPlay playsInline muted
                style={{
                  position: 'absolute', top: 0, left: 0,
                  width: '100%', height: '100%', objectFit: 'cover',
                  transform: 'scaleX(-1)',
                  opacity: cameraActive ? 1 : 0,
                  pointerEvents: cameraActive ? 'auto' : 'none',
                }}
              />
              {!cameraActive && (
                <div style={{ textAlign: 'center', padding: 24, zIndex: 1 }}>
                  <Ico d="M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 13a4 4 0 100 8 4 4 0 000-8z" size={48} color="rgba(255,255,255,0.25)" />
                  <p style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.8rem', marginTop: 8 }}>
                    Press Start to open camera
                  </p>
                </div>
              )}
              {cameraActive && predicted && (
                <div style={{
                  position: 'absolute', top: 10, right: 10,
                  background: 'rgba(0,0,0,0.72)', borderRadius: 10, padding: '6px 14px',
                  color: '#fff', fontFamily: 'var(--mono)', fontSize: '0.85rem', fontWeight: 700,
                }}>
                  {predicted} ({confidence}%)
                </div>
              )}
            </div>

            {/* Per-letter feedback card */}
            <AnimatePresence>
              {feedback && (
                <motion.div
                  initial={{ y: 12, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -8, opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                  style={{
                    padding: '14px 16px', borderRadius: 16,
                    background: feedback.correct ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.08)',
                    border: `1px solid ${feedback.correct ? 'rgba(16,185,129,0.38)' : 'rgba(239,68,68,0.32)'}`,
                  }}>
                  {/* Top row: letter badge + result + running score */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <div style={{
                      width: 46, height: 46, borderRadius: 12, flexShrink: 0,
                      background: feedback.correct ? '#10b981' : '#ef4444',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1.3rem', color: '#fff',
                    }}>{feedback.letter}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: '0.95rem', color: feedback.correct ? '#10b981' : '#ef4444' }}>
                        {feedback.correct ? 'Correct!' : 'Skipped'}
                      </div>
                      {feedback.correct && (
                        <div style={{ fontSize: '0.75rem', color: 'var(--text2)', marginTop: 1 }}>
                          Confidence: <strong>{feedback.confidence}%</strong>
                        </div>
                      )}
                    </div>
                    {/* Running score */}
                    <div style={{ textAlign: 'right', flexShrink: 0 }}>
                      <div style={{ fontFamily: 'var(--mono)', fontWeight: 800, fontSize: '1rem', color: '#2d6a4f' }}>
                        {feedback.doneCorrect}/{feedback.doneCount}
                      </div>
                      <div style={{ fontSize: '0.68rem', color: 'var(--text2)' }}>
                        {feedback.doneCount ? Math.round((feedback.doneCorrect / feedback.doneCount) * 100) : 0}% acc.
                      </div>
                    </div>
                  </div>
                  {/* Feedback message */}
                  <p style={{ margin: '10px 0 0', fontSize: '0.8rem', color: 'var(--text2)', fontStyle: 'italic' }}>
                    {feedback.message}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={() => cameraActive ? stopCamera() : startCamera()}
                style={{
                  flex: 1, padding: '12px',
                  background: cameraActive ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg, #2d6a4f, #40926a)',
                  border: cameraActive ? '1px solid rgba(239,68,68,0.4)' : 'none',
                  borderRadius: 12, color: cameraActive ? '#ef4444' : '#fff',
                  fontFamily: 'var(--font)', fontWeight: 700, cursor: 'pointer', fontSize: '0.88rem',
                }}>
                {cameraActive ? 'Stop Camera' : 'Start Camera'}
              </motion.button>
              {cameraActive && (
                <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                  onClick={() => advance(false, 0, queue, currentIdx)}
                  style={{
                    padding: '12px 18px', background: 'rgba(245,158,11,0.12)',
                    border: '1px solid rgba(245,158,11,0.3)', borderRadius: 12,
                    color: '#f59e0b', cursor: 'pointer', fontFamily: 'var(--font)',
                    fontWeight: 600, fontSize: '0.82rem',
                  }}>
                  Skip
                </motion.button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
