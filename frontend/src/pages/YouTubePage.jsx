import { useState, useRef, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import axios from 'axios'
import toast from 'react-hot-toast'
import Navbar from '../components/Navbar'
import AnimatedHand from '../components/AnimatedHand'

function Ico({ d, size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d={d} />
    </svg>
  )
}
const ICONS = {
  link:    'M10 13a5 5 0 007.54.54l3-3a5 5 0 00-7.07-7.07l-1.72 1.71 M14 11a5 5 0 00-7.54-.54l-3 3a5 5 0 007.07 7.07l1.71-1.71',
  fetch:   'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M17 8l-5-5-5 5 M12 3v12',
  down:    'M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4 M7 10l5 5 5-5 M12 15V3',
  text:    'M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8',
  hand:    'M18 11V6a2 2 0 00-4 0v5 M14 10V4a2 2 0 00-4 0v6 M10 10.5V6a2 2 0 00-4 0v8 M6 14a4 4 0 000 8h8a4 4 0 001-7.87',
  clear:   'M18 6L6 18 M6 6l12 12',
  play:    'M5 3l14 9-14 9V3z',
  pause:   'M6 4h4v16H6z M14 4h4v16h-4z',
  copy:    'M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2 M16 8h2a2 2 0 012 2v8a2 2 0 01-2 2h-8a2 2 0 01-2-2v-2',
}


function lettersOf(word) {
  return word.replace(/[^A-Za-z0-9]/g, '').toUpperCase().split('')
}

function WordPanel({ word, onClose }) {
  const letters = lettersOf(word)
  const [idx, setIdx]         = useState(0)
  const [playing, setPlaying] = useState(false)
  const timer = useRef(null)

  const stopPlay = () => { clearInterval(timer.current); setPlaying(false) }

  const startPlay = () => {
    if (letters.length === 0) return
    setIdx(0)
    setPlaying(true)
    timer.current = setInterval(() => {
      setIdx(prev => {
        if (prev >= letters.length - 1) { stopPlay(); return prev }
        return prev + 1
      })
    }, 750)
  }

  if (letters.length === 0) return null

  const activeLetter = letters[idx] || 'A'

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      style={{
        position: 'fixed', bottom: 24, left: '50%', transform: 'translateX(-50%)',
        background: '#12191e', border: '1px solid #2d6a4f', borderRadius: 24,
        padding: '18px 24px 20px', zIndex: 999, minWidth: 340, maxWidth: '92vw',
        boxShadow: '0 12px 48px rgba(0,0,0,0.65)',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14,
      }}
    >
      {/* ── Header ── */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
        <span style={{ color: '#7c3aed', fontWeight: 700, fontSize: 13, letterSpacing: 1 }}>FINGERSPELLING</span>
        <span style={{ color: '#6b7280', fontSize: 13, fontStyle: 'italic' }}>"{word}"</span>
        <button onClick={onClose}
          style={{ background: 'none', border: 'none', color: '#4b5563', cursor: 'pointer', padding: 4 }}>
          <Ico d={ICONS.clear} size={16} />
        </button>
      </div>

      {/* ── Animated hand canvas + letter label ── */}
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6 }}>
        <AnimatedHand letter={activeLetter} size={170} />
        <div style={{
          fontSize: 28, fontWeight: 800, letterSpacing: 6,
          background: 'linear-gradient(135deg,#74c69d,#52b788)',
          WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
        }}>
          {activeLetter}
        </div>
        <div style={{ color: '#4b5563', fontSize: 12 }}>
          {idx + 1} / {letters.length}
        </div>
      </div>

      {/* ── Letter pill navigation ── */}
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', maxWidth: 340 }}>
        {letters.map((l, i) => (
          <button key={i} onClick={() => { stopPlay(); setIdx(i) }}
            style={{
              minWidth: 32, padding: '4px 8px',
              background: i === idx ? '#2d6a4f' : '#1a2a20',
              color: i === idx ? '#d8f3dc' : '#52b788',
              border: `1px solid ${i === idx ? '#52b788' : '#1e3a28'}`,
              borderRadius: 8, cursor: 'pointer', fontSize: 13, fontWeight: 700,
              transition: 'all 0.15s',
            }}>
            {l}
          </button>
        ))}
      </div>

      {/* ── Playback controls ── */}
      <div style={{ display: 'flex', gap: 8 }}>
        <button
          onClick={() => { stopPlay(); setIdx(i => Math.max(0, i - 1)) }}
          style={{ background: '#1a2a20', color: '#52b788', border: '1px solid #1e3a28', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13 }}>
          ← Prev
        </button>
        <button onClick={playing ? stopPlay : startPlay}
          style={{
            display: 'flex', alignItems: 'center', gap: 6,
            background: playing ? '#7c3aed' : '#2d6a4f',
            color: '#fff', border: 'none', borderRadius: 8,
            padding: '6px 18px', cursor: 'pointer', fontSize: 13, fontWeight: 700,
          }}>
          <Ico d={playing ? ICONS.pause : ICONS.play} size={13} />
          {playing ? 'Pause' : 'Play All'}
        </button>
        <button
          onClick={() => { stopPlay(); setIdx(i => Math.min(letters.length - 1, i + 1)) }}
          style={{ background: '#1a2a20', color: '#52b788', border: '1px solid #1e3a28', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontSize: 13 }}>
          Next →
        </button>
      </div>
    </motion.div>
  )
}

