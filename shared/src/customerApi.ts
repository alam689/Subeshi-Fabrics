/**
 * The storefront's backend, running in the browser for the demo. A future API server must offer
 * the same methods with the same arguments and results (see remote.ts).
 */
import { zoneOf } from './data/locations'
import { delay, loadDb, mutate, uid, type Db } from './db'
import { COD_LIMIT, CUSTOMER_CANCELLABLE, HOLDS_STOCK, linePrice, MOBILE_RE, quoteCart } from './rules'
import { runtime } from './runtime'
import {
  ApiError,
  type Address,
  type CartLine,
  type Category,
  type Customer,
  type Measurements,
  type Order,
  type PaymentMethod,
  type Product,
  type Quote,
  type Slide,
  type Zone,
} from './types'

const SESSION = 'sf.session'
export const DEMO_OTP = '1234'

function currentCustomer(db: Db): Customer {
  const id = runtime.sessions.get(SESSION)
  const c = id ? db.customers.find((x) => x.id === id) : undefined
  if (!c) throw new ApiError('AUTH', 'Please log in first.')
  return c
}

function productMap(db: Db) {
  return new Map(db.products.map((p) => [p.id, p]))
}

/** Put an order's units back on the shelf. */
export function restoreStock(db: Db, order: Order) {
  for (const l of order.lines) {
    const v = db.products.find((p) => p.id === l.productId)?.variants.find((x) => x.id === l.variantId)
    if (v) v.stock = Math.round((v.stock + l.qty) * 100) / 100
  }
}

export function cancelInDb(db: Db, order: Order, by: string, note?: string) {
  if (HOLDS_STOCK.includes(order.status)) restoreStock(db, order)
  order.status = 'CANCELLED'
  if (order.payment.status === 'PAID') order.payment.status = 'REFUNDED'
  else if (order.payment.status === 'COD_DUE' || order.payment.status === 'PENDING') order.payment.status = 'FAILED'
  order.events.push({ at: new Date().toISOString(), status: 'CANCELLED', by, note })
}

export interface PlaceOrderInput {
  lines: CartLine[]
  addressId: string
  payment: PaymentMethod
  coupon: string
  note: string
}

