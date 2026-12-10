import { createContext, useContext, type ReactNode } from 'react'
import { formatDate, formatMoney, formatNumber, type OrderStatus, type Staff, type Unit } from '@sf/shared'

/** Admin is English-only and dense; these are its small shared helpers. */
export const money = (p: number) => formatMoney(p, 'en')
export const num = (n: number) => formatNumber(n, 'en')
export const date = (iso: string, withTime = true) => formatDate(iso, 'en', withTime)
export const qty = (n: number, unit: Unit) => `${num(n)} ${unit === 'yard' ? 'yd' : unit === 'than' ? 'than' : 'pc'}`

export const STATUS_LABEL: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: 'Awaiting payment',
  PLACED: 'New',
  CONFIRMED: 'Confirmed',
  TAILORING: 'Tailoring',
  PACKED: 'Packed',
  SHIPPED: 'Shipped',
  DELIVERED: 'Delivered',
  CANCELLED: 'Cancelled',
  RETURNED: 'Returned',
}

export const STATUS_DOT: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: 'bg-amber-500',
  PLACED: 'bg-sky-500',
  CONFIRMED: 'bg-sky-700',
  TAILORING: 'bg-violet-600',
  PACKED: 'bg-indigo-500',
  SHIPPED: 'bg-indigo-700',
  DELIVERED: 'bg-emerald-600',
  CANCELLED: 'bg-stone-400',
  RETURNED: 'bg-stone-500',
}

export function AStatus({ status }: { status: OrderStatus }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-stone-200 bg-white px-2 py-0.5 text-xs font-medium">
      <span className={`h-1.5 w-1.5 rounded-full ${STATUS_DOT[status]}`} />
      {STATUS_LABEL[status]}
    </span>
  )
}

export function PageHead({ title, sub, children }: { title: string; sub?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-xl font-semibold text-stone-900">{title}</h1>
        {sub && <p className="text-sm text-stone-500">{sub}</p>}
      </div>
      {children}
    </div>
  )
}

export function Loading() {
  return <div className="py-16 text-center text-sm text-stone-500">Loading…</div>
}

export function Fail({ error, retry }: { error: Error; retry?: () => void }) {
  return (
    <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800">
      {error.message}{' '}
      {retry && (
        <button className="underline" onClick={retry}>
          Try again
        </button>
      )}
    </div>
  )
}

interface Session {
  staff: Staff
  signOut: () => void
}
export const SessionCtx = createContext<Session | null>(null)
export function useSession(): Session {
  const v = useContext(SessionCtx)
  if (!v) throw new Error('useSession outside AdminApp')
  return v
}

/** A tiny toast for admin actions. */
type Notify = (text: string, tone?: 'ok' | 'error') => void
export const NotifyCtx = createContext<Notify>(() => {})
export const useNotify = () => useContext(NotifyCtx)
