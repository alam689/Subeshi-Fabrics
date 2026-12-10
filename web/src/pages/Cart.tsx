import { useState } from 'react'
import { Link } from 'react-router-dom'
import { COLORS } from '@sf/shared'
import { OrderSummary } from '../components/OrderSummary'
import { Empty, ProductArt, QtyStepper } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useQuote } from '../lib/useQuote'
import { useCart } from '../state/cart'
import { useCatalog } from '../state/catalog'

export default function Cart() {
  const { t, L, money, num } = useI18n()
  const cart = useCart()
  const { byId } = useCatalog()
  const quote = useQuote(cart.lines, cart.zone, cart.coupon)
  const [code, setCode] = useState(cart.coupon)

  if (!cart.lines.length) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Empty
          action={
            <Link to="/products" className="btn-primary">
              {t('cart.startShopping')}
            </Link>
          }
        >
          {t('cart.empty')}
        </Empty>
      </div>
    )
  }

  const problemsFor = (key: string) => quote?.problems.filter((p) => p.key === key) ?? []

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-title text-3xl text-wine-900 md:text-4xl">{t('cart.title')}</h1>
      <div className="zari-rule mt-3 mb-8 w-24" />
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <ul className="space-y-4">
          {cart.lines.map((l) => {
            const p = byId.get(l.productId)
            const v = p?.variants.find((x) => x.id === l.variantId)
            if (!p || !v) return null
            return (
              <li key={l.key} className="card flex gap-4 p-4">
                <Link to={`/p/${p.slug}?color=${v.color}`} className="shrink-0">
                  <ProductArt art={p.art} colorKey={v.color} productId={p.id} size="sm" className="h-24 w-20 rounded-xl" />
                </Link>
                <div className="min-w-0 flex-1">
                  <div className="flex justify-between gap-3">
                    <Link to={`/p/${p.slug}?color=${v.color}`} className="font-medium leading-snug hover:text-wine-800">
                      {L(p.name)}
                    </Link>
                    <p className="shrink-0 font-semibold text-wine-900">{money(Math.round(p.price * l.qty))}</p>
                  </div>
                  <p className="mt-1 text-xs text-stone-500">
                    {L(COLORS[v.color].name)}
                    {v.size && ` · ${t('product.size')} ${v.size}`} · {money(p.price)} {t(`unit.per.${p.unit}`)}
                  </p>
                  {l.stitch && p.stitch && (
                    <p className="mt-1.5 inline-block rounded-md bg-violet-50 px-2 py-1 text-xs text-violet-800">
                      ✂ {t('cart.stitched', { label: l.stitch.label })} · {num(l.stitch.bust)}/{num(l.stitch.waist)}/{num(l.stitch.hip)} · +{money(p.stitch.fee * l.qty)}
                    </p>
                  )}
                  <div className="mt-3 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <QtyStepper value={l.qty} step={p.step} min={0} max={Math.min(60, v.stock)} onChange={(n) => cart.setQty(l.key, n < p.minQty ? 0 : n)} />
                      <span className="text-xs text-stone-500">{t(`unit.${p.unit}`)}</span>
                    </div>
                    <button className="text-xs font-semibold text-stone-500 underline hover:text-red-700" onClick={() => cart.remove(l.key)}>
                      {t('cart.remove')}
                    </button>
                  </div>
                  {problemsFor(l.key).map((pr) => (
                    <p key={pr.message.en} className="mt-2 text-xs font-semibold text-red-700">
                      {L(pr.message)}
                    </p>
                  ))}
                </div>
              </li>
            )
          })}
        </ul>

        <div className="space-y-4 lg:sticky lg:top-36 lg:self-start">
          <div className="card p-5">
            <p className="label">{t('cart.deliveryZone')}</p>
            <div className="grid grid-cols-2 gap-2">
              {(['dhaka', 'outside'] as const).map((z) => (
                <button key={z} onClick={() => cart.setZone(z)} className={`chip justify-center py-2 ${cart.zone === z ? 'chip-on' : ''}`}>
                  {t(`cart.zone.${z}`)}
                </button>
              ))}
            </div>
            <form
              className="mt-4"
              onSubmit={(e) => {
                e.preventDefault()
                cart.setCoupon(code.trim().toUpperCase())
              }}
            >
              <label className="label" htmlFor="coupon">
                {t('cart.coupon')}
              </label>
              <div className="flex gap-2">
                <input id="coupon" className="input uppercase" value={code} onChange={(e) => setCode(e.target.value)} />
                <button className="btn-outline">{t('cart.apply')}</button>
              </div>
              {quote?.couponMessage ? (
                <p className={`mt-1.5 text-xs font-medium ${quote.couponOk ? 'text-emerald-700' : 'text-red-700'}`}>{L(quote.couponMessage)}</p>
              ) : (
                <p className="mt-1.5 text-xs text-stone-500">{t('cart.couponHint')}</p>
              )}
            </form>
          </div>
          {quote && (
            <OrderSummary totals={quote.totals} freeHint>
              <p className="mt-3 text-xs text-stone-500">{t('cart.eta', { d: quote.etaDays })}</p>
              <Link to="/checkout" className={`btn-primary mt-4 w-full py-3 ${quote.problems.length ? 'pointer-events-none opacity-50' : ''}`} aria-disabled={quote.problems.length > 0}>
                {t('cart.checkout')}
              </Link>
            </OrderSummary>
          )}
        </div>
      </div>
    </div>
  )
}
