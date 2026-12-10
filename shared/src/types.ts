/** Record shapes shared by the storefront, the admin panel and (later) the API server. */

export type Lang = 'en' | 'bn'
/** Money is always integer paisa (৳1 = 100 paisa), including on the wire. */
export type Paisa = number
export interface Localized {
  en: string
  bn: string
}

export class ApiError extends Error {
  code: string
  constructor(code: string, message: string) {
    super(message)
    this.code = code
  }
}

// ---------- Catalog ----------

export type ColorFamily =
  | 'red'
  | 'pink'
  | 'orange'
  | 'yellow'
  | 'green'
  | 'blue'
  | 'purple'
  | 'brown'
  | 'white'
  | 'black'
  | 'grey'
  | 'gold'

export interface Swatch {
  key: string
  name: Localized
  hex: string
  family: ColorFamily
}

/** How a product is sold. Yard items allow half yards; a than is a whole bolt. */
export type Unit = 'piece' | 'yard' | 'than'

export type Pattern = 'solid' | 'stripe' | 'check' | 'dots' | 'floral' | 'paisley' | 'jamdani' | 'block' | 'lace' | 'zari'
export type Shape =
  | 'kameez'
  | 'saree'
  | 'gown'
  | 'lehenga'
  | 'kurti'
  | 'bolt'
  | 'than'
  | 'lace'
  | 'spool'
  | 'buttons'
  | 'scissors'
  | 'tape'
  | 'hijab'
  | 'bag'
  | 'jewelry'
  | 'bangles'

export interface Art {
  shape: Shape
  pattern: Pattern
  /** Motif / border colour; the variant colour is the base. */
  accent: string
}

export interface Category {
  id: string
  slug: string
  name: Localized
  blurb: Localized
  shape: Shape
  pattern: Pattern
  tint: string
  sort: number
}

export type Badge = 'new' | 'bestseller' | 'eid' | 'handloom' | 'sale'

export interface Variant {
  id: string
  sku: string
  color: string // Swatch key
  size?: string
  /** On hand, in the product's unit (yards for yard items). */
  stock: number
}

/** Tailoring offered on a product: unstitched three-piece, saree blouse piece. */
export interface StitchOption {
  fee: Paisa
  days: number
  label: Localized
}

export interface Brand {
  id: string
  name: Localized
}

export interface Product {
  id: string
  slug: string
  categoryId: string
  /** Key into BRANDS. */
  brand: string
  /** Key into PRODUCT_TYPES: 3pc-unstitched, saree, than, lace, … */
  type: string
  name: Localized
  description: Localized
  material: string // key into MATERIALS
  unit: Unit
  /** Smallest order, in units (e.g. 1 yard). */
  minQty: number
  /** Order step, in units (0.5 for yard items). */
  step: number
  /** Yards in one than (bolt), for unit 'than'. */
  thanYards?: number
  price: Paisa
  /** Price before discount, when on sale. */
  mrp?: Paisa
  art: Art
  variants: Variant[]
  stitch?: StitchOption
  /** Spec rows: e.g. Kameez 2.75 yd, Orna 2.5 yd. */
  details: { label: Localized; value: Localized }[]
  tags: string[]
  badges: Badge[]
  rating: number
  reviews: number
  createdAt: string
  active: boolean
}

export interface Slide {
  id: string
  eyebrow: Localized
  title: Localized
  sub: Localized
  cta: Localized
  to: string
  from: string
  toColor: string
  art: Art & { color: string }
  /** Photos under web/public, e.g. 'hero/lawn-blue.jpg', shown in place of the drawing; two or three fan out. */
  images?: string[]
  imageAlt?: Localized
}

// ---------- Customers ----------

export type Zone = 'dhaka' | 'outside'

export interface Address {
  id: string
  label: string
  name: string
  mobile: string
  district: string
  area: string
  line: string
}

/** Body measurements in inches, used for tailoring. */
export interface Measurements {
  id: string
  label: string
  bust: number
  waist: number
  hip: number
  shoulder: number
  length: number
  sleeve: number
  salwar: number
  note: string
}

export interface Customer {
  id: string
  mobile: string
  name: string
  email: string
  addresses: Address[]
  measurements: Measurements[]
  createdAt: string
}

// ---------- Cart and orders ----------

export interface CartLine {
  /** Stable line key: variant id, plus `:s` when stitched. */
  key: string
  productId: string
  variantId: string
  qty: number
  /** Present when the customer wants it stitched. */
  stitch?: Omit<Measurements, 'id'>
}

export type OrderStatus =
  | 'AWAITING_PAYMENT'
  | 'PLACED'
  | 'CONFIRMED'
  | 'TAILORING'
  | 'PACKED'
  | 'SHIPPED'
  | 'DELIVERED'
  | 'CANCELLED'
  | 'RETURNED'

export type TailorStatus = 'QUEUED' | 'CUTTING' | 'STITCHING' | 'FINISHING' | 'READY'

export type PaymentMethod = 'cod' | 'bkash'
export type PaymentStatus = 'PENDING' | 'PAID' | 'COD_DUE' | 'COD_COLLECTED' | 'REFUNDED' | 'FAILED'

export interface OrderLine {
  productId: string
  variantId: string
  slug: string
  name: Localized
  colorKey: string
  size?: string
  unit: Unit
  qty: number
  unitPrice: Paisa
  lineTotal: Paisa
  art: Art
  stitch?: Omit<Measurements, 'id'> & { fee: Paisa; status: TailorStatus }
}

export interface OrderEvent {
  at: string
  status: OrderStatus
  note?: string
  by: string
}

export interface Totals {
  subtotal: Paisa
  tailoring: Paisa
  delivery: Paisa
  discount: Paisa
  total: Paisa
}

export interface Order {
  id: string
  customerId: string
  customerName: string
  mobile: string
  createdAt: string
  lines: OrderLine[]
  address: Omit<Address, 'id' | 'label'>
  zone: Zone
  payment: { method: PaymentMethod; status: PaymentStatus; txnId?: string }
  status: OrderStatus
  events: OrderEvent[]
  totals: Totals
  coupon?: string
  note?: string
  /** Promised delivery date (ISO), stock days + tailoring days. */
  eta: string
}

export interface Quote {
  totals: Totals
  couponOk: boolean
  couponMessage?: Localized
  problems: { key: string; message: Localized }[]
  etaDays: number
}

// ---------- Staff ----------

export type StaffRole = 'owner' | 'manager' | 'tailor' | 'packer'
export interface Staff {
  id: string
  name: string
  role: StaffRole
  phone: string
}
