import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { adminApi, type OrderStatus } from '@sf/shared'
import { useAsync } from '../../lib/useAsync'
import { AStatus, date, Fail, Loading, money, PageHead, STATUS_LABEL } from '../lib'

const TABS: (OrderStatus | 'ALL')[] = ['ALL', 'PLACED', 'CONFIRMED', 'TAILORING', 'PACKED', 'SHIPPED', 'AWAITING_PAYMENT', 'DELIVERED', 'CANCELLED', 'RETURNED']

export default function Orders() {
  const [params, setParams] = useSearchParams()
  const status = (params.get('status') as OrderStatus | null) ?? 'ALL'
  const [q, setQ] = useState('')
  const { data, error, loading, reload } = useAsync(() => adminApi.orders({ status, q }), [status, q])

  return (
    <div>
      <PageHead title="Orders" sub="Confirm by phone, send stitched items to tailoring, pack and ship.">
        <input className="input w-64!" placeholder="Search order, name or mobile" value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHead>
      <div className="mb-3 flex gap-1 overflow-x-auto">
        {TABS.map((s) => (
          <button key={s} onClick={() => setParams(s === 'ALL' ? {} : { status: s })} className={`whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs font-medium ${status === s ? 'bg-wine-800 text-white' : 'bg-white text-stone-600 hover:bg-stone-50'}`}>
            {s === 'ALL' ? 'All' : STATUS_LABEL[s]}
          </button>
        ))}
      </div>
      {error ? (
        <Fail error={error} retry={reload} />
      ) : loading && !data ? (
        <Loading />
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[760px]">
            <thead>
              <tr>
                <th className="th">Order</th>
                <th className="th">Placed</th>
                <th className="th">Customer</th>
                <th className="th">Items</th>
                <th className="th">Payment</th>
                <th className="th">Status</th>
                <th className="th text-right">Total</th>
              </tr>
            </thead>
            <tbody>
              {data?.map((o) => (
                <tr key={o.id} className="hover:bg-stone-50">
                  <td className="td">
                    <Link to={`/admin/orders/${o.id}`} className="font-mono font-semibold text-wine-800 hover:underline">
                      {o.id}
                    </Link>
                  </td>
                  <td className="td text-stone-500">{date(o.createdAt)}</td>
                  <td className="td">
                    {o.customerName}
                    <span className="block text-xs text-stone-500">
                      {o.mobile} · {o.address.district}
                    </span>
                  </td>
                  <td className="td">
                    {o.lines.length}
                    {o.lines.some((l) => l.stitch) && <span className="ml-1.5 rounded bg-violet-100 px-1.5 py-0.5 text-[10px] font-semibold text-violet-800">✂ stitch</span>}
                  </td>
                  <td className="td text-xs">
                    {o.payment.method === 'cod' ? 'COD' : 'bKash'}
                    <span className="block text-stone-500">{o.payment.status.replace('_', ' ').toLowerCase()}</span>
                  </td>
                  <td className="td">
                    <AStatus status={o.status} />
                  </td>
                  <td className="td text-right font-medium tabular-nums">{money(o.totals.total)}</td>
                </tr>
              ))}
              {data && !data.length && (
                <tr>
                  <td className="td py-10 text-center text-stone-500" colSpan={7}>
                    No orders here.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
