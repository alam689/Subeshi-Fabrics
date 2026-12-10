import { useState } from 'react'
import { adminApi } from '@sf/shared'
import { useAsync } from '../../lib/useAsync'
import { date, Fail, Loading, money, PageHead } from '../lib'

export default function Customers() {
  const { data, error, loading, reload } = useAsync(() => adminApi.customers(), [])
  const [q, setQ] = useState('')
  if (loading && !data) return <Loading />
  if (error || !data) return error ? <Fail error={error} retry={reload} /> : null
  const rows = data.filter((c) => !q || c.name.toLowerCase().includes(q.toLowerCase()) || c.mobile.includes(q))
  return (
    <div>
      <PageHead title="Customers" sub={`${data.length} customers, by total spent`}>
        <input className="input w-64!" placeholder="Search name or mobile" value={q} onChange={(e) => setQ(e.target.value)} />
      </PageHead>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead>
            <tr>
              <th className="th">Customer</th>
              <th className="th">Mobile</th>
              <th className="th">District</th>
              <th className="th">Measurements</th>
              <th className="th text-right">Orders</th>
              <th className="th text-right">Spent</th>
              <th className="th">Last order</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((c) => (
              <tr key={c.id} className="hover:bg-stone-50">
                <td className="td font-medium">{c.name}</td>
                <td className="td font-mono text-xs">{c.mobile}</td>
                <td className="td">{c.addresses[0]?.district ?? '—'}</td>
                <td className="td text-xs">{c.measurements.length ? c.measurements.map((m) => m.label).join(', ') : <span className="text-stone-400">none</span>}</td>
                <td className="td text-right tabular-nums">{c.orders}</td>
                <td className="td text-right font-medium tabular-nums">{money(c.spent)}</td>
                <td className="td text-stone-500">{c.lastOrder ? date(c.lastOrder, false) : '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
