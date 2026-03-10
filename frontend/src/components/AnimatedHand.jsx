/**
 * AnimatedHand – canvas-based 2-D forward-kinematics ASL hand renderer.
 * Anatomically correct handshapes for all 24 static ASL letters (A-Y, no J/Z).
 * Reference: Lifeprint/ASL University (Dr. Bill Vicars) conventions.
 */
import { useRef, useEffect } from 'react'

/* ── Canvas dimensions ───────────────────────────────────────────── */
const CW = 220
const CH = 250

/* ── Palm anchor positions (normalized 0-1) ─────────────────────────
   Wrist at bottom-centre; fingers fan upward.                        */
const P = {
  wrist:      [0.500, 0.900],
  thumb_cmc:  [0.660, 0.800],
  index_mcp:  [0.620, 0.630],
  middle_mcp: [0.510, 0.605],
  ring_mcp:   [0.405, 0.622],
  pinky_mcp:  [0.325, 0.672],
}

/* ── Base extension directions (radians, 0=right, -π/2=up) ─────── */
const DIR_UP = {
  thumb:  -0.35,   // thumb points upper-right when spread
  index:  -1.48,
  middle: -1.57,
  ring:   -1.67,
  pinky:  -1.90,
}

/* ── Segment lengths (normalised to canvas height) ───────────────── */
const LEN = {
  thumb:  [0.082, 0.092, 0.072],
  index:  [0.148, 0.110, 0.082],
  middle: [0.165, 0.120, 0.090],
  ring:   [0.142, 0.108, 0.080],
  pinky:  [0.102, 0.082, 0.062],
}

/* ── Maximum per-joint angles [MCP, PIP, DIP] in radians ─────────── */
const MAX_J = [1.05, 1.65, 1.10]

/* ── Default values for every pose key ──────────────────────────── */
const DEFAULTS = {
  ts:0, tf:0,           // thumb spread (0=in, 1=fully out), thumb flex (curl)
  i:0, m:0, r:0, p:0,   // per-finger curl (0=extended, 1=fully curled)
  iSplay:0, mSplay:0, rSplay:0, pSplay:0,  // abduction from natural position (+= spread away from middle)
  iMCP:0, mMCP:0, rMCP:0, pMCP:0,          // extra independent MCP override (0-1)
  tDir:0,               // override thumb base direction (radians offset)
  wristRot:0,           // whole-hand rotation (radians, +ve = clockwise)
  crossRM:0,            // 0-1: how much middle crosses over index (R)
  thumbOverKnuckles:0,  // 0-1: S — thumb sweeps over front of curled fingers
  thumbUnderTips:0,     // 0-1: E — thumb tucked under curled fingertips
  thumbBetweenIM:0,     // 0-1: T — thumb inserted between index & middle
  indexHook:0,          // 0-1: X — index hooked at PIP
}

/* ── Forward kinematics ──────────────────────────────────────────── */
// Returns 4 points: [mcp, pip, dip, tip]
function fk(base, dir, lens, flexions) {
  const pts = [base]
  let a = dir
  let [x, y] = base
  for (let k = 0; k < 3; k++) {
    a += flexions[k] * MAX_J[k]
    x += lens[k] * Math.cos(a)
    y += lens[k] * Math.sin(a)
    pts.push([x, y])
  }
  return pts
}

// Convert a single flex value to [mcp, pip, dip] proportions
const f3      = f  => [f * 0.80, f, f * 0.72]
// Separate independent MCP bend (for G/H/Q pointing sideways)
const fMCP    = (mcp, pip) => [mcp, pip, pip * 0.72]

