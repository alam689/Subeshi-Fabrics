import { useState, type FormEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { api } from '../api'
import { Alert, ErrorBox, Spinner } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useAsync } from '../lib/useAsync'
import { useAuth } from '../state/auth'
import { useToast } from '../state/toast'

/** A stand-in for the bKash checkout page, for the demo. */
export default function BkashPay() {
  const { orderId = '' } = useParams()
  const { t, money } = useI18n()
  const { customer } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const { data: order, error, loading } = useAsync(() => api.order(orderId), [orderId])
  const [wallet, setWallet] = useState(customer?.mobile ?? '')
  const [pin, setPin] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  if (loading) return <Spinner />
  if (error || !order) return <div className="mx-auto max-w-md px-4 py-16">{error && <ErrorBox error={error} />}</div>

  const pay = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await api.payBkash(order.id, wallet, pin)
      toast(t('pay.paid'))
      nav(`/orders/${order.id}?placed=1`)
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <div className="overflow-hidden rounded-3xl bg-white shadow-xl ring-1 ring-stone-200">
        <div className="bg-[#e2136e] px-6 py-5 text-white">
          <p className="text-2xl font-bold tracking-tight">bKash</p>
          <p className="text-sm text-white/80">{t('pay.title')}</p>
        </div>
        <div className="border-b border-stone-100 px-6 py-4 text-sm">
          <div className="flex justify-between">
            <span className="text-stone-500">{t('brand.name')}</span>
            <span className="font-mono text-xs">{order.id}</span>
          </div>
          <div className="mt-1 flex justify-between">
            <span className="text-stone-500">{t('pay.amount')}</span>
            <span className="text-lg font-bold">{money(order.totals.total)}</span>
          </div>
        </div>
        {order.status !== 'AWAITING_PAYMENT' ? (
          <div className="p-6">
            <Alert tone="success">{t('pay.paid')}</Alert>
            <Link to={`/orders/${order.id}`} className="btn-primary mt-4 w-full">
              {t('orders.view')}
            </Link>
          </div>
        ) : (
          <form onSubmit={pay} className="space-y-4 p-6">
            <div>
              <label className="label" htmlFor="wallet">
                {t('pay.wallet')}
              </label>
              <input id="wallet" className="input" inputMode="tel" value={wallet} onChange={(e) => setWallet(e.target.value)} placeholder="01XXXXXXXXX" required />
            </div>
            <div>
              <label className="label" htmlFor="pin">
                {t('pay.pin')}
              </label>
              <input id="pin" className="input tracking-[0.5em]" type="password" inputMode="numeric" maxLength={5} value={pin} onChange={(e) => setPin(e.target.value)} required />
            </div>
            <p className="text-xs text-stone-500">{t('pay.demo')}</p>
            {err && <Alert tone="error">{err}</Alert>}
            <button className="btn w-full bg-[#e2136e] py-3 text-white hover:bg-[#c50f5f]" disabled={busy}>
              {busy ? t('common.loading') : t('pay.confirm')}
            </button>
            <Link to={`/orders/${order.id}`} className="block text-center text-xs text-stone-500 underline">
              {t('pay.later')}
            </Link>
          </form>
        )}
      </div>
    </div>
  )
}
