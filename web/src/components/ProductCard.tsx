import { useState } from 'react'
import { Link } from 'react-router-dom'
import { discountPercent, MATERIALS, perYard, type Product } from '@sf/shared'
import { useI18n } from '../lib/i18n'
import { useWishlist } from '../state/wishlist'
import { IconHeart } from './icons'
import { firstInStock, ProductArt, SwatchDot } from './ui'

export function PriceLine({ p, big = false }: { p: Product; big?: boolean }) {
  const { money, t } = useI18n()
  const off = discountPercent(p)
  return (
    <div className="flex flex-wrap items-baseline gap-x-2">
      <span className={`font-bold text-wine-900 ${big ? 'text-3xl' : 'text-base'}`}>{money(p.price)}</span>
      {t(`unit.per.${p.unit}`) && <span className={`text-stone-500 ${big ? 'text-base' : 'text-xs'}`}>{t(`unit.per.${p.unit}`)}</span>}
      {off > 0 && p.mrp && <span className={`text-stone-400 line-through ${big ? 'text-lg' : 'text-xs'}`}>{money(p.mrp)}</span>}
    </div>
  )
}

export function ProductCard({ p }: { p: Product }) {
  const { L, t, money } = useI18n()
  const wish = useWishlist()
  const [color, setColor] = useState(firstInStock(p).color)
  const colors = [...new Set(p.variants.map((v) => v.color))]
  const soldOut = p.variants.every((v) => v.stock <= 0)
  const off = discountPercent(p)
  const py = perYard(p)
  const badge = off > 0 ? t('badge.sale', { n: off }) : p.badges.find((b) => b !== 'sale') ? t(`badge.${p.badges.find((b) => b !== 'sale')!}` as 'badge.new') : null

  return (
    <div className="group relative flex flex-col">
      <Link to={`/p/${p.slug}?color=${color}`} className="relative block overflow-hidden rounded-2xl">
        <ProductArt art={p.art} colorKey={color} productId={p.id} className="aspect-[5/6] transition duration-500 group-hover:scale-[1.03]" />
        {badge && (
          <span className={`absolute top-3 left-3 rounded-full px-2.5 py-1 text-[11px] font-bold ${off > 0 ? 'bg-wine-800 text-white' : 'bg-white/90 text-wine-800'}`}>{badge}</span>
        )}
        {p.stitch && <span className="absolute bottom-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-violet-800">✂ {t('listing.stitchable')}</span>}
        {soldOut && <span className="absolute inset-0 grid place-items-center bg-white/60 text-sm font-bold text-stone-700">{t('product.soldOut')}</span>}
      </Link>
      <button
        onClick={() => wish.toggle(p.id)}
        className={`absolute top-3 right-3 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm transition hover:scale-105 ${wish.has(p.id) ? 'text-wine-700' : 'text-stone-500'}`}
        aria-label={wish.has(p.id) ? t('product.unwish') : t('product.wish')}
        aria-pressed={wish.has(p.id)}
      >
        <IconHeart filled={wish.has(p.id)} className="h-4.5 w-4.5" />
      </button>
      <div className="mt-3 flex flex-1 flex-col gap-1.5 px-0.5">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-gold-600">{L(MATERIALS[p.material] ?? { en: '', bn: '' })}</p>
        <Link to={`/p/${p.slug}?color=${color}`} className="line-clamp-2 text-sm font-medium leading-snug text-stone-800 hover:text-wine-800">
          {L(p.name)}
        </Link>
        <PriceLine p={p} />
        {py && <p className="text-[11px] text-stone-500">{t('product.thanInfo', { n: p.thanYards!, p: money(py) })}</p>}
        <div className="mt-auto flex items-center gap-1.5 pt-1">
          {colors.slice(0, 6).map((c) => (
            <button key={c} onClick={() => setColor(c)} className="rounded-full" aria-label={c}>
              <SwatchDot colorKey={c} size="h-3.5 w-3.5" ring={c === color} />
            </button>
          ))}
          {colors.length > 6 && <span className="text-[11px] text-stone-500">+{colors.length - 6}</span>}
        </div>
      </div>
    </div>
  )
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4">
      {products.map((p) => (
        <ProductCard key={p.id} p={p} />
      ))}
    </div>
  )
}