/* ── ASL static handshape poses ─────────────────────────────────────
   Each pose drives an FK skeleton.  Values calibrated to Lifeprint
   anatomical descriptions.

   ts  : thumb spread angle (0=adducted/against palm, 1=fully radially abducted)
   tf  : thumb curl (0=straight, 1=fully flexed IP)
   tDir: extra direction offset for thumb base dir (radians)
   i/m/r/p  : finger curl 0=extended, 1=fully curled fist
   iSplay..  : finger abduction relative to neutral (+= away from middle finger)
   thumbOverKnuckles : thumb crosses OVER knuckles (S)
   thumbUnderTips    : thumb tucks UNDER fingertips (E)
   thumbBetweenIM    : thumb between index & middle (T)
   indexHook         : index hooked at PIP only (X)
   wristRot          : rotate whole hand (G/H/P/Q need sideways orientation)
*/
/*  ── ASL static handshape poses ─────────────────────────────────────
   Each pose drives an FK skeleton.  Values calibrated to Lifeprint /
   ASL-University anatomical descriptions (Dr Bill Vicars).

   SPLAY SIGN CONVENTION (important!):
     iDir = DIR_UP.index - iSplay   →  positive iSplay = toward middle (adduct)
                                        negative iSplay = away from middle (abduct/spread right)
     mDir = DIR_UP.middle + mSplay  →  positive mSplay = toward index (adduct right)
                                        negative mSplay = toward ring (abduct left)
     rDir = DIR_UP.ring + rSplay    →  positive rSplay = toward middle (adduct right)
                                        negative rSplay = toward pinky  (abduct left)
     pDir = DIR_UP.pinky + pSplay   →  positive pSplay = toward ring  (adduct right)
                                        negative pSplay = away (abduct left)

   FINGER CURL:  0 = fully extended,  1 = fully curled fist

   ts  : thumb radial abduction (0 = adducted/flat, 1 = fully spread out)
   tf  : thumb IP flexion (0 = straight, 1 = fully curled tip)
   tDir: extra thumb base-direction offset (radians)
   wristRot: rotate whole skeleton (G/H/P/Q sideways/downward orientation)
   thumbOverKnuckles : S — thumb arc across front of fist
   thumbUnderTips    : E — thumb pad tucks under curled fingertips
   thumbBetweenIM    : T — thumb tip protrudes between index & middle
   indexHook         : X — index hooked at PIP only
   crossRM           : R — middle finger crosses over index
   ──────────────────────────────────────────────────────────────── */
