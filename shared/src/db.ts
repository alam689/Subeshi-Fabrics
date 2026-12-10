/**
 * The in-browser demo database: one JSON document in localStorage, seeded from the catalog with
 * a few customers and two weeks of sample orders so the admin dashboard has something to show.
 */
import { CATEGORIES, PRODUCTS } from './data/catalog'
import { zoneOf } from './data/locations'
import { SLIDES } from './data/slides'
import { linePrice, TAILOR_FLOW } from './rules'
import { runtime } from './runtime'
import type { Category, Customer, Measurements, Order, OrderLine, OrderStatus, Product, Slide, Staff } from './types'

export interface Db {
  version: 2
  seq: number
  categories: Category[]
  products: Product[]
  slides: Slide[]
  customers: Customer[]
  orders: Order[]
  staff: Staff[]
}

export const STAFF: Staff[] = [
  { id: 'st-owner', name: 'Sultana Begum', role: 'owner', phone: '01711000001' },
  { id: 'st-manager', name: 'Rashed Karim', role: 'manager', phone: '01711000002' },
  { id: 'st-tailor', name: 'Abdul Master', role: 'tailor', phone: '01711000003' },
  { id: 'st-packer', name: 'Mitu Akter', role: 'packer', phone: '01711000004' },
]

const M = (label: string, bust: number, waist: number, hip: number): Measurements => ({
  id: `m-${label.toLowerCase()}`,
  label,
  bust,
  waist,
  hip,
  shoulder: 14,
  length: 42,
  sleeve: 17,
  salwar: 39,
  note: '',
})

const CUSTOMERS: Customer[] = [
  ['c-1', '01712345678', 'Nusrat Jahan', 'Dhaka', 'Dhanmondi', 'House 12, Road 7A'],
  ['c-2', '01819876543', 'Farzana Rahman', 'Chattogram', 'GEC Circle', 'Flat 4B, Lake View Tower'],
  ['c-3', '01556677889', 'Tahmina Akter', 'Dhaka', 'Mirpur 10', 'Block C, Lane 3, House 22'],
  ['c-4', '01922334455', 'Shirin Sultana', 'Sylhet', 'Zindabazar', '2nd floor, Rose Villa'],
  ['c-5', '01633445566', 'Rumana Islam', 'Rajshahi', 'Shaheb Bazar', 'House 5, Ghoramara'],
  ['c-6', '01744556677', 'Moushumi Hoque', 'Dhaka', 'Uttara Sector 7', 'Road 18, House 41'],
].map(([id, mobile, name, district, area, line], i) => ({
  id,
  mobile,
  name,
  email: '',
  addresses: [{ id: `a-${id}`, label: 'Home', name, mobile, district, area, line }],
  measurements: i % 2 === 0 ? [M('Me', 36 + i, 30 + i, 40 + i)] : [],
  createdAt: new Date(Date.now() - (60 - i * 5) * 86_400_000).toISOString(),
}))

/** Small deterministic random generator, so the sample data is the same on every reset. */
function rng(seed: number) {
  return () => {
    seed = (seed * 1103515245 + 12345) % 2147483648
    return seed / 2147483648
  }
}

