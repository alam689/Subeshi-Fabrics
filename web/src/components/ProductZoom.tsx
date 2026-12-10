import { useEffect, useRef, useState, type PointerEvent as RPointerEvent, type ReactNode } from 'react'
import { COLORS, type Art as ArtSpec } from '@sf/shared'
import { useI18n } from '../lib/i18n'
import { IconChevron, IconClose } from './icons'
import { ProductArt } from './ui'

const HOVER_SCALE = 2.4
const MIN = 1
const MAX = 5

/**
 * The main product picture. With a mouse, hovering magnifies the spot under the pointer;
 * a click or tap opens the full-screen viewer.
 */
export function HoverZoom({ art, colorKey, productId, view, onOpen, children }: { art: ArtSpec; colorKey: string; productId: string; view: number; onOpen: () => void; children?: ReactNode }) {
  const { t } = useI18n()
  const [origin, setOrigin] = useState<string | null>(null)

  const move = (e: RPointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }

  return (
    <div
      className="group relative cursor-zoom-in overflow-hidden rounded-3xl"
      onPointerMove={move}
      onPointerLeave={() => setOrigin(null)}
      onClick={onOpen}
      role="button"
      tabIndex={0}
      aria-label={t('zoom.open')}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen())}
    >
      <div className="transition-transform duration-150 ease-out" style={{ transform: origin ? `scale(${HOVER_SCALE})` : 'none', transformOrigin: origin ?? 'center' }}>
        <ProductArt art={art} colorKey={colorKey} productId={productId} view={view} size="lg" className="aspect-square" />
      </div>
      {children}
      <span className={`pointer-events-none absolute right-4 bottom-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-700 shadow-sm transition ${origin ? 'opacity-0' : 'opacity-100'}`}>
        <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5M11 8v6M8 11h6" />
        </svg>
        <span className="hidden sm:inline">{t('zoom.hint')}</span>
        <span className="sm:hidden">{t('zoom.tap')}</span>
      </span>
    </div>
  )
}

/** One picture in the gallery: a colour, and which of its photos. */
export interface Frame {
  color: string
  view: number
}