const POSES = {
  // A – compact fist; thumb flat on SIDE of index finger, NOT over knuckles
  A: { ts:0.32, tf:0.10, i:0.95, m:0.95, r:0.95, p:0.95 },

  // B – four fingers extended straight up and adducted (together);
  //     thumb folded/curled flat across palm
  B: { ts:0.00, tf:0.92, i:0.00, m:0.00, r:0.00, p:0.00,
       iSplay:0.05, rSplay:0.08, pSplay:0.16 },

  // C – all fingers and thumb uniformly curved into a C arc (holding ball)
  C: { ts:0.72, tf:0.30, i:0.45, m:0.45, r:0.43, p:0.48 },

  // D – index extended straight up; middle/ring/pinky curl into O with thumb
  D: { ts:0.50, tf:0.48, i:0.00, m:0.78, r:0.80, p:0.78 },

  // E – all four fingers tightly curled (tips toward palm);
  //     thumb pad tucked UNDER the fingertips
  E: { ts:0.05, tf:0.00, i:0.70, m:0.72, r:0.72, p:0.70, thumbUnderTips:1 },

  // F – index tip curls to meet thumb pad (circle / pinch);
  //     middle, ring, pinky extended straight up
  F: { ts:0.52, tf:0.58, i:0.75, m:0.00, r:0.00, p:0.00 },

  // G – index extended + thumb alongside, both pointing horizontally;
  //     other fingers curled; wristRot ≈ π/2 rotates skeleton sideways
  G: { ts:0.78, tf:0.05, i:0.00, m:0.95, r:0.95, p:0.95, wristRot:1.45 },

  // H – index + middle extended together horizontally sideways;
  //     thumb folded in; ring/pinky curled
  H: { ts:0.22, tf:0.65, i:0.00, m:0.00, r:0.95, p:0.95, wristRot:1.45 },

  // I – pinky extended up; all others curled; thumb on side (like A base)
  I: { ts:0.32, tf:0.10, i:0.95, m:0.95, r:0.95, p:0.00 },

  // K – index extended up, middle angled forward ~45°;
  //     thumb tucked between them touching middle shaft; ring/pinky curled
  K: { ts:0.58, tf:0.28, i:0.00, m:0.32, r:0.92, p:0.92,
       iSplay:0.08, mSplay:-0.08 },

  // L – index straight up, thumb fully out horizontal → L-shape
  L: { ts:1.00, tf:0.00, i:0.00, m:0.95, r:0.95, p:0.95 },

  // M – index/middle/ring drape OVER thumb; pinky fully curled;
  //     thumb tucked underneath the three fingers
  M: { ts:0.05, tf:0.18, i:0.82, m:0.82, r:0.84, p:0.95 },

  // N – index/middle drape over thumb; ring/pinky fully curled
  N: { ts:0.05, tf:0.18, i:0.82, m:0.82, r:0.95, p:0.95 },

  // O – all fingertips converge to touch thumb tip (closed circle)
  O: { ts:0.58, tf:0.48, i:0.50, m:0.50, r:0.48, p:0.54 },

  // P – K handshape rotated downward (fingers point down)
  P: { ts:0.58, tf:0.28, i:0.00, m:0.32, r:0.92, p:0.92,
       iSplay:0.08, mSplay:-0.08, wristRot:1.40 },

  // Q – G handshape rotated downward (index + thumb point down)
  Q: { ts:0.78, tf:0.05, i:0.00, m:0.95, r:0.95, p:0.95, wristRot:1.55 },

  // R – index + middle extended, middle crosses OVER index (crossed fingers)
  R: { ts:0.08, tf:0.82, i:0.00, m:0.00, r:0.92, p:0.92, crossRM:1.0 },

  // S – tight fist, thumb crosses OVER the front of all four knuckles
  S: { ts:0.25, tf:0.05, i:0.95, m:0.95, r:0.95, p:0.95, thumbOverKnuckles:1 },

  // T – index curls over inserted thumb; thumb tip pokes between I & M
  T: { ts:0.28, tf:0.00, i:0.82, m:0.95, r:0.95, p:0.95, thumbBetweenIM:1 },

  // U – index + middle extended straight up and ADDUCTED (touching);
  //     thumb across palm; ring/pinky curled
  U: { ts:0.08, tf:0.82, i:0.00, m:0.00, r:0.92, p:0.92,
       iSplay:0.06, mSplay:0.06 },

  // V – index + middle extended and SPREAD APART (peace / victory sign);
  //     negative splay = abduct (spread away from centre)
  V: { ts:0.08, tf:0.82, i:0.00, m:0.00, r:0.92, p:0.92,
       iSplay:-0.20, mSplay:-0.20 },

  // W – index / middle / ring all extended and spread;
  //     pinky curled; thumb across palm
  W: { ts:0.08, tf:0.82, i:0.00, m:0.00, r:0.00, p:0.92,
       iSplay:-0.22, mSplay:0.00, rSplay:-0.22 },

  // X – index hooked at PIP (bent only at middle joint); others curled
  X: { ts:0.40, tf:0.12, i:0.00, m:0.92, r:0.92, p:0.92, indexHook:0.92 },

  // Y – thumb + pinky fully extended (shaka); index/middle/ring curled
  Y: { ts:0.98, tf:0.00, i:0.95, m:0.95, r:0.95, p:0.00 },
}

