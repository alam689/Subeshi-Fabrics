/**
 * Pure business rules: pricing, delivery, coupons, quantities, the order state machine and the
 * tailoring workflow. Both the in-browser demo backend and the future API server use these.
 */
import { tk } from './money'
import type { CartLine, Localized, OrderStatus, Paisa, Product, Quote, TailorStatus, Zone } from './types'

export const DELIVERY_FEE: Record<Zone, Paisa> = { dhaka: tk(70), outside: tk(130) }
export const FREE_DELIVERY_FROM: Paisa = tk(5000)
export const DELIVERY_DAYS: Record<Zone, number> = { dhaka: 2, outside: 4 }
/** Cash on delivery is refused above this, to limit fake orders. */
export const COD_LIMIT: Paisa = tk(30000)
export const MAX_UNITS_PER_LINE = 60

interface Coupon {
  kind: 'percent' | 'flat' | 'ship'
  value: number
  max?: Paisa
  min?: Paisa
  label: Localized
}

export const COUPONS: Record<string, Coupon> = {
  SUBESHI10: { kind: 'percent', value: 10, max: tk(500), label: { en: '10% off, up to ৳500', bn: '১০% ছাড়, সর্বোচ্চ ৳৫০০' } },
  WEDDING1000: { kind: 'flat', value: tk(1000), min: tk(10000), label: { en: '৳1,000 off orders over ৳10,000', bn: '৳১০,০০০-এর বেশি অর্ডারে ৳১,০০০ ছাড়' } },
  FREESHIP: { kind: 'ship', value: 0, min: tk(1500), label: { en: 'Free delivery over ৳1,500', bn: '৳১,৫০০-এর বেশি অর্ডারে ফ্রি ডেলিভারি' } },
}

/** Smallest step a quantity may move by: half yards for yard items, whole units otherwise. */
export function validQty(p: Product, qty: number): boolean {
  if (!(qty >= p.minQty) || qty > MAX_UNITS_PER_LINE) return false
  return Math.abs(qty / p.step - Math.round(qty / p.step)) < 1e-9
}

export function linePrice(p: Product, qty: number): Paisa {
  return Math.round(p.price * qty)
}

/** Per-yard price of a than, for comparison with cut lengths. */
export function perYard(p: Product): Paisa | undefined {
  return p.unit === 'than' && p.thanYards ? Math.round(p.price / p.thanYards) : undefined
}

export function discountPercent(p: Product): number {
  return p.mrp && p.mrp > p.price ? Math.round((1 - p.price / p.mrp) * 100) : 0
}

const MEASURE_FIELDS = ['bust', 'waist', 'hip', 'shoulder', 'length', 'sleeve'] as const

