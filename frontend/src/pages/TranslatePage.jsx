import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import Navbar from '../components/Navbar'
import { getSuggestions } from '../utils/wordSuggest'

/* -- icons -- */
function Ico({ d, size = 20, color = 'currentColor' }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
}
const TI = {
  camera:'M23 19a2 2 0 01-2 2H3a2 2 0 01-2-2V8a2 2 0 012-2h4l2-3h6l2 3h4a2 2 0 012 2z M12 13a4 4 0 100 8 4 4 0 000-8z',
  stop:'M21 3H3v18h18V3z',
  trash:'M3 6h18 M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2',
  volume:'M11 5L6 9H2v6h4l5 4V5z M19.07 4.93a10 10 0 010 14.14 M15.54 8.46a5 5 0 010 7.07',
  pause:'M6 4h4v16H6z M14 4h4v16h-4z',
  space:'M1 8h22v8H1z',
  delete:'M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z M18 9l-6 6 M12 9l6 6',
  check:'M20 6L9 17l-5-5',
  wand:'M15 4V2 M15 16v-2 M8 9h2 M20 9h2 M17.8 11.8l1.4 1.4 M17.8 6.2l1.4-1.4 M12.2 11.8l-1.4 1.4 M12.2 6.2l-1.4-1.4 M9 16h6',
  fix:'M12 2a10 10 0 100 20 10 10 0 000-20z M8 12h8 M12 8l4 4-4 4',
}

/* -- TTS visualizer - smooth wave animation -- */
function useVisualizer(speaking, paused) {
  const [bars, setBars] = useState(Array(32).fill(6))
  const rafRef = useRef(null)
  const timeRef = useRef(0)
  
  useEffect(() => {
    if (speaking && !paused) {
      const tick = () => {
        timeRef.current += 0.15
        setBars(prev => prev.map((_, i) => {
          const wave1 = Math.sin(timeRef.current + i * 0.3) * 18
          const wave2 = Math.sin(timeRef.current * 1.5 + i * 0.2) * 12
          const wave3 = Math.sin(timeRef.current * 0.7 + i * 0.5) * 8
          const noise = Math.random() * 6
          return Math.max(4, 28 + wave1 + wave2 + wave3 + noise)
        }))
        rafRef.current = requestAnimationFrame(tick)
      }
      rafRef.current = requestAnimationFrame(tick)
    } else {
      cancelAnimationFrame(rafRef.current)
      timeRef.current = 0
      setBars(Array(32).fill(6))
    }
    return () => cancelAnimationFrame(rafRef.current)
  }, [speaking, paused])
  return bars
}

/* -- Get best available voice -- */
function getBestVoice() {
  const voices = window.speechSynthesis.getVoices()
  // Priority: Google voices > Microsoft voices > other English voices
  const priorities = [
    v => v.name.includes('Google') && v.lang.startsWith('en'),
    v => v.name.includes('Samantha'),
    v => v.name.includes('Microsoft') && v.name.includes('Natural') && v.lang.startsWith('en'),
    v => v.name.includes('Microsoft') && v.lang.startsWith('en'),
    v => v.lang.startsWith('en-US'),
    v => v.lang.startsWith('en'),
  ]
  for (const check of priorities) {
    const found = voices.find(check)
    if (found) return found
  }
  return voices[0] || null
}

