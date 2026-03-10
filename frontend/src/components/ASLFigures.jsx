import { motion } from 'framer-motion'

const SKIN  = '#f5cba0'
const SKIN2 = '#e8b886'
const NAIL  = '#fde8d0'
const WRIST = '#dda872'

export const ASL_HAND_SVGS = {
  A: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="34" y="42" width="44" height="44" rx="14" fill="${SKIN}"/>
    <rect x="34" y="42" width="44" height="44" rx="14" fill="${SKIN2}" opacity=".18"/>
    <rect x="38" y="48" width="12" height="10" rx="5" fill="${SKIN2}" opacity=".25"/>
    <rect x="52" y="48" width="12" height="10" rx="5" fill="${SKIN2}" opacity=".2"/>
    <rect x="64" y="50" width="10" height="8" rx="4" fill="${SKIN2}" opacity=".18"/>
    <path d="M34 56 Q26 56 26 64 Q26 72 34 72" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <circle cx="26" cy="64" r="3" fill="${NAIL}" opacity=".6"/>
    <rect x="44" y="86" width="24" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  B: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="30" y="14" width="11" height="36" rx="5.5" fill="${SKIN}"/>
    <rect x="43" y="10" width="11" height="40" rx="5.5" fill="${SKIN}"/>
    <rect x="56" y="12" width="11" height="38" rx="5.5" fill="${SKIN}"/>
    <rect x="69" y="18" width="11" height="32" rx="5.5" fill="${SKIN}"/>
    <rect x="30" y="14" width="11" height="6" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="43" y="10" width="11" height="6" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="56" y="12" width="11" height="6" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="69" y="18" width="11" height="6" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="28" y="46" width="54" height="34" rx="12" fill="${SKIN}"/>
    <path d="M28 56 Q18 56 18 64 Q18 72 28 72" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="44" y="80" width="22" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  C: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M76 24 Q42 14 30 44 Q22 68 42 86 Q56 96 74 90" stroke="${SKIN}" stroke-width="22" fill="none" stroke-linecap="round"/>
    <path d="M76 24 Q42 14 30 44 Q22 68 42 86 Q56 96 74 90" stroke="${SKIN2}" stroke-width="22" fill="none" stroke-linecap="round" opacity=".12"/>
    <circle cx="76" cy="24" r="6" fill="${NAIL}" opacity=".45"/>
    <circle cx="74" cy="90" r="5" fill="${NAIL}" opacity=".45"/>
  </svg>`,

  D: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="50" y="8" width="12" height="42" rx="6" fill="${SKIN}"/>
    <rect x="50" y="8" width="12" height="6" rx="4" fill="${NAIL}" opacity=".5"/>
    <ellipse cx="56" cy="68" rx="22" ry="20" fill="${SKIN}"/>
    <ellipse cx="56" cy="68" rx="22" ry="20" fill="${SKIN2}" opacity=".1"/>
    <path d="M34 62 Q24 62 24 70 Q24 78 34 78" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="88" width="18" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  E: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="30" y="48" width="52" height="32" rx="12" fill="${SKIN}"/>
    <path d="M36 48 Q34 34 38 30 Q42 28 44 36 L44 48" fill="${SKIN}"/>
    <path d="M48 48 Q46 30 50 26 Q54 24 56 32 L56 48" fill="${SKIN}"/>
    <path d="M60 48 Q58 32 62 28 Q66 26 68 34 L68 48" fill="${SKIN}"/>
    <path d="M72 48 Q70 36 74 32 Q78 30 78 38 L78 48" fill="${SKIN}"/>
    <circle cx="40" cy="30" r="3.5" fill="${NAIL}" opacity=".45"/>
    <circle cx="52" cy="26" r="3.5" fill="${NAIL}" opacity=".45"/>
    <circle cx="64" cy="28" r="3.5" fill="${NAIL}" opacity=".45"/>
    <circle cx="76" cy="32" r="3.5" fill="${NAIL}" opacity=".45"/>
    <path d="M30 60 Q20 60 20 68 Q20 74 30 74" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="44" y="80" width="22" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  F: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="50" y="10" width="10" height="36" rx="5" fill="${SKIN}"/>
    <rect x="62" y="12" width="10" height="34" rx="5" fill="${SKIN}"/>
    <rect x="74" y="16" width="10" height="30" rx="5" fill="${SKIN}"/>
    <rect x="50" y="10" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="62" y="12" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="74" y="16" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <ellipse cx="40" cy="58" rx="14" ry="14" fill="none" stroke="${SKIN}" stroke-width="12"/>
    <rect x="46" y="44" width="40" height="30" rx="10" fill="${SKIN}"/>
    <rect x="54" y="76" width="18" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  G: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="48" width="44" height="12" rx="6" fill="${SKIN}"/>
    <rect x="10" y="48" width="6" height="12" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="10" y="62" width="34" height="10" rx="5" fill="${SKIN}"/>
    <rect x="34" y="44" width="46" height="34" rx="14" fill="${SKIN}"/>
    <rect x="34" y="44" width="46" height="34" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="56" y="78" width="18" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  H: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="10" y="42" width="48" height="12" rx="6" fill="${SKIN}"/>
    <rect x="10" y="56" width="44" height="12" rx="6" fill="${SKIN}"/>
    <rect x="10" y="42" width="6" height="12" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="10" y="56" width="6" height="12" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="48" y="38" width="36" height="40" rx="14" fill="${SKIN}"/>
    <rect x="48" y="38" width="36" height="40" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="56" y="78" width="18" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  I: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN}"/>
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="72" y="12" width="10" height="34" rx="5" fill="${SKIN}"/>
    <rect x="72" y="12" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <path d="M36 54 Q26 54 26 62 Q26 70 36 70" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  J: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN}"/>
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="72" y="14" width="10" height="32" rx="5" fill="${SKIN}"/>
    <rect x="72" y="14" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <path d="M77 46 Q82 56 74 66 Q66 74 56 70" stroke="#e76f51" stroke-width="2.5" fill="none" stroke-dasharray="4 3" stroke-linecap="round"/>
    <circle cx="56" cy="70" r="3" fill="#e76f51" opacity=".7"/>
    <path d="M36 54 Q26 54 26 62 Q26 70 36 70" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  K: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="44" y="8" width="11" height="40" rx="5.5" fill="${SKIN}"/>
    <rect x="44" y="8" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="58" y="16" width="11" height="32" rx="5.5" fill="${SKIN}" transform="rotate(20 63 32)"/>
    <rect x="58" y="16" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5" transform="rotate(20 63 20)"/>
    <path d="M38 52 Q28 48 28 58 Q28 68 38 66" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="34" y="44" width="44" height="38" rx="14" fill="${SKIN}"/>
    <rect x="34" y="44" width="44" height="38" rx="14" fill="${SKIN2}" opacity=".1"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  L: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="52" y="8" width="12" height="44" rx="6" fill="${SKIN}"/>
    <rect x="52" y="8" width="12" height="6" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="20" y="48" width="32" height="12" rx="6" fill="${SKIN}"/>
    <rect x="20" y="48" width="6" height="12" rx="4" fill="${NAIL}" opacity=".5"/>
    <rect x="44" y="46" width="30" height="32" rx="12" fill="${SKIN}"/>
    <rect x="44" y="46" width="30" height="32" rx="12" fill="${SKIN2}" opacity=".12"/>
    <rect x="50" y="78" width="18" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  M: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="30" y="42" width="52" height="38" rx="14" fill="${SKIN}"/>
    <rect x="30" y="42" width="52" height="38" rx="14" fill="${SKIN2}" opacity=".12"/>
    <path d="M38 42 L38 32 Q38 26 42 26 Q46 26 46 32 L46 42" fill="${SKIN}"/>
    <path d="M48 42 L48 30 Q48 24 52 24 Q56 24 56 30 L56 42" fill="${SKIN}"/>
    <path d="M58 42 L58 32 Q58 26 62 26 Q66 26 66 32 L66 42" fill="${SKIN}"/>
    <path d="M30 52 Q20 52 20 60 Q20 66 28 64" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".6"/>
    <rect x="44" y="80" width="22" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  N: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="30" y="42" width="52" height="38" rx="14" fill="${SKIN}"/>
    <rect x="30" y="42" width="52" height="38" rx="14" fill="${SKIN2}" opacity=".12"/>
    <path d="M42 42 L42 30 Q42 24 46 24 Q50 24 50 30 L50 42" fill="${SKIN}"/>
    <path d="M52 42 L52 32 Q52 26 56 26 Q60 26 60 32 L60 42" fill="${SKIN}"/>
    <path d="M30 54 Q20 54 20 62 Q20 68 28 66" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".6"/>
    <rect x="44" y="80" width="22" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  O: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <ellipse cx="56" cy="52" rx="28" ry="30" fill="none" stroke="${SKIN}" stroke-width="20"/>
    <ellipse cx="56" cy="52" rx="28" ry="30" fill="none" stroke="${SKIN2}" stroke-width="20" opacity=".08"/>
    <circle cx="56" cy="22" r="5" fill="${NAIL}" opacity=".5"/>
    <circle cx="56" cy="82" r="4.5" fill="${NAIL}" opacity=".4"/>
    <rect x="48" y="86" width="18" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  P: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="34" y="24" width="44" height="38" rx="14" fill="${SKIN}"/>
    <rect x="34" y="24" width="44" height="38" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="50" y="58" width="11" height="38" rx="5.5" fill="${SKIN}"/>
    <rect x="50" y="91" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="64" y="54" width="11" height="30" rx="5.5" fill="${SKIN}" transform="rotate(-15 69 69)"/>
    <path d="M34 36 Q24 36 24 44 Q24 52 34 52" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="44" y="14" width="22" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  Q: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="34" y="24" width="44" height="38" rx="14" fill="${SKIN}"/>
    <rect x="34" y="24" width="44" height="38" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="46" y="58" width="12" height="38" rx="6" fill="${SKIN}"/>
    <rect x="46" y="91" width="12" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="60" y="58" width="10" height="28" rx="5" fill="${SKIN}"/>
    <rect x="44" y="14" width="22" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  R: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="36" y="44" width="44" height="36" rx="14" fill="${SKIN}"/>
    <rect x="36" y="44" width="44" height="36" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="48" y="8" width="11" height="40" rx="5.5" fill="${SKIN}"/>
    <rect x="56" y="10" width="11" height="38" rx="5.5" fill="${SKIN}" transform="rotate(8 61 29)"/>
    <rect x="48" y="8" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="56" y="10" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5" transform="rotate(8 61 14)"/>
    <path d="M55 18 L52 28" stroke="${SKIN2}" stroke-width="1" opacity=".3"/>
    <path d="M36 56 Q26 56 26 64 Q26 70 36 70" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="80" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  S: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="34" y="38" width="44" height="44" rx="14" fill="${SKIN}"/>
    <rect x="34" y="38" width="44" height="44" rx="14" fill="${SKIN2}" opacity=".15"/>
    <rect x="40" y="44" width="10" height="10" rx="5" fill="${SKIN2}" opacity=".22"/>
    <rect x="52" y="44" width="10" height="10" rx="5" fill="${SKIN2}" opacity=".22"/>
    <rect x="64" y="46" width="8" height="8" rx="4" fill="${SKIN2}" opacity=".18"/>
    <path d="M38 52 L38 68 Q38 76 50 76 Q56 76 56 72 L56 52" fill="${SKIN}" stroke="${SKIN2}" stroke-width="1.2" opacity=".7"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  T: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="34" y="40" width="44" height="42" rx="14" fill="${SKIN}"/>
    <rect x="34" y="40" width="44" height="42" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="40" y="46" width="10" height="10" rx="5" fill="${SKIN2}" opacity=".2"/>
    <rect x="54" y="46" width="10" height="10" rx="5" fill="${SKIN2}" opacity=".2"/>
    <ellipse cx="50" cy="42" rx="7" ry="6" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <circle cx="50" cy="40" r="3.5" fill="${NAIL}" opacity=".5"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  U: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="46" y="10" width="11" height="42" rx="5.5" fill="${SKIN}"/>
    <rect x="59" y="10" width="11" height="42" rx="5.5" fill="${SKIN}"/>
    <rect x="46" y="10" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="59" y="10" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="36" y="46" width="44" height="34" rx="14" fill="${SKIN}"/>
    <rect x="36" y="46" width="44" height="34" rx="14" fill="${SKIN2}" opacity=".12"/>
    <path d="M36 56 Q26 56 26 64 Q26 72 36 72" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="80" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  V: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="38" y="8" width="11" height="42" rx="5.5" fill="${SKIN}" transform="rotate(-12 43 29)"/>
    <rect x="64" y="8" width="11" height="42" rx="5.5" fill="${SKIN}" transform="rotate(12 69 29)"/>
    <rect x="38" y="8" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5" transform="rotate(-12 43 11)"/>
    <rect x="64" y="8" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5" transform="rotate(12 69 11)"/>
    <rect x="36" y="44" width="44" height="36" rx="14" fill="${SKIN}"/>
    <rect x="36" y="44" width="44" height="36" rx="14" fill="${SKIN2}" opacity=".12"/>
    <path d="M36 56 Q26 56 26 64 Q26 70 36 70" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="80" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  W: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="30" y="10" width="10" height="40" rx="5" fill="${SKIN}" transform="rotate(-14 35 30)"/>
    <rect x="52" y="6" width="10" height="44" rx="5" fill="${SKIN}"/>
    <rect x="74" y="10" width="10" height="40" rx="5" fill="${SKIN}" transform="rotate(14 79 30)"/>
    <rect x="30" y="10" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5" transform="rotate(-14 35 12)"/>
    <rect x="52" y="6" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="74" y="10" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5" transform="rotate(14 79 12)"/>
    <rect x="34" y="46" width="46" height="34" rx="14" fill="${SKIN}"/>
    <rect x="34" y="46" width="46" height="34" rx="14" fill="${SKIN2}" opacity=".12"/>
    <path d="M34 56 Q24 56 24 64 Q24 72 34 72" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="80" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  X: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN}"/>
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN2}" opacity=".12"/>
    <path d="M52 42 L52 22 Q52 16 56 16 Q60 16 60 22 L60 30 Q60 36 54 38" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <circle cx="54" cy="38" r="3.5" fill="${NAIL}" opacity=".5"/>
    <path d="M36 54 Q26 54 26 62 Q26 70 36 70" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  Y: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="36" y="40" width="44" height="40" rx="14" fill="${SKIN}"/>
    <rect x="36" y="40" width="44" height="40" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="72" y="10" width="10" height="34" rx="5" fill="${SKIN}"/>
    <rect x="72" y="10" width="10" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <rect x="20" y="46" width="20" height="10" rx="5" fill="${SKIN}" transform="rotate(-20 30 51)"/>
    <circle cx="22" cy="42" r="4" fill="${NAIL}" opacity=".45"/>
    <rect x="48" y="80" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,

  Z: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN}"/>
    <rect x="36" y="42" width="44" height="40" rx="14" fill="${SKIN2}" opacity=".12"/>
    <rect x="52" y="8" width="11" height="38" rx="5.5" fill="${SKIN}"/>
    <rect x="52" y="8" width="11" height="5" rx="3" fill="${NAIL}" opacity=".5"/>
    <path d="M36 54 Q26 54 26 62 Q26 70 36 70" fill="${SKIN}" stroke="${SKIN2}" stroke-width=".8"/>
    <path d="M28 18 L48 18 L28 38 L48 38" stroke="#e76f51" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-dasharray="4 3"/>
    <rect x="48" y="82" width="20" height="10" rx="4" fill="${WRIST}"/>
  </svg>`,
}

