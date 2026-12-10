import type { ReactNode } from 'react'
import { useI18n } from '../lib/i18n'
import { COLORS, PHOTOS, photosFor, type Art as ArtSpec, type OrderStatus, type PaymentStatus, type Product, type TailorStatus } from '@sf/shared'
import { Art, shade } from './Art'

/** Resolve a site-relative path (products/x.jpg) against the app's base URL. */
export const assetUrl = (path: string) => `${import.meta.env.BASE_URL}${path}`

/**
 * A product picture: its photo for this colour when web/public/products has one (view n of
 * several), otherwise the drawn artwork on a soft background tinted from the colour.
 */
export function ProductArt({
  art,
  colorKey,
  productId,
  view = 0,
  className = '',
  size = 'md',
}: {
  art: ArtSpec
  colorKey: string
  productId?: string
  view?: number
  className?: string
  size?: 'sm' | 'md' | 'lg'
}) {
  const photos = photosFor(productId, colorKey)
  if (photos.length) {
    return (
      <div className={`overflow-hidden bg-stone-100 ${className}`}>
        <img src={assetUrl(photos[Math.min(view, photos.length - 1)])} alt="" loading="lazy" draggable={false} className="h-full w-full object-cover" />
      </div>
    )
  }
  const hex = COLORS[colorKey]?.hex ?? '#d9c4a0'
  const bg = hex === '#ffffff' || hex === '#f3ecdc' ? '#efe6d8' : shade(hex, 0.86)
  const pad = { sm: 'p-1', md: 'p-5', lg: 'p-10' }[size]
  return (
    <div className={`flex items-center justify-center overflow-hidden ${pad} ${className}`} style={{ backgroundColor: bg }}>
      <Art shape={art.shape} pattern={art.pattern} color={hex} accent={art.accent} className="h-full w-full drop-shadow-sm" />
    </div>
  )
}

/** The variant to show first: in stock, and preferably one whose colour has a photo of its own. */
export function firstInStock(p: Product) {
  const inStock = p.variants.filter((v) => v.stock > 0)
  const ownPhoto = (v: Product['variants'][number]) => PHOTOS[p.id]?.byColor[v.color]?.length
  return inStock.find(ownPhoto) ?? inStock[0] ?? p.variants[0]
}

export function SwatchDot({ colorKey, size = 'h-4 w-4', ring = false }: { colorKey: string; size?: string; ring?: boolean }) {
  const c = COLORS[colorKey]
  return (
    <span
      className={`inline-block shrink-0 rounded-full border border-black/15 ${size} ${ring ? 'ring-2 ring-wine-700 ring-offset-2' : ''}`}
      style={{ backgroundColor: c?.hex }}
      title={c?.name.en}
    />
  )
}

export function Spinner() {
  const { t } = useI18n()
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-sm text-stone-500" role="status">
      <span className="h-4 w-4 animate-spin rounded-full border-2 border-wine-700 border-t-transparent" />
      {t('common.loading')}
    </div>
  )
}

export function ErrorBox({ error, retry }: { error: Error; retry?: () => void }) {
  const { t } = useI18n()
  return (
    <div className="card flex flex-col items-center gap-3 px-6 py-12 text-center">
      <p className="font-semibold text-red-700">{t('common.error')}</p>
      <p className="text-sm text-stone-600">{error.message}</p>
      {retry && (
        <button className="btn-outline" onClick={retry}>
          {t('common.retry')}
        </button>
      )}
    </div>
  )
}

export function Empty({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-4 px-6 py-16 text-center text-stone-600">
      <p>{children}</p>
      {action}
    </div>
  )
}

export function Alert({ tone = 'info', children }: { tone?: 'info' | 'warn' | 'error' | 'success'; children: ReactNode }) {
  const cls = {
    info: 'border-sky-200 bg-sky-50 text-sky-900',
    warn: 'border-amber-200 bg-amber-50 text-amber-900',
    error: 'border-red-200 bg-red-50 text-red-800',
    success: 'border-emerald-200 bg-emerald-50 text-emerald-900',
  }[tone]
  return <div className={`rounded-lg border px-4 py-3 text-sm ${cls}`}>{children}</div>
}

export const STATUS_TONE: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: 'bg-amber-100 text-amber-800',
  PLACED: 'bg-sky-100 text-sky-800',
  CONFIRMED: 'bg-sky-100 text-sky-800',
  TAILORING: 'bg-violet-100 text-violet-800',
  PACKED: 'bg-indigo-100 text-indigo-800',
  SHIPPED: 'bg-indigo-100 text-indigo-800',
  DELIVERED: 'bg-emerald-100 text-emerald-800',
  CANCELLED: 'bg-stone-200 text-stone-700',
  RETURNED: 'bg-stone-200 text-stone-700',
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  const { t } = useI18n()
  return <span className={`whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold ${STATUS_TONE[status]}`}>{t(`status.${status}`)}</span>
}

export function TailorBadge({ status }: { status: TailorStatus }) {
  const { t } = useI18n()
  const tone = status === 'READY' ? 'bg-emerald-100 text-emerald-800' : status === 'QUEUED' ? 'bg-stone-100 text-stone-700' : 'bg-violet-100 text-violet-800'
  return <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${tone}`}>{t('order.tailor', { s: t(`tailor.${status}`) })}</span>
}

export function PaymentText({ status }: { status: PaymentStatus }) {
  const { t } = useI18n()
  const tone = status === 'PAID' || status === 'COD_COLLECTED' ? 'text-emerald-700' : status === 'FAILED' ? 'text-red-700' : 'text-stone-600'
  return <span className={`text-sm font-semibold ${tone}`}>{t(`paystatus.${status}`)}</span>
}

export function QtyStepper({ value, step, min, max, onChange }: { value: number; step: number; min: number; max: number; onChange: (n: number) => void }) {
  const { num } = useI18n()
  return (
    <div className="inline-flex items-center rounded-lg border border-stone-300 bg-white">
      <button type="button" className="h-9 w-9 text-lg text-stone-600 hover:bg-stone-100 disabled:opacity-40" onClick={() => onChange(value - step)} disabled={value - step < min} aria-label="Decrease">
        −
      </button>
      <span className="min-w-10 px-1 text-center text-sm font-semibold" aria-live="polite">
        {num(value)}
      </span>
      <button type="button" className="h-9 w-9 text-lg text-stone-600 hover:bg-stone-100 disabled:opacity-40" onClick={() => onChange(value + step)} disabled={value + step > max} aria-label="Increase">
        +
      </button>
    </div>
  )
}

export function Stars({ rating, reviews }: { rating: number; reviews?: number }) {
  const { t, num } = useI18n()
  return (
    <span className="inline-flex items-center gap-1 text-xs text-stone-500">
      <span className="text-gold-500" aria-hidden>
        {'★'.repeat(Math.round(rating))}
        <span className="text-stone-300">{'★'.repeat(5 - Math.round(rating))}</span>
      </span>
      <span className="font-semibold text-stone-700">{num(rating)}</span>
      {reviews !== undefined && <span>({t('product.reviews', { n: reviews })})</span>}
    </span>
  )
}

export function SectionTitle({ title, action }: { title: string; action?: ReactNode }) {
  return (
    <div className="mb-5 flex items-end justify-between gap-4">
      <div>
        <h2 className="font-title text-2xl text-wine-900 md:text-3xl">{title}</h2>
        <div className="zari-rule mt-2 w-24" />
      </div>
      {action}
    </div>
  )
}
