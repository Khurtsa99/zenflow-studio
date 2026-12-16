// Ангийн төрлийн дүрслэл (зураг оруулаагүй үед харагдана)
export default function PoseArt({ pose = 'seated', color = '#0E1B33', className = '' }) {
  const art = {
    seated: (
      <>
        <circle cx="200" cy="92" r="24" fill={color} stroke="none" />
        <path d="M200 128 L200 192" />
        <path d="M200 146 L166 182 L156 208" />
        <path d="M200 146 L234 182 L244 208" />
        <path d="M136 218 Q200 176 264 218 Q200 240 136 218 Z" fill={color} fillOpacity=".18" />
      </>
    ),
    warrior: (
      <>
        <circle cx="200" cy="66" r="24" fill={color} stroke="none" />
        <path d="M200 100 L200 170" />
        <path d="M122 118 L278 118" />
        <path d="M200 170 L264 206 L270 254" />
        <path d="M200 170 L132 254" />
      </>
    ),
    plank: (
      <>
        <circle cx="106" cy="158" r="22" fill={color} stroke="none" />
        <path d="M135 172 L300 205" />
        <path d="M168 180 L168 252" />
        <path d="M300 205 L324 252" />
      </>
    ),
    jump: (
      <>
        <circle cx="200" cy="58" r="24" fill={color} stroke="none" />
        <path d="M200 92 L200 160" />
        <path d="M200 108 L152 50" />
        <path d="M200 108 L248 50" />
        <path d="M200 160 L160 238" />
        <path d="M200 160 L240 238" />
      </>
    ),
    barbell: (
      <>
        <circle cx="200" cy="112" r="22" fill={color} stroke="none" />
        <path d="M70 52 L330 52" />
        <path d="M92 22 L92 82" />
        <path d="M120 32 L120 72" />
        <path d="M308 22 L308 82" />
        <path d="M280 32 L280 72" />
        <path d="M200 144 L200 196" />
        <path d="M200 150 L158 58" />
        <path d="M200 150 L242 58" />
        <path d="M200 196 L166 254" />
        <path d="M200 196 L234 254" />
      </>
    ),
    kettlebell: (
      <>
        <circle cx="200" cy="178" r="62" fill={color} stroke="none" />
        <path d="M158 132 Q154 52 200 52 Q246 52 242 132" />
        <path d="M176 180 Q200 160 224 180" stroke="#fff" strokeOpacity=".35" strokeWidth="10" />
      </>
    ),
    rope: (
      <>
        <circle cx="200" cy="60" r="22" fill={color} stroke="none" />
        <path d="M200 94 L200 164" />
        <path d="M200 110 L150 152" />
        <path d="M200 110 L250 152" />
        <path d="M200 164 L178 232" />
        <path d="M200 164 L222 232" />
        <path d="M150 152 C40 130 50 290 200 272 C350 290 360 130 250 152" strokeWidth="6" />
      </>
    ),
    glove: (
      <>
        <path d="M148 96 Q148 44 208 44 Q272 44 272 112 L272 168 Q272 206 238 212 L238 252 L160 252 L160 206 Q126 188 138 130 Z" fill={color} stroke="none" />
        <path d="M160 226 L238 226" stroke="#fff" strokeOpacity=".5" strokeWidth="8" />
        <path d="M196 70 Q236 70 236 108" stroke="#fff" strokeOpacity=".35" strokeWidth="8" />
      </>
    ),
    bridge: (
      <>
        <circle cx="100" cy="206" r="20" fill={color} stroke="none" />
        <path d="M124 212 Q210 70 296 212" />
        <path d="M296 212 L296 254" />
        <path d="M124 216 L124 254" />
      </>
    ),
    legraise: (
      <>
        <circle cx="94" cy="234" r="22" fill={color} stroke="none" />
        <path d="M122 249 L250 249" />
        <path d="M250 249 L292 138" />
        <path d="M250 249 L338 196" />
      </>
    ),
  }
  return (
    <svg viewBox="0 0 400 300" className={className} aria-hidden="true">
      <line x1="60" y1="262" x2="340" y2="262" stroke={color} strokeOpacity=".25" strokeWidth="6" strokeLinecap="round" />
      <g stroke={color} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" fill="none">
        {art[pose] ?? art.seated}
      </g>
    </svg>
  )
}
