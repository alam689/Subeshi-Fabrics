import { useId, type ReactElement } from 'react'
import type { Pattern, Shape } from '@sf/shared'

/**
 * Product artwork drawn in SVG: a garment or fabric silhouette filled with a woven pattern in the
 * variant's colour. It stands in for product photos until the shop has its own.
 */

function luminance(hex: string): number {
  const n = parseInt(hex.slice(1), 16)
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

/** Darken or lighten a hex colour by `amt` (-1..1). */
export function shade(hex: string, amt: number): string {
  const n = parseInt(hex.slice(1), 16)
  const f = (c: number) => Math.round(amt < 0 ? c * (1 + amt) : c + (255 - c) * amt)
  const r = f((n >> 16) & 255)
  const g = f((n >> 8) & 255)
  const b = f(n & 255)
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`
}

/** Keep motifs visible: a light accent on a light base becomes wine. */
function motifColor(base: string, accent: string): string {
  const a = luminance(accent)
  const b = luminance(base)
  return Math.abs(a - b) < 0.18 ? (b > 0.5 ? '#8b2c55' : '#f5ead0') : accent
}

function PatternTile({ id, pattern, base, motif }: { id: string; pattern: Pattern; base: string; motif: string }) {
  const s = 24
  let body: ReactElement | null = null
  switch (pattern) {
    case 'stripe':
      body = (
        <>
          <rect x="0" width="4" height={s} fill={motif} opacity="0.85" />
          <rect x="12" width="1.5" height={s} fill={motif} opacity="0.6" />
        </>
      )
      break
    case 'check':
      body = (
        <>
          <rect x="0" y="0" width={s} height="8" fill={motif} opacity="0.35" />
          <rect x="0" y="0" width="8" height={s} fill={motif} opacity="0.35" />
        </>
      )
      break
    case 'dots':
      body = (
        <>
          <circle cx="6" cy="6" r="2" fill={motif} />
          <circle cx="18" cy="18" r="2" fill={motif} />
        </>
      )
      break
    case 'floral':
      body = (
        <g fill={motif}>
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx={12 + 3.6 * Math.cos((a * Math.PI) / 180)} cy={12 + 3.6 * Math.sin((a * Math.PI) / 180)} r="2.6" opacity="0.9" />
          ))}
          <circle cx="12" cy="12" r="1.6" fill={base} />
          <circle cx="1" cy="1" r="1.2" opacity="0.6" />
          <circle cx="23" cy="23" r="1.2" opacity="0.6" />
        </g>
      )
      break
    case 'paisley':
      body = <path d="M8 18 C2 14 4 4 12 5 C18 6 19 13 14 15 C11 16 10 13 12 12" fill="none" stroke={motif} strokeWidth="1.6" />
      break
    case 'jamdani':
      body = (
        <g fill={motif}>
          <path d="M12 4 L16 10 L12 16 L8 10 Z" opacity="0.9" />
          <circle cx="12" cy="20.5" r="1.1" />
          <circle cx="2" cy="10" r="1" />
          <circle cx="22" cy="10" r="1" />
        </g>
      )
      break
    case 'block':
      body = (
        <g fill="none" stroke={motif} strokeWidth="1.4">
          <rect x="4" y="4" width="16" height="16" opacity="0.8" />
          <circle cx="12" cy="12" r="3.5" fill={motif} opacity="0.7" />
        </g>
      )
      break
    case 'lace':
      body = (
        <g stroke={motif} strokeWidth="0.8" fill="none" opacity="0.8">
          <path d={`M0 0 L${s} ${s} M${s} 0 L0 ${s}`} />
          <circle cx="12" cy="12" r="3" />
          <circle cx="0" cy="12" r="2" />
          <circle cx="24" cy="12" r="2" />
        </g>
      )
      break
    case 'zari':
      body = (
        <g>
          <path d={`M0 ${s} L${s} 0`} stroke={motif} strokeWidth="1" opacity="0.7" />
          <circle cx="6" cy="6" r="1.3" fill={motif} />
          <circle cx="18" cy="18" r="1.3" fill={motif} />
        </g>
      )
      break
    case 'solid':
      body = <path d={`M0 6 H${s} M0 18 H${s}`} stroke={luminance(base) > 0.5 ? '#000' : '#fff'} strokeWidth="0.5" opacity="0.06" />
      break
  }
  return (
    <pattern id={id} width={s} height={s} patternUnits="userSpaceOnUse">
      <rect width={s} height={s} fill={base} />
      {body}
    </pattern>
  )
}

function scallopStrip(y: number): string {
  let d = `M16 ${y} L184 ${y} L184 ${y + 34} `
  for (let x = 184; x > 16; x -= 21) d += `A10.5 10.5 0 0 1 ${x - 21} ${y + 34} `
  return d + 'Z'
}

export function Art({
  shape,
  pattern,
  color,
  accent,
  className = '',
  title,
}: {
  shape: Shape
  pattern: Pattern
  color: string
  accent: string
  className?: string
  title?: string
}) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, '')
  const motif = motifColor(color, accent)
  const fill = `url(#p${uid})`
  const edge = shade(color, -0.35)
  const sw = { stroke: edge, strokeWidth: 1.5, strokeLinejoin: 'round' as const }
  const gold = motif

  let art: ReactElement
  switch (shape) {
    case 'kameez':
    case 'kurti': {
      const body =
        shape === 'kameez'
          ? 'M78 28 Q100 46 122 28 L150 36 L178 94 L160 104 L144 72 L146 206 Q100 216 54 206 L56 72 L40 104 L22 94 L50 36 Z'
          : 'M78 28 Q100 46 122 28 L150 36 L176 98 L158 106 L146 76 L162 208 Q100 222 38 208 L54 76 L42 106 L24 98 L50 36 Z'
      art = (
        <>
          <path d={body} fill={fill} {...sw} />
          <path d="M78 28 Q100 46 122 28" fill="none" stroke={gold} strokeWidth="5" />
          <path d="M92 40 L100 76 L108 40" fill="none" stroke={gold} strokeWidth="2" />
          {shape === 'kameez' ? (
            <path d="M52 38 Q86 118 152 206 L164 196 Q104 116 66 32 Z" fill={shade(color, 0.25)} opacity="0.85" {...sw} />
          ) : (
            <path d="M42 196 Q100 212 158 196" fill="none" stroke={gold} strokeWidth="6" />
          )}
          <path d={shape === 'kameez' ? 'M56 200 Q100 210 146 200' : 'M40 204 Q100 218 160 204'} fill="none" stroke={gold} strokeWidth="3" />
        </>
      )
      break
    }
    case 'gown':
      art = (
        <>
          <path d="M66 92 Q100 102 134 92 L184 218 Q100 236 16 218 Z" fill={fill} {...sw} />
          <path d="M82 22 Q100 36 118 22 L132 30 L136 94 Q100 102 64 94 L68 30 Z" fill={fill} {...sw} />
          <path d="M64 92 Q100 102 136 92" fill="none" stroke={gold} strokeWidth="6" />
          <path d="M82 22 Q100 36 118 22" fill="none" stroke={gold} strokeWidth="3" />
          <path d="M100 100 L70 222 M100 100 L130 222" stroke={edge} strokeWidth="1" opacity="0.35" />
          <path d="M20 214 Q100 232 180 214" fill="none" stroke={gold} strokeWidth="4" />
        </>
      )
      break
    case 'lehenga':
      art = (
        <>
          <path d="M66 84 L134 84 L182 218 Q100 234 18 218 Z" fill={fill} {...sw} />
          <path d="M18 206 Q100 222 182 206 L182 218 Q100 234 18 218 Z" fill={gold} opacity="0.9" />
          <path d="M80 22 Q100 36 120 22 L136 30 L138 70 L62 70 L64 30 Z" fill={fill} {...sw} />
          <path d="M62 66 L138 66" stroke={gold} strokeWidth="4" />
          <path d="M136 30 Q170 110 120 230 L108 226 Q150 120 126 34 Z" fill={shade(color, 0.35)} opacity="0.75" {...sw} />
        </>
      )
      break
    case 'saree':
      art = (
        <>
          <rect x="34" y="46" width="132" height="158" rx="6" fill={fill} {...sw} />
          <rect x="34" y="186" width="132" height="14" fill={gold} opacity="0.95" />
          <rect x="34" y="180" width="132" height="3" fill={gold} opacity="0.7" />
          <path d="M34 46 L166 46 L166 100 Q112 126 34 86 Z" fill={fill} {...sw} />
          <path d="M34 86 Q112 126 166 100" fill="none" stroke={gold} strokeWidth="7" />
          <path d="M34 78 Q112 118 166 92" fill="none" stroke={gold} strokeWidth="2" />
          {Array.from({ length: 16 }, (_, i) => (
            <line key={i} x1={38 + i * 8} y1="204" x2={38 + i * 8} y2="214" stroke={gold} strokeWidth="1.5" />
          ))}
        </>
      )
      break
    case 'bolt':
      art = (
        <>
          <path d="M48 62 L152 62 L152 200 Q126 212 100 200 Q74 188 48 204 Z" fill={fill} {...sw} />
          <rect x="38" y="30" width="124" height="40" fill={fill} {...sw} />
          <rect x="38" y="30" width="124" height="40" fill="#000" opacity="0.08" />
          <ellipse cx="38" cy="50" rx="9" ry="20" fill={shade(color, -0.2)} {...sw} />
          <ellipse cx="38" cy="50" rx="3" ry="7" fill="#d9c4a0" />
          <ellipse cx="162" cy="50" rx="9" ry="20" fill={shade(color, -0.1)} {...sw} />
        </>
      )
      break
    case 'than':
      art = (
        <>
          {[
            [30, 152, 140],
            [38, 102, 124],
            [46, 52, 108],
          ].map(([x, y, w]) => (
            <g key={y}>
              <rect x={x} y={y} width={w} height="50" rx="8" fill={fill} {...sw} />
              <rect x={x} y={y} width="16" height="50" rx="8" fill="#000" opacity="0.14" />
              <path d={`M${x + 20} ${y + 25} H${x + w - 8}`} stroke={edge} strokeWidth="1" opacity="0.3" />
            </g>
          ))}
        </>
      )
      break
    case 'lace':
      art = (
        <>
          {[52, 136].map((y) => (
            <g key={y}>
              <path d={scallopStrip(y)} fill={fill} {...sw} />
              <path d={`M16 ${y + 8} H184`} stroke={gold} strokeWidth="2" />
              {Array.from({ length: 8 }, (_, i) => (
                <circle key={i} cx={26.5 + i * 21} cy={y + 30} r="4" fill="#fbf7f1" opacity="0.85" />
              ))}
            </g>
          ))}
        </>
      )
      break
    case 'spool':
      art = (
        <>
          <rect x="70" y="52" width="60" height="136" fill={fill} {...sw} />
          {Array.from({ length: 16 }, (_, i) => (
            <line key={i} x1="70" y1={58 + i * 8.2} x2="130" y2={58 + i * 8.2} stroke={edge} strokeWidth="0.8" opacity="0.35" />
          ))}
          <rect x="58" y="38" width="84" height="16" rx="5" fill="#c9a87a" stroke="#8a6a44" />
          <rect x="58" y="186" width="84" height="16" rx="5" fill="#c9a87a" stroke="#8a6a44" />
          <path d="M130 120 Q160 130 150 170 Q144 196 170 214" fill="none" stroke={color === '#ffffff' ? '#bbb' : color} strokeWidth="2" />
        </>
      )
      break
    case 'buttons':
      art = (
        <>
          {[
            [70, 80, 30],
            [134, 92, 24],
            [86, 158, 26],
            [146, 160, 20],
          ].map(([cx, cy, r]) => (
            <g key={cx}>
              <circle cx={cx} cy={cy} r={r} fill={color} stroke={gold} strokeWidth="4" />
              <circle cx={cx} cy={cy} r={r * 0.6} fill="none" stroke={edge} strokeWidth="1" opacity="0.5" />
              {[
                [-1, -1],
                [1, -1],
                [-1, 1],
                [1, 1],
              ].map(([dx, dy]) => (
                <circle key={`${dx}${dy}`} cx={cx + dx * r * 0.22} cy={cy + dy * r * 0.22} r={r * 0.09} fill={edge} />
              ))}
            </g>
          ))}
        </>
      )
      break
    case 'scissors':
      art = (
        <>
          <path d="M80 158 L128 28 L136 32 L94 162 Z" fill="#c4c8cf" stroke="#7b8088" />
          <path d="M120 158 L72 28 L64 32 L106 162 Z" fill="#d7dade" stroke="#7b8088" />
          <circle cx="100" cy="116" r="5" fill="#5b6068" />
          <circle cx="76" cy="184" r="22" fill="none" stroke={color} strokeWidth="11" />
          <circle cx="124" cy="184" r="22" fill="none" stroke={color} strokeWidth="11" />
        </>
      )
      break
    case 'tape':
      art = (
        <>
          <path d="M100 160 L190 160 L190 188 L100 188 Z" fill={fill} {...sw} />
          {Array.from({ length: 11 }, (_, i) => (
            <line key={i} x1={104 + i * 8} y1="160" x2={104 + i * 8} y2={i % 2 ? 168 : 174} stroke={motif} strokeWidth="1.5" />
          ))}
          <circle cx="92" cy="112" r="62" fill={shade(color, -0.15)} {...sw} />
          <circle cx="92" cy="112" r="48" fill={fill} opacity="0.9" />
          <circle cx="92" cy="112" r="14" fill={gold} />
        </>
      )
      break
    case 'hijab':
      art = (
        <>
          <path d="M100 26 C152 26 170 68 168 110 C166 150 150 172 178 214 L22 214 C50 172 34 150 32 110 C30 68 48 26 100 26 Z" fill={fill} {...sw} />
          <ellipse cx="100" cy="104" rx="30" ry="40" fill="#f3e3d3" />
          <path d="M70 104 C70 70 130 70 130 104" fill="none" stroke={edge} strokeWidth="1.5" opacity="0.5" />
          <path d="M60 150 Q100 176 140 150" fill="none" stroke={edge} strokeWidth="1.5" opacity="0.35" />
          <path d="M44 186 Q100 206 156 186" fill="none" stroke={edge} strokeWidth="1.5" opacity="0.3" />
        </>
      )
      break
    case 'bag':
      art = (
        <>
          <path d="M70 96 C70 36 130 36 130 96" fill="none" stroke={edge} strokeWidth="8" />
          <rect x="38" y="90" width="124" height="112" rx="16" fill={fill} {...sw} />
          <path d="M38 106 Q100 150 162 106 L162 104 Q162 90 148 90 L52 90 Q38 90 38 104 Z" fill={shade(color, -0.12)} {...sw} />
          <circle cx="100" cy="126" r="7" fill={gold} stroke={edge} />
        </>
      )
      break
    case 'jewelry': {
      const beads = Array.from({ length: 13 }, (_, i) => {
        const a = Math.PI * (0.12 + (0.76 * i) / 12)
        return [100 - 70 * Math.cos(a), 50 + 80 * Math.sin(a)]
      })
      art = (
        <>
          <path d="M30 50 Q100 190 170 50" fill="none" stroke={color} strokeWidth="3" />
          {beads.map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="8" fill={color} stroke={shade(color, -0.3)} />
              <circle cx={x} cy={y} r="3.2" fill={accent} />
            </g>
          ))}
          <path d="M100 136 L118 160 L100 194 L82 160 Z" fill={color} stroke={shade(color, -0.3)} />
          <circle cx="100" cy="164" r="7" fill={accent} />
          <circle cx="40" cy="186" r="9" fill={color} />
          <circle cx="40" cy="206" r="6" fill={accent} />
          <circle cx="160" cy="186" r="9" fill={color} />
          <circle cx="160" cy="206" r="6" fill={accent} />
        </>
      )
      break
    }
    case 'bangles':
      art = (
        <>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <ellipse cx="100" cy={84 + i * 22} rx="66" ry="24" fill="none" stroke={shade(color, -0.25)} strokeWidth="13" />
              <ellipse cx="100" cy={84 + i * 22} rx="66" ry="24" fill="none" stroke={color} strokeWidth="9" />
              <ellipse cx="100" cy={84 + i * 22} rx="66" ry="24" fill="none" stroke={gold} strokeWidth="2" strokeDasharray="2 7" />
            </g>
          ))}
        </>
      )
      break
  }

  return (
    <svg viewBox="0 0 200 240" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <PatternTile id={`p${uid}`} pattern={pattern} base={color} motif={motif} />
      </defs>
      <ellipse cx="100" cy="226" rx="78" ry="8" fill="#000" opacity="0.07" />
      {art}
    </svg>
  )
}