export const customerApi = {
  async catalog(): Promise<{ categories: Category[]; products: Product[]; slides: Slide[] }> {
    const db = loadDb()
    return delay({
      categories: [...db.categories].sort((a, b) => a.sort - b.sort),
      products: db.products.filter((p) => p.active),
      slides: db.slides,
    })
  },

  async requestOtp(mobile: string): Promise<{ demoCode: string; known: boolean }> {
    if (!MOBILE_RE.test(mobile)) throw new ApiError('MOBILE', 'Enter an 11-digit mobile number starting with 01.')
    const db = loadDb()
    return delay({ demoCode: DEMO_OTP, known: db.customers.some((c) => c.mobile === mobile) })
  },

  async signIn(mobile: string, code: string, name: string): Promise<Customer> {
    if (code !== DEMO_OTP) throw new ApiError('OTP', 'That code is not right.')
    const c = mutate((db) => {
      let c = db.customers.find((x) => x.mobile === mobile)
      if (!c) {
        if (!name.trim()) throw new ApiError('NAME', 'Please tell us your name.')
        c = { id: uid('c'), mobile, name: name.trim(), email: '', addresses: [], measurements: [], createdAt: new Date().toISOString() }
        db.customers.push(c)
      }
      return c
    })
    runtime.sessions.set(SESSION, c.id)
    return delay(c)
  },

  async me(): Promise<Customer | null> {
    const db = loadDb()
    const id = runtime.sessions.get(SESSION)
    return delay(db.customers.find((c) => c.id === id) ?? null, 40)
  },

  async signOut(): Promise<null> {
    runtime.sessions.remove(SESSION)
    return delay(null, 40)
  },

  async updateProfile(p: { name: string; email: string }): Promise<Customer> {
    if (!p.name.trim()) throw new ApiError('NAME', 'Name is required.')
    return delay(
      mutate((db) => {
        const c = currentCustomer(db)
        c.name = p.name.trim()
        c.email = p.email.trim()
        return c
      }),
    )
  },

  async saveAddress(a: Omit<Address, 'id'> & { id?: string }): Promise<Customer> {
    if (!a.name.trim() || !a.line.trim() || !a.area.trim() || !a.district) throw new ApiError('ADDRESS', 'Fill in every address field.')
    if (!MOBILE_RE.test(a.mobile)) throw new ApiError('MOBILE', 'Enter an 11-digit mobile number starting with 01.')
    return delay(
      mutate((db) => {
        const c = currentCustomer(db)
        const rec: Address = { ...a, id: a.id ?? uid('a'), label: a.label.trim() || 'Home' }
        const i = c.addresses.findIndex((x) => x.id === rec.id)
        if (i >= 0) c.addresses[i] = rec
        else c.addresses.push(rec)
        return c
      }),
    )
  },

  async deleteAddress(id: string): Promise<Customer> {
    return delay(
      mutate((db) => {
        const c = currentCustomer(db)
        c.addresses = c.addresses.filter((a) => a.id !== id)
        return c
      }),
    )
  },

  async saveMeasurements(m: Omit<Measurements, 'id'> & { id?: string }): Promise<Customer> {
    if (!m.label.trim()) throw new ApiError('LABEL', 'Give this profile a name, e.g. “Me” or “Mother”.')
    return delay(
      mutate((db) => {
        const c = currentCustomer(db)
        const rec: Measurements = { ...m, id: m.id ?? uid('m'), label: m.label.trim() }
        const i = c.measurements.findIndex((x) => x.id === rec.id)
        if (i >= 0) c.measurements[i] = rec
        else c.measurements.push(rec)
        return c
      }),
    )
  },

  async deleteMeasurements(id: string): Promise<Customer> {
    return delay(
      mutate((db) => {
        const c = currentCustomer(db)
        c.measurements = c.measurements.filter((m) => m.id !== id)
        return c
      }),
    )
  },

  async quote(lines: CartLine[], zone: Zone, coupon: string): Promise<Quote> {
    const db = loadDb()
    return delay(quoteCart(lines, productMap(db), zone, coupon), 80)
  },

  async placeOrder(input: PlaceOrderInput): Promise<Order> {
    const order = mutate((db) => {
      const c = currentCustomer(db)
      const addr = c.addresses.find((a) => a.id === input.addressId)
      if (!addr) throw new ApiError('ADDRESS', 'Choose a delivery address.')
      if (!input.lines.length) throw new ApiError('EMPTY', 'Your bag is empty.')
      const zone = zoneOf(addr.district)
      const products = productMap(db)
      const q = quoteCart(input.lines, products, zone, input.coupon)
      if (q.problems.length) throw new ApiError('CART', q.problems[0].message.en)
      if (input.payment === 'cod' && q.totals.total > COD_LIMIT) {
        throw new ApiError('COD_LIMIT', 'Cash on delivery is available up to ৳30,000. Please pay by bKash.')
      }
      const now = new Date()
      const order: Order = {
        id: `SF-${++db.seq}`,
        customerId: c.id,
        customerName: c.name,
        mobile: c.mobile,
        createdAt: now.toISOString(),
        lines: input.lines.map((l) => {
          const p = products.get(l.productId)!
          const v = p.variants.find((x) => x.id === l.variantId)!
          v.stock = Math.round((v.stock - l.qty) * 100) / 100
          return {
            productId: p.id,
            variantId: v.id,
            slug: p.slug,
            name: p.name,
            colorKey: v.color,
            size: v.size,
            unit: p.unit,
            qty: l.qty,
            unitPrice: p.price,
            lineTotal: linePrice(p, l.qty),
            art: p.art,
            stitch: l.stitch && p.stitch ? { ...l.stitch, fee: p.stitch.fee * l.qty, status: 'QUEUED' } : undefined,
          }
        }),
        address: { name: addr.name, mobile: addr.mobile, district: addr.district, area: addr.area, line: addr.line },
        zone,
        payment: { method: input.payment, status: input.payment === 'cod' ? 'COD_DUE' : 'PENDING' },
        status: input.payment === 'cod' ? 'PLACED' : 'AWAITING_PAYMENT',
        events: [{ at: now.toISOString(), status: input.payment === 'cod' ? 'PLACED' : 'AWAITING_PAYMENT', by: 'customer' }],
        totals: q.totals,
        coupon: q.couponOk ? input.coupon.trim().toUpperCase() : undefined,
        note: input.note.trim() || undefined,
        eta: new Date(now.getTime() + q.etaDays * 86_400_000).toISOString(),
      }
      db.orders.unshift(order)
      return order
    })
    return delay(order, 400)
  },

  /** Demo bKash: any 5-digit PIN works except 00000, which simulates a failed payment. */
  async payBkash(orderId: string, wallet: string, pin: string): Promise<Order> {
    if (!MOBILE_RE.test(wallet)) throw new ApiError('WALLET', 'Enter your 11-digit bKash number.')
    if (!/^\d{5}$/.test(pin)) throw new ApiError('PIN', 'Your PIN has 5 digits.')
    const order = mutate((db) => {
      const c = currentCustomer(db)
      const o = db.orders.find((x) => x.id === orderId && x.customerId === c.id)
      if (!o) throw new ApiError('NOT_FOUND', 'Order not found.')
      if (o.status !== 'AWAITING_PAYMENT') throw new ApiError('STATE', 'This order is already paid or closed.')
      if (pin === '00000') {
        o.payment.status = 'FAILED'
        throw new ApiError('DECLINED', 'bKash declined the payment. Try again.')
      }
      o.payment = { method: 'bkash', status: 'PAID', txnId: `BK${Date.now().toString().slice(-8)}` }
      o.status = 'PLACED'
      o.events.push({ at: new Date().toISOString(), status: 'PLACED', by: 'customer', note: `bKash ${o.payment.txnId}` })
      return o
    })
    return delay(order, 900)
  },

  async orders(): Promise<Order[]> {
    const db = loadDb()
    const c = currentCustomer(db)
    return delay(db.orders.filter((o) => o.customerId === c.id))
  },

  async order(id: string): Promise<Order> {
    const db = loadDb()
    const c = currentCustomer(db)
    const o = db.orders.find((x) => x.id === id && x.customerId === c.id)
    if (!o) throw new ApiError('NOT_FOUND', 'Order not found.')
    return delay(o)
  },

  async cancelOrder(id: string, reason: string): Promise<Order> {
    return delay(
      mutate((db) => {
        const c = currentCustomer(db)
        const o = db.orders.find((x) => x.id === id && x.customerId === c.id)
        if (!o) throw new ApiError('NOT_FOUND', 'Order not found.')
        if (!CUSTOMER_CANCELLABLE.includes(o.status)) throw new ApiError('STATE', 'This order can no longer be cancelled.')
        cancelInDb(db, o, 'customer', reason || undefined)
        return o
      }),
    )
  },
}