/** Price a cart. Problems block checkout; a bad coupon only adds a message. */
export function quoteCart(lines: CartLine[], products: Map<string, Product>, zone: Zone, couponCode: string): Quote {
  const problems: Quote['problems'] = []
  let subtotal = 0
  let tailoring = 0
  let stitchDays = 0
  for (const l of lines) {
    const p = products.get(l.productId)
    const v = p?.variants.find((x) => x.id === l.variantId)
    if (!p || !v || !p.active) {
      problems.push({ key: l.key, message: { en: 'This item is no longer available.', bn: 'এই পণ্যটি আর পাওয়া যাচ্ছে না।' } })
      continue
    }
    if (!validQty(p, l.qty)) {
      problems.push({ key: l.key, message: { en: 'Choose a valid quantity.', bn: 'সঠিক পরিমাণ বেছে নিন।' } })
    }
    const sameVariant = lines.filter((x) => x.variantId === l.variantId).reduce((n, x) => n + x.qty, 0)
    if (sameVariant > v.stock) {
      problems.push({
        key: l.key,
        message: v.stock === 0 ? { en: 'Sold out.', bn: 'স্টক শেষ।' } : { en: `Only ${v.stock} left.`, bn: `মাত্র ${v.stock} বাকি আছে।` },
      })
    }
    subtotal += linePrice(p, l.qty)
    if (l.stitch) {
      if (!p.stitch) {
        problems.push({ key: l.key, message: { en: 'Stitching is not offered for this item.', bn: 'এই পণ্যে সেলাই সেবা নেই।' } })
      } else {
        if (MEASURE_FIELDS.some((f) => !(l.stitch![f] > 0))) {
          problems.push({ key: l.key, message: { en: 'Add your measurements for stitching.', bn: 'সেলাইয়ের জন্য মাপ দিন।' } })
        }
        tailoring += p.stitch.fee * l.qty
        stitchDays = Math.max(stitchDays, p.stitch.days)
      }
    }
  }

  let delivery = lines.length === 0 ? 0 : subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE[zone]
  let discount = 0
  let couponOk = false
  let couponMessage: Localized | undefined
  const code = couponCode.trim().toUpperCase()
  if (code) {
    const c = COUPONS[code]
    if (!c) couponMessage = { en: 'This coupon code is not valid.', bn: 'কুপন কোডটি সঠিক নয়।' }
    else if (c.min && subtotal < c.min) couponMessage = { en: `Needs an order of ৳${c.min / 100} or more.`, bn: `৳${c.min / 100} বা বেশি অর্ডারে প্রযোজ্য।` }
    else {
      couponOk = true
      couponMessage = c.label
      if (c.kind === 'percent') discount = Math.min(Math.round((subtotal * c.value) / 100), c.max ?? Infinity)
      else if (c.kind === 'flat') discount = Math.min(c.value, subtotal)
      else delivery = 0
    }
  }

  return {
    totals: { subtotal, tailoring, delivery, discount, total: subtotal + tailoring + delivery - discount },
    couponOk,
    couponMessage,
    problems,
    etaDays: DELIVERY_DAYS[zone] + stitchDays,
  }
}

// ---------- Order state machine ----------

export const TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  AWAITING_PAYMENT: ['PLACED', 'CANCELLED'],
  PLACED: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['TAILORING', 'PACKED', 'CANCELLED'],
  TAILORING: ['PACKED', 'CANCELLED'],
  PACKED: ['SHIPPED'],
  SHIPPED: ['DELIVERED', 'RETURNED'],
  DELIVERED: [],
  CANCELLED: [],
  RETURNED: [],
}

export const CUSTOMER_CANCELLABLE: OrderStatus[] = ['AWAITING_PAYMENT', 'PLACED', 'CONFIRMED']
/** Statuses that hold stock. Cancelling or returning from one of these puts it back. */
export const HOLDS_STOCK: OrderStatus[] = ['AWAITING_PAYMENT', 'PLACED', 'CONFIRMED', 'TAILORING', 'PACKED']
/** The customer-facing timeline, in order. */
export const TIMELINE: OrderStatus[] = ['PLACED', 'CONFIRMED', 'TAILORING', 'PACKED', 'SHIPPED', 'DELIVERED']

export const TAILOR_FLOW: TailorStatus[] = ['QUEUED', 'CUTTING', 'STITCHING', 'FINISHING', 'READY']

export function nextTailorStatus(s: TailorStatus): TailorStatus | undefined {
  return TAILOR_FLOW[TAILOR_FLOW.indexOf(s) + 1]
}

/** Why a status change is not allowed, or undefined when it is. */
export function transitionProblem(
  from: OrderStatus,
  to: OrderStatus,
  order: { lines: { stitch?: { status: TailorStatus } }[] },
): string | undefined {
  if (!TRANSITIONS[from].includes(to)) return `An order that is ${from} cannot become ${to}.`
  const stitched = order.lines.filter((l) => l.stitch)
  if (from === 'CONFIRMED' && to === 'PACKED' && stitched.length) return 'This order has items to stitch: send it to tailoring first.'
  if (from === 'CONFIRMED' && to === 'TAILORING' && !stitched.length) return 'Nothing in this order needs stitching.'
  if (from === 'TAILORING' && to === 'PACKED' && stitched.some((l) => l.stitch!.status !== 'READY')) return 'Every stitched item must be READY before packing.'
  return undefined
}

export const MOBILE_RE = /^01[3-9]\d{8}$/