/* ── Compute 21 landmark positions ──────────────────────────────── */
function computeLandmarks(pose) {
  const lm = Array(21)

  // Apply wrist rotation — rotate every palm anchor around the wrist point
  const rot  = pose.wristRot || 0
  const wx   = P.wrist[0]
  const wy   = P.wrist[1]
  const rotatePt = ([x, y]) => {
    const dx = x - wx, dy = y - wy
    return [
      wx + dx * Math.cos(rot) - dy * Math.sin(rot),
      wy + dx * Math.sin(rot) + dy * Math.cos(rot),
    ]
  }
  const lm0 = P.wrist
  lm[0] = lm0

  const pThumb  = rotatePt(P.thumb_cmc)
  const pIndex  = rotatePt(P.index_mcp)
  const pMiddle = rotatePt(P.middle_mcp)
  const pRing   = rotatePt(P.ring_mcp)
  const pPinky  = rotatePt(P.pinky_mcp)

  // Thumb
  const thumbDir = DIR_UP.thumb + rot - 0.32 + (pose.ts || 0) * 0.78 + (pose.tDir || 0)
  const tFlex = f3(pose.tf || 0)
  ;[lm[1], lm[2], lm[3], lm[4]] = fk(pThumb, thumbDir, LEN.thumb, tFlex)

  // --- Fingers ---
  // Index
  const iDir  = DIR_UP.index + rot - (pose.iSplay || 0)
  const iFlex = pose.indexHook ? [0, (pose.indexHook)*0.88, (pose.indexHook)*0.60] : f3(pose.i)
  ;[lm[5], lm[6], lm[7], lm[8]] = fk(pIndex, iDir, LEN.index, iFlex)

  // Middle (with optional crossRM offset for R)
  const mDir  = DIR_UP.middle + rot + (pose.mSplay || 0)
  const mFlex = f3(pose.m)
  const mpts  = fk(pMiddle, mDir, LEN.middle, mFlex)
  if (pose.crossRM) {
    // Shift middle finger toward index to simulate crossing
    const shift = pose.crossRM * 0.085
    for (const pt of mpts) pt[0] += shift
  }
  ;[lm[9], lm[10], lm[11], lm[12]] = mpts

  // Ring
  const rDir  = DIR_UP.ring + rot + (pose.rSplay || 0)
  ;[lm[13], lm[14], lm[15], lm[16]] = fk(pRing, rDir, LEN.ring, f3(pose.r))

  // Pinky
  const pDir  = DIR_UP.pinky + rot + (pose.pSplay || 0)
  ;[lm[17], lm[18], lm[19], lm[20]] = fk(pPinky, pDir, LEN.pinky, f3(pose.p))

  // Special: E — pull thumb tip up toward curled fingertips
  if (pose.thumbUnderTips) {
    const t = pose.thumbUnderTips
    // Thumb tip (lm[4]) moves toward the averaged PIP row of curled fingers
    const targetX = (lm[6][0] + lm[10][0] + lm[14][0]) / 3
    const targetY = (lm[6][1] + lm[10][1] + lm[14][1]) / 3 + 0.025
    lm[4] = [
      lm[4][0] + (targetX - lm[4][0]) * t,
      lm[4][1] + (targetY - lm[4][1]) * t,
    ]
  }

  // Special: S — thumb arc over knuckles (MCP row lm[5,9,13])
  if (pose.thumbOverKnuckles) {
    const t = pose.thumbOverKnuckles
    const knuckleX = (lm[5][0] + lm[9][0] + lm[13][0]) / 3
    const knuckleY = (lm[5][1] + lm[9][1] + lm[13][1]) / 3 - 0.032
    lm[4] = [
      lm[4][0] + (knuckleX - lm[4][0]) * t,
      lm[4][1] + (knuckleY - lm[4][1]) * t,
    ]
  }

  // Special: T — thumb tip protrudes between index and middle base
  if (pose.thumbBetweenIM) {
    const t = pose.thumbBetweenIM
    const midX = (lm[5][0] + lm[9][0]) / 2
    const midY = (lm[5][1] + lm[9][1]) / 2 - 0.025
    lm[4] = [
      lm[4][0] + (midX - lm[4][0]) * t,
      lm[4][1] + (midY - lm[4][1]) * t,
    ]
  }

  return lm
}

/* ── Bone connection pairs ──────────────────────────────────────── */
const CONNS = [
  [0,1],[1,2],[2,3],[3,4],
  [0,5],[5,6],[6,7],[7,8],
  [0,9],[9,10],[10,11],[11,12],
  [0,13],[13,14],[14,15],[15,16],
  [0,17],[17,18],[18,19],[19,20],
  [5,9],[9,13],[13,17],
]

