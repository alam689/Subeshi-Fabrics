import { useState } from 'react'
import { Link, Navigate, useParams, useSearchParams } from 'react-router-dom'
import { COLORS, CUSTOMER_CANCELLABLE, TIMELINE, type Order } from '@sf/shared'
import { api } from '../api'
import { OrderSummary } from '../components/OrderSummary'
import { Alert, ErrorBox, PaymentText, ProductArt, Spinner, StatusBadge, TailorBadge } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useAsync } from '../lib/useAsync'
import { useAuth } from '../state/auth'
import { useCatalog } from '../state/catalog'
import { useToast } from '../state/toast'

export default function OrderDetail() {
  const { customer, ready } = useAuth()
  const { id = '' } = useParams()
  if (!ready) return <Spinner />
  if (!customer) return <Navigate to={`/login?next=/orders/${id}`} replace />
  return <OrderView id={id} />
}

function Timeline({ order }: { order: Order }) {
  const { t, date } = useI18n()
  const stitched = order.lines.some((l) => l.stitch)
  const steps = TIMELINE.filter((s) => s !== 'TAILORING' || stitched)
  const reachedAt = (s: string) => order.events.find((e) => e.status === s)?.at
  const current = steps.indexOf(order.status)
  return (
    <ol className="relative grid gap-0 sm:grid-cols-[repeat(auto-fit,minmax(0,1fr))]">
      {steps.map((s, i) => {
        const done = i <= current || !!reachedAt(s)
        const at = reachedAt(s)
        return (
          <li key={s} className="relative flex gap-3 pb-5 sm:flex-col sm:items-center sm:pb-0 sm:text-center">
            {i < steps.length - 1 && <span className={`absolute top-3 left-3 h-full w-0.5 sm:top-3 sm:left-1/2 sm:h-0.5 sm:w-full ${i < current ? 'bg-wine-700' : 'bg-stone-200'}`} />}
            <span className={`relative z-10 grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-bold ${done ? 'bg-wine-800 text-white' : 'border-2 border-stone-300 bg-white text-stone-400'}`}>{done ? '✓' : i + 1}</span>
            <span className="sm:mt-2">
              <span className={`block text-sm font-semibold ${done ? 'text-wine-900' : 'text-stone-400'}`}>{t(`status.${s}`)}</span>
              {at && <span className="block text-[11px] text-stone-500">{date(at)}</span>}
            </span>
          </li>
        )
      })}
    </ol>
  )
}

function OrderView({ id }: { id: string }) {
  const { t, L, money, qty: fmtQty, date, num } = useI18n()
  const toast = useToast()
  const { reload: reloadCatalog } = useCatalog()
  const [params] = useSearchParams()
  const { data: order, error, loading, reload, setData } = useAsync(() => api.order(id), [id])
  const [busy, setBusy] = useState(false)

  if (loading && !order) return <Spinner />
  if (error || !order) return <div className="mx-auto max-w-3xl px-4 py-16">{error && <ErrorBox error={error} retry={reload} />}</div>

  const cancel = async () => {
    if (!confirm(t('order.cancelConfirm'))) return
    setBusy(true)
    try {
      setData(await api.cancelOrder(order.id, ''))
      reloadCatalog()
      toast(t('order.cancelled'), 'info')
    } catch (e) {
      toast((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const ended = order.status === 'CANCELLED' || order.status === 'RETURNED'

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Link to="/orders" className="text-sm text-stone-500 hover:text-wine-800">
        ← {t('orders.title')}
      </Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="font-title text-3xl text-wine-900">{t('order.title', { id: order.id })}</h1>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-sm text-stone-500">
        {t('orders.placed', { d: date(order.createdAt) })}
        {!ended && order.status !== 'DELIVERED' && ` · ${t('order.eta', { d: date(order.eta, false) })}`}
      </p>

      {params.get('placed') && order.status !== 'CANCELLED' && (
        <div className="mt-5">
          <Alert tone="success">{t('order.thanks')}</Alert>
        </div>
      )}

      {order.status === 'AWAITING_PAYMENT' && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <p className="flex-1 text-sm text-amber-900">{t('status.AWAITING_PAYMENT')}</p>
          <Link to={`/pay/${order.id}`} className="btn bg-[#e2136e] text-white hover:bg-[#c50f5f]">
            {t('order.payNow')}
          </Link>
        </div>
      )}

      {!ended && (
        <section className="card mt-6 p-5">
          <h2 className="mb-5 font-semibold">{t('order.timeline')}</h2>
          <Timeline order={order} />
        </section>
      )}

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_340px]">
        <section className="card p-5">
          <h2 className="mb-4 font-semibold">{t('order.items')}</h2>
          <ul className="divide-y divide-stone-100">
            {order.lines.map((l, i) => (
              <li key={i} className="flex gap-4 py-3">
                <Link to={`/p/${l.slug}?color=${l.colorKey}`}>
                  <ProductArt art={l.art} colorKey={l.colorKey} productId={l.productId} size="sm" className="h-20 w-16 shrink-0 rounded-xl" />
                </Link>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-medium">{L(l.name)}</p>
                  <p className="text-xs text-stone-500">
                    {L(COLORS[l.colorKey]?.name ?? { en: l.colorKey, bn: l.colorKey })}
                    {l.size && ` · ${l.size}`} · {fmtQty(l.qty, l.unit)} × {money(l.unitPrice)}
                  </p>
                  {l.stitch && (
                    <div className="mt-1.5 flex flex-wrap items-center gap-2">
                      <TailorBadge status={l.stitch.status} />
                      <span className="text-[11px] text-stone-500">
                        {l.stitch.label}: {num(l.stitch.bust)}/{num(l.stitch.waist)}/{num(l.stitch.hip)} · +{money(l.stitch.fee)}
                      </span>
                    </div>
                  )}
                </div>
                <p className="font-semibold">{money(l.lineTotal)}</p>
              </li>
            ))}
          </ul>
        </section>
        <div className="space-y-4">
          <OrderSummary totals={order.totals} />
          <div className="card space-y-4 p-5 text-sm">
            <div>
              <p className="label">{t('order.deliverTo')}</p>
              <p className="font-medium">
                {order.address.name} · {order.address.mobile}
              </p>
              <p className="text-stone-600">
                {order.address.line}, {order.address.area}, {order.address.district}
              </p>
            </div>
            <div>
              <p className="label">{t('order.payment')}</p>
              <PaymentText status={order.payment.status} />
              {order.payment.txnId && <p className="font-mono text-xs text-stone-500">{order.payment.txnId}</p>}
            </div>
            {order.coupon && <p className="text-xs text-stone-500">Coupon: {order.coupon}</p>}
          </div>
          {CUSTOMER_CANCELLABLE.includes(order.status) && (
            <button className="btn-danger w-full" onClick={cancel} disabled={busy}>
              {t('order.cancel')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}
