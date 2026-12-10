import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { adminApi, COLORS, transitionProblem, TRANSITIONS, type OrderStatus } from '@sf/shared'
import { ProductArt } from '../../components/ui'
import { useAsync } from '../../lib/useAsync'
import { AStatus, date, Fail, Loading, money, num, qty, STATUS_LABEL, useNotify } from '../lib'

const ACTION_LABEL: Partial<Record<OrderStatus, string>> = {
  PLACED: 'Mark paid',
  CONFIRMED: 'Confirm order',
  TAILORING: 'Send to tailoring',
  PACKED: 'Mark packed',
  SHIPPED: 'Hand to courier',
  DELIVERED: 'Mark delivered',
  RETURNED: 'Returned to us',
  CANCELLED: 'Cancel order',
}

export default function OrderDetail() {
  const { id = '' } = useParams()
  const notify = useNotify()
  const { data: o, error, loading, reload, setData } = useAsync(() => adminApi.order(id), [id])
  const [note, setNote] = useState('')
  const [busy, setBusy] = useState(false)

  if (loading && !o) return <Loading />
  if (error || !o) return error ? <Fail error={error} retry={reload} /> : null

  const move = async (to: OrderStatus) => {
    if (to === 'CANCELLED' && !confirm(`Cancel ${o.id}? Stock goes back on the shelf.`)) return
    setBusy(true)
    try {
      setData(await adminApi.setStatus(o.id, to, note))
      setNote('')
      notify(`${o.id}: ${STATUS_LABEL[to]}`)
    } catch (e) {
      notify((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const actions = TRANSITIONS[o.status]

  return (
    <div>
      <Link to="/admin/orders" className="text-xs text-stone-500 hover:underline">
        ← Orders
      </Link>
      <div className="mt-2 mb-5 flex flex-wrap items-center gap-3">
        <h1 className="font-mono text-xl font-semibold">{o.id}</h1>
        <AStatus status={o.status} />
        <span className="text-stone-500">{date(o.createdAt)}</span>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <section className="card overflow-hidden">
            <h2 className="p-4 pb-2 font-semibold">Items</h2>
            <table className="w-full">
              <tbody>
                {o.lines.map((l, i) => (
                  <tr key={i}>
                    <td className="td w-14">
                      <ProductArt art={l.art} colorKey={l.colorKey} productId={l.productId} size="sm" className="h-14 w-12 rounded" />
                    </td>
                    <td className="td">
                      <p className="font-medium">{l.name.en}</p>
                      <p className="text-xs text-stone-500">
                        {COLORS[l.colorKey]?.name.en ?? l.colorKey}
                        {l.size && ` · ${l.size}`} · {qty(l.qty, l.unit)} × {money(l.unitPrice)}
                      </p>
                      {l.stitch && (
                        <div className="mt-2 rounded-md border border-violet-200 bg-violet-50 p-2 text-xs">
                          <p className="font-semibold text-violet-900">
                            ✂ Stitch for “{l.stitch.label}” · {l.stitch.status.toLowerCase()} · fee {money(l.stitch.fee)}
                          </p>
                          <p className="mt-1 text-violet-900/80">
                            Bust {num(l.stitch.bust)} · Waist {num(l.stitch.waist)} · Hip {num(l.stitch.hip)} · Shoulder {num(l.stitch.shoulder)} · Length {num(l.stitch.length)} · Sleeve {num(l.stitch.sleeve)} · Salwar {num(l.stitch.salwar)}
                          </p>
                          {l.stitch.note && <p className="mt-1 italic">“{l.stitch.note}”</p>}
                        </div>
                      )}
                    </td>
                    <td className="td text-right font-medium tabular-nums">{money(l.lineTotal)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="space-y-1 p-4 text-sm">
              {[
                ['Items', o.totals.subtotal],
                ['Tailoring', o.totals.tailoring],
                ['Delivery', o.totals.delivery],
                ['Discount', -o.totals.discount],
              ].map(([k, v]) => (
                <div key={k as string} className="flex justify-between text-stone-600">
                  <dt>{k}</dt>
                  <dd className="tabular-nums">{money(v as number)}</dd>
                </div>
              ))}
              <div className="flex justify-between border-t border-stone-200 pt-1.5 font-semibold">
                <dt>Total {o.coupon && <span className="ml-1 text-xs font-normal text-stone-500">({o.coupon})</span>}</dt>
                <dd className="tabular-nums">{money(o.totals.total)}</dd>
              </div>
            </dl>
          </section>

          <section className="card p-4">
            <h2 className="mb-3 font-semibold">History</h2>
            <ol className="space-y-2 border-l-2 border-stone-200 pl-4">
              {o.events.map((e, i) => (
                <li key={i} className="relative">
                  <span className="absolute top-1.5 -left-[21px] h-2 w-2 rounded-full bg-wine-700" />
                  <p>
                    <span className="font-medium">{STATUS_LABEL[e.status]}</span> <span className="text-stone-500">· {e.by}</span>
                  </p>
                  <p className="text-xs text-stone-500">
                    {date(e.at)}
                    {e.note && ` · ${e.note}`}
                  </p>
                </li>
              ))}
            </ol>
          </section>
        </div>

        <div className="space-y-4">
          {actions.length > 0 && (
            <section className="card p-4">
              <h2 className="mb-3 font-semibold">Next step</h2>
              <div className="space-y-2">
                {actions.map((s) => {
                  const problem = transitionProblem(o.status, s, o)
                  return (
                    <div key={s}>
                      <button className={`${s === 'CANCELLED' || s === 'RETURNED' ? 'btn-danger' : 'btn-primary'} w-full`} disabled={busy || !!problem} onClick={() => move(s)} title={problem}>
                        {ACTION_LABEL[s] ?? STATUS_LABEL[s]}
                      </button>
                      {problem && <p className="mt-1 text-[11px] text-stone-500">{problem}</p>}
                    </div>
                  )
                })}
              </div>
              <label className="label mt-3" htmlFor="note">
                Note (optional)
              </label>
              <input id="note" className="input" placeholder="e.g. confirmed by phone" value={note} onChange={(e) => setNote(e.target.value)} />
              {o.status === 'TAILORING' && (
                <Link to="/admin/tailoring" className="mt-3 block text-xs font-semibold text-violet-700">
                  Open the tailoring board →
                </Link>
              )}
            </section>
          )}
          <section className="card space-y-3 p-4">
            <div>
              <p className="label">Customer</p>
              <p className="font-medium">{o.customerName}</p>
              <a href={`tel:${o.mobile}`} className="text-wine-700 underline">
                {o.mobile}
              </a>
            </div>
            <div>
              <p className="label">Deliver to ({o.zone === 'dhaka' ? 'inside Dhaka' : 'outside Dhaka'})</p>
              <p>
                {o.address.name} · {o.address.mobile}
              </p>
              <p className="text-stone-600">
                {o.address.line}, {o.address.area}, {o.address.district}
              </p>
              <p className="mt-1 text-xs text-stone-500">Promised by {date(o.eta, false)}</p>
            </div>
            <div>
              <p className="label">Payment</p>
              <p>
                {o.payment.method === 'cod' ? 'Cash on delivery' : 'bKash'} · <span className="font-medium">{o.payment.status.replace('_', ' ').toLowerCase()}</span>
              </p>
              {o.payment.txnId && <p className="font-mono text-xs text-stone-500">{o.payment.txnId}</p>}
            </div>
            {o.note && (
              <div>
                <p className="label">Customer note</p>
                <p className="italic">“{o.note}”</p>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}
