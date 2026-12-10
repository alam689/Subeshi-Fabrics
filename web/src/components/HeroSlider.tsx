import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import type { Slide } from '@sf/shared'
import { useI18n } from '../lib/i18n'
import { Art } from './Art'
import { assetUrl } from './ui'
import { IconChevron } from './icons'

/** Where each photo of a fan sits: x offset in px, tilt in degrees, stacking order. The first is in front. */
const FAN = {
  2: [{ x: -55, r: -5, z: 2 }, { x: 60, r: 6, z: 1 }],
  3: [{ x: 0, r: 0, z: 3 }, { x: -95, r: -8, z: 1 }, { x: 95, r: 8, z: 2 }],
}

export function HeroSlider({ slides }: { slides: Slide[] }) {
  const { L } = useI18n()
  const [i, setI] = useState(0)
  const [paused, setPaused] = useState(false)
  const n = slides.length

  useEffect(() => {
    if (paused || n < 2) return
    const id = setInterval(() => setI((x) => (x + 1) % n), 6000)
    return () => clearInterval(id)
  }, [paused, n])

  if (!n) return <div className="aspect-[16/7] animate-pulse rounded-3xl bg-wine-100" />
  const s = slides[i]
  const pics = (s.images ?? []).slice(0, 3)
  const alt = s.imageAlt ? L(s.imageAlt) : L(s.title)

  return (
    <section
      className="relative overflow-hidden rounded-3xl text-white"
      style={{ background: `linear-gradient(120deg, ${s.from}, ${s.toColor})` }}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)', backgroundSize: '18px 18px' }} />
      <div className="relative grid min-h-[340px] items-center gap-6 px-6 pt-10 pb-16 md:py-10 md:min-h-[400px] md:grid-cols-[1.2fr_1fr] md:px-14">
        <div key={s.id} className="max-w-xl animate-[fadein_.6s_ease]">
          <p className="eyebrow text-gold-200">{L(s.eyebrow)}</p>
          <h1 className="font-title mt-3 text-4xl leading-[1.05] md:text-6xl">{L(s.title)}</h1>
          <p className="mt-4 max-w-md text-sm text-white/80 md:text-base">{L(s.sub)}</p>
          <Link to={s.to} className="btn-gold mt-7 px-6 py-3">
            {L(s.cta)} <IconChevron className="h-4 w-4" />
          </Link>
        </div>
        {pics.length === 1 ? (
          <div className="flex justify-center md:py-2">
            <div key={s.id} className="w-full max-w-[240px] animate-[fadein_.6s_ease] rounded-[1.75rem] bg-white/10 p-2.5 ring-1 ring-white/25 backdrop-blur-sm md:max-w-[330px]">
              <img src={assetUrl(pics[0])} alt={alt} className="aspect-[4/5] w-full rounded-[1.25rem] object-cover shadow-2xl" />
            </div>
          </div>
        ) : pics.length > 1 ? (
          // A fan: the first photo in front, the others tilted behind it (phones show only the first).
          <div key={`fan-${s.id}`} className="relative mx-auto h-[310px] w-[240px] animate-[fadein_.6s_ease] md:h-[400px] md:w-[430px]">
            {pics.map((src, k) => {
              const f = FAN[pics.length as 2 | 3][k]
              return (
                <div
                  key={src}
                  className={`absolute top-1/2 left-1/2 w-[230px] rounded-[1.4rem] bg-white/10 p-2 ring-1 ring-white/25 backdrop-blur-sm transition-transform duration-500 md:w-[250px] ${k ? 'hidden md:block' : ''}`}
                  style={{ transform: `translate(-50%, -50%) translateX(${f.x}px) rotate(${f.r}deg)`, zIndex: f.z }}
                >
                  <img src={assetUrl(src)} alt={k ? '' : alt} className="aspect-[4/5] w-full rounded-[1.1rem] object-cover shadow-2xl" />
                </div>
              )
            })}
          </div>
        ) : (
          <div className="hidden justify-center md:flex">
            <div className="rounded-[2rem] bg-white/10 p-6 ring-1 ring-white/20 backdrop-blur-sm">
              <Art key={s.id} shape={s.art.shape} pattern={s.art.pattern} color={s.art.color} accent={s.art.accent} className="h-64 w-56 drop-shadow-xl" />
            </div>
          </div>
        )}
      </div>
      {n > 1 && (
        <>
          <div className="absolute bottom-5 left-6 flex gap-2 md:left-14">
            {slides.map((x, k) => (
              <button key={x.id} onClick={() => setI(k)} className={`h-1.5 rounded-full transition-all ${k === i ? 'w-8 bg-gold-300' : 'w-3 bg-white/40'}`} aria-label={`Slide ${k + 1}`} aria-current={k === i} />
            ))}
          </div>
          <div className="absolute right-5 bottom-4 flex gap-2">
            <button onClick={() => setI((i - 1 + n) % n)} className="grid h-9 w-9 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Previous slide">
              <IconChevron dir="left" className="h-4 w-4" />
            </button>
            <button onClick={() => setI((i + 1) % n)} className="grid h-9 w-9 place-items-center rounded-full bg-white/15 hover:bg-white/25" aria-label="Next slide">
              <IconChevron className="h-4 w-4" />
            </button>
          </div>
        </>
      )}
    </section>
  )
}