/* ══════════════════════ MAIN PAGE ══════════════════════════════════ */
export default function YouTubePage() {
  const [url, setUrl]           = useState('')
  const [loading, setLoading]   = useState(false)
  const [result, setResult]     = useState(null)
  const [view, setView]         = useState('words')
  const [selected, setSelected] = useState(null)

  // ── YouTube IFrame player state ─────────────────────────────────
  const playerRef    = useRef(null)
  const pollRef      = useRef(null)
  const wordListRef  = useRef(null)   // ref to the scrollable word container
  const [playerReady,  setPlayerReady]  = useState(false)
  const [playerState,  setPlayerState]  = useState(-1)  // YT.PlayerState
  // Combined into one state to avoid double-render per poll tick
  const [liveSync, setLiveSync] = useState({ entry: null, li: 0 })
  const liveEntry    = liveSync.entry
  const liveLetterIdx = liveSync.li

  const isPlaying = playerState === 1

  // ── Find the timed_word active at time t (gap-filling) ──────── //
  const findEntry = useCallback((t) => {
    if (!result?.timed_words?.length) return null
    const tw = result.timed_words
    // Before first word
    if (t < tw[0].start) return null
    // After last word
    if (t >= tw[tw.length - 1].end) return null
    // Binary search
    let lo = 0, hi = tw.length - 1
    while (lo <= hi) {
      const mid = (lo + hi) >> 1
      if (tw[mid].end <= t)        lo = mid + 1
      else if (tw[mid].start > t)  hi = mid - 1
      else return { ...tw[mid], idx: mid }
    }
    // Fell into a gap between segments — snap to the upcoming word
    // so the hand anticipates the next sign instead of going blank
    if (lo < tw.length) return { ...tw[lo], idx: lo }
    return null
  }, [result])

  // ── Load YT IFrame API script once ──────────────────────────── //
  useEffect(() => {
    if (document.getElementById('yt-iframe-api')) return
    const tag = document.createElement('script')
    tag.id  = 'yt-iframe-api'
    tag.src = 'https://www.youtube.com/iframe_api'
    document.head.appendChild(tag)
  }, [])

  // ── Create / destroy player whenever video ID changes ──────── //
  useEffect(() => {
    if (!result) return
    setPlayerReady(false)
    setLiveSync({ entry: null, li: 0 })
    setPlayerState(-1)

    const initPlayer = () => {
      if (playerRef.current?.destroy) {
        playerRef.current.destroy()
        playerRef.current = null
      }
      playerRef.current = new window.YT.Player('yt-player', {
        videoId: result.video_id,
        playerVars: { rel: 0, modestbranding: 1, enablejsapi: 1 },
        events: {
          onReady: () => setPlayerReady(true),
          onStateChange: (e) => setPlayerState(e.data),
        },
      })
    }

    if (window.YT?.Player) {
      initPlayer()
    } else {
      const prev = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => { prev?.(); initPlayer() }
    }

    return () => {
      cancelAnimationFrame(pollRef.current)
      if (playerRef.current?.destroy) playerRef.current.destroy()
      playerRef.current = null
    }
  }, [result?.video_id])  // eslint-disable-line

  // ── Poll current time while playing (rAF for minimal latency) ── //
  useEffect(() => {
    cancelAnimationFrame(pollRef.current)
    if (!isPlaying || !playerReady) return

    // 0.20 s look-ahead compensates for render + animation pipeline latency
    const LOOK_AHEAD = 0.20

    const tick = () => {
      const t = (playerRef.current?.getCurrentTime?.() ?? 0) + LOOK_AHEAD
      const entry = findEntry(t)
      if (!entry) {
        setLiveSync(prev => prev.entry ? { entry: null, li: 0 } : prev)
      } else {
        const letters = lettersOf(entry.word)
        if (letters.length) {
          const progress = Math.min(
            (t - entry.start) / Math.max(entry.end - entry.start, 0.05), 1
          )
          const li = Math.min(Math.floor(progress * letters.length), letters.length - 1)
          setLiveSync(prev =>
            prev.entry?.idx === entry.idx && prev.li === li ? prev : { entry, li }
          )
        }
      }
      pollRef.current = requestAnimationFrame(tick)
    }

    pollRef.current = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(pollRef.current)
  }, [isPlaying, playerReady, findEntry])

  // ── Auto-scroll the word grid to the active word ─────────────── //
  useEffect(() => {
    if (!liveEntry || !wordListRef.current) return
    const pill = wordListRef.current.querySelector(`[data-wi="${liveEntry.idx}"]`)
    if (pill) pill.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'smooth' })
  }, [liveEntry?.idx])

  // ── fetch transcript from backend ───────────────────────────── //
  const handleFetch = async () => {
    const trimmed = url.trim()
    if (!trimmed) return toast.error('Please paste a YouTube URL first')
    setLoading(true)
    setResult(null)
    setSelected(null)
    setLiveSync({ entry: null, li: 0 })
    try {
      const { data } = await axios.post('/api/youtube/transcript', { url: trimmed })
      setResult(data)
      toast.success(`Transcript loaded — ${data.words.length} words`)
    } catch (err) {
      const msg = err.response?.data?.error || 'Failed to fetch transcript'
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  // ── download transcript as .txt ──────────────────────────────── //
  const handleDownload = () => {
    if (!result) return
    const content = [
      `YouTube ASL Transcript`,
      `Video ID : ${result.video_id}`,
      `Generated: ${new Date().toLocaleString()}`,
      ``,
      `─── TRANSCRIPT ───`,
      ``,
      result.transcript,
      ``,
      `─── WORD LIST ───`,
      ``,
      result.words.join('\n'),
    ].join('\n')
    const blob = new Blob([content], { type: 'text/plain' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `asl-transcript-${result.video_id}.txt`
    link.click()
    URL.revokeObjectURL(link.href)
  }

  const handleCopy = () => {
    if (!result) return
    navigator.clipboard.writeText(result.transcript)
      .then(() => toast.success('Copied to clipboard'))
      .catch(() => toast.error('Copy failed'))
  }

  const onKeyDown = (e) => { if (e.key === 'Enter') handleFetch() }

  // ── live letter for the live panel ──────────────────────────── //
  const liveLetters = liveEntry ? lettersOf(liveEntry.word) : []
  const liveCurrentLetter = liveLetters[liveLetterIdx] || null

  return (
    <div style={{ minHeight: '100vh', background: '#0f0f23', color: '#e2e8f0' }}>
      <Navbar />

      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '100px 20px 120px' }}>

        {/* ── Page header ── */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}
          style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ fontSize: 48, marginBottom: 10 }}>🎬</div>
          <h1 style={{ fontSize: 32, fontWeight: 800, background: 'linear-gradient(135deg,#2d6a4f,#7c3aed)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', marginBottom: 8 }}>
            YouTube → ASL Transcript
          </h1>
          <p style={{ color: '#9ca3af', fontSize: 15 }}>
            Paste a YouTube link — the hand signs along in real time as the video plays.
          </p>
        </motion.div>

        {/* ── URL input card ── */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          style={{ background: '#1a1a2e', border: '1px solid #2d2d4e', borderRadius: 16, padding: 24, marginBottom: 24 }}>
          <label style={{ display: 'block', color: '#9ca3af', fontSize: 12, fontWeight: 600, letterSpacing: 1, marginBottom: 10 }}>
            YOUTUBE URL
          </label>
          <div style={{ display: 'flex', gap: 10 }}>
            <div style={{ flex: 1, position: 'relative' }}>
              <span style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: '#4b5563' }}>
                <Ico d={ICONS.link} size={16} />
              </span>
              <input
                value={url}
                onChange={e => setUrl(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="https://www.youtube.com/watch?v=..."
                style={{
                  width: '100%', padding: '12px 14px 12px 42px', borderRadius: 10,
                  background: '#0f0f23', border: '1px solid #2d2d4e', color: '#e2e8f0',
                  fontSize: 14, outline: 'none', boxSizing: 'border-box', transition: 'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = '#2d6a4f'}
                onBlur={e => e.target.style.borderColor = '#2d2d4e'}
              />
            </div>
            <button onClick={handleFetch} disabled={loading}
              style={{
                display: 'flex', alignItems: 'center', gap: 8,
                background: loading ? '#374151' : 'linear-gradient(135deg,#2d6a4f,#1b4332)',
                color: '#fff', border: 'none', borderRadius: 10, padding: '12px 22px',
                cursor: loading ? 'not-allowed' : 'pointer', fontWeight: 700, fontSize: 14, whiteSpace: 'nowrap',
              }}>
              {loading
                ? <><span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>⟳</span> Fetching…</>
                : <><Ico d={ICONS.fetch} size={16} /> Get Transcript</>}
            </button>
          </div>
          <p style={{ color: '#4b5563', fontSize: 12, marginTop: 8 }}>
            Works with videos that have English captions (manual or auto-generated).
          </p>
        </motion.div>

        {/* ── Results ── */}
        <AnimatePresence>
          {result && (
            <motion.div key="results" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>

              {/* ── Video + Live ASL panel (side by side) ── */}
              <div style={{ display: 'flex', gap: 16, marginBottom: 24, alignItems: 'stretch' }}>

                {/* Video player */}
                <div style={{
                  flex: '1 1 60%', borderRadius: 16, overflow: 'hidden',
                  border: '1px solid #2d2d4e', background: '#000', minHeight: 320,
                }}>
                  <div id="yt-player" style={{ width: '100%', aspectRatio: '16/9' }} />
                </div>

                {/* Live ASL Panel */}
                <div style={{
                  flex: '0 0 260px', background: '#12191e', border: '1px solid #2d2d4e',
                  borderRadius: 16, padding: '18px 16px', display: 'flex',
                  flexDirection: 'column', alignItems: 'center', gap: 12,
                }}>
                  {/* Header */}
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, width: '100%' }}>
                    <div style={{
                      width: 8, height: 8, borderRadius: '50%',
                      background: isPlaying ? '#22c55e' : '#4b5563',
                      boxShadow: isPlaying ? '0 0 8px #22c55e' : 'none',
                      transition: 'all 0.3s',
                    }} />
                    <span style={{ color: isPlaying ? '#22c55e' : '#4b5563', fontWeight: 700, fontSize: 12, letterSpacing: 1 }}>
                      {isPlaying ? 'LIVE' : 'PAUSED'}
                    </span>
                    <span style={{ marginLeft: 'auto', color: '#4b5563', fontSize: 11 }}>ASL SYNC</span>
                  </div>

                  {/* Hand */}
                  <div style={{ position: 'relative' }}>
                    <AnimatedHand letter={liveCurrentLetter || 'A'} size={160} animMs={60} />
                    {!isPlaying && (
                      <div style={{
                        position: 'absolute', inset: 0, borderRadius: 16,
                        background: 'rgba(0,0,0,0.55)', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                      }}>
                        <span style={{ color: '#4b5563', fontSize: 13 }}>Press ▶ to sync</span>
                      </div>
                    )}
                  </div>

                  {/* Current letter + word */}
                  {liveCurrentLetter && isPlaying ? (
                    <>
                      <div style={{
                        fontSize: 42, fontWeight: 900, letterSpacing: 8,
                        background: 'linear-gradient(135deg,#74c69d,#52b788)',
                        WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                        lineHeight: 1,
                      }}>
                        {liveCurrentLetter}
                      </div>
                      <div style={{ color: '#6b7280', fontSize: 13, textAlign: 'center' }}>
                        <span style={{ color: '#d1fae5', fontWeight: 600 }}>"{liveEntry.word}"</span>
                        &nbsp;&nbsp;
                        <span>{liveLetterIdx + 1}/{liveLetters.length}</span>
                      </div>
                      {/* Letter pills for the active word */}
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', justifyContent: 'center' }}>
                        {liveLetters.map((l, i) => (
                          <span key={i} style={{
                            padding: '3px 8px', borderRadius: 6, fontSize: 12, fontWeight: 700,
                            background: i === liveLetterIdx ? '#2d6a4f' : '#1a2a20',
                            color: i === liveLetterIdx ? '#d8f3dc' : '#52b788',
                            border: `1px solid ${i === liveLetterIdx ? '#52b788' : '#1e3a28'}`,
                            transition: 'all 0.2s',
                          }}>{l}</span>
                        ))}
                      </div>
                    </>
                  ) : (
                    <div style={{ color: '#374151', fontSize: 13, textAlign: 'center', flex: 1, display: 'flex', alignItems: 'center' }}>
                      {playerReady ? 'Play the video to start sign language sync' : 'Loading player…'}
                    </div>
                  )}
                </div>
              </div>

              {/* ── Stats + action bar ── */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginBottom: 20, alignItems: 'center' }}>
                <span style={{ background: '#1a1a2e', border: '1px solid #2d2d4e', borderRadius: 8, padding: '6px 14px', fontSize: 13, color: '#9ca3af' }}>
                  {result.words.length} words
                </span>
                <div style={{ marginLeft: 'auto', display: 'flex', gap: 8 }}>
                  {['words', 'text'].map(v => (
                    <button key={v} onClick={() => setView(v)}
                      style={{
                        display: 'flex', alignItems: 'center', gap: 6,
                        background: view === v ? '#2d6a4f' : '#1a1a2e',
                        color: view === v ? '#fff' : '#9ca3af',
                        border: `1px solid ${view === v ? '#2d6a4f' : '#2d2d4e'}`,
                        borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600, transition: 'all 0.2s',
                      }}>
                      <Ico d={v === 'words' ? ICONS.hand : ICONS.text} size={14} />
                      {v === 'words' ? 'ASL Words' : 'Full Text'}
                    </button>
                  ))}
                  <button onClick={handleCopy}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#1a1a2e', color: '#9ca3af', border: '1px solid #2d2d4e', borderRadius: 8, padding: '7px 14px', cursor: 'pointer', fontSize: 13, fontWeight: 600 }}>
                    <Ico d={ICONS.copy} size={14} /> Copy
                  </button>
                  <button onClick={handleDownload}
                    style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'linear-gradient(135deg,#7c3aed,#5b21b6)', color: '#fff', border: 'none', borderRadius: 8, padding: '7px 16px', cursor: 'pointer', fontSize: 13, fontWeight: 700 }}>
                    <Ico d={ICONS.down} size={14} /> Download .txt
                  </button>
                </div>
              </div>

              {/* ── Word / Text view ── */}
              <div style={{ background: '#1a1a2e', border: '1px solid #2d2d4e', borderRadius: 16, padding: 24 }}>
                {view === 'text' ? (
                  <p style={{ color: '#d1fae5', fontSize: 15, lineHeight: 1.8, margin: 0, whiteSpace: 'pre-wrap' }}>
                    {result.transcript}
                  </p>
                ) : (
                  <>
                    <p style={{ color: '#6b7280', fontSize: 12, marginBottom: 16 }}>
                      Words highlight as the video plays. Click any word to view it manually.
                    </p>
                    <div ref={wordListRef} style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                      {result.timed_words.map((tw, i) => {
                        const clean = tw.word.replace(/[^A-Za-z0-9]/g, '')
                        if (!clean) return null
                        const isLive     = liveEntry?.idx === i
                        const isSelected = selected === tw.word + i
                        return (
                          <motion.button
                            key={i}
                            data-wi={i}
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setSelected(prev => prev === tw.word + i ? null : tw.word + i)}
                            style={{
                              background: isLive ? '#166534' : isSelected ? '#2d6a4f' : '#0f0f23',
                              color: isLive || isSelected ? '#fff' : '#d1fae5',
                              border: `1px solid ${isLive ? '#22c55e' : isSelected ? '#2d6a4f' : '#2d2d4e'}`,
                              borderRadius: 8, padding: '5px 12px', cursor: 'pointer',
                              fontSize: 14, fontWeight: isLive ? 700 : 500,
                              boxShadow: isLive ? '0 0 10px rgba(34,197,94,0.35)' : 'none',
                              transition: 'all 0.15s',
                            }}>
                            {tw.word}
                          </motion.button>
                        )
                      })}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Manual word fingerspelling panel (fixed bottom) ── */}
      <AnimatePresence>
        {selected && (
          <WordPanel
            key={selected}
            word={result.timed_words.find((tw, i) => tw.word + i === selected)?.word || ''}
            onClose={() => setSelected(null)}
          />
        )}
      </AnimatePresence>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  )
}