/* -- Render a single ASL hand sign -- */
export function ASLHandSign({ letter = 'A', size = 80 }) {
  const svg = ASL_HAND_SVGS[letter.toUpperCase()]
  if (!svg) return null
  return (
    <div
      style={{ width: size, height: size, display: 'inline-flex' }}
      dangerouslySetInnerHTML={{ __html: svg }}
    />
  )
}

/* ----------------------------------------------------
   CARTOON CHARACTER with custom hand sign
   ---------------------------------------------------- */
const PALETTES = [
  { shirt: '#2d6a4f', accent: '#40926a', hair: '#3d2c1f' },
  { shirt: '#e76f51', accent: '#f4845f', hair: '#1a1209' },
  { shirt: '#c9a227', accent: '#ddb82f', hair: '#5a3a1a' },
  { shirt: '#3b82f6', accent: '#60a5fa', hair: '#2c1810' },
  { shirt: '#8b5cf6', accent: '#a78bfa', hair: '#0f0a05' },
  { shirt: '#ec4899', accent: '#f472b6', hair: '#4a2c17' },
  { shirt: '#059669', accent: '#34d399', hair: '#1e1208' },
]

const FACES = [
  { eyes: 'round', mouth: 'smile' },
  { eyes: 'happy', mouth: 'grin' },
  { eyes: 'round', mouth: 'open' },
  { eyes: 'wink', mouth: 'smile' },
]

