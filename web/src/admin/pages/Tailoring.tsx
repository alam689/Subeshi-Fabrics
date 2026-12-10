import { Link } from 'react-router-dom'
import { adminApi, COLORS, nextTailorStatus, TAILOR_FLOW, type TailorStatus } from '@sf/shared'
import { ProductArt } from '../../components/ui'
import { useAsync } from '../../lib/useAsync'
import { date, Fail, Loading, num, PageHead, useNotify } from '../lib'

const LABEL: Record<TailorStatus, string> = { QUEUED: 'Queue', CUTTING: 'Cutting', STITCHING: 'Stitching', FINISHING: 'Finishing', READY: 'Ready' }

/** The tailors' board: every stitched item of open orders, by stage. */
export default function Tailoring() {
  const notify = useNotify()
  const { data, error, loading, reload } = useAsync(() => adminApi.tailorJobs(), [])

  if (loading && !data) return <Loading />
  if (error || !data) return error ? <Fail error={error} retry={reload} /> : null

  const advance = async (orderId: string, lineIndex: number, to: TailorStatus) => {
    try {
      await adminApi.setTailorStatus(orderId, lineIndex, to)
      notify(`${orderId}: ${LABEL[to].toLowerCase()}`)
      reload()
    } catch (e) {
      notify((e as Error).message, 'error')
    }
  }

  return (
    <div>
      <PageHead title="Tailoring" sub="Stitched items from open orders. Items start once the order is sent to tailoring; when all are ready, pack the order." />
      <div className="grid gap-3 overflow-x-auto md:grid-cols-5">
        {TAILOR_FLOW.map((stage) => {
          const jobs = data.filter((j) => j.line.stitch!.status === stage)
          return (
            <section key={stage} className="min-w-56 rounded-lg bg-stone-200/60 p-2">
              <h2 className="flex items-center justify-between px-1 pb-2 text-xs font-semibold uppercase tracking-wide text-stone-600">
                {LABEL[stage]} <span className="rounded-full bg-white px-2 py-0.5 text-[11px]">{jobs.length}</span>
              </h2>
              <div className="space-y-2">
                {jobs.map((j) => {
                  const s = j.line.stitch!
                  const next = nextTailorStatus(s.status)
                  const late = new Date(j.eta).getTime() < Date.now()
                  return (
                    <article key={j.orderId + j.lineIndex} className="rounded-md border border-stone-200 bg-white p-2.5 shadow-sm">
                      <div className="flex gap-2">
                        <ProductArt art={j.line.art} colorKey={j.line.colorKey} productId={j.line.productId} size="sm" className="h-12 w-10 shrink-0 rounded" />
                        <div className="min-w-0 text-xs">
                          <Link to={`/admin/orders/${j.orderId}`} className="font-mono font-semibold text-wine-800 hover:underline">
                            {j.orderId}
                          </Link>
                          <p className="truncate font-medium">{j.line.name.en}</p>
                          <p className="text-stone-500">
                            {COLORS[j.line.colorKey]?.name.en} · ×{num(j.line.qty)}
                          </p>
                        </div>
                      </div>
                      <p className="mt-2 text-[11px] leading-snug text-stone-600">
                        <span className="font-semibold">{j.customerName}</span> ({s.label}): B {num(s.bust)} · W {num(s.waist)} · H {num(s.hip)} · Sh {num(s.shoulder)} · L {num(s.length)} · Sl {num(s.sleeve)}
                        {s.note && <span className="block italic">“{s.note}”</span>}
                      </p>
                      <p className={`mt-1 text-[11px] ${late ? 'font-semibold text-red-700' : 'text-stone-500'}`}>Due {date(j.eta, false)}</p>
                      {j.orderStatus !== 'TAILORING' ? (
                        <p className="mt-2 rounded bg-amber-50 px-2 py-1 text-[11px] text-amber-800">Order is {j.orderStatus.toLowerCase()}: send it to tailoring first.</p>
                      ) : (
                        next && (
                          <button className="btn-primary mt-2 w-full py-1 text-xs" onClick={() => advance(j.orderId, j.lineIndex, next)}>
                            → {LABEL[next]}
                          </button>
                        )
                      )}
                    </article>
                  )
                })}
                {!jobs.length && <p className="px-1 py-4 text-center text-xs text-stone-500">Empty</p>}
              </div>
            </section>
          )
        })}
      </div>
    </div>
  )
}
