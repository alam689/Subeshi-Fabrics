import { Link, Navigate } from 'react-router-dom'
import { api } from '../api'
import { Empty, ErrorBox, ProductArt, Spinner, StatusBadge } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useAsync } from '../lib/useAsync'
import { useAuth } from '../state/auth'

export default function Orders() {
  const { customer, ready } = useAuth()
  if (!ready) return <Spinner />
  if (!customer) return <Navigate to="/login?next=/orders" replace />
  return <OrderList />
}

function OrderList() {
  const { t, money, date } = useI18n()
  const { data, error, loading, reload } = useAsync(() => api.orders(), [])

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="font-title text-3xl text-wine-900 md:text-4xl">{t('orders.title')}</h1>
      <div className="zari-rule mt-3 mb-8 w-24" />
      {loading ? (
        <Spinner />
      ) : error ? (
        <ErrorBox error={error} retry={reload} />
      ) : !data?.length ? (
        <Empty
          action={
            <Link to="/products" className="btn-primary">
              {t('cart.startShopping')}
            </Link>
          }
        >
          {t('orders.empty')}
        </Empty>
      ) : (
        <ul className="space-y-4">
          {data.map((o) => (
            <li key={o.id}>
              <Link to={`/orders/${o.id}`} className="card flex flex-wrap items-center gap-4 p-4 transition hover:border-wine-300 hover:shadow-sm">
                <div className="flex -space-x-4">
                  {o.lines.slice(0, 3).map((l, i) => (
                    <ProductArt key={i} art={l.art} colorKey={l.colorKey} productId={l.productId} size="sm" className="h-16 w-14 rounded-xl ring-2 ring-white" />
                  ))}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm font-semibold">{o.id}</span>
                    <StatusBadge status={o.status} />
                  </p>
                  <p className="mt-1 text-xs text-stone-500">
                    {t('orders.placed', { d: date(o.createdAt, false) })} · {t('orders.items', { n: o.lines.length })}
                  </p>
                </div>
                <p className="font-bold text-wine-900">{money(o.totals.total)}</p>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