function Face({ variant, size }) {
  return (
    <svg width={size * 0.38} height={size * 0.38} viewBox="0 0 46 46" fill="none">
      <circle cx="23" cy="23" r="22" fill="#fcd7a0"/>
      <circle cx="23" cy="23" r="22" fill="#f5cba0" opacity=".4"/>
      <ellipse cx="12" cy="27" rx="4.5" ry="2.5" fill="#f4a0a0" opacity=".35"/>
      <ellipse cx="34" cy="27" rx="4.5" ry="2.5" fill="#f4a0a0" opacity=".35"/>
      {variant.eyes === 'round' && <>
        <circle cx="16" cy="20" r="3.2" fill="#1e293b"/>
        <circle cx="30" cy="20" r="3.2" fill="#1e293b"/>
        <circle cx="17.2" cy="18.8" r="1.2" fill="#fff"/>
        <circle cx="31.2" cy="18.8" r="1.2" fill="#fff"/>
      </>}
      {variant.eyes === 'happy' && <>
        <path d="M12 20 Q16 16 20 20" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
        <path d="M26 20 Q30 16 34 20" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      </>}
      {variant.eyes === 'wink' && <>
        <circle cx="16" cy="20" r="3.2" fill="#1e293b"/>
        <circle cx="17.2" cy="18.8" r="1.2" fill="#fff"/>
        <path d="M26 20 Q30 16 34 20" stroke="#1e293b" strokeWidth="2.5" fill="none" strokeLinecap="round"/>
      </>}
      {variant.mouth === 'smile' &&
        <path d="M16 29 Q23 36 30 29" stroke="#c8956c" strokeWidth="2" fill="none" strokeLinecap="round"/>}
      {variant.mouth === 'grin' &&
        <path d="M15 28 Q23 37 31 28" stroke="#c8956c" strokeWidth="2" fill="#fff" strokeLinecap="round"/>}
      {variant.mouth === 'open' &&
        <ellipse cx="23" cy="31" rx="5" ry="4" fill="#c8956c" opacity=".7"/>}
    </svg>
  )
}

