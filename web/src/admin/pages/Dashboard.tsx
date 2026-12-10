import { Link } from 'react-router-dom'
import { adminApi, type OrderStatus } from '@sf/shared'
import { useAsync } from '../../lib/useAsync'
import { AStatus, date, Fail, Loading, money, num, PageHead, qty, STATUS_DOT, STATUS_LABEL, useSession } from '../lib'

function Kpi({ label, value, hint, to }: { label: string; value: string; hint?: string; to?: string }) {
  const body = (
    <>
      <p className="text-xs font-medium text-stone-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold tabular-nums text-stone-900">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-stone-500">{hint}</p>}
    </>
  )
  return to ? (
    <Link to={to} className="card block p-4 hover:border-wine-300">
      {body}
    </Link>
  ) : (
    <div className="card p-4">{body}</div>
  )
}

function RevenueChart({ daily }: { daily: { date: string; revenue: number; orders: number }[] }) {
  const max = Math.max(1, ...daily.map((d) => d.revenue))
  const W = 560
  const H = 160
  const bw = W / daily.length
  return (
    <svg viewBox={`0 0 ${W} ${H + 22}`} className="w-full" role="img" aria-label="Revenue per day, last 14 days">
      {[0.25, 0.5, 0.75, 1].map((f) => (
        <line key={f} x1="0" x2={W} y1={H - H * f} y2={H - H * f} stroke="#e7e5e4" strokeWidth="1" />
      ))}
      {daily.map((d, i) => {
        const h = (d.revenue / max) * (H - 8)
        const today = i === daily.length - 1
        return (
          <g key={d.date}>
            <rect x={i * bw + bw * 0.18} y={H - h} width={bw * 0.64} height={Math.max(h, 1)} rx="3" fill={today ? '#cfa040' : '#8b2c55'}>
              <title>
                {d.date}: {money(d.revenue)} from {d.orders} orders
              </title>
            </rect>
            {(i % 2 === 1 || today) && (
              <text x={i * bw + bw / 2} y={H + 15} textAnchor="middle" fontSize="10" fill="#78716c">
                {new Date(d.date).getDate()}
              </text>
            )}
          </g>
        )
      })}
    </svg>
  )
}

export default function Dashboard() {
  const { staff } = useSession()
  const { data, error, loading, reload } = useAsync(() => adminApi.dashboard(), [])
  if (loading && !data) return <Loading />
  if (error || !data) return error ? <Fail error={error} retry={reload} /> : null

  const statuses = (Object.keys(STATUS_LABEL) as OrderStatus[]).filter((s) => data.byStatus[s])
  const total = statuses.reduce((n, s) => n + (data.byStatus[s] ?? 0), 0)

  return (
    <div>
      <PageHead title={`Good day, ${staff.name.split(' ')[0]}`} sub="Subeshi Fabrics at a glance" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Orders today" value={num(data.todayOrders)} hint={money(data.todayRevenue)} />
        <Kpi label="Revenue, last 7 days" value={money(data.weekRevenue)} />
        <Kpi label="Open orders" value={num(data.openOrders)} hint="New, confirmed, tailoring, packed" to="/admin/orders" />
        <Kpi label="Stitching jobs open" value={num(data.tailoringOpen)} to="/admin/tailoring" />
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="card p-4 lg:col-span-2">
          <h2 className="mb-3 font-semibold">Revenue, last 14 days</h2>
          <RevenueChart daily={data.daily} />
        </section>
        <section className="card p-4">
          <h2 className="mb-3 font-semibold">Orders by status</h2>
          <div className="mb-3 flex h-2.5 overflow-hidden rounded-full">
            {statuses.map((s) => (
              <span key={s} className={STATUS_DOT[s]} style={{ width: `${((data.byStatus[s] ?? 0) / total) * 100}%` }} title={STATUS_LABEL[s]} />
            ))}
          </div>
          <ul className="space-y-1.5">
            {statuses.map((s) => (
              <li key={s} className="flex items-center justify-between">
                <Link to={`/admin/orders?status=${s}`} className="hover:underline">
                  <AStatus status={s} />
                </Link>
                <span className="tabular-nums text-stone-600">{data.byStatus[s]}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <section className="card overflow-hidden lg:col-span-2">
          <div className="flex items-center justify-between p-4 pb-2">
            <h2 className="font-semibold">Recent orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-wine-700">
              All orders →
            </Link>
          </div>
          <table className="w-full">
            <tbody>
              {data.recent.map((o) => (
                <tr key={o.id} className="hover:bg-stone-50">
                  <td className="td">
                    <Link to={`/admin/orders/${o.id}`} className="font-mono font-semibold text-wine-800">
                      {o.id}
                    </Link>
                  </td>
                  <td className="td">{o.customerName}</td>
                  <td className="td hidden text-stone-500 sm:table-cell">{date(o.createdAt)}</td>
                  <td className="td">
                    <AStatus status={o.status} />
                  </td>
                  <td className="td text-right tabular-nums">{money(o.totals.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
        <div className="space-y-4">
          <section className="card p-4">
            <h2 className="mb-2 font-semibold">Low stock</h2>
            {data.lowStock.length ? (
              <ul className="space-y-1.5">
                {data.lowStock.map((l) => (
                  <li key={l.productId + l.variant} className="flex justify-between gap-2 text-xs">
                    <span className="min-w-0 truncate">
                      {l.name} <span className="text-stone-500">· {l.variant}</span>
                    </span>
                    <span className={`shrink-0 font-semibold tabular-nums ${l.stock <= 0 ? 'text-red-700' : 'text-amber-700'}`}>{l.stock <= 0 ? 'Sold out' : qty(l.stock, l.unit as 'piece')}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-stone-500">Everything is well stocked.</p>
            )}
            <Link to="/admin/products" className="mt-3 block text-xs font-semibold text-wine-700">
              Manage stock →
            </Link>
          </section>
          <section className="card p-4">
            <h2 className="mb-2 font-semibold">Top sellers</h2>
            <ol className="space-y-1.5 text-xs">
              {data.topProducts.map((p, i) => (
                <li key={p.productId} className="flex justify-between gap-2">
                  <span className="truncate">
                    {i + 1}. {p.name}
                  </span>
                  <span className="shrink-0 tabular-nums text-stone-600">{money(p.revenue)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </div>
  )
}
