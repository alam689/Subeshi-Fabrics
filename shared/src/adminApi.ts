/** The back office's backend, running in the browser for the demo. */
import { cancelInDb, restoreStock } from './customerApi'
import { delay, loadDb, mutate, resetDb, type Db } from './db'
import { HOLDS_STOCK, transitionProblem } from './rules'
import { runtime } from './runtime'
import { ApiError, type Customer, type Order, type OrderStatus, type Paisa, type Product, type Staff, type StaffRole, type TailorStatus } from './types'

const SESSION = 'sf.admin.session'

export type Area = 'dashboard' | 'orders' | 'tailoring' | 'products' | 'customers'
export const PERMISSIONS: Record<StaffRole, Area[]> = {
  owner: ['dashboard', 'orders', 'tailoring', 'products', 'customers'],
  manager: ['dashboard', 'orders', 'tailoring', 'products', 'customers'],
  tailor: ['tailoring'],
  packer: ['orders', 'tailoring'],
}
export const can = (role: StaffRole, area: Area) => PERMISSIONS[role].includes(area)

function currentStaff(db: Db, area?: Area): Staff {
  const id = runtime.sessions.get(SESSION)
  const s = id ? db.staff.find((x) => x.id === id) : undefined
  if (!s) throw new ApiError('AUTH', 'Please sign in.')
  if (area && !can(s.role, area)) throw new ApiError('FORBIDDEN', 'Your role cannot do this.')
  return s
}

export interface DashboardData {
  todayOrders: number
  todayRevenue: Paisa
  weekRevenue: Paisa
  openOrders: number
  byStatus: Partial<Record<OrderStatus, number>>
  daily: { date: string; revenue: Paisa; orders: number }[]
  tailoringOpen: number
  lowStock: { productId: string; name: string; variant: string; stock: number; unit: string }[]
  topProducts: { productId: string; name: string; units: number; revenue: Paisa }[]
  recent: Order[]
}

export interface CustomerRow extends Customer {
  orders: number
  spent: Paisa
  lastOrder?: string
}

export interface TailorJob {
  orderId: string
  orderStatus: OrderStatus
  lineIndex: number
  customerName: string
  createdAt: string
  eta: string
  line: Order['lines'][number]
}

const counted = (o: Order) => o.status !== 'CANCELLED' && o.status !== 'AWAITING_PAYMENT'
const dayKey = (iso: string) => iso.slice(0, 10)