export function ASLCartoonFigure({ letter = 'A', size = 120, animated = true }) {
  const p = PALETTES[letter.charCodeAt(0) % PALETTES.length]
  const f = FACES[letter.charCodeAt(0) % FACES.length]

  return (
    <motion.div
      style={{ width: size, display: 'flex', flexDirection: 'column', alignItems: 'center' }}
      animate={animated ? { y: [0, -6, 0] } : {}}
      transition={animated ? { duration: 3, repeat: Infinity, ease: 'easeInOut',
        delay: (letter.charCodeAt(0) % 5) * 0.4 } : {}}
    >
      {/* Hair + Head */}
      <div style={{ position: 'relative', zIndex: 2 }}>
        <div style={{
          position: 'absolute', top: -4, left: '50%', transform: 'translateX(-50%)',
          width: size * 0.42, height: size * 0.22, borderRadius: '50% 50% 0 0',
          background: p.hair,
        }}/>
        <Face variant={f} size={size}/>
      </div>

      {/* Body */}
      <div style={{
        width: size * 0.52, marginTop: -2,
        background: `linear-gradient(180deg, ${p.shirt}, ${p.accent})`,
        borderRadius: `${size * 0.06}px ${size * 0.06}px ${size * 0.14}px ${size * 0.14}px`,
        padding: `${size * 0.04}px ${size * 0.06}px ${size * 0.08}px`,
        display: 'flex', flexDirection: 'column', alignItems: 'center',
        gap: size * 0.02,
        boxShadow: `0 ${size * 0.04}px ${size * 0.14}px ${p.shirt}40`,
      }}>
        <div style={{
          width: size * 0.16, height: size * 0.03, borderRadius: 50,
          background: 'rgba(255,255,255,0.25)', marginTop: size * 0.01,
        }}/>
        <motion.div
          animate={animated ? { rotate: [0, -5, 5, 0] } : {}}
          transition={animated ? { duration: 2.5, repeat: Infinity, ease: 'easeInOut' } : {}}
          style={{ filter: `drop-shadow(0 2px 8px ${p.shirt}60)` }}
        >
          <ASLHandSign letter={letter} size={size * 0.42}/>
        </motion.div>
        <div style={{
          fontFamily: 'var(--mono)', fontSize: size * 0.1, color: '#fff',
          fontWeight: 700, letterSpacing: 1, opacity: 0.9,
        }}>
          {letter.toUpperCase()}
        </div>
      </div>
    </motion.div>
  )
}

export function ASLCharacterRow({ letters = ['H','E','L','L','O'], size = 80 }) {
  return (
    <div style={{ display: 'flex', gap: 12, alignItems: 'flex-end', justifyContent: 'center', flexWrap: 'wrap' }}>
      {letters.map((l, i) => (
        <ASLCartoonFigure key={`${l}-${i}`} letter={l} size={size} animated/>
      ))}
    </div>
  )
}

export const ASL_SIGNS = ASL_HAND_SVGS
export const ASL_EMOJI = Object.fromEntries(
  Object.keys(ASL_HAND_SVGS).map(k => [k, String.fromCodePoint(0x1F91F)])
)
