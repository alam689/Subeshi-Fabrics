import type { ReactNode } from 'react'
import { FREE_DELIVERY_FROM, type Totals } from '@sf/shared'
import { useI18n } from '../lib/i18n'

/** The money box shown on the bag, checkout and order pages. */
export function OrderSummary({ totals, children, freeHint = false }: { totals: Totals; children?: ReactNode; freeHint?: boolean }) {
  const { t, money } = useI18n()
  const row = (label: string, value: string, cls = '') => (
    <div className={`flex justify-between gap-4 ${cls}`}>
      <dt className="text-stone-600">{label}</dt>
      <dd className="font-medium">{value}</dd>
    </div>
  )
  const short = FREE_DELIVERY_FROM - totals.subtotal
  return (
    <div className="card p-5">
      <h2 className="mb-4 font-semibold text-wine-950">{t('cart.summary')}</h2>
      <dl className="space-y-2.5 text-sm">
        {row(t('cart.subtotal'), money(totals.subtotal))}
        {totals.tailoring > 0 && row(t('cart.tailoring'), money(totals.tailoring))}
        {row(t('cart.delivery'), totals.delivery === 0 ? t('cart.free') : money(totals.delivery))}
        {totals.discount > 0 && row(t('cart.discount'), `− ${money(totals.discount)}`, 'text-emerald-700')}
        <div className="flex justify-between gap-4 border-t border-stone-200 pt-3 text-base">
          <dt className="font-semibold">{t('cart.total')}</dt>
          <dd className="font-bold text-wine-900">{money(totals.total)}</dd>
        </div>
      </dl>
      {freeHint && short > 0 && totals.delivery > 0 && (
        <div className="mt-4">
          <div className="h-1.5 overflow-hidden rounded-full bg-stone-100">
            <div className="h-full rounded-full bg-gold-400" style={{ width: `${Math.min(100, (totals.subtotal / FREE_DELIVERY_FROM) * 100)}%` }} />
          </div>
          <p className="mt-1.5 text-xs text-stone-500">{t('cart.freeHint', { amt: money(short) })}</p>
        </div>
      )}
      {children}
    </div>
  )
}