export const adminApi = {
  async staffList(): Promise<Staff[]> {
    return delay(loadDb().staff, 40)
  },

  async signIn(staffId: string): Promise<Staff> {
    const s = loadDb().staff.find((x) => x.id === staffId)
    if (!s) throw new ApiError('AUTH', 'Unknown staff member.')
    runtime.sessions.set(SESSION, s.id)
    return delay(s)
  },

  async me(): Promise<Staff | null> {
    const id = runtime.sessions.get(SESSION)
    return delay(loadDb().staff.find((s) => s.id === id) ?? null, 40)
  },

  async signOut(): Promise<null> {
    runtime.sessions.remove(SESSION)
    return delay(null, 40)
  },

  async dashboard(): Promise<DashboardData> {
    const db = loadDb()
    currentStaff(db, 'dashboard')
    const today = dayKey(new Date().toISOString())
    const live = db.orders.filter(counted)
    const daily = Array.from({ length: 14 }, (_, i) => {
      const date = dayKey(new Date(Date.now() - (13 - i) * 86_400_000).toISOString())
      const os = live.filter((o) => dayKey(o.createdAt) === date && o.status !== 'RETURNED')
      return { date, orders: os.length, revenue: os.reduce((s, o) => s + o.totals.total, 0) }
    })
    const byStatus: DashboardData['byStatus'] = {}
    for (const o of db.orders) byStatus[o.status] = (byStatus[o.status] ?? 0) + 1
    const units = new Map<string, { units: number; revenue: number }>()
    for (const o of live) {
      for (const l of o.lines) {
        const u = units.get(l.productId) ?? { units: 0, revenue: 0 }
        u.units += l.qty
        u.revenue += l.lineTotal
        units.set(l.productId, u)
      }
    }
    const pName = (id: string) => db.products.find((p) => p.id === id)?.name.en ?? id
    return delay({
      todayOrders: live.filter((o) => dayKey(o.createdAt) === today).length,
      todayRevenue: live.filter((o) => dayKey(o.createdAt) === today).reduce((s, o) => s + o.totals.total, 0),
      weekRevenue: daily.slice(-7).reduce((s, d) => s + d.revenue, 0),
      openOrders: db.orders.filter((o) => ['PLACED', 'CONFIRMED', 'TAILORING', 'PACKED'].includes(o.status)).length,
      byStatus,
      daily,
      tailoringOpen: db.orders
        .filter((o) => ['PLACED', 'CONFIRMED', 'TAILORING'].includes(o.status))
        .flatMap((o) => o.lines)
        .filter((l) => l.stitch && l.stitch.status !== 'READY').length,
      lowStock: db.products
        .filter((p) => p.active)
        .flatMap((p) =>
          p.variants
            .filter((v) => v.stock <= (p.unit === 'yard' ? 10 : 2))
            .map((v) => ({ productId: p.id, name: p.name.en, variant: [v.color, v.size].filter(Boolean).join(' / '), stock: v.stock, unit: p.unit })),
        )
        .sort((a, b) => a.stock - b.stock)
        .slice(0, 12),
      topProducts: [...units.entries()]
        .map(([productId, u]) => ({ productId, name: pName(productId), ...u }))
        .sort((a, b) => b.revenue - a.revenue)
        .slice(0, 6),
      recent: db.orders.slice(0, 8),
    })
  },

  async orders(filter: { status?: OrderStatus | 'ALL'; q?: string }): Promise<Order[]> {
    const db = loadDb()
    currentStaff(db, 'orders')
    const q = (filter.q ?? '').trim().toLowerCase()
    return delay(
      db.orders.filter(
        (o) =>
          (!filter.status || filter.status === 'ALL' || o.status === filter.status) &&
          (!q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q) || o.mobile.includes(q)),
      ),
    )
  },

  async order(id: string): Promise<Order> {
    const db = loadDb()
    currentStaff(db, 'orders')
    const o = db.orders.find((x) => x.id === id)
    if (!o) throw new ApiError('NOT_FOUND', 'Order not found.')
    return delay(o)
  },

  async setStatus(id: string, to: OrderStatus, note: string): Promise<Order> {
    return delay(
      mutate((db) => {
        const s = currentStaff(db, 'orders')
        const o = db.orders.find((x) => x.id === id)
        if (!o) throw new ApiError('NOT_FOUND', 'Order not found.')
        const problem = transitionProblem(o.status, to, o)
        if (problem) throw new ApiError('STATE', problem)
        if (to === 'CANCELLED') {
          cancelInDb(db, o, s.name, note || undefined)
          return o
        }
        if (to === 'RETURNED') {
          if (!HOLDS_STOCK.includes(o.status)) restoreStock(db, o)
          o.payment.status = o.payment.status === 'PAID' ? 'REFUNDED' : 'FAILED'
        }
        if (to === 'DELIVERED' && o.payment.status === 'COD_DUE') o.payment.status = 'COD_COLLECTED'
        if (o.status === 'AWAITING_PAYMENT' && to === 'PLACED') o.payment.status = 'PAID'
        o.status = to
        o.events.push({ at: new Date().toISOString(), status: to, by: s.name, note: note || undefined })
        return o
      }),
    )
  },

  async tailorJobs(): Promise<TailorJob[]> {
    const db = loadDb()
    currentStaff(db, 'tailoring')
    return delay(
      db.orders
        .filter((o) => ['PLACED', 'CONFIRMED', 'TAILORING'].includes(o.status))
        .flatMap((o) =>
          o.lines.flatMap((line, lineIndex) =>
            line.stitch ? [{ orderId: o.id, orderStatus: o.status, lineIndex, customerName: o.customerName, createdAt: o.createdAt, eta: o.eta, line }] : [],
          ),
        )
        .sort((a, b) => a.eta.localeCompare(b.eta)),
    )
  },

  async setTailorStatus(orderId: string, lineIndex: number, status: TailorStatus): Promise<Order> {
    return delay(
      mutate((db) => {
        const s = currentStaff(db, 'tailoring')
        const o = db.orders.find((x) => x.id === orderId)
        const l = o?.lines[lineIndex]
        if (!o || !l?.stitch) throw new ApiError('NOT_FOUND', 'Tailoring job not found.')
        if (o.status !== 'TAILORING') throw new ApiError('STATE', 'Move the order to tailoring before working on it.')
        l.stitch.status = status
        o.events.push({ at: new Date().toISOString(), status: o.status, by: s.name, note: `${l.name.en}: ${status.toLowerCase()}` })
        return o
      }),
    )
  },

  async products(): Promise<Product[]> {
    const db = loadDb()
    currentStaff(db, 'products')
    return delay(db.products)
  },

  async saveProduct(p: Product): Promise<Product> {
    if (!p.name.en.trim() || !p.name.bn.trim()) throw new ApiError('NAME', 'Give the product a name in English and Bangla.')
    if (!Number.isInteger(p.price) || p.price <= 0) throw new ApiError('PRICE', 'Price must be more than zero.')
    if (p.mrp !== undefined && p.mrp <= p.price) throw new ApiError('MRP', 'The “was” price must be higher than the price.')
    if (p.variants.some((v) => !(v.stock >= 0))) throw new ApiError('STOCK', 'Stock cannot be negative.')
    return delay(
      mutate((db) => {
        currentStaff(db, 'products')
        const i = db.products.findIndex((x) => x.id === p.id)
        if (i < 0) throw new ApiError('NOT_FOUND', 'Product not found.')
        db.products[i] = p
        return p
      }),
    )
  },

  async customers(): Promise<CustomerRow[]> {
    const db = loadDb()
    currentStaff(db, 'customers')
    return delay(
      db.customers
        .map((c) => {
          const os = db.orders.filter((o) => o.customerId === c.id && counted(o) && o.status !== 'RETURNED')
          return { ...c, orders: os.length, spent: os.reduce((s, o) => s + o.totals.total, 0), lastOrder: os[0]?.createdAt }
        })
        .sort((a, b) => b.spent - a.spent),
    )
  },

  async resetDemo(): Promise<null> {
    resetDb()
    loadDb()
    return delay(null)
  },
}
