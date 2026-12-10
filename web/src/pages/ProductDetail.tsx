import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { BRANDS, COLORS, photosFor, DELIVERY_DAYS, discountPercent, MATERIALS, perYard, SIZES, validQty, type Product } from '@sf/shared'
import { api } from '../api'
import { IconHeart, IconRuler, IconScissors, IconTruck } from '../components/icons'
import { EMPTY_MEASURE, MeasurementForm, type MeasureDraft } from '../components/MeasurementForm'
import { PriceLine, ProductGrid } from '../components/ProductCard'
import { HoverZoom, ZoomViewer, type Frame } from '../components/ProductZoom'
import { Alert, Empty, firstInStock, ProductArt, SectionTitle, Spinner, Stars, SwatchDot } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useAuth } from '../state/auth'
import { useCart } from '../state/cart'
import { useCatalog } from '../state/catalog'
import { useToast } from '../state/toast'
import { useWishlist } from '../state/wishlist'

const MATCH_CATEGORIES = ['lace', 'accessories', 'tailoring']

function SizeGuide() {
  const { t } = useI18n()
  const rows = [
    ['S', 34, 28, 38],
    ['M', 36, 30, 40],
    ['L', 38, 32, 42],
    ['XL', 40, 34, 44],
    ['XXL', 42, 36, 46],
  ]
  return (
    <table className="mt-3 w-full text-left text-xs">
      <thead>
        <tr className="text-stone-500">
          <th className="py-1">{t('product.size')}</th>
          <th>{t('measure.bust')}</th>
          <th>{t('measure.waist')}</th>
          <th>{t('measure.hip')}</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r[0]} className="border-t border-stone-100">
            {r.map((c, i) => (
              <td key={i} className="py-1">
                {c}
                {i > 0 && '"'}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export default function ProductDetail() {
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const { products, loading } = useCatalog()
  const p = products.find((x) => x.slug === slug)

  if (loading) return <Spinner />
  if (!p) return <NotAvailable />
  return <ProductView key={p.id} p={p} products={products} colorParam={params.get('color')} setColor={(c) => setParams({ color: c }, { replace: true })} />
}

function NotAvailable() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Empty
        action={
          <Link to="/products" className="btn-primary">
            {t('nav.shop')}
          </Link>
        }
      >
        {t('product.notFound')}
      </Empty>
    </div>
  )
}

function ProductView({ p, products, colorParam, setColor }: { p: Product; products: Product[]; colorParam: string | null; setColor: (c: string) => void }) {
  const { t, L, money, num, qty: fmtQty } = useI18n()
  const cart = useCart()
  const wish = useWishlist()
  const toast = useToast()
  const nav = useNavigate()
  const { customer, setCustomer } = useAuth()
  const { categories } = useCatalog()

  const colors = [...new Set(p.variants.map((v) => v.color))]
  const color = colorParam && colors.includes(colorParam) ? colorParam : firstInStock(p).color
  const sized = p.variants.some((v) => v.size)
  const [size, setSize] = useState<string>('')
  const variant = p.variants.find((v) => v.color === color && (!sized || v.size === size))
  const [qty, setQty] = useState(p.unit === 'yard' ? 2.5 : 1)
  const [stitchOn, setStitchOn] = useState(false)
  const [profileId, setProfileId] = useState<string>('new')
  const [draft, setDraft] = useState<MeasureDraft>({ ...EMPTY_MEASURE, label: '' })
  const [saveProfile, setSaveProfile] = useState(true)
  const [guide, setGuide] = useState(false)
  const [problem, setProblem] = useState('')
  const [zoomOpen, setZoomOpen] = useState(false)
  const [view, setView] = useState(0)
  const frames: Frame[] = colors.flatMap((c) => Array.from({ length: Math.max(1, photosFor(p.id, c).length) }, (_, v) => ({ color: c, view: v })))
  const shownView = Math.min(view, Math.max(0, photosFor(p.id, color).length - 1))
  const frameIndex = Math.max(0, frames.findIndex((f) => f.color === color && f.view === shownView))
  const showFrame = (f: Frame) => {
    setColor(f.color)
    setView(f.view)
  }

  useEffect(() => {
    if (customer?.measurements.length) setProfileId(customer.measurements[0].id)
  }, [customer])

  const off = discountPercent(p)
  const py = perYard(p)
  const stock = variant?.stock ?? 0
  const maxQty = Math.max(p.minQty, Math.min(stock, 60))
  const measurements: MeasureDraft | undefined = stitchOn
    ? profileId !== 'new' && customer
      ? customer.measurements.find((m) => m.id === profileId)
      : draft
    : undefined

  const family = COLORS[color]?.family
  const matching = useMemo(
    () =>
      products
        .filter((x) => x.id !== p.id && MATCH_CATEGORIES.includes(x.categoryId))
        .map((x) => ({ x, v: x.variants.find((v) => COLORS[v.color]?.family === family && v.stock > 0) }))
        .filter((m) => m.v)
        .slice(0, 4),
    [products, p.id, family],
  )
  const related = products.filter((x) => x.categoryId === p.categoryId && x.id !== p.id).slice(0, 4)

  const add = async (buyNow: boolean) => {
    setProblem('')
    if (sized && !size) return setProblem(t('product.pickSize'))
    if (!variant || stock <= 0) return setProblem(t('product.soldOut'))
    if (!validQty(p, qty) || qty > stock) return setProblem(t('product.inStock', { n: fmtQty(stock, p.unit) }))
    if (stitchOn) {
      const m = measurements
      if (!m || !(m.bust > 0 && m.waist > 0 && m.hip > 0 && m.shoulder > 0 && m.length > 0 && m.sleeve > 0)) {
        return setProblem(t('measure.missing'))
      }
      if (profileId === 'new' && customer && saveProfile) {
        try {
          setCustomer(await api.saveMeasurements({ ...draft, label: draft.label || 'Me' }))
        } catch {
          /* saving the profile is a convenience; the order still carries the measurements */
        }
      }
    }
    const m = measurements
    const stitch =
      stitchOn && m
        ? { label: m.label || 'Me', bust: m.bust, waist: m.waist, hip: m.hip, shoulder: m.shoulder, length: m.length, sleeve: m.sleeve, salwar: m.salwar, note: m.note }
        : undefined
    cart.add({ productId: p.id, variantId: variant.id, qty, stitch })
    toast(t('product.added'))
    if (buyNow) nav('/cart')
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="mb-5 text-xs text-stone-500" aria-label="Breadcrumb">
        <Link to="/" className="hover:text-wine-800">
          {t('nav.home')}
        </Link>
        {' / '}
        <Link to={`/c/${p.categoryId}`} className="hover:text-wine-800">
          {L(categories.find((c) => c.id === p.categoryId)?.name ?? { en: '', bn: '' })}
        </Link>
      </nav>

      <div className="grid gap-10 lg:grid-cols-2">
        <div>
          <HoverZoom art={p.art} colorKey={color} productId={p.id} view={frames[frameIndex].view} onOpen={() => setZoomOpen(true)}>
            {off > 0 && <span className="pointer-events-none absolute top-4 left-4 rounded-full bg-wine-800 px-3 py-1 text-xs font-bold text-white">{t('badge.sale', { n: off })}</span>}
          </HoverZoom>
          {zoomOpen && <ZoomViewer art={p.art} productId={p.id} frames={frames} index={frameIndex} onIndex={(i) => showFrame(frames[i])} onClose={() => setZoomOpen(false)} title={L(p.name)} />}
          <div className="mt-3 flex gap-2 overflow-x-auto scrollbar-none">
            {frames.map((f, i) => (
              <button key={`${f.color}-${f.view}`} onClick={() => showFrame(f)} className={`w-20 shrink-0 overflow-hidden rounded-xl border-2 ${i === frameIndex ? 'border-wine-700' : 'border-transparent'}`} aria-label={`${L(COLORS[f.color].name)} ${f.view + 1}`}>
                <ProductArt art={p.art} colorKey={f.color} productId={p.id} view={f.view} size="sm" className="aspect-square" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="eyebrow text-gold-600">
            <Link to={`/products?brand=${p.brand}`} className="hover:text-wine-800">
              {L(BRANDS[p.brand]?.name ?? { en: p.brand, bn: p.brand })}
            </Link>{' '}
            · {L(MATERIALS[p.material])}
          </p>
          <h1 className="font-title mt-2 text-3xl leading-tight text-wine-950 md:text-4xl">{L(p.name)}</h1>
          <div className="mt-2">
            <Stars rating={p.rating} reviews={p.reviews} />
          </div>
          <div className="mt-5">
            <PriceLine p={p} big />
            {py && <p className="mt-1 text-sm text-stone-600">{t('product.thanInfo', { n: p.thanYards!, p: money(py) })}</p>}
          </div>
          <p className="mt-5 leading-relaxed text-stone-600">{L(p.description)}</p>

          <div className="mt-7">
            <p className="text-sm font-semibold">
              {t('product.color')}: <span className="font-normal text-stone-600">{L(COLORS[color].name)}</span>
            </p>
            <div className="mt-2.5 flex flex-wrap gap-2.5">
              {colors.map((c) => {
                const out = p.variants.filter((v) => v.color === c).every((v) => v.stock <= 0)
                return (
                  <button key={c} onClick={() => setColor(c)} className={`relative rounded-full ${out ? 'opacity-40' : ''}`} aria-label={L(COLORS[c].name)} aria-pressed={c === color} title={L(COLORS[c].name)}>
                    <SwatchDot colorKey={c} size="h-8 w-8" ring={c === color} />
                  </button>
                )
              })}
            </div>
          </div>

          {sized && (
            <div className="mt-6">
              <div className="flex items-center justify-between">
                <p className="text-sm font-semibold">{t('product.size')}</p>
                <button className="flex items-center gap-1 text-xs font-semibold text-wine-700 underline" onClick={() => setGuide(!guide)}>
                  <IconRuler className="h-4 w-4" /> {t('product.sizeGuide')}
                </button>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {SIZES.map((s) => {
                  const v = p.variants.find((x) => x.color === color && x.size === s)
                  const out = !v || v.stock <= 0
                  return (
                    <button key={s} disabled={out} onClick={() => setSize(s)} className={`h-10 min-w-12 rounded-lg border px-3 text-sm font-semibold transition ${size === s ? 'border-wine-800 bg-wine-800 text-white' : 'border-stone-300 bg-white hover:border-wine-500'} disabled:cursor-not-allowed disabled:line-through disabled:opacity-40`}>
                      {s}
                    </button>
                  )
                })}
              </div>
              {guide && <SizeGuide />}
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-end gap-5">
            <div>
              <p className="mb-2 text-sm font-semibold">{p.unit === 'yard' ? t('product.qtyYards') : t('product.qty')}</p>
              <div className="flex items-center gap-2">
                <QtyInput value={qty} step={p.step} min={p.minQty} max={maxQty} onChange={setQty} />
                <span className="text-sm text-stone-500">{t(`unit.${p.unit}`)}</span>
              </div>
            </div>
            {variant && (
              <p className={`pb-2 text-sm font-medium ${stock <= 0 ? 'text-red-700' : stock <= (p.unit === 'yard' ? 10 : 3) ? 'text-amber-700' : 'text-emerald-700'}`}>
                {stock <= 0 ? t('product.soldOut') : stock <= (p.unit === 'yard' ? 10 : 3) ? t('product.fewLeft', { n: fmtQty(stock, p.unit) }) : t('product.inStock', { n: fmtQty(stock, p.unit) })}
              </p>
            )}
          </div>
          {p.unit === 'yard' && <p className="mt-2 text-xs text-stone-500">{t('product.halfYard')}</p>}
          {p.unit === 'yard' && <p className="mt-1 text-sm font-semibold text-wine-800">= {money(Math.round(p.price * qty))}</p>}

          {p.stitch && (
            <div className="mt-7 rounded-2xl border border-violet-200 bg-violet-50/50 p-4">
              <p className="flex items-center gap-2 text-sm font-semibold text-violet-900">
                <IconScissors className="h-4.5 w-4.5" /> {t('product.stitch.title')}
              </p>
              <div className="mt-3 space-y-2 text-sm">
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="radio" name="stitch" checked={!stitchOn} onChange={() => setStitchOn(false)} className="mt-1 accent-wine-700" />
                  {t('product.stitch.none')}
                </label>
                <label className="flex cursor-pointer items-start gap-2">
                  <input type="radio" name="stitch" checked={stitchOn} onChange={() => setStitchOn(true)} className="mt-1 accent-wine-700" />
                  <span>
                    {L(p.stitch.label)}
                    <span className="block text-xs text-violet-800">{t('product.stitch.fee', { fee: money(p.stitch.fee), d: p.stitch.days })}</span>
                  </span>
                </label>
              </div>
              {stitchOn && (
                <div className="mt-4 space-y-3 border-t border-violet-200 pt-4">
                  {customer ? (
                    <div className="flex flex-wrap gap-2">
                      {customer.measurements.map((m) => (
                        <button key={m.id} onClick={() => setProfileId(m.id)} className={`chip ${profileId === m.id ? 'chip-on' : ''}`}>
                          {m.label} · {num(m.bust)}/{num(m.waist)}/{num(m.hip)}
                        </button>
                      ))}
                      <button onClick={() => setProfileId('new')} className={`chip ${profileId === 'new' ? 'chip-on' : ''}`}>
                        + {t('product.stitch.new')}
                      </button>
                    </div>
                  ) : (
                    <p className="text-xs text-stone-600">
                      <Link to="/login" className="font-semibold text-wine-700 underline">
                        {t('nav.login')}
                      </Link>{' '}
                      · {t('product.stitch.login')}
                    </p>
                  )}
                  {(profileId === 'new' || !customer) && (
                    <>
                      <MeasurementForm value={draft} onChange={setDraft} withLabel={!!customer} />
                      {customer && (
                        <label className="flex items-center gap-2 text-sm">
                          <input type="checkbox" checked={saveProfile} onChange={(e) => setSaveProfile(e.target.checked)} className="accent-wine-700" />
                          {t('measure.save')}
                        </label>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          {problem && (
            <div className="mt-5">
              <Alert tone="error">{problem}</Alert>
            </div>
          )}

          <div className="mt-7 flex gap-3">
            <button className="btn-primary flex-1 py-3" onClick={() => add(false)} disabled={stock <= 0 && (!sized || !!size)}>
              {t('product.addToBag')}
            </button>
            <button className="btn-gold flex-1 py-3" onClick={() => add(true)} disabled={stock <= 0 && (!sized || !!size)}>
              {t('product.buyNow')}
            </button>
            <button onClick={() => wish.toggle(p.id)} className={`btn-outline px-3.5 ${wish.has(p.id) ? 'text-wine-700' : ''}`} aria-label={wish.has(p.id) ? t('product.unwish') : t('product.wish')} aria-pressed={wish.has(p.id)}>
              <IconHeart filled={wish.has(p.id)} />
            </button>
          </div>

          <div className="mt-6 space-y-2 rounded-2xl bg-stone-50 p-4 text-sm text-stone-600">
            <p className="flex items-center gap-2">
              <IconTruck className="h-5 w-5 text-wine-700" />
              {t('product.delivery', { d: `${num(DELIVERY_DAYS.dhaka)}–${num(DELIVERY_DAYS.outside)}` })}
            </p>
            <p className="pl-7">✓ {t('product.cod')}</p>
          </div>

          {(p.details.length > 0 || variant) && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-semibold">{t('product.details')}</h2>
              <dl className="divide-y divide-stone-100 rounded-2xl border border-stone-200 bg-white text-sm">
                <div className="flex justify-between gap-4 px-4 py-2.5">
                  <dt className="text-stone-500">{t('product.material')}</dt>
                  <dd className="font-medium">{L(MATERIALS[p.material])}</dd>
                </div>
                {p.details.map((d) => (
                  <div key={d.label.en} className="flex justify-between gap-4 px-4 py-2.5">
                    <dt className="text-stone-500">{L(d.label)}</dt>
                    <dd className="text-right font-medium">{L(d.value)}</dd>
                  </div>
                ))}
                {variant && (
                  <div className="flex justify-between gap-4 px-4 py-2.5">
                    <dt className="text-stone-500">SKU</dt>
                    <dd className="font-mono text-xs">{variant.sku}</dd>
                  </div>
                )}
              </dl>
            </div>
          )}
        </div>
      </div>

      {matching.length > 0 && !MATCH_CATEGORIES.includes(p.categoryId) && (
        <section className="mt-16">
          <SectionTitle
            title={t('product.matching')}
            action={
              <Link to={`/match?family=${family}`} className="text-sm font-semibold text-wine-700">
                {t('common.viewAll')} →
              </Link>
            }
          />
          <p className="-mt-3 mb-5 text-sm text-stone-500">{t('product.matching.sub')}</p>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {matching.map(({ x, v }) => (
              <Link key={x.id} to={`/p/${x.slug}?color=${v!.color}`} className="group flex items-center gap-3 rounded-2xl border border-stone-200 bg-white p-2.5 hover:border-wine-300">
                <ProductArt art={x.art} colorKey={v!.color} productId={x.id} size="sm" className="h-16 w-16 shrink-0 rounded-xl" />
                <span className="min-w-0">
                  <span className="line-clamp-2 block text-xs font-medium group-hover:text-wine-800">{L(x.name)}</span>
                  <span className="text-xs font-bold text-wine-900">{money(x.price)}</span>
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {related.length > 0 && (
        <section className="mt-16">
          <SectionTitle title={t('product.related')} />
          <ProductGrid products={related} />
        </section>
      )}
    </div>
  )
}

/** A stepper whose value can also be typed, for yard lengths like 3.5. */
function QtyInput({ value, step, min, max, onChange }: { value: number; step: number; min: number; max: number; onChange: (n: number) => void }) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Math.round(n / step) * step))
  return (
    <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white">
      <button type="button" className="h-10 w-10 text-lg text-stone-600 hover:bg-stone-100 disabled:opacity-40" onClick={() => onChange(clamp(value - step))} disabled={value <= min} aria-label="Decrease">
        −
      </button>
      <input
        className="h-10 w-14 border-x border-stone-200 text-center text-sm font-semibold outline-none"
        type="number"
        inputMode="decimal"
        step={step}
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value) || min)}
        onBlur={() => onChange(clamp(value))}
        aria-label="Quantity"
      />
      <button type="button" className="h-10 w-10 text-lg text-stone-600 hover:bg-stone-100 disabled:opacity-40" onClick={() => onChange(clamp(value + step))} disabled={value + step > max} aria-label="Increase">
        +
      </button>
    </div>
  )
}
