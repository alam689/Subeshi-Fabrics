import { useState } from 'react'
import { adminApi, CATEGORIES, COLORS, type Product } from '@sf/shared'
import { ProductArt } from '../../components/ui'
import { useAsync } from '../../lib/useAsync'
import { Fail, Loading, money, num, PageHead, qty, useNotify } from '../lib'

const stockOf = (p: Product) => p.variants.reduce((n, v) => n + v.stock, 0)
const low = (p: Product, s: number) => s <= (p.unit === 'yard' ? 10 : 2)

function Editor({ product, onClose, onSaved }: { product: Product; onClose: () => void; onSaved: (p: Product) => void }) {
  const notify = useNotify()
  const [p, setP] = useState(product)
  const [price, setPrice] = useState(String(product.price / 100))
  const [mrp, setMrp] = useState(product.mrp ? String(product.mrp / 100) : '')
  const [busy, setBusy] = useState(false)

  const save = async () => {
    setBusy(true)
    try {
      const saved = await adminApi.saveProduct({ ...p, price: Math.round(Number(price) * 100), mrp: mrp ? Math.round(Number(mrp) * 100) : undefined })
      notify(`Saved ${saved.name.en}`)
      onSaved(saved)
    } catch (e) {
      notify((e as Error).message, 'error')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true">
      <button className="absolute inset-0 bg-black/30" onClick={onClose} aria-label="Close" />
      <div className="relative flex h-full w-full max-w-lg flex-col bg-white shadow-xl">
        <div className="flex items-center gap-3 border-b border-stone-200 p-4">
          <ProductArt art={p.art} colorKey={p.variants[0].color} productId={p.id} size="sm" className="h-12 w-10 rounded" />
          <div className="min-w-0 flex-1">
            <p className="truncate font-semibold">{p.name.en}</p>
            <p className="text-xs text-stone-500">
              {p.id} · sold per {p.unit}
            </p>
          </div>
          <button onClick={onClose} className="text-stone-500">
            ✕
          </button>
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2">
              <label className="label">Name (English)</label>
              <input className="input" value={p.name.en} onChange={(e) => setP({ ...p, name: { ...p.name, en: e.target.value } })} />
            </div>
            <div className="col-span-2">
              <label className="label">Name (Bangla)</label>
              <input className="input" value={p.name.bn} onChange={(e) => setP({ ...p, name: { ...p.name, bn: e.target.value } })} />
            </div>
            <div>
              <label className="label">Price (৳ per {p.unit})</label>
              <input className="input" type="number" min="1" step="1" value={price} onChange={(e) => setPrice(e.target.value)} />
            </div>
            <div>
              <label className="label">Was price (৳, optional)</label>
              <input className="input" type="number" min="0" step="1" value={mrp} onChange={(e) => setMrp(e.target.value)} placeholder="no sale" />
            </div>
          </div>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={p.active} onChange={(e) => setP({ ...p, active: e.target.checked })} className="accent-wine-700" />
            Show in the store
          </label>
          <div>
            <p className="label">Stock by variant ({p.unit === 'yard' ? 'yards' : p.unit === 'than' ? 'thans' : 'pieces'})</p>
            <table className="w-full">
              <tbody>
                {p.variants.map((v, i) => (
                  <tr key={v.id}>
                    <td className="td">
                      <span className="flex items-center gap-2">
                        <span className="h-3.5 w-3.5 rounded-full border border-black/15" style={{ backgroundColor: COLORS[v.color]?.hex }} />
                        {COLORS[v.color]?.name.en}
                        {v.size && <span className="text-stone-500">· {v.size}</span>}
                      </span>
                      <span className="font-mono text-[10px] text-stone-400">{v.sku}</span>
                    </td>
                    <td className="td w-28">
                      <input
                        className={`input text-right ${v.stock <= 0 ? 'border-red-300' : low(p, v.stock) ? 'border-amber-300' : ''}`}
                        type="number"
                        min="0"
                        step={p.step}
                        value={v.stock}
                        onChange={(e) => setP({ ...p, variants: p.variants.map((x, k) => (k === i ? { ...x, stock: Number(e.target.value) } : x)) })}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        <div className="flex gap-2 border-t border-stone-200 p-4">
          <button className="btn-primary" onClick={save} disabled={busy}>
            Save changes
          </button>
          <button className="btn-outline" onClick={onClose}>
            Cancel
          </button>
        </div>
      </div>
    </div>
  )
}

export default function Products() {
  const { data, error, loading, reload, setData } = useAsync(() => adminApi.products(), [])
  const [cat, setCat] = useState('')
  const [q, setQ] = useState('')
  const [lowOnly, setLowOnly] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)

  if (loading && !data) return <Loading />
  if (error || !data) return error ? <Fail error={error} retry={reload} /> : null

  const rows = data.filter(
    (p) =>
      (!cat || p.categoryId === cat) &&
      (!q || p.name.en.toLowerCase().includes(q.toLowerCase()) || p.name.bn.includes(q)) &&
      (!lowOnly || p.variants.some((v) => low(p, v.stock))),
  )

  return (
    <div>
      <PageHead title="Products & stock" sub={`${data.length} products · ${data.reduce((n, p) => n + p.variants.length, 0)} variants`}>
        <div className="flex flex-wrap gap-2">
          <input className="input w-52!" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} />
          <select className="input w-auto!" value={cat} onChange={(e) => setCat(e.target.value)}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name.en}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-1.5 rounded-md bg-white px-2.5 text-xs">
            <input type="checkbox" checked={lowOnly} onChange={(e) => setLowOnly(e.target.checked)} className="accent-wine-700" /> Low stock
          </label>
        </div>
      </PageHead>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[760px]">
          <thead>
            <tr>
              <th className="th">Product</th>
              <th className="th">Category</th>
              <th className="th text-right">Price</th>
              <th className="th text-right">Stock</th>
              <th className="th">Variants low / out</th>
              <th className="th">Status</th>
              <th className="th" />
            </tr>
          </thead>
          <tbody>
            {rows.map((p) => {
              const s = stockOf(p)
              const out = p.variants.filter((v) => v.stock <= 0).length
              const lowN = p.variants.filter((v) => v.stock > 0 && low(p, v.stock)).length
              return (
                <tr key={p.id} className="hover:bg-stone-50">
                  <td className="td">
                    <span className="flex items-center gap-2.5">
                      <ProductArt art={p.art} colorKey={p.variants[0].color} productId={p.id} size="sm" className="h-11 w-9 shrink-0 rounded" />
                      <span>
                        <span className="block font-medium">{p.name.en}</span>
                        <span className="block text-xs text-stone-500">{p.name.bn}</span>
                      </span>
                    </span>
                  </td>
                  <td className="td text-stone-600">{CATEGORIES.find((c) => c.id === p.categoryId)?.name.en}</td>
                  <td className="td text-right tabular-nums">
                    {money(p.price)}
                    <span className="block text-[11px] text-stone-500">per {p.unit}</span>
                  </td>
                  <td className="td text-right tabular-nums">{qty(s, p.unit)}</td>
                  <td className="td text-xs">
                    {lowN > 0 && <span className="mr-1.5 rounded bg-amber-100 px-1.5 py-0.5 text-amber-800">{num(lowN)} low</span>}
                    {out > 0 && <span className="rounded bg-red-100 px-1.5 py-0.5 text-red-800">{num(out)} out</span>}
                    {!lowN && !out && <span className="text-stone-400">—</span>}
                  </td>
                  <td className="td">{p.active ? <span className="text-xs font-medium text-emerald-700">Live</span> : <span className="text-xs text-stone-500">Hidden</span>}</td>
                  <td className="td text-right">
                    <button className="btn-outline" onClick={() => setEditing(p)}>
                      Edit
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      {editing && (
        <Editor
          product={editing}
          onClose={() => setEditing(null)}
          onSaved={(saved) => {
            setData(data.map((x) => (x.id === saved.id ? saved : x)))
            setEditing(null)
          }}
        />
      )}
    </div>
  )
}