/** Full-screen viewer: zoom with buttons, wheel, double-click or pinch; drag to pan; arrows step through the gallery. */
export function ZoomViewer({
  art,
  productId,
  frames,
  index,
  onIndex,
  onClose,
  title,
}: {
  art: ArtSpec
  productId: string
  frames: Frame[]
  index: number
  onIndex: (i: number) => void
  onClose: () => void
  title: string
}) {
  const { t, L } = useI18n()
  const [scale, setScale] = useState(1)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [dragging, setDragging] = useState(false)
  const pointers = useRef(new Map<number, { x: number; y: number }>())
  const pinch = useRef<{ dist: number; scale: number } | null>(null)
  const drag = useRef<{ x: number; y: number; px: number; py: number } | null>(null)
  const frame = useRef<HTMLDivElement>(null)

  const clamp = (s: number) => Math.min(MAX, Math.max(MIN, s))
  const zoomTo = (s: number) => {
    const next = clamp(s)
    setScale(next)
    if (next === 1) setPos({ x: 0, y: 0 })
    else setPos((p) => bound(p, next))
  }
  /** Keep the picture covering the frame while panning. */
  const bound = (p: { x: number; y: number }, s: number) => {
    const el = frame.current
    if (!el) return p
    const mx = (el.clientWidth * (s - 1)) / 2
    const my = (el.clientHeight * (s - 1)) / 2
    return { x: Math.min(mx, Math.max(-mx, p.x)), y: Math.min(my, Math.max(-my, p.y)) }
  }
  const go = (d: number) => {
    onIndex((index + d + frames.length) % frames.length)
    setScale(1)
    setPos({ x: 0, y: 0 })
  }

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight') go(1)
      else if (e.key === 'ArrowLeft') go(-1)
      else if (e.key === '+' || e.key === '=') zoomTo(scale + 0.5)
      else if (e.key === '-') zoomTo(scale - 0.5)
    }
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', key)
    return () => {
      document.body.style.overflow = overflow
      window.removeEventListener('keydown', key)
    }
  })

  // React's onWheel is passive, so preventDefault needs a native listener.
  useEffect(() => {
    const el = frame.current
    if (!el) return
    const wheel = (e: WheelEvent) => {
      e.preventDefault()
      setScale((s) => {
        const next = clamp(s * (e.deltaY < 0 ? 1.15 : 1 / 1.15))
        setPos((p) => (next === 1 ? { x: 0, y: 0 } : bound(p, next)))
        return next
      })
    }
    el.addEventListener('wheel', wheel, { passive: false })
    return () => el.removeEventListener('wheel', wheel)
  }, [])

  const down = (e: RPointerEvent) => {
    e.currentTarget.setPointerCapture(e.pointerId)
    setDragging(true)
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      pinch.current = { dist: Math.hypot(a.x - b.x, a.y - b.y), scale }
      drag.current = null
    } else {
      drag.current = { x: e.clientX, y: e.clientY, px: pos.x, py: pos.y }
    }
  }
  const moveP = (e: RPointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    if (pinch.current && pointers.current.size === 2) {
      const [a, b] = [...pointers.current.values()]
      zoomTo((pinch.current.scale * Math.hypot(a.x - b.x, a.y - b.y)) / pinch.current.dist)
    } else if (drag.current && scale > 1) {
      setPos(bound({ x: drag.current.px + e.clientX - drag.current.x, y: drag.current.py + e.clientY - drag.current.y }, scale))
    }
  }
  const up = (e: RPointerEvent) => {
    pointers.current.delete(e.pointerId)
    if (pointers.current.size < 2) pinch.current = null
    if (!pointers.current.size) {
      drag.current = null
      setDragging(false)
    }
  }

  const { color, view } = frames[index] ?? frames[0]
  const btn = 'grid h-10 w-10 place-items-center rounded-full bg-white/10 text-white transition hover:bg-white/20 disabled:opacity-30'

  return (
    <div className="fixed inset-0 z-[60] flex flex-col bg-stone-950/95 text-white" role="dialog" aria-modal="true" aria-label={title}>
      <div className="flex items-center gap-3 px-4 py-3">
        <p className="min-w-0 flex-1 truncate text-sm">
          <span className="font-semibold">{title}</span>
          <span className="text-white/60"> · {L(COLORS[color].name)}</span>
        </p>
        <button className={btn} onClick={() => zoomTo(scale - 0.5)} disabled={scale <= MIN} aria-label={t('zoom.out')}>
          −
        </button>
        <span className="w-12 text-center text-xs tabular-nums text-white/70">{Math.round(scale * 100)}%</span>
        <button className={btn} onClick={() => zoomTo(scale + 0.5)} disabled={scale >= MAX} aria-label={t('zoom.in')}>
          +
        </button>
        <button className={`${btn} hidden text-xs sm:grid`} onClick={() => zoomTo(1)} disabled={scale === 1} aria-label={t('zoom.reset')}>
          1:1
        </button>
        <button className={btn} onClick={onClose} aria-label={t('common.close')}>
          <IconClose className="h-5 w-5" />
        </button>
      </div>

      <div className="relative flex min-h-0 flex-1 items-center justify-center px-2 sm:px-16">
        {frames.length > 1 && (
          <button className={`${btn} absolute left-3 z-10`} onClick={() => go(-1)} aria-label={t('zoom.prev')}>
            <IconChevron dir="left" />
          </button>
        )}
        <div
          ref={frame}
          className={`aspect-square max-h-full w-full max-w-[min(100%,80vh)] touch-none overflow-hidden rounded-2xl select-none ${scale > 1 ? 'cursor-grab active:cursor-grabbing' : 'cursor-zoom-in'}`}
          onPointerDown={down}
          onPointerMove={moveP}
          onPointerUp={up}
          onPointerCancel={up}
          onDoubleClick={() => zoomTo(scale > 1 ? 1 : 2.5)}
        >
          <div className={`h-full w-full ${dragging ? '' : 'transition-transform duration-150'}`} style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${scale})` }}>
            <ProductArt art={art} colorKey={color} productId={productId} view={view} size="lg" className="h-full w-full" />
          </div>
        </div>
        {frames.length > 1 && (
          <button className={`${btn} absolute right-3 z-10`} onClick={() => go(1)} aria-label={t('zoom.next')}>
            <IconChevron />
          </button>
        )}
      </div>

      <div className="flex flex-col items-center gap-3 px-4 py-4">
        {frames.length > 1 && (
          <div className="flex max-w-full gap-2 overflow-x-auto scrollbar-none">
            {frames.map((f, i) => (
              <button
                key={`${f.color}-${f.view}`}
                onClick={() => {
                  onIndex(i)
                  zoomTo(1)
                }}
                className={`w-14 shrink-0 overflow-hidden rounded-lg border-2 ${i === index ? 'border-gold-300' : 'border-transparent opacity-60 hover:opacity-100'}`}
                aria-label={`${L(COLORS[f.color].name)} ${f.view + 1}`}
                aria-current={i === index}
              >
                <ProductArt art={art} colorKey={f.color} productId={productId} view={f.view} size="sm" className="aspect-square" />
              </button>
            ))}
          </div>
        )}
        <p className="text-center text-xs text-white/50">{t('zoom.help')}</p>
      </div>
    </div>
  )
}