function sampleOrders(products: Product[]): { orders: Order[]; seq: number } {
  const rand = rng(7)
  const pick = <T,>(a: T[]) => a[Math.floor(rand() * a.length)]
  const orders: Order[] = []
  let seq = 10240
  const statuses: OrderStatus[] = ['DELIVERED', 'DELIVERED', 'DELIVERED', 'SHIPPED', 'PACKED', 'TAILORING', 'CONFIRMED', 'PLACED', 'PLACED', 'CANCELLED']
  for (let i = 0; i < 26; i++) {
    const daysAgo = Math.floor((26 - i) / 2)
    const created = new Date(Date.now() - daysAgo * 86_400_000 - Math.floor(rand() * 8) * 3_600_000)
    let status = daysAgo > 6 ? pick(['DELIVERED', 'DELIVERED', 'CANCELLED', 'RETURNED'] as OrderStatus[]) : pick(statuses)
    const c = pick(CUSTOMERS)
    const lines: OrderLine[] = []
    const n = 1 + Math.floor(rand() * 3)
    for (let k = 0; k < n; k++) {
      const p = pick(products)
      const v = pick(p.variants)
      const qty = p.unit === 'yard' ? 1 + Math.floor(rand() * 6) / 2 + 1 : 1 + Math.floor(rand() * 2)
      const stitched = !!p.stitch && rand() < 0.6 && status !== 'CANCELLED'
      lines.push({
        productId: p.id,
        variantId: v.id,
        slug: p.slug,
        name: p.name,
        colorKey: v.color,
        size: v.size,
        unit: p.unit,
        qty,
        unitPrice: p.price,
        lineTotal: linePrice(p, qty),
        art: p.art,
        stitch:
          stitched && p.stitch
            ? {
                ...M('Me', 36, 30, 40),
                fee: p.stitch.fee * qty,
                status:
                  status === 'TAILORING' ? TAILOR_FLOW[Math.floor(rand() * 4)] : status === 'CONFIRMED' || status === 'PLACED' ? 'QUEUED' : 'READY',
              }
            : undefined,
      })
    }
    if (status === 'TAILORING' && !lines.some((l) => l.stitch)) status = 'CONFIRMED'
    const subtotal = lines.reduce((s, l) => s + l.lineTotal, 0)
    const tailoring = lines.reduce((s, l) => s + (l.stitch?.fee ?? 0), 0)
    const a = c.addresses[0]
    const zone = zoneOf(a.district)
    const delivery = subtotal >= 500_000 ? 0 : zone === 'dhaka' ? 7000 : 13000
    const method = rand() < 0.55 ? 'cod' : 'bkash'
    const path: OrderStatus[] = ['PLACED', 'CONFIRMED', ...(lines.some((l) => l.stitch) ? ['TAILORING' as const] : []), 'PACKED', 'SHIPPED', 'DELIVERED']
    const reached = status === 'CANCELLED' ? ['PLACED' as const] : status === 'RETURNED' ? [...path.slice(0, -1)] : path.slice(0, path.indexOf(status) + 1)
    const events = [...reached, ...(status === 'CANCELLED' || status === 'RETURNED' ? [status] : [])].map((s, j) => ({
      at: new Date(created.getTime() + j * 20 * 3_600_000).toISOString(),
      status: s,
      by: j === 0 ? 'customer' : 'Rashed Karim',
    }))
    orders.push({
      id: `SF-${++seq}`,
      customerId: c.id,
      customerName: c.name,
      mobile: c.mobile,
      createdAt: created.toISOString(),
      lines,
      address: { name: a.name, mobile: a.mobile, district: a.district, area: a.area, line: a.line },
      zone,
      payment: {
        method,
        status:
          method === 'bkash'
            ? status === 'CANCELLED' ? 'REFUNDED' : 'PAID'
            : status === 'DELIVERED' ? 'COD_COLLECTED' : status === 'CANCELLED' || status === 'RETURNED' ? 'FAILED' : 'COD_DUE',
        txnId: method === 'bkash' ? `BK${Math.floor(rand() * 1e8)}` : undefined,
      },
      status,
      events,
      totals: { subtotal, tailoring, delivery, discount: 0, total: subtotal + tailoring + delivery },
      eta: new Date(created.getTime() + (zone === 'dhaka' ? 2 : 4) * 86_400_000 + (tailoring ? 5 * 86_400_000 : 0)).toISOString(),
    })
  }
  return { orders: orders.reverse(), seq }
}

export function seedDb(): Db {
  const products = structuredClone(PRODUCTS)
  const { orders, seq } = sampleOrders(products)
  return {
    version: 2,
    seq,
    categories: structuredClone(CATEGORIES),
    products,
    slides: structuredClone(SLIDES),
    customers: structuredClone(CUSTOMERS),
    orders,
    staff: structuredClone(STAFF),
  }
}

export function loadDb(): Db {
  const db = runtime.db.load()
  // Slides are site content, not data anyone edits here: always take them from the code, so a saved
  // demo database picks up new slides without being reset.
  // New catalog products are added to a saved database too; products already in it keep their edits and stock.
  if (db && db.version === 2) {
    const have = new Set(db.products.map((p) => p.id))
    const added = PRODUCTS.filter((p) => !have.has(p.id))
    return { ...db, slides: structuredClone(SLIDES), products: added.length ? [...db.products, ...structuredClone(added)] : db.products }
  }
  const fresh = seedDb()
  runtime.db.save(fresh)
  return fresh
}

/** Read the database, let `fn` change it, and save it. */
export function mutate<T>(fn: (db: Db) => T): T {
  const db = loadDb()
  const out = fn(db)
  runtime.db.save(db)
  return out
}

export function resetDb() {
  runtime.db.reset()
}

/** A short pause, so the demo shows loading states the way a real network would. */
export function delay<T>(value: T, ms = 160): Promise<T> {
  if (!runtime.latency) return Promise.resolve(structuredClone(value))
  return new Promise((r) => setTimeout(() => r(structuredClone(value)), ms))
}

export function uid(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 10)}`
}