/* ===================== COMPONENT ===================== */
export default function TranslatePage() {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const intervalRef = useRef(null)
  const bufferRef = useRef([])          // stability buffer
  const lastAddedRef = useRef(null)     // prevent double-add
  const streamRef = useRef(null)        // store stream for attachment
  const utteranceRef = useRef(null)     // current utterance
  const charOffsetRef = useRef(0)       // last word-boundary char index
  const remainingTextRef = useRef('')   // text left to speak on resume
  const isPausingRef = useRef(false)    // suppress onend during deliberate pause

  const [active, setActive] = useState(false)
  const [prediction, setPrediction] = useState(null)   // { letter, confidence }
  const [text, setText] = useState('')
  const [speaking, setSpeaking] = useState(false)
  const [paused, setPaused] = useState(false)
  const [stabilityCount, setStabilityCount] = useState(0)
  const [correcting, setCorrecting] = useState(false)
  const [grammarNote, setGrammarNote] = useState(null)  // { changes: number } | null

  const STABILITY_THRESHOLD = 3   // same letter N frames -> auto-add
  const CAPTURE_MS = 800

  const bars = useVisualizer(speaking, paused)

  /* -- current partial word (after last space) -- */
  const currentWord = text.split(' ').pop() || ''
  const suggestions = getSuggestions(currentWord)

  const confidence = prediction?.confidence || 0
  const confColor = confidence >= 0.8 ? '#10b981' : confidence >= 0.6 ? '#f59e0b' : '#ef4444'

  /* -- camera -- */
  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { width: 640, height: 480 } })
      streamRef.current = stream
      setActive(true)
      bufferRef.current = []
      lastAddedRef.current = null
    } catch { alert('Camera permission denied.') }
  }

  // Attach stream to video when camera becomes active
  useEffect(() => {
    if (active && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current
      videoRef.current.play().catch(() => {})
    }
  }, [active])

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop())
      streamRef.current = null
    }
    if (videoRef.current) videoRef.current.srcObject = null
    clearInterval(intervalRef.current)
    setActive(false)
    setPrediction(null)
    setStabilityCount(0)
    bufferRef.current = []
  }, [])

  /* -- frame capture -> backend -- */
  const captureFrame = useCallback(async () => {
    if (!videoRef.current || !canvasRef.current) return
    const v = videoRef.current, c = canvasRef.current
    c.width = 320; c.height = 240
    const ctx = c.getContext('2d')
    ctx.drawImage(v, 0, 0, 320, 240)
    c.toBlob(async (blob) => {
      if (!blob) return
      try {
        const fd = new FormData()
        fd.append('frame', blob, 'frame.jpg')
        const { data } = await axios.post('/api/predict', fd)
        if (data.letter) {
          setPrediction({ letter: data.letter, confidence: data.confidence })
          // stability check
          bufferRef.current.push(data.letter)
          if (bufferRef.current.length > STABILITY_THRESHOLD) bufferRef.current.shift()
          const allSame = bufferRef.current.length === STABILITY_THRESHOLD &&
                          bufferRef.current.every(l => l === data.letter)
          setStabilityCount(allSame ? STABILITY_THRESHOLD : bufferRef.current.filter(l => l === data.letter).length)
          if (allSame && data.confidence >= 0.55 && lastAddedRef.current !== data.letter) {
            setText(t => t + data.letter)
            lastAddedRef.current = data.letter
            bufferRef.current = []
            setStabilityCount(0)
            // Record translate attempt for mastery tracking
            axios.post('/api/practice/attempt', {
              letter: data.letter,
              correct: true,
              confidence: data.confidence,
              mode: 'translate',
            }).catch(() => {})
          }
        } else {
          setPrediction(null)
          bufferRef.current = []
          lastAddedRef.current = null
          setStabilityCount(0)
        }
      } catch { /* backend offline -- ignore */ }
    }, 'image/jpeg', 0.7)
  }, [])

  /* -- start/stop capture loop -- */
  useEffect(() => {
    if (active) {
      intervalRef.current = setInterval(captureFrame, CAPTURE_MS)
    } else {
      clearInterval(intervalRef.current)
    }
    return () => clearInterval(intervalRef.current)
  }, [active, captureFrame])

  useEffect(() => () => stopCamera(), [stopCamera])

  /* -- keyboard shortcuts: Space = add space, Backspace = delete last, Delete = clear -- */
  useEffect(() => {
    const handleKey = (e) => {
      // Don't intercept if user is typing in an input/textarea
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return
      if (e.key === ' ') {
        e.preventDefault()
        setText(t => t + ' ')
        lastAddedRef.current = null
        bufferRef.current = []
      } else if (e.key === 'Backspace') {
        e.preventDefault()
        setText(t => t.slice(0, -1))
        lastAddedRef.current = null
      } else if (e.key === 'Delete') {
        e.preventDefault()
        setText('')
        lastAddedRef.current = null
        bufferRef.current = []
        setPrediction(null)
        setStabilityCount(0)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  /* -- text actions -- */
  const addSpace = () => {
    setText(t => t + ' ')
    lastAddedRef.current = null
    bufferRef.current = []
  }

  const deleteLast = () => {
    setText(t => t.slice(0, -1))
    lastAddedRef.current = null
  }

  const clearText = () => {
    setText('')
    lastAddedRef.current = null
    bufferRef.current = []
    setPrediction(null)
    setStabilityCount(0)
  }

  const applySuggestion = (word) => {
    const parts = text.split(' ')
    parts[parts.length - 1] = word
    setText(parts.join(' '))
    lastAddedRef.current = null
    bufferRef.current = []
  }

  /* -- Grammar correction via LanguageTool public API (proxied through backend) -- */
  const correctGrammar = async () => {
    if (!text.trim() || correcting) return
    setCorrecting(true)
    setGrammarNote(null)
    try {
      const { data } = await axios.post('/api/correct', { text: text.trim() })
      if (data.corrected !== undefined) {
        setText(data.corrected)
        setGrammarNote({ changes: data.changes || 0 })
        setTimeout(() => setGrammarNote(null), 3000)
      }
    } catch {
      setGrammarNote({ error: true })
      setTimeout(() => setGrammarNote(null), 2500)
    } finally {
      setCorrecting(false)
    }
  }

  /* -- TTS with enhanced voice -- */
  const makeUtterance = (str) => {
    const utt = new SpeechSynthesisUtterance(str)
    const voice = getBestVoice()
    if (voice) utt.voice = voice
    utt.rate = 0.92
    utt.pitch = 1.05
    utt.volume = 1
    utt.onboundary = (e) => { if (e.name === 'word') charOffsetRef.current = e.charIndex }
    utt.onstart = () => { setSpeaking(true); setPaused(false) }
    utt.onend = () => { if (!isPausingRef.current) { setSpeaking(false); setPaused(false) } }
    utt.onerror = () => { if (!isPausingRef.current) { setSpeaking(false); setPaused(false) } }
    return utt
  }

  const speak = () => {
    if (!text.trim()) return
    window.speechSynthesis.cancel()
    charOffsetRef.current = 0
    remainingTextRef.current = text.trim()
    isPausingRef.current = false
    const utt = makeUtterance(text.trim())
    utteranceRef.current = utt
    window.speechSynthesis.speak(utt)
  }
  
  // Load voices (needed for some browsers)
  useEffect(() => {
    window.speechSynthesis.getVoices()
    window.speechSynthesis.onvoiceschanged = () => window.speechSynthesis.getVoices()
  }, [])

  const togglePause = () => {
    if (paused) {
      // Resume: re-speak remaining text from last boundary
      isPausingRef.current = false
      const utt = makeUtterance(remainingTextRef.current)
      utteranceRef.current = utt
      setPaused(false)
      window.speechSynthesis.speak(utt)
    } else {
      // Pause: save remaining text and cancel (Chrome doesn't support native pause)
      isPausingRef.current = true
      remainingTextRef.current = remainingTextRef.current.slice(charOffsetRef.current)
      charOffsetRef.current = 0
      window.speechSynthesis.cancel()
      setPaused(true)
    }
  }

  const stopSpeech = () => {
    isPausingRef.current = false
    window.speechSynthesis.cancel()
    setSpeaking(false)
    setPaused(false)
  }

  /* -- stability progress (0-100%) -- */
  const stabilityPct = (stabilityCount / STABILITY_THRESHOLD) * 100

  return (
    <div style={{ background: 'var(--bg)', minHeight: '100vh' }}>
      <Navbar />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      <div style={{ maxWidth: 960, margin: '0 auto', padding: '90px 24px 60px' }}>
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 32 }}>
          <h1 style={{ fontSize: 'clamp(1.6rem, 4vw, 2.4rem)', fontWeight: 800, marginBottom: 6 }}>
            Live <span className="gradient-text">ASL Translation</span>
          </h1>
          <p style={{ color: 'var(--text2)', fontSize: '0.88rem' }}>
            Show a hand sign to your camera -- letters are detected in real time.
          </p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
          {/* --- LEFT: Camera --- */}
          <div>
            <motion.div style={{
              position: 'relative', background: 'var(--card)',
              border: '1px solid rgba(45,106,79,0.22)', borderRadius: 20,
              overflow: 'hidden', aspectRatio: '4/3',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              {/* Video always in DOM - visibility controlled */}
              <video 
                ref={videoRef} 
                autoPlay 
                muted 
                playsInline
                style={{ 
                  position: 'absolute',
                  top: 0, left: 0,
                  width: '100%', 
                  height: '100%', 
                  objectFit: 'cover', 
                  transform: 'scaleX(-1)',
                  opacity: active ? 1 : 0,
                  pointerEvents: active ? 'auto' : 'none',
                }} 
              />
              {/* Placeholder when camera not active */}
              {!active && (
                <div style={{ textAlign: 'center', zIndex: 1 }}>
                  <div style={{ opacity: 0.3, marginBottom: 8, display: 'flex', justifyContent: 'center' }}>
                    <Ico d={TI.camera} size={48} color="var(--dim)" />
                  </div>
                  <p style={{ color: 'var(--text2)', fontSize: '0.85rem' }}>Camera preview</p>
                </div>
              )}

              {/* LIVE badge */}
              {active && (
                <div style={{ position: 'absolute', top: 12, left: 12, display: 'flex',
                  alignItems: 'center', gap: 6, background: 'rgba(239,68,68,0.9)',
                  borderRadius: 50, padding: '4px 10px', fontSize: '0.72rem', fontWeight: 700, color: '#fff' }}>
                  <div style={{ width: 7, height: 7, borderRadius: '50%', background: '#fff',
                    animation: 'pulse-ring 1.2s infinite' }} />
                  LIVE
                </div>
              )}

              {/* Detected letter overlay */}
              {active && prediction && (
                <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
                  style={{ position: 'absolute', top: 12, right: 12,
                    background: 'rgba(0,0,0,0.75)', borderRadius: 14, padding: '10px 16px',
                    textAlign: 'center', minWidth: 56 }}>
                  <div style={{ fontFamily: 'var(--mono)', fontSize: '2rem', fontWeight: 800,
                    color: confColor, lineHeight: 1 }}>
                    {prediction.letter}
                  </div>
                  <div style={{ fontSize: '0.65rem', color: '#ccc', marginTop: 2 }}>
                    {(confidence * 100).toFixed(0)}%
                  </div>
                </motion.div>
              )}

              {/* Stability progress bar */}
              {active && prediction && stabilityCount > 0 && (
                <div style={{ position: 'absolute', bottom: 12, left: 12, right: 12 }}>
                  <div style={{ height: 5, background: 'rgba(255,255,255,0.15)', borderRadius: 3 }}>
                    <motion.div animate={{ width: `${stabilityPct}%` }}
                      transition={{ duration: 0.3 }}
                      style={{ height: '100%', borderRadius: 3,
                        background: stabilityPct >= 100 ? '#10b981' : '#f59e0b' }} />
                  </div>
                  <div style={{ fontSize: '0.6rem', color: '#ccc', textAlign: 'center', marginTop: 3 }}>
                    {stabilityPct >= 100 ? 'Added!' : `Hold steady... ${stabilityCount}/${STABILITY_THRESHOLD}`}
                  </div>
                </div>
              )}
            </motion.div>

            {/* Camera controls */}
            <div style={{ display: 'flex', gap: 10, marginTop: 14 }}>
              <motion.button whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={active ? stopCamera : startCamera}
                style={{ flex: 1, padding: '13px',
                  background: active ? 'rgba(239,68,68,0.15)' : 'linear-gradient(135deg, #2d6a4f, #40926a)',
                  border: active ? '1px solid rgba(239,68,68,0.4)' : 'none',
                  borderRadius: 12, color: active ? '#ef4444' : '#fff',
                  fontFamily: 'var(--font)', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                {active
                  ? <><Ico d={TI.stop} size={16} color="#ef4444" /> Stop</>
                  : <><Ico d={TI.camera} size={16} color="#fff" /> Start Camera</>}
              </motion.button>
            </div>
          </div>

          {/* --- RIGHT: Text Builder --- */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>

            {/* Text display */}
            <motion.div style={{
              background: 'var(--card)', border: '1px solid rgba(45,106,79,0.22)',
              borderRadius: 20, padding: '20px 22px', minHeight: 100,
            }}>
              <p style={{ color: 'var(--text2)', fontSize: '0.75rem', marginBottom: 8, fontWeight: 600 }}>
                Translated Text
              </p>
              <div style={{
                fontFamily: 'var(--mono)', fontSize: '1.4rem', fontWeight: 700,
                color: 'var(--ink)', letterSpacing: 2, minHeight: 44,
                lineHeight: 1.6, wordBreak: 'break-word',
              }}>
                {text || <span style={{ opacity: 0.3 }}>Start signing to build text...</span>}
                <motion.span animate={{ opacity: [1, 0] }}
                  transition={{ repeat: Infinity, duration: 0.8 }}
                  style={{ display: 'inline-block', width: 2, height: '1.2em',
                    background: 'var(--accent)', verticalAlign: 'text-bottom', marginLeft: 2 }} />
              </div>
            </motion.div>

            {/* Action buttons */}
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <BtnSmall icon={TI.space} label="Space" color="#2d6a4f" onClick={addSpace} />
              <BtnSmall icon={TI.delete} label="Delete" color="#e76f51" onClick={deleteLast} />
              <BtnSmall icon={TI.trash} label="Clear" color="#ef4444" onClick={clearText} />
              <BtnSmall
                icon={TI.fix}
                label={correcting ? 'Fixing...' : 'Fix Grammar'}
                color="#7c3aed"
                onClick={correctGrammar}
                disabled={correcting || !text.trim()}
              />
            </div>

            {/* Grammar feedback note */}
            <AnimatePresence>
              {grammarNote && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}
                  style={{
                    fontSize: '0.75rem', padding: '6px 12px', borderRadius: 8,
                    background: grammarNote.error ? 'rgba(239,68,68,0.1)' : 'rgba(124,58,237,0.1)',
                    border: `1px solid ${grammarNote.error ? 'rgba(239,68,68,0.3)' : 'rgba(124,58,237,0.25)'}`,
                    color: grammarNote.error ? '#ef4444' : '#7c3aed',
                  }}>
                  {grammarNote.error
                    ? 'Grammar service unavailable -- try again later.'
                    : grammarNote.changes === 0
                      ? 'No issues found -- text looks great!'
                      : `Fixed ${grammarNote.changes} issue${grammarNote.changes > 1 ? 's' : ''}.`}
                </motion.div>
              )}
            </AnimatePresence>

            {/* Word suggestions */}
            <AnimatePresence>
              {suggestions.length > 0 && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }} style={{ overflow: 'hidden' }}>
                  <div style={{
                    background: 'var(--card)', border: '1px solid rgba(45,106,79,0.15)',
                    borderRadius: 14, padding: '12px 14px',
                  }}>
                    <p style={{ fontSize: '0.7rem', color: 'var(--text2)', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                      <Ico d={TI.wand} size={12} color="var(--dim)" /> Suggestions
                    </p>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                      {suggestions.map(w => (
                        <motion.button key={w} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                          onClick={() => applySuggestion(w)}
                          style={{ padding: '5px 12px', borderRadius: 50, fontSize: '0.78rem',
                            fontFamily: 'var(--mono)', fontWeight: 600,
                            background: 'rgba(45,106,79,0.1)', border: '1px solid rgba(45,106,79,0.2)',
                            color: '#2d6a4f', cursor: 'pointer' }}>
                          {w}
                        </motion.button>
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* TTS Section */}
            <motion.div style={{
              background: 'linear-gradient(135deg, rgba(45,106,79,0.06) 0%, rgba(231,111,81,0.04) 100%)',
              border: '1px solid rgba(45,106,79,0.15)',
              borderRadius: 24, padding: '20px 24px',
              boxShadow: speaking ? '0 4px 24px rgba(45,106,79,0.12)' : 'none',
              transition: 'box-shadow 0.4s ease',
            }}>
              <p style={{ fontSize: '0.72rem', color: 'var(--text2)', marginBottom: 14, fontWeight: 600, 
                display: 'flex', alignItems: 'center', gap: 6, textTransform: 'uppercase', letterSpacing: 1.5 }}>
                <Ico d={TI.volume} size={14} color={speaking ? '#2d6a4f' : 'var(--dim)'} /> 
                {speaking ? 'Speaking...' : 'Text-to-Speech'}
              </p>

              {/* Modern wave visualizer */}
              <div style={{ 
                display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 2, 
                height: 64, marginBottom: 16, padding: '0 8px',
                background: speaking ? 'rgba(45,106,79,0.04)' : 'transparent',
                borderRadius: 16, transition: 'background 0.4s ease',
              }}>
                {bars.map((h, i) => (
                  <motion.div 
                    key={i} 
                    animate={{ height: h }}
                    transition={{ duration: 0.08, ease: 'easeOut' }}
                    style={{
                      width: 4, 
                      borderRadius: 4, 
                      background: speaking
                        ? `linear-gradient(180deg, 
                            hsl(${160 - i * 2}, 65%, ${50 + (h / 60) * 20}%) 0%,
                            hsl(${15 + i * 1.5}, 75%, ${55 + (h / 60) * 15}%) 100%)`
                        : 'rgba(45,106,79,0.15)',
                      boxShadow: speaking ? `0 2px 8px hsla(${160 - i * 2}, 60%, 50%, 0.3)` : 'none',
                      transition: speaking ? 'none' : 'all 0.5s ease',
                    }} 
                  />
                ))}
              </div>

              {/* TTS controls */}
              <div style={{ display: 'flex', gap: 10 }}>
                <motion.button 
                  whileHover={{ scale: 1.02, boxShadow: text.trim() && !speaking ? '0 6px 20px rgba(45,106,79,0.35)' : 'none' }} 
                  whileTap={{ scale: 0.98 }}
                  onClick={speaking ? stopSpeech : speak}
                  disabled={!text.trim()}
                  style={{
                    flex: 1, padding: '14px 20px', borderRadius: 16,
                    background: text.trim()
                      ? speaking 
                        ? 'linear-gradient(135deg, rgba(239,68,68,0.15), rgba(239,68,68,0.08))' 
                        : 'linear-gradient(135deg, #2d6a4f 0%, #40926a 50%, #2d6a4f 100%)'
                      : 'rgba(45,106,79,0.06)',
                    border: speaking ? '1px solid rgba(239,68,68,0.25)' : '1px solid rgba(45,106,79,0.12)',
                    color: speaking ? '#ef4444' : text.trim() ? '#fff' : 'var(--text2)',
                    fontFamily: 'var(--font)', fontWeight: 700, fontSize: '0.9rem',
                    cursor: text.trim() ? 'pointer' : 'not-allowed',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                    boxShadow: text.trim() && !speaking ? '0 4px 14px rgba(45,106,79,0.25)' : 'none',
                    transition: 'all 0.3s ease',
                  }}>
                  <Ico d={speaking ? TI.stop : TI.volume} size={18}
                    color={speaking ? '#ef4444' : text.trim() ? '#fff' : 'var(--text2)'} />
                  {speaking ? 'Stop Speaking' : 'Speak Text'}
                </motion.button>
                {speaking && (
                  <motion.button initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0, opacity: 0 }}
                    whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                    onClick={togglePause}
                    style={{ padding: '14px 20px', borderRadius: 16,
                      background: paused 
                        ? 'linear-gradient(135deg, rgba(16,185,129,0.15), rgba(16,185,129,0.08))'
                        : 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.08))',
                      border: `1px solid ${paused ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`,
                      color: paused ? '#10b981' : '#f59e0b', 
                      fontFamily: 'var(--font)', fontWeight: 700,
                      fontSize: '0.9rem', cursor: 'pointer',
                      display: 'flex', alignItems: 'center', gap: 6 }}>
                    <Ico d={paused ? TI.volume : TI.pause} size={18} color={paused ? '#10b981' : '#f59e0b'} />
                    {paused ? 'Resume' : 'Pause'}
                  </motion.button>
                )}
              </div>
            </motion.div>

          </div>
        </div>
      </div>
    </div>
  )
}

/* -- small button helper -- */
function BtnSmall({ icon, label, color, onClick, disabled }) {
  return (
    <motion.button whileHover={disabled ? {} : { scale: 1.05 }} whileTap={disabled ? {} : { scale: 0.95 }}
      onClick={disabled ? undefined : onClick}
      style={{ padding: '8px 16px', borderRadius: 50, display: 'flex',
        alignItems: 'center', gap: 5, fontSize: '0.8rem', fontWeight: 600,
        fontFamily: 'var(--font)', cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.45 : 1,
        background: `${color}14`, border: `1px solid ${color}30`, color }}>
      <Ico d={icon} size={14} color={color} /> {label}
    </motion.button>
  )
}