/* ── Canvas draw ─────────────────────────────────────────────────── */
function drawHand(ctx, lm, w, h) {
  const s  = ([x, y]) => [x * w, y * h]
  const pts = lm.map(s)

  // Palm fill
  const palmGrad = ctx.createLinearGradient(0, h * 0.55, 0, h)
  palmGrad.addColorStop(0, 'rgba(45,106,79,0.50)')
  palmGrad.addColorStop(1, 'rgba(27,67,50,0.65)')
  ctx.beginPath()
  ctx.moveTo(...pts[0])
  ctx.lineTo(...pts[5])
  ctx.lineTo(...pts[9])
  ctx.lineTo(...pts[13])
  ctx.lineTo(...pts[17])
  ctx.closePath()
  ctx.fillStyle = palmGrad
  ctx.fill()

  // Bones
  for (const [a, b] of CONNS) {
    const isThumb   = a <= 4 && b <= 4
    const isKnuckle = (a === 5 && b === 9) || (a === 9 && b === 13) || (a === 13 && b === 17)
    ctx.beginPath()
    ctx.moveTo(...pts[a])
    ctx.lineTo(...pts[b])
    ctx.strokeStyle = isThumb ? '#74c69d' : isKnuckle ? '#2d6a4f' : '#52b788'
    ctx.lineWidth   = isKnuckle ? 2.5 : isThumb ? 3.5 : 4
    ctx.lineCap     = 'round'
    ctx.shadowColor = '#1b4332'
    ctx.shadowBlur  = 7
    ctx.stroke()
    ctx.shadowBlur  = 0
  }

  // Joints
  for (let i = 0; i < 21; i++) {
    const isTip   = i === 4 || i === 8 || i === 12 || i === 16 || i === 20
    const isWrist = i === 0
    const r = isWrist ? 5.5 : isTip ? 4.5 : 3.2

    if (isTip) {
      ctx.beginPath()
      ctx.arc(...pts[i], r + 4.5, 0, Math.PI * 2)
      ctx.fillStyle = 'rgba(116,198,157,0.14)'
      ctx.fill()
    }

    const grad = ctx.createRadialGradient(...pts[i], 0, ...pts[i], r)
    grad.addColorStop(0, isTip ? '#d8f3dc' : '#95d5b2')
    grad.addColorStop(1, isTip ? '#74c69d' : '#52b788')

    ctx.beginPath()
    ctx.arc(...pts[i], r, 0, Math.PI * 2)
    ctx.fillStyle = grad
    ctx.fill()
    ctx.strokeStyle = '#1b4332'
    ctx.lineWidth   = 0.8
    ctx.stroke()
  }
}

/* ── Lerp helpers ────────────────────────────────────────────────── */
const lerp = (a, b, t) => a + (b - a) * t
const ease = t => t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t

function lerpPose(a, b, t) {
  const result = {}
  for (const k of Object.keys(DEFAULTS)) {
    result[k] = lerp(a[k] ?? DEFAULTS[k], b[k] ?? DEFAULTS[k], t)
  }
  return result
}

const ANIM_MS = 340

/* ══════════════════════════════════════════════════════════════════
   COMPONENT
   Props:
     letter – single ASL letter, e.g. 'A'
     size   – pixel width (height auto-scaled)
     animMs – transition duration in ms (default 340; pass ~60 for live sync)
   ══════════════════════════════════════════════════════════════ */
export default function AnimatedHand({ letter = 'A', size = 180, animMs = ANIM_MS }) {
  const canvasRef = useRef(null)
  const st        = useRef({ cur: null, from: null, target: null, t0: null, raf: null })

  useEffect(() => {
    const upper  = (letter || 'A').toUpperCase()
    const target = POSES[upper] || POSES['A']
    const s      = st.current

    if (!s.cur) {
      s.cur  = { ...DEFAULTS, ...target }
      s.from = { ...s.cur }
    } else {
      s.from = { ...s.cur }
    }
    s.target = target
    s.t0     = performance.now()

    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')

    const frame = now => {
      const raw = Math.min((now - s.t0) / animMs, 1)
      const t   = ease(raw)
      s.cur = lerpPose(s.from, s.target, t)

      ctx.clearRect(0, 0, CW, CH)
      drawHand(ctx, computeLandmarks(s.cur), CW, CH)

      if (raw < 1) s.raf = requestAnimationFrame(frame)
    }

    cancelAnimationFrame(s.raf)
    s.raf = requestAnimationFrame(frame)

    return () => cancelAnimationFrame(s.raf)
  }, [letter, animMs])

  return (
    <canvas
      ref={canvasRef}
      width={CW}
      height={CH}
      style={{
        width:  size,
        height: Math.round(size * CH / CW),
        borderRadius: 16,
        background: 'radial-gradient(ellipse at 50% 80%, #1a2e22 0%, #0c1410 100%)',
        display: 'block',
      }}
    />
  )
}
