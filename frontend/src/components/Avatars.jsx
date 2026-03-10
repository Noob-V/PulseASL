// 10 polished cartoon avatar options -- diverse characters
// Each avatar is a detailed inline SVG with warm, modern styling

export const AVATARS = [
  {
    id: 1, name: 'Alex',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a1bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#2d6a4f"/><stop offset="100%" stop-color="#40926a"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a1bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#1b4332"/>
      <circle cx="60" cy="52" r="26" fill="#f5d6b8"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#f5d6b8"/>
      <path d="M38 42 Q42 22 60 24 Q78 22 82 42 L80 46 Q76 26 60 28 Q44 26 40 46Z" fill="#4a3728"/>
      <path d="M38 42 Q36 50 38 54" stroke="#4a3728" stroke-width="3" fill="none"/>
      <path d="M82 42 Q84 50 82 54" stroke="#4a3728" stroke-width="3" fill="none"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#1e3a5f"/>
      <circle cx="72" cy="50" r="2.5" fill="#1e3a5f"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 41 54 43" stroke="#4a3728" stroke-width="1.5" fill="none"/>
      <path d="M66 43 Q71 41 76 44" stroke="#4a3728" stroke-width="1.5" fill="none"/>
      <path d="M53 63 Q60 69 67 63" stroke="#c8956c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.35"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.35"/>
      <circle cx="60" cy="56" r="1.5" fill="#e8b89a"/>
    </svg>`
  },
  {
    id: 2, name: 'Mia',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a2bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e76f51"/><stop offset="100%" stop-color="#f4a261"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a2bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#c44536"/>
      <circle cx="60" cy="52" r="26" fill="#fde68a"/>
      <path d="M32 38 Q34 14 60 16 Q86 14 88 38 Q90 52 85 60 L82 48 Q78 20 60 22 Q42 20 38 48 L35 60 Q30 52 32 38Z" fill="#c9890a"/>
      <path d="M32 38 Q28 52 32 65" stroke="#c9890a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M88 38 Q92 52 88 65" stroke="#c9890a" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#fde68a"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#2d6a4f"/>
      <circle cx="72" cy="50" r="2.5" fill="#2d6a4f"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 41 54 43" stroke="#c9890a" stroke-width="1.5" fill="none"/>
      <path d="M66 43 Q71 41 76 44" stroke="#c9890a" stroke-width="1.5" fill="none"/>
      <path d="M53 62 Q60 70 67 62" stroke="#c8956c" stroke-width="2" fill="#f9c7c7" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.4"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.4"/>
    </svg>`
  },
  {
    id: 3, name: 'Jake',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a3bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1b4332"/><stop offset="100%" stop-color="#2d6a4f"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a3bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#14532d"/>
      <circle cx="60" cy="52" r="26" fill="#d4a574"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#d4a574"/>
      <rect x="38" y="28" width="44" height="16" rx="8" fill="#1c1917"/>
      <path d="M38 36 Q38 28 42 28 L78 28 Q82 28 82 36 Q82 42 80 44 L40 44 Q38 42 38 36Z" fill="#1c1917"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#065f46"/>
      <circle cx="72" cy="50" r="2.5" fill="#065f46"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 42 54 44" stroke="#1c1917" stroke-width="1.8" fill="none"/>
      <path d="M66 44 Q71 42 76 44" stroke="#1c1917" stroke-width="1.8" fill="none"/>
      <path d="M52 63 Q60 69 68 63" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#e8a87c" opacity="0.4"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#e8a87c" opacity="0.4"/>
    </svg>`
  },
  {
    id: 4, name: 'Zoe',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a4bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#c9a227"/><stop offset="100%" stop-color="#f4d03f"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a4bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#a38420"/>
      <circle cx="60" cy="52" r="26" fill="#fecaca"/>
      <path d="M32 36 Q34 10 60 12 Q86 10 88 36 Q90 48 86 56 L84 44 Q80 16 60 18 Q40 16 36 44 L34 56 Q30 48 32 36Z" fill="#b91c1c"/>
      <path d="M34 56 Q30 62 34 72" stroke="#b91c1c" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M86 56 Q90 62 86 72" stroke="#b91c1c" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#fecaca"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#c2410c"/>
      <circle cx="72" cy="50" r="2.5" fill="#c2410c"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 42 54 44" stroke="#b91c1c" stroke-width="1.3" fill="none"/>
      <path d="M66 44 Q71 42 76 44" stroke="#b91c1c" stroke-width="1.3" fill="none"/>
      <path d="M53 62 Q60 68 67 62" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="56" r="1.5" fill="#e8a89a"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#fca5a5" opacity="0.5"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#fca5a5" opacity="0.5"/>
    </svg>`
  },
  {
    id: 5, name: 'Sam',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a5bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#4338ca"/><stop offset="100%" stop-color="#6366f1"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a5bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#3730a3"/>
      <circle cx="60" cy="52" r="26" fill="#edc28e"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#edc28e"/>
      <ellipse cx="60" cy="34" rx="24" ry="14" fill="#78350f"/>
      <path d="M36 34 Q38 28 46 30" stroke="#78350f" stroke-width="4" fill="none"/>
      <path d="M84 34 Q82 28 74 30" stroke="#78350f" stroke-width="4" fill="none"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#3730a3"/>
      <circle cx="72" cy="50" r="2.5" fill="#3730a3"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 42 54 44" stroke="#78350f" stroke-width="1.5" fill="none"/>
      <path d="M66 44 Q71 42 76 44" stroke="#78350f" stroke-width="1.5" fill="none"/>
      <path d="M52 63 Q60 69 68 63" stroke="#92400e" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.3"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.3"/>
    </svg>`
  },
  {
    id: 6, name: 'Luna',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a6bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#a855f7"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a6bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#581c87"/>
      <circle cx="60" cy="52" r="26" fill="#f5d6b8"/>
      <path d="M30 38 Q32 12 60 14 Q88 12 90 38" fill="#1a1523"/>
      <path d="M30 38 Q26 52 28 68" stroke="#1a1523" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M90 38 Q94 52 92 68" stroke="#1a1523" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#f5d6b8"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#5b21b6"/>
      <circle cx="72" cy="50" r="2.5" fill="#5b21b6"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 41 54 43" stroke="#1a1523" stroke-width="1.3" fill="none"/>
      <path d="M66 43 Q71 41 76 44" stroke="#1a1523" stroke-width="1.3" fill="none"/>
      <path d="M53 62 Q60 68 67 62" stroke="#c8956c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.4"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.4"/>
      <circle cx="42" cy="28" r="2" fill="#fbbf24"/>
      <circle cx="78" cy="24" r="1.5" fill="#fbbf24"/>
    </svg>`
  },
  {
    id: 7, name: 'Rio',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a7bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0369a1"/><stop offset="100%" stop-color="#0ea5e9"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a7bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#0c4a6e"/>
      <circle cx="60" cy="52" r="26" fill="#8b6914"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#8b6914"/>
      <path d="M36 36 Q38 24 60 24 Q82 24 84 36" stroke="#1c1917" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M36 34 Q34 28 40 30" stroke="#1c1917" stroke-width="3" fill="none"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#0c4a6e"/>
      <circle cx="72" cy="50" r="2.5" fill="#0c4a6e"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 42 54 44" stroke="#1c1917" stroke-width="1.5" fill="none"/>
      <path d="M66 44 Q71 42 76 44" stroke="#1c1917" stroke-width="1.5" fill="none"/>
      <path d="M52 63 Q60 70 68 63" stroke="#654b12" stroke-width="2" fill="#f9c7c7" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#d4956c" opacity="0.4"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#d4956c" opacity="0.4"/>
    </svg>`
  },
  {
    id: 8, name: 'Aria',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a8bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#14b8a6"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a8bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#115e59"/>
      <circle cx="60" cy="52" r="26" fill="#f5d6b8"/>
      <path d="M32 34 Q34 10 60 12 Q86 10 88 34 Q90 46 86 52 L84 42 Q80 16 60 18 Q40 16 36 42 L34 52 Q30 46 32 34Z" fill="#404040"/>
      <path d="M34 52 Q30 58 33 68" stroke="#404040" stroke-width="4" fill="none" stroke-linecap="round"/>
      <path d="M86 52 Q90 58 87 68" stroke="#404040" stroke-width="4" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#f5d6b8"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#0f766e"/>
      <circle cx="72" cy="50" r="2.5" fill="#0f766e"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 42 54 44" stroke="#404040" stroke-width="1.3" fill="none"/>
      <path d="M66 44 Q71 42 76 44" stroke="#404040" stroke-width="1.3" fill="none"/>
      <path d="M53 62 Q60 68 67 62" stroke="#c8956c" stroke-width="2" fill="none" stroke-linecap="round"/>
      <circle cx="60" cy="56" r="1.5" fill="#e8b89a"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.4"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.4"/>
    </svg>`
  },
  {
    id: 9, name: 'Finn',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a9bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#be123c"/><stop offset="100%" stop-color="#f43f5e"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a9bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#9f1239"/>
      <circle cx="60" cy="52" r="26" fill="#f5d6b8"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#f5d6b8"/>
      <rect x="36" y="26" width="48" height="16" rx="8" fill="#7c2d12"/>
      <path d="M42 30 Q46 24 54 28" stroke="#7c2d12" stroke-width="3" fill="none"/>
      <path d="M66 28 Q74 24 78 30" stroke="#7c2d12" stroke-width="3" fill="none"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#9f1239"/>
      <circle cx="72" cy="50" r="2.5" fill="#9f1239"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 42 54 44" stroke="#7c2d12" stroke-width="1.5" fill="none"/>
      <path d="M66 44 Q71 42 76 44" stroke="#7c2d12" stroke-width="1.5" fill="none"/>
      <path d="M52 63 Q60 69 68 63" stroke="#b45309" stroke-width="2" fill="none" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.35"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#f4a0a0" opacity="0.35"/>
    </svg>`
  },
  {
    id: 10, name: 'Nova',
    svg: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
      <defs><linearGradient id="a10bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#7e22ce"/><stop offset="100%" stop-color="#c084fc"/></linearGradient></defs>
      <circle cx="60" cy="60" r="58" fill="url(#a10bg)"/>
      <ellipse cx="60" cy="96" rx="26" ry="18" fill="#581c87"/>
      <circle cx="60" cy="52" r="26" fill="#fecaca"/>
      <path d="M32 36 Q34 8 60 10 Q86 8 88 36" fill="#1e1b4b"/>
      <path d="M32 36 Q28 50 30 66" stroke="#1e1b4b" stroke-width="5" fill="none" stroke-linecap="round"/>
      <path d="M88 36 Q92 50 90 66" stroke="#1e1b4b" stroke-width="5" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="56" rx="22" ry="20" fill="#fecaca"/>
      <ellipse cx="49" cy="50" rx="4" ry="4.5" fill="white"/>
      <ellipse cx="71" cy="50" rx="4" ry="4.5" fill="white"/>
      <circle cx="50" cy="50" r="2.5" fill="#4c1d95"/>
      <circle cx="72" cy="50" r="2.5" fill="#4c1d95"/>
      <circle cx="51" cy="49" r="0.8" fill="white"/>
      <circle cx="73" cy="49" r="0.8" fill="white"/>
      <path d="M44 44 Q49 41 54 43" stroke="#1e1b4b" stroke-width="1.3" fill="none"/>
      <path d="M66 43 Q71 41 76 44" stroke="#1e1b4b" stroke-width="1.3" fill="none"/>
      <path d="M53 62 Q60 68 67 62" stroke="#9f1239" stroke-width="2" fill="#f9c7c7" stroke-linecap="round"/>
      <ellipse cx="47" cy="58" rx="5" ry="3" fill="#fca5a5" opacity="0.5"/>
      <ellipse cx="73" cy="58" rx="5" ry="3" fill="#fca5a5" opacity="0.5"/>
      <circle cx="38" cy="22" r="2" fill="#fbbf24"/>
      <circle cx="82" cy="18" r="1.5" fill="#fbbf24"/>
      <circle cx="75" cy="26" r="1" fill="#fbbf24"/>
    </svg>`
  },
]

export function AvatarSVG({ avatarId, size = 60, style = {} }) {
  const avatar = AVATARS.find(a => a.id === Number(avatarId)) || AVATARS[0]
  return (
    <div style={{ width: size, height: size, borderRadius: '50%', overflow: 'hidden',
                  border: '2px solid rgba(45,106,79,0.3)', ...style }}
         dangerouslySetInnerHTML={{ __html: avatar.svg }} />
  )
}
