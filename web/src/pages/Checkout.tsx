import { useEffect, useState } from 'react'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { COD_LIMIT, COLORS, zoneOf, type PaymentMethod } from '@sf/shared'
import { api } from '../api'
import { AddressForm } from '../components/AddressForm'
import { OrderSummary } from '../components/OrderSummary'
import { Alert, Empty, ProductArt, Spinner } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useQuote } from '../lib/useQuote'
import { useAuth } from '../state/auth'
import { useCart } from '../state/cart'
import { useCatalog } from '../state/catalog'
import { useToast } from '../state/toast'

export default function Checkout() {
  const { t, L, money, qty: fmtQty, date } = useI18n()
  const { customer, ready, setCustomer } = useAuth()
  const cart = useCart()
  const { byId, reload } = useCatalog()
  const toast = useToast()
  const nav = useNavigate()
  const [addressId, setAddressId] = useState('')
  const [adding, setAdding] = useState(false)
  const [payment, setPayment] = useState<PaymentMethod>('cod')
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const address = customer?.addresses.find((a) => a.id === addressId)
  useEffect(() => {
    if (customer && !address) setAddressId(customer.addresses[0]?.id ?? '')
  }, [customer, address])
  useEffect(() => {
    if (address) cart.setZone(zoneOf(address.district))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [address?.district])

  const quote = useQuote(cart.lines, cart.zone, cart.coupon)

  if (!ready) return <Spinner />
  if (!cart.lines.length) return <Navigate to="/cart" replace />
  if (!customer) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Empty
          action={
            <Link to="/login?next=/checkout" className="btn-primary">
              {t('nav.login')}
            </Link>
          }
        >
          {t('checkout.loginFirst')}
        </Empty>
      </div>
    )
  }

  const codBlocked = !!quote && quote.totals.total > COD_LIMIT

  const place = async () => {
    setErr('')
    if (!address) return setErr(t('checkout.noAddress'))
    setBusy(true)
    try {
      const order = await api.placeOrder({ lines: cart.lines, addressId: address.id, payment: codBlocked ? 'bkash' : payment, coupon: cart.coupon, note })
      cart.clear()
      reload()
      if (order.status === 'AWAITING_PAYMENT') nav(`/pay/${order.id}`)
      else {
        toast(t('checkout.placed', { id: order.id }))
        nav(`/orders/${order.id}?placed=1`)
      }
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="font-title text-3xl text-wine-900 md:text-4xl">{t('checkout.title')}</h1>
      <div className="zari-rule mt-3 mb-8 w-24" />
      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <section className="card p-5">
            <h2 className="mb-4 font-semibold">1. {t('checkout.address')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {customer.addresses.map((a) => (
                <label key={a.id} className={`cursor-pointer rounded-xl border p-4 text-sm transition ${a.id === addressId ? 'border-wine-700 bg-wine-50/60 ring-1 ring-wine-700' : 'border-stone-200 hover:border-wine-300'}`}>
                  <input type="radio" name="addr" className="sr-only" checked={a.id === addressId} onChange={() => setAddressId(a.id)} />
                  <span className="flex items-center justify-between">
                    <span className="font-semibold">{a.label}</span>
                    <span className="text-xs text-stone-500">{t(`cart.zone.${zoneOf(a.district)}`)}</span>
                  </span>
                  <span className="mt-1 block text-stone-600">
                    {a.name} · {a.mobile}
                    <br />
                    {a.line}, {a.area}, {a.district}
                  </span>
                </label>
              ))}
            </div>
            {adding || !customer.addresses.length ? (
              <div className="mt-4 rounded-xl bg-stone-50 p-4">
                <AddressForm
                  initial={{ label: 'Home', name: customer.name, mobile: customer.mobile, district: '', area: '', line: '' }}
                  onSave={async (a) => {
                    const c = await api.saveAddress(a)
                    setCustomer(c)
                    setAddressId(c.addresses[c.addresses.length - 1].id)
                    setAdding(false)
                  }}
                  onCancel={customer.addresses.length ? () => setAdding(false) : undefined}
                />
              </div>
            ) : (
              <button className="mt-4 text-sm font-semibold text-wine-700 underline" onClick={() => setAdding(true)}>
                + {t('checkout.addAddress')}
              </button>
            )}
          </section>

          <section className="card p-5">
            <h2 className="mb-4 font-semibold">2. {t('checkout.payment')}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {(['cod', 'bkash'] as const).map((m) => {
                const disabled = m === 'cod' && codBlocked
                const on = (codBlocked ? 'bkash' : payment) === m
                return (
                  <label key={m} className={`flex cursor-pointer gap-3 rounded-xl border p-4 text-sm transition ${on ? 'border-wine-700 bg-wine-50/60 ring-1 ring-wine-700' : 'border-stone-200'} ${disabled ? 'cursor-not-allowed opacity-50' : ''}`}>
                    <input type="radio" name="pay" className="mt-1 accent-wine-700" checked={on} disabled={disabled} onChange={() => setPayment(m)} />
                    <span>
                      <span className="flex items-center gap-2 font-semibold">
                        {m === 'bkash' && <span className="rounded bg-[#e2136e] px-1.5 py-0.5 text-[10px] font-bold text-white">bKash</span>}
                        {t(`checkout.${m}`)}
                      </span>
                      <span className="mt-0.5 block text-stone-600">{t(`checkout.${m}Body`)}</span>
                    </span>
                  </label>
                )
              })}
            </div>
            <label className="label mt-5" htmlFor="note">
              {t('checkout.note')}
            </label>
            <textarea id="note" className="input min-h-20" value={note} onChange={(e) => setNote(e.target.value)} maxLength={300} />
          </section>
        </div>

        <div className="space-y-4 lg:sticky lg:top-36 lg:self-start">
          <div className="card divide-y divide-stone-100 p-2">
            {cart.lines.map((l) => {
              const p = byId.get(l.productId)
              const v = p?.variants.find((x) => x.id === l.variantId)
              if (!p || !v) return null
              return (
                <div key={l.key} className="flex items-center gap-3 p-2">
                  <ProductArt art={p.art} colorKey={v.color} productId={p.id} size="sm" className="h-14 w-12 shrink-0 rounded-lg" />
                  <div className="min-w-0 flex-1 text-xs">
                    <p className="line-clamp-1 font-medium text-stone-800">{L(p.name)}</p>
                    <p className="text-stone-500">
                      {L(COLORS[v.color].name)}
                      {v.size && ` · ${v.size}`} · {fmtQty(l.qty, p.unit)}
                      {l.stitch && ' · ✂'}
                    </p>
                  </div>
                  <p className="text-sm font-semibold">{money(Math.round(p.price * l.qty))}</p>
                </div>
              )
            })}
          </div>
          {quote ? (
            <OrderSummary totals={quote.totals}>
              <p className="mt-3 text-xs text-stone-500">{t('order.eta', { d: date(new Date(Date.now() + quote.etaDays * 86_400_000).toISOString(), false) })}</p>
              {quote.problems.map((p) => (
                <p key={p.key + p.message.en} className="mt-2 text-xs font-semibold text-red-700">
                  {L(p.message)}
                </p>
              ))}
              {err && (
                <div className="mt-3">
                  <Alert tone="error">{err}</Alert>
                </div>
              )}
              <button className="btn-primary mt-4 w-full py-3" onClick={place} disabled={busy || quote.problems.length > 0 || !address}>
                {busy ? t('common.loading') : t('checkout.place', { amt: money(quote.totals.total) })}
              </button>
            </OrderSummary>
          ) : (
            <Spinner />
          )}
        </div>
      </div>
    </div>
  )
}
