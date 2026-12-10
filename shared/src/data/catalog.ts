/**
 * Seed catalog for Subeshi Fabrics: three-pieces, sarees and party dresses; fabric by the yard and by
 * the than (bolt); lace, matching and tailoring supplies; and women's fashion accessories.
 * The demo backend copies this into its database on first load; admin edits change the copy.
 */
import { tk } from '../money'
import type { Badge, Category, Pattern, Product, Shape, StitchOption, Unit, Variant } from '../types'
import { PRODUCT_META } from './brands'
import { SIZES } from './palette'

export const CATEGORIES: Category[] = [
  {
    id: 'three-piece',
    slug: 'three-piece',
    name: { en: 'Three-piece', bn: 'থ্রি-পিস' },
    blurb: { en: 'Stitched and unstitched sets: kameez, salwar, orna', bn: 'রেডিমেড ও আনস্টিচড সেট: কামিজ, সালোয়ার, ওড়না' },
    shape: 'kameez',
    pattern: 'floral',
    tint: '#f7e3ea',
    sort: 1,
  },
  {
    id: 'saree',
    slug: 'saree',
    name: { en: 'Saree', bn: 'শাড়ি' },
    blurb: { en: 'Jamdani, katan, Tangail, silk and cotton', bn: 'জামদানি, কাতান, টাঙ্গাইল, সিল্ক ও সুতি' },
    shape: 'saree',
    pattern: 'jamdani',
    tint: '#fbeedd',
    sort: 2,
  },
  {
    id: 'party-dress',
    slug: 'party-dress',
    name: { en: 'Party dress', bn: 'পার্টি ড্রেস' },
    blurb: { en: 'Gowns, lehengas and festive kurtis', bn: 'গাউন, লেহেঙ্গা ও উৎসবের কুর্তি' },
    shape: 'gown',
    pattern: 'zari',
    tint: '#ece4f6',
    sort: 3,
  },
  {
    id: 'fabrics',
    slug: 'fabrics',
    name: { en: 'Fabric by the yard', bn: 'গজ কাপড়' },
    blurb: { en: 'Cotton, lawn, georgette, silk: cut to your length', bn: 'সুতি, লন, জর্জেট, সিল্ক: আপনার মাপে কাটা' },
    shape: 'bolt',
    pattern: 'check',
    tint: '#e3f0ec',
    sort: 4,
  },
  {
    id: 'than',
    slug: 'than',
    name: { en: 'Than (whole bolt)', bn: 'থান কাপড়' },
    blurb: { en: 'Full bolts for tailors, boutiques and families', bn: 'দর্জি, বুটিক ও পরিবারের জন্য পুরো থান' },
    shape: 'than',
    pattern: 'stripe',
    tint: '#e6ecf5',
    sort: 5,
  },
  {
    id: 'lace',
    slug: 'lace',
    name: { en: 'Lace & matching', bn: 'লেইস ও ম্যাচিং' },
    blurb: { en: 'Borders, lace and matching pieces for every colour', bn: 'সব রঙের পাড়, লেইস ও ম্যাচিং পিস' },
    shape: 'lace',
    pattern: 'lace',
    tint: '#fdf1e2',
    sort: 6,
  },
  {
    id: 'tailoring',
    slug: 'tailoring',
    name: { en: 'Tailoring supplies', bn: 'টেইলারিং সামগ্রী' },
    blurb: { en: 'Thread, buttons, zips, scissors, tapes', bn: 'সুতা, বোতাম, চেইন, কাঁচি, মাপের ফিতা' },
    shape: 'spool',
    pattern: 'solid',
    tint: '#eef0e2',
    sort: 7,
  },
  {
    id: 'accessories',
    slug: 'accessories',
    name: { en: "Women's accessories", bn: 'নারীদের ফ্যাশন সামগ্রী' },
    blurb: { en: 'Hijab, orna, bags, jewellery and churi', bn: 'হিজাব, ওড়না, ব্যাগ, গহনা ও চুড়ি' },
    shape: 'bag',
    pattern: 'solid',
    tint: '#f6e7e1',
    sort: 8,
  },
]

const KAMEEZ_STITCH: StitchOption = {
  fee: tk(950),
  days: 5,
  label: { en: 'Stitch to my measurements (kameez + salwar)', bn: 'আমার মাপে সেলাই (কামিজ + সালোয়ার)' },
}
const BLOUSE_STITCH: StitchOption = {
  fee: tk(450),
  days: 4,
  label: { en: 'Stitch the blouse piece to my measurements', bn: 'ব্লাউজ পিস আমার মাপে সেলাই' },
}

interface Seed {
  id: string
  cat: string
  en: string
  bn: string
  desc: [string, string]
  material: string
  unit?: Unit
  price: number
  mrp?: number
  art: [Shape, Pattern, string]
  colors: string[]
  sizes?: boolean
  thanYards?: number
  stitch?: StitchOption
  details?: [string, string, string, string][]
  tags: string[]
  badges?: Badge[]
  rating: number
  reviews: number
  age: number // days since added
}

/** Deterministic stock so every demo starts the same. Some variants are sold out on purpose. */
function stockFor(id: string, i: number, unit: Unit): number {
  let h = i * 31
  for (const c of id) h = (h * 33 + c.charCodeAt(0)) % 9973
  if (h % 11 === 0) return 0
  if (unit === 'yard') return 15 + (h % 70)
  if (unit === 'than') return 2 + (h % 9)
  return 1 + (h % 14)
}

function meta(id: string): [string, string] {
  const m = PRODUCT_META[id]
  if (!m) throw new Error(`Seed product ${id} has no brand and type in data/brands.ts`)
  return m
}

function product(s: Seed): Product {
  const unit = s.unit ?? 'piece'
  const variants: Variant[] = []
  let i = 0
  for (const color of s.colors) {
    for (const size of s.sizes ? SIZES : [undefined]) {
      variants.push({
        id: `${s.id}~${color}${size ? `~${size}` : ''}`,
        sku: `SF-${s.id.slice(0, 3).toUpperCase()}-${color.slice(0, 3).toUpperCase()}${size ? `-${size}` : ''}`,
        color,
        size,
        stock: stockFor(s.id, i++, unit),
      })
    }
  }
  const created = new Date(Date.UTC(2026, 11, 10) - s.age * 86_400_000).toISOString()
  return {
    id: s.id,
    slug: s.id,
    categoryId: s.cat,
    brand: meta(s.id)[0],
    type: meta(s.id)[1],
    name: { en: s.en, bn: s.bn },
    description: { en: s.desc[0], bn: s.desc[1] },
    material: s.material,
    unit,
    minQty: 1,
    step: unit === 'yard' ? 0.5 : 1,
    thanYards: s.thanYards,
    price: tk(s.price),
    mrp: s.mrp ? tk(s.mrp) : undefined,
    art: { shape: s.art[0], pattern: s.art[1], accent: s.art[2] },
    variants,
    stitch: s.stitch,
    details: (s.details ?? []).map(([le, lb, ve, vb]) => ({ label: { en: le, bn: lb }, value: { en: ve, bn: vb } })),
    tags: s.tags,
    badges: s.badges ?? (s.mrp ? ['sale'] : []),
    rating: s.rating,
    reviews: s.reviews,
    createdAt: created,
    active: true,
  }
}

const UNSTITCHED_SET: [string, string, string, string][] = [
  ['Kameez', 'কামিজ', '2.75 yards', '২.৭৫ গজ'],
  ['Salwar', 'সালোয়ার', '2.5 yards', '২.৫ গজ'],
  ['Orna', 'ওড়না', '2.5 yards', '২.৫ গজ'],
]
const SAREE_SPEC = (blouse = true): [string, string, string, string][] => [
  ['Length', 'দৈর্ঘ্য', '5.5 metres', '৫.৫ মিটার'],
  ['Width', 'বহর', '46 inches', '৪৬ ইঞ্চি'],
  ...(blouse ? [['Blouse piece', 'ব্লাউজ পিস', 'Included (0.8 m)', 'সাথে আছে (০.৮ মিটার)'] as [string, string, string, string]] : []),
]

const SEEDS: Seed[] = [
  // ---- Three-piece ----
  {
    id: 'lawn-print-3pc', cat: 'three-piece', en: 'Printed lawn three-piece (unstitched)', bn: 'প্রিন্টেড লন থ্রি-পিস (আনস্টিচড)',
    desc: ['Soft summer lawn with a digital floral print and a chiffon orna. Ask us to stitch it to your size.', 'নরম লন কাপড়ে ডিজিটাল ফ্লোরাল প্রিন্ট, সাথে শিফন ওড়না। চাইলে আপনার মাপে সেলাই করে দেব।'],
    material: 'lawn', price: 1850, mrp: 2250, art: ['kameez', 'floral', '#ffffff'], colors: ['pink', 'sky', 'mint', 'lemon'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'lawn', 'summer', 'unstitched', 'থ্রি পিস'], badges: ['bestseller', 'sale'], rating: 4.6, reviews: 214, age: 20,
  },
  {
    id: 'cotton-block-3pc', cat: 'three-piece', en: 'Hand block-print cotton three-piece', bn: 'হ্যান্ড ব্লক প্রিন্ট সুতি থ্রি-পিস',
    desc: ['Pure cotton with hand block motifs from local artisans. Breathable for daily wear.', 'স্থানীয় কারিগরের হাতে ব্লক করা খাঁটি সুতি। প্রতিদিন পরার জন্য আরামদায়ক।'],
    material: 'cotton', price: 1450, art: ['kameez', 'block', '#f3ecdc'], colors: ['maroon', 'navy', 'olive', 'mustard'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'block', 'daily', 'থ্রি পিস'], badges: ['handloom'], rating: 4.5, reviews: 96, age: 35,
  },
  {
    id: 'georgette-embroidered-3pc', cat: 'three-piece', en: 'Embroidered georgette three-piece', bn: 'এমব্রয়ডারি জর্জেট থ্রি-পিস',
    desc: ['Georgette kameez with thread and sequin embroidery on the yoke, santoon salwar and net orna.', 'জর্জেট কামিজের গলায় সুতা ও চুমকির কাজ, সান্তুন সালোয়ার ও নেট ওড়না।'],
    material: 'georgette', price: 3650, mrp: 4200, art: ['kameez', 'zari', '#c9a227'], colors: ['bottle', 'maroon', 'purple', 'black'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'embroidery', 'party', 'eid', 'থ্রি পিস'], badges: ['eid', 'sale'], rating: 4.8, reviews: 131, age: 6,
  },
  {
    id: 'readymade-cotton-3pc', cat: 'three-piece', en: 'Ready-made cotton three-piece', bn: 'রেডিমেড সুতি থ্রি-পিস',
    desc: ['Stitched and ready to wear, with a straight-cut kameez and churidar salwar.', 'সেলাই করা, পরার জন্য তৈরি: স্ট্রেইট কাট কামিজ ও চুড়িদার সালোয়ার।'],
    material: 'cotton', price: 2150, art: ['kameez', 'stripe', '#ffffff'], colors: ['teal', 'peach', 'royal'], sizes: true,
    details: [['Fit', 'ফিট', 'Regular, straight cut', 'রেগুলার, স্ট্রেইট কাট'], ['Kameez length', 'কামিজের ঝুল', '44 inches', '৪৪ ইঞ্চি']],
    tags: ['three piece', 'readymade', 'stitched', 'থ্রি পিস', 'রেডিমেড'], badges: ['new'], rating: 4.4, reviews: 58, age: 3,
  },
  {
    id: 'linen-jamdani-3pc', cat: 'three-piece', en: 'Linen three-piece with jamdani orna', bn: 'জামদানি ওড়নাসহ লিনেন থ্রি-পিস',
    desc: ['Slub linen kameez and salwar paired with a half-silk jamdani orna.', 'স্লাব লিনেনের কামিজ ও সালোয়ার, সাথে হাফ-সিল্ক জামদানি ওড়না।'],
    material: 'linen', price: 4250, art: ['kameez', 'jamdani', '#c9a227'], colors: ['offwhite', 'beige', 'onion'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'linen', 'jamdani', 'থ্রি পিস'], badges: ['new', 'handloom'], rating: 4.7, reviews: 44, age: 2,
  },
  {
    id: 'kids-girls-3pc', cat: 'three-piece', en: "Girls' party three-piece", bn: 'মেয়েদের পার্টি থ্রি-পিস',
    desc: ['A sparkly stitched set for girls aged 6 to 12, with a soft cotton lining.', '৬ থেকে ১২ বছরের মেয়েদের জন্য ঝলমলে রেডিমেড সেট, ভেতরে নরম সুতি লাইনিং।'],
    material: 'net', price: 1650, mrp: 1950, art: ['kameez', 'dots', '#c9a227'], colors: ['pink', 'lavender', 'red'], sizes: true,
    tags: ['kids', 'girls', 'party', 'three piece'], rating: 4.3, reviews: 27, age: 15,
  },
  // Shop's own photographed sets: one design and colour each, photo in web/public/products/<id>--<colour>.jpg.
  {
    id: 'sky-floral-lawn-3pc', cat: 'three-piece', en: 'Sky-blue floral lawn three-piece', bn: 'আকাশি ফ্লোরাল লন থ্রি-পিস',
    desc: ['Sky-blue lawn kameez with a rose-pink floral print, salwar with embroidered butis and a printed orna with lace edging.', 'গোলাপি ফুলের প্রিন্টসহ আকাশি লন কামিজ, বুটি এমব্রয়ডারি করা সালোয়ার আর লেইস বসানো প্রিন্টেড ওড়না।'],
    material: 'lawn', price: 2450, mrp: 2850, art: ['kameez', 'floral', '#f4a7b0'], colors: ['sky'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'lawn', 'floral', 'summer', 'unstitched', 'থ্রি পিস'], badges: ['new', 'sale'], rating: 4.8, reviews: 19, age: 1,
  },
  {
    id: 'rose-printed-3pc', cat: 'three-piece', en: 'Rose-pink printed three-piece', bn: 'গোলাপি প্রিন্টেড থ্রি-পিস',
    desc: ['Rose-pink kameez, shalwar and dupatta with small florals and a maroon printed border.', 'ছোট ফুলের প্রিন্ট আর মেরুন পাড়সহ গোলাপি কামিজ, সালোয়ার ও ওড়না।'],
    material: 'cotton', price: 1950, art: ['kameez', 'floral', '#7a1f3d'], colors: ['pink'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'printed', 'unstitched', 'থ্রি পিস'], badges: ['new'], rating: 4.7, reviews: 23, age: 2,
  },
  {
    id: 'red-green-block-3pc', cat: 'three-piece', en: 'Red and bottle-green block-print three-piece', bn: 'লাল ও বোতল-সবুজ ব্লক প্রিন্ট থ্রি-পিস',
    desc: ['Bottle-green cotton kameez with paisley butis, a red geometric-print orna and a bordered salwar piece.', 'পেইসলি বুটিসহ বোতল-সবুজ সুতি কামিজ, লাল জ্যামিতিক প্রিন্টের ওড়না আর পাড় দেওয়া সালোয়ার পিস।'],
    material: 'cotton', price: 1350, art: ['kameez', 'block', '#d23b3b'], colors: ['bottle'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'block', 'daily', 'থ্রি পিস'], badges: ['handloom'], rating: 4.6, reviews: 41, age: 4,
  },
  {
    id: 'haldi-cotton-3pc', cat: 'three-piece', en: 'Haldi-yellow cotton three-piece', bn: 'হলুদ সুতি থ্রি-পিস',
    desc: ['White kameez with a yellow and green panel print, a yellow floral orna and a plain rust salwar.', 'হলুদ-সবুজ প্যানেল প্রিন্টের সাদা কামিজ, হলুদ ফ্লোরাল ওড়না আর প্লেইন মরিচা রঙের সালোয়ার।'],
    material: 'cotton', price: 1250, art: ['kameez', 'floral', '#5f7a2c'], colors: ['mustard'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'yellow', 'haldi', 'daily', 'থ্রি পিস'], rating: 4.5, reviews: 33, age: 5,
  },
  {
    id: 'cream-floral-cotton-3pc', cat: 'three-piece', en: 'Cream floral cotton three-piece', bn: 'ক্রিম ফ্লোরাল সুতি থ্রি-পিস',
    desc: ['Cream kameez with a bright panel print, a rose and lavender floral orna and a plain peach salwar.', 'উজ্জ্বল প্যানেল প্রিন্টের ক্রিম কামিজ, গোলাপ ও ল্যাভেন্ডার ফুলের ওড়না আর প্লেইন পিচ সালোয়ার।'],
    material: 'cotton', price: 1350, art: ['kameez', 'floral', '#9b4fa8'], colors: ['offwhite'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'floral', 'daily', 'থ্রি পিস'], rating: 4.4, reviews: 17, age: 6,
  },
  {
    id: 'aqua-paisley-cotton-3pc', cat: 'three-piece', en: 'Aqua paisley cotton three-piece', bn: 'অ্যাকোয়া পেইসলি সুতি থ্রি-পিস',
    desc: ['Aqua kameez with a paisley front panel, a matching paisley orna and a plain teal salwar.', 'পেইসলি সামনের প্যানেলসহ অ্যাকোয়া কামিজ, ম্যাচিং পেইসলি ওড়না আর প্লেইন টিল সালোয়ার।'],
    material: 'cotton', price: 1450, art: ['kameez', 'paisley', '#e07a3c'], colors: ['teal'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'paisley', 'daily', 'থ্রি পিস'], badges: ['bestseller'], rating: 4.7, reviews: 52, age: 7,
  },
  {
    id: 'royal-blue-cotton-3pc', cat: 'three-piece', en: 'Royal-blue printed cotton three-piece', bn: 'রয়্যাল ব্লু প্রিন্টেড সুতি থ্রি-পিস',
    desc: ['Royal-blue kameez with a geometric panel, a floral orna with a dotted border and a plain blue salwar.', 'জ্যামিতিক প্যানেলের রয়্যাল ব্লু কামিজ, ডট পাড়ের ফ্লোরাল ওড়না আর প্লেইন নীল সালোয়ার।'],
    material: 'cotton', price: 1450, art: ['kameez', 'floral', '#e3c9a0'], colors: ['royal'],
    stitch: KAMEEZ_STITCH, details: UNSTITCHED_SET, tags: ['three piece', 'cotton', 'blue', 'daily', 'থ্রি পিস'], rating: 4.6, reviews: 29, age: 8,
  },
  // ---- Saree ----
  {
    id: 'dhakai-jamdani', cat: 'saree', en: 'Dhakai jamdani saree', bn: 'ঢাকাই জামদানি শাড়ি',
    desc: ['Handwoven in Rupganj on a pit loom, with traditional motifs across the body and a full pallu.', 'রূপগঞ্জের তাঁতে হাতে বোনা, পুরো জমিনে ঐতিহ্যবাহী নকশা ও ভরাট আঁচল।'],
    material: 'jamdani', price: 12500, art: ['saree', 'jamdani', '#c9a227'], colors: ['offwhite', 'red', 'navy', 'bottle'],
    stitch: BLOUSE_STITCH, details: SAREE_SPEC(), tags: ['saree', 'jamdani', 'handloom', 'shari', 'শাড়ি'], badges: ['handloom', 'bestseller'], rating: 4.9, reviews: 87, age: 40,
  },
  {
    id: 'katan-benarasi', cat: 'saree', en: 'Katan benarasi saree', bn: 'কাতান বেনারসি শাড়ি',
    desc: ['Rich katan silk with zari butis, the classic choice for weddings and holud.', 'জরির বুটিসহ ভারী কাতান সিল্ক, বিয়ে ও গায়ে হলুদের চিরচেনা পছন্দ।'],
    material: 'katan', price: 9800, mrp: 11500, art: ['saree', 'zari', '#c9a227'], colors: ['maroon', 'red', 'royal', 'purple'],
    stitch: BLOUSE_STITCH, details: SAREE_SPEC(), tags: ['saree', 'katan', 'benarasi', 'wedding', 'bridal', 'শাড়ি'], badges: ['eid', 'sale'], rating: 4.8, reviews: 63, age: 12,
  },
  {
    id: 'tangail-cotton', cat: 'saree', en: 'Tangail cotton tant saree', bn: 'টাঙ্গাইল সুতি তাঁতের শাড়ি',
    desc: ['Light everyday tant with a woven border. Soft after the first wash.', 'বোনা পাড়সহ হালকা তাঁতের শাড়ি, প্রথম ধোয়ার পর আরও নরম।'],
    material: 'cotton', price: 1350, art: ['saree', 'stripe', '#c8102e'], colors: ['white', 'mustard', 'mint', 'sky'],
    details: SAREE_SPEC(false), tags: ['saree', 'tangail', 'tant', 'cotton', 'shari', 'শাড়ি'], badges: ['handloom'], rating: 4.5, reviews: 172, age: 50,
  },
  {
    id: 'half-silk-saree', cat: 'saree', en: 'Half-silk printed saree', bn: 'হাফ সিল্ক প্রিন্টেড শাড়ি',
    desc: ['Lustrous half-silk with a paisley print, easy to drape and carry all day.', 'পেইসলি প্রিন্টের উজ্জ্বল হাফ সিল্ক, সারাদিন পরে থাকতে আরাম।'],
    material: 'silk', price: 2850, art: ['saree', 'paisley', '#c9a227'], colors: ['teal', 'orange', 'pink', 'olive'],
    stitch: BLOUSE_STITCH, details: SAREE_SPEC(), tags: ['saree', 'silk', 'printed', 'শাড়ি'], badges: ['new'], rating: 4.4, reviews: 39, age: 4,
  },
  {
    id: 'georgette-party-saree', cat: 'saree', en: 'Georgette party saree with stone work', bn: 'স্টোনের কাজ করা জর্জেট পার্টি শাড়ি',
    desc: ['Flowing georgette with stone and sequin work on the border and pallu.', 'পাড় ও আঁচলে স্টোন ও চুমকির কাজ করা ফ্লোয়ি জর্জেট।'],
    material: 'georgette', price: 4650, mrp: 5200, art: ['saree', 'dots', '#b8bcc4'], colors: ['black', 'royal', 'maroon'],
    stitch: BLOUSE_STITCH, details: SAREE_SPEC(), tags: ['saree', 'party', 'georgette', 'stone', 'শাড়ি'], badges: ['sale'], rating: 4.6, reviews: 51, age: 18,
  },
  {
    id: 'muslin-saree', cat: 'saree', en: 'Muslin saree, zari border', bn: 'জরি পাড় মসলিন শাড়ি',
    desc: ['Feather-light muslin with a narrow zari border. Comes in a gift box.', 'পালকের মতো হালকা মসলিন, সরু জরির পাড়। গিফট বক্সে দেওয়া হয়।'],
    material: 'muslin', price: 7200, art: ['saree', 'solid', '#c9a227'], colors: ['offwhite', 'peach', 'lavender'],
    stitch: BLOUSE_STITCH, details: SAREE_SPEC(), tags: ['saree', 'muslin', 'gift', 'শাড়ি'], rating: 4.7, reviews: 22, age: 25,
  },
  // ---- Party dress ----
  {
    id: 'floor-gown', cat: 'party-dress', en: 'Floor-length party gown', bn: 'ফ্লোর লেংথ পার্টি গাউন',
    desc: ['A flared gown with a sequinned bodice and layered net skirt.', 'চুমকির বডিস ও কয়েক স্তরের নেট স্কার্টের ফ্লেয়ার্ড গাউন।'],
    material: 'net', price: 5450, mrp: 6200, art: ['gown', 'zari', '#c9a227'], colors: ['maroon', 'navy', 'bottle', 'onion'], sizes: true,
    tags: ['gown', 'party', 'dress', 'গাউন'], badges: ['eid', 'sale'], rating: 4.7, reviews: 48, age: 9,
  },
  {
    id: 'bridal-lehenga', cat: 'party-dress', en: 'Bridal lehenga set', bn: 'ব্রাইডাল লেহেঙ্গা সেট',
    desc: ['Heavy zari lehenga with blouse and net dupatta, for the wedding day.', 'ভারী জরির লেহেঙ্গা, ব্লাউজ ও নেট দোপাট্টা: বিয়ের দিনের জন্য।'],
    material: 'velvet', price: 18500, art: ['lehenga', 'zari', '#c9a227'], colors: ['red', 'maroon', 'pink'], sizes: true,
    tags: ['lehenga', 'bridal', 'wedding', 'লেহেঙ্গা'], badges: ['eid'], rating: 4.9, reviews: 17, age: 30,
  },
  {
    id: 'anarkali-kurti', cat: 'party-dress', en: 'Anarkali festive kurti', bn: 'আনারকলি উৎসবের কুর্তি',
    desc: ['Flared anarkali in viscose silk with gota lace on the hem.', 'ভিসকস সিল্কে আনারকলি কাট, ঘেরে গোটা লেইস।'],
    material: 'viscose', price: 2650, art: ['kurti', 'paisley', '#c9a227'], colors: ['mustard', 'teal', 'pink', 'black'], sizes: true,
    tags: ['kurti', 'anarkali', 'festive', 'কুর্তি'], badges: ['new'], rating: 4.5, reviews: 33, age: 5,
  },
  {
    id: 'velvet-gown', cat: 'party-dress', en: 'Velvet winter gown', bn: 'ভেলভেট শীতের গাউন',
    desc: ['Warm velvet gown with full sleeves and stone work on the neckline.', 'ফুল হাতা ও গলায় স্টোনের কাজ করা উষ্ণ ভেলভেট গাউন।'],
    material: 'velvet', price: 4950, art: ['gown', 'solid', '#b8bcc4'], colors: ['bottle', 'maroon', 'navy', 'black'], sizes: true,
    tags: ['gown', 'velvet', 'winter', 'গাউন'], badges: ['new'], rating: 4.6, reviews: 21, age: 1,
  },
  {
    id: 'sharara-set', cat: 'party-dress', en: 'Sharara set with short kurti', bn: 'শর্ট কুর্তিসহ শারারা সেট',
    desc: ['Short embroidered kurti with flared sharara pants and an organza dupatta.', 'এমব্রয়ডারি শর্ট কুর্তি, ফ্লেয়ার্ড শারারা ও অর্গানজা দোপাট্টা।'],
    material: 'georgette', price: 3950, mrp: 4500, art: ['lehenga', 'floral', '#ffffff'], colors: ['lavender', 'mint', 'peach'], sizes: true,
    tags: ['sharara', 'party', 'eid', 'শারারা'], rating: 4.4, reviews: 19, age: 14,
  },
  // ---- Fabric by the yard ----
  {
    id: 'cotton-poplin-yard', cat: 'fabrics', en: 'Cotton poplin (per yard)', bn: 'সুতি পপলিন (প্রতি গজ)',
    desc: ['Crisp poplin for kameez, shirts and kids’ clothes. 58-inch width.', 'কামিজ, শার্ট ও বাচ্চাদের পোশাকের জন্য মসৃণ পপলিন। ৫৮ ইঞ্চি বহর।'],
    material: 'poplin', unit: 'yard', price: 180, art: ['bolt', 'solid', '#ffffff'], colors: ['white', 'black', 'navy', 'sky', 'pink', 'mustard', 'bottle', 'maroon'],
    details: [['Width', 'বহর', '58 inches', '৫৮ ইঞ্চি'], ['Weight', 'ওজন', 'Light', 'হালকা']], tags: ['fabric', 'cotton', 'poplin', 'gaj', 'kapor', 'কাপড়'], badges: ['bestseller'], rating: 4.5, reviews: 301, age: 80,
  },
  {
    id: 'georgette-yard', cat: 'fabrics', en: 'Plain georgette (per yard)', bn: 'প্লেইন জর্জেট (প্রতি গজ)',
    desc: ['Fluid georgette for orna, gowns and linings. 44-inch width.', 'ওড়না, গাউন ও লাইনিংয়ের জন্য ফ্লোয়ি জর্জেট। ৪৪ ইঞ্চি বহর।'],
    material: 'georgette', unit: 'yard', price: 260, art: ['bolt', 'solid', '#ffffff'], colors: ['black', 'maroon', 'royal', 'peach', 'lavender', 'offwhite'],
    details: [['Width', 'বহর', '44 inches', '৪৪ ইঞ্চি']], tags: ['fabric', 'georgette', 'kapor', 'কাপড়'], rating: 4.4, reviews: 118, age: 60,
  },
  {
    id: 'printed-lawn-yard', cat: 'fabrics', en: 'Printed lawn (per yard)', bn: 'প্রিন্টেড লন (প্রতি গজ)',
    desc: ['Summer lawn in floral prints. Buy 2.75 yards for a kameez.', 'ফ্লোরাল প্রিন্টের গরমের লন। একটি কামিজে ২.৭৫ গজ লাগে।'],
    material: 'lawn', unit: 'yard', price: 320, mrp: 380, art: ['bolt', 'floral', '#ffffff'], colors: ['pink', 'mint', 'sky', 'lemon', 'peach'],
    details: [['Width', 'বহর', '44 inches', '৪৪ ইঞ্চি']], tags: ['fabric', 'lawn', 'print', 'কাপড়'], rating: 4.6, reviews: 142, age: 22,
  },
  {
    id: 'silk-yard', cat: 'fabrics', en: 'Raw silk (per yard)', bn: 'র সিল্ক (প্রতি গজ)',
    desc: ['Textured raw silk for party kameez, blouses and panjabi.', 'পার্টি কামিজ, ব্লাউজ ও পাঞ্জাবির জন্য টেক্সচারড র সিল্ক।'],
    material: 'silk', unit: 'yard', price: 650, art: ['bolt', 'solid', '#c9a227'], colors: ['gold', 'maroon', 'bottle', 'royal', 'offwhite'],
    details: [['Width', 'বহর', '44 inches', '৪৪ ইঞ্চি']], tags: ['fabric', 'silk', 'party', 'কাপড়'], badges: ['new'], rating: 4.7, reviews: 37, age: 7,
  },
  {
    id: 'check-cotton-yard', cat: 'fabrics', en: 'Yarn-dyed check cotton (per yard)', bn: 'সুতা রঙের চেক সুতি (প্রতি গজ)',
    desc: ['Classic gingham check, colourfast. For kurtis, shirts and school uniforms.', 'ক্লাসিক গিংহাম চেক, রং ওঠে না। কুর্তি, শার্ট ও স্কুল ইউনিফর্মের জন্য।'],
    material: 'cotton', unit: 'yard', price: 210, art: ['bolt', 'check', '#ffffff'], colors: ['red', 'navy', 'bottle', 'black'],
    details: [['Width', 'বহর', '58 inches', '৫৮ ইঞ্চি']], tags: ['fabric', 'check', 'cotton', 'uniform', 'কাপড়'], rating: 4.3, reviews: 88, age: 45,
  },
  {
    id: 'khadi-yard', cat: 'fabrics', en: 'Comilla khadi (per yard)', bn: 'কুমিল্লার খাদি (প্রতি গজ)',
    desc: ['Hand-spun khadi from Comilla with a natural slub. Gets softer with every wash.', 'কুমিল্লার হাতে কাটা খাদি, প্রাকৃতিক স্লাব। প্রতি ধোয়ায় আরও নরম হয়।'],
    material: 'khadi', unit: 'yard', price: 290, art: ['bolt', 'stripe', '#6b4226'], colors: ['beige', 'offwhite', 'brown', 'olive'],
    details: [['Width', 'বহর', '40 inches', '৪০ ইঞ্চি']], tags: ['fabric', 'khadi', 'handloom', 'কাপড়'], badges: ['handloom'], rating: 4.6, reviews: 54, age: 33,
  },
  // ---- Than ----
  {
    id: 'voile-than', cat: 'than', en: 'Cotton voile than (40 yards)', bn: 'সুতি ভয়েল থান (৪০ গজ)',
    desc: ['A full 40-yard bolt of soft voile, popular with tailors for summer orders.', 'নরম ভয়েলের পুরো ৪০ গজের থান, গরমের অর্ডারে দর্জিদের প্রিয়।'],
    material: 'cotton', unit: 'than', thanYards: 40, price: 5600, mrp: 6400, art: ['than', 'solid', '#ffffff'], colors: ['white', 'offwhite', 'sky', 'pink'],
    details: [['Bolt length', 'থানের দৈর্ঘ্য', '40 yards', '৪০ গজ'], ['Per yard', 'প্রতি গজ', '৳140', '৳১৪০']], tags: ['than', 'thaan', 'bolt', 'voile', 'wholesale', 'থান'], badges: ['bestseller', 'sale'], rating: 4.6, reviews: 66, age: 55,
  },
  {
    id: 'lining-than', cat: 'than', en: 'Santoon lining than (50 yards)', bn: 'সান্তুন লাইনিং থান (৫০ গজ)',
    desc: ['Smooth santoon for lining kameez and salwar. 50-yard bolt.', 'কামিজ ও সালোয়ারের লাইনিংয়ের জন্য মসৃণ সান্তুন। ৫০ গজের থান।'],
    material: 'polyester', unit: 'than', thanYards: 50, price: 4500, art: ['than', 'solid', '#ffffff'], colors: ['white', 'black', 'beige', 'maroon', 'navy'],
    details: [['Bolt length', 'থানের দৈর্ঘ্য', '50 yards', '৫০ গজ'], ['Per yard', 'প্রতি গজ', '৳90', '৳৯০']], tags: ['than', 'lining', 'santoon', 'থান', 'লাইনিং'], rating: 4.4, reviews: 41, age: 70,
  },
  {
    id: 'markin-than', cat: 'than', en: 'Markin cotton than (30 yards)', bn: 'মার্কিন কাপড়ের থান (৩০ গজ)',
    desc: ['Unbleached markin for petticoats, pillow covers and tailoring toiles.', 'পেটিকোট, বালিশের কভার ও দর্জির নমুনা কাটার জন্য মার্কিন কাপড়।'],
    material: 'cotton', unit: 'than', thanYards: 30, price: 2700, art: ['than', 'solid', '#d9c4a0'], colors: ['offwhite', 'white'],
    details: [['Bolt length', 'থানের দৈর্ঘ্য', '30 yards', '৩০ গজ']], tags: ['than', 'markin', 'থান', 'মার্কিন'], rating: 4.2, reviews: 29, age: 90,
  },
  {
    id: 'printed-than', cat: 'than', en: 'Printed lawn than (25 yards)', bn: 'প্রিন্টেড লন থান (২৫ গজ)',
    desc: ['Floral printed lawn bolt for boutiques: about 9 kameez per than.', 'বুটিকের জন্য ফ্লোরাল প্রিন্ট লনের থান: প্রতি থানে প্রায় ৯টি কামিজ।'],
    material: 'lawn', unit: 'than', thanYards: 25, price: 6900, art: ['than', 'floral', '#ffffff'], colors: ['pink', 'mint', 'lemon'],
    details: [['Bolt length', 'থানের দৈর্ঘ্য', '25 yards', '২৫ গজ']], tags: ['than', 'lawn', 'print', 'boutique', 'থান'], badges: ['new'], rating: 4.5, reviews: 12, age: 8,
  },
  // ---- Lace and matching ----
  {
    id: 'gota-lace', cat: 'lace', en: 'Gota patti lace (per yard)', bn: 'গোটা পাট্টি লেইস (প্রতি গজ)',
    desc: ['Shiny gota border for orna edges, kameez hems and sleeves. 1.5 inches wide.', 'ওড়নার পাড়, কামিজের ঘের ও হাতার জন্য চকচকে গোটা পাড়। ১.৫ ইঞ্চি চওড়া।'],
    material: 'mixed', unit: 'yard', price: 45, art: ['lace', 'zari', '#c9a227'], colors: ['gold', 'silver', 'maroon', 'bottle'],
    tags: ['lace', 'les', 'gota', 'border', 'matching', 'লেইস'], badges: ['bestseller'], rating: 4.5, reviews: 210, age: 40,
  },
  {
    id: 'cotton-crochet-lace', cat: 'lace', en: 'Cotton crochet lace (per yard)', bn: 'সুতি ক্রোশেট লেইস (প্রতি গজ)',
    desc: ['Scalloped crochet lace for necklines and cuffs. 2 inches wide.', 'গলা ও হাতার জন্য ঢেউ খেলানো ক্রোশেট লেইস। ২ ইঞ্চি চওড়া।'],
    material: 'cotton', unit: 'yard', price: 35, art: ['lace', 'lace', '#ffffff'], colors: ['white', 'offwhite', 'black', 'peach', 'sky', 'mint'],
    tags: ['lace', 'les', 'crochet', 'matching', 'লেইস'], rating: 4.4, reviews: 133, age: 65,
  },
  {
    id: 'embroidered-border', cat: 'lace', en: 'Embroidered border lace (per yard)', bn: 'এমব্রয়ডারি বর্ডার লেইস (প্রতি গজ)',
    desc: ['Wide embroidered border with sequins, 4 inches. Makes a plain orna festive.', '৪ ইঞ্চি চওড়া চুমকির এমব্রয়ডারি পাড়, সাদা ওড়নাকেও উৎসবের করে।'],
    material: 'net', unit: 'yard', price: 120, mrp: 150, art: ['lace', 'floral', '#c9a227'], colors: ['maroon', 'royal', 'black', 'pink', 'bottle', 'purple'],
    tags: ['lace', 'border', 'embroidery', 'matching', 'লেইস'], badges: ['eid', 'sale'], rating: 4.6, reviews: 77, age: 10,
  },
  {
    id: 'matching-orna', cat: 'lace', en: 'Matching chiffon orna', bn: 'ম্যাচিং শিফন ওড়না',
    desc: ['A 2.5-yard chiffon orna in 14 shades, to match any kameez you own.', '১৪টি রঙের ২.৫ গজ শিফন ওড়না: আপনার যেকোনো কামিজের সাথে ম্যাচ করুন।'],
    material: 'chiffon', price: 380, art: ['hijab', 'solid', '#ffffff'],
    colors: ['maroon', 'red', 'pink', 'peach', 'orange', 'mustard', 'olive', 'bottle', 'teal', 'royal', 'navy', 'purple', 'black', 'offwhite'],
    tags: ['orna', 'dupatta', 'matching', 'chiffon', 'ওড়না', 'ম্যাচিং'], badges: ['bestseller'], rating: 4.5, reviews: 260, age: 75,
  },
  {
    id: 'matching-salwar-piece', cat: 'lace', en: 'Matching salwar piece (2.5 yards)', bn: 'ম্যাচিং সালোয়ার পিস (২.৫ গজ)',
    desc: ['Cotton salwar piece cut to 2.5 yards, in colours that match our three-pieces.', '২.৫ গজে কাটা সুতি সালোয়ার পিস, আমাদের থ্রি-পিসের সাথে মেলানো রঙে।'],
    material: 'cotton', price: 420, art: ['bolt', 'solid', '#ffffff'], colors: ['white', 'black', 'navy', 'maroon', 'bottle', 'mustard', 'pink', 'sky'],
    tags: ['salwar', 'matching', 'piece', 'সালোয়ার', 'ম্যাচিং'], rating: 4.3, reviews: 52, age: 48,
  },
  // ---- Tailoring supplies ----
  {
    id: 'thread-spool', cat: 'tailoring', en: 'Polyester sewing thread (500 m)', bn: 'পলিয়েস্টার সেলাই সুতা (৫০০ মিটার)',
    desc: ['Strong, smooth thread for machine and hand sewing.', 'মেশিন ও হাতে সেলাইয়ের জন্য মজবুত, মসৃণ সুতা।'],
    material: 'polyester', price: 60, art: ['spool', 'solid', '#d9c4a0'], colors: ['white', 'black', 'navy', 'maroon', 'pink', 'bottle', 'mustard', 'grey'],
    tags: ['thread', 'suta', 'tailoring', 'সুতা'], rating: 4.6, reviews: 190, age: 100,
  },
  {
    id: 'fancy-buttons', cat: 'tailoring', en: 'Fancy buttons (pack of 12)', bn: 'ফ্যান্সি বোতাম (১২টির প্যাক)',
    desc: ['Pearl and metal-rim buttons for kameez plackets and blouses.', 'কামিজের প্লাকেট ও ব্লাউজের জন্য পার্ল ও মেটাল রিমের বোতাম।'],
    material: 'mixed', price: 120, art: ['buttons', 'solid', '#c9a227'], colors: ['gold', 'silver', 'white', 'black'],
    tags: ['buttons', 'botam', 'tailoring', 'বোতাম'], rating: 4.3, reviews: 64, age: 52,
  },
  {
    id: 'tailor-scissors', cat: 'tailoring', en: 'Tailor scissors, 10 inch', bn: 'দর্জির কাঁচি, ১০ ইঞ্চি',
    desc: ['Forged steel shears that cut cleanly through layers of fabric.', 'কয়েক স্তর কাপড় সহজে কাটে এমন ফোর্জড স্টিলের কাঁচি।'],
    material: 'metal', price: 650, art: ['scissors', 'solid', '#8a8f98'], colors: ['black'],
    tags: ['scissors', 'kachi', 'tailoring', 'কাঁচি'], badges: ['bestseller'], rating: 4.8, reviews: 112, age: 120,
  },
  {
    id: 'measuring-tape', cat: 'tailoring', en: 'Measuring tape (60 inch)', bn: 'মাপের ফিতা (৬০ ইঞ্চি)',
    desc: ['Soft fibreglass tape in inches and centimetres.', 'ইঞ্চি ও সেন্টিমিটারে দাগ কাটা নরম ফাইবারগ্লাস ফিতা।'],
    material: 'polyester', price: 50, art: ['tape', 'solid', '#1a1a1a'], colors: ['mustard', 'white'],
    tags: ['tape', 'fita', 'measure', 'tailoring', 'ফিতা'], rating: 4.5, reviews: 71, age: 110,
  },
  {
    id: 'invisible-zip', cat: 'tailoring', en: 'Invisible zip, 22 inch (pack of 5)', bn: 'ইনভিজিবল চেইন, ২২ ইঞ্চি (৫টির প্যাক)',
    desc: ['Concealed zips for gowns, blouses and side seams.', 'গাউন, ব্লাউজ ও সাইড সেলাইয়ের জন্য লুকানো চেইন।'],
    material: 'polyester', price: 150, art: ['tape', 'stripe', '#b8bcc4'], colors: ['black', 'white', 'maroon', 'navy', 'beige'],
    tags: ['zip', 'zipper', 'chain', 'tailoring', 'চেইন'], rating: 4.2, reviews: 38, age: 85,
  },
  // ---- Accessories ----
  {
    id: 'jersey-hijab', cat: 'accessories', en: 'Premium jersey hijab', bn: 'প্রিমিয়াম জার্সি হিজাব',
    desc: ['Stretchy, opaque jersey that stays in place without pins.', 'টানটান, অস্বচ্ছ জার্সি: পিন ছাড়াই জায়গামতো থাকে।'],
    material: 'viscose', price: 450, art: ['hijab', 'solid', '#ffffff'], colors: ['black', 'navy', 'beige', 'onion', 'grey', 'bottle', 'maroon'],
    tags: ['hijab', 'scarf', 'হিজাব'], badges: ['bestseller'], rating: 4.7, reviews: 320, age: 60,
  },
  {
    id: 'chiffon-hijab', cat: 'accessories', en: 'Printed chiffon hijab', bn: 'প্রিন্টেড শিফন হিজাব',
    desc: ['Light chiffon with a soft floral print, 72 × 28 inches.', 'নরম ফ্লোরাল প্রিন্টের হালকা শিফন, ৭২ × ২৮ ইঞ্চি।'],
    material: 'chiffon', price: 390, mrp: 450, art: ['hijab', 'floral', '#ffffff'], colors: ['peach', 'lavender', 'mint', 'sky'],
    tags: ['hijab', 'scarf', 'chiffon', 'হিজাব'], rating: 4.4, reviews: 85, age: 16,
  },
  {
    id: 'party-clutch', cat: 'accessories', en: 'Beaded party clutch', bn: 'পুঁতির কাজের পার্টি ক্লাচ',
    desc: ['Hand-beaded clutch with a detachable chain strap.', 'হাতে পুঁতি বসানো ক্লাচ, খোলা যায় এমন চেইন স্ট্র্যাপ।'],
    material: 'mixed', price: 1450, art: ['bag', 'dots', '#c9a227'], colors: ['gold', 'silver', 'black', 'maroon'],
    tags: ['bag', 'clutch', 'party', 'ব্যাগ'], badges: ['new'], rating: 4.6, reviews: 23, age: 6,
  },
  {
    id: 'tote-bag', cat: 'accessories', en: 'Everyday tote bag', bn: 'প্রতিদিনের টোট ব্যাগ',
    desc: ['Roomy tote with an inside zip pocket, fits a laptop.', 'ভেতরে চেইন পকেটসহ বড় টোট, ল্যাপটপ ধরে।'],
    material: 'leather', price: 1850, mrp: 2200, art: ['bag', 'solid', '#c9a227'], colors: ['brown', 'black', 'beige', 'maroon'],
    tags: ['bag', 'tote', 'ব্যাগ'], rating: 4.5, reviews: 57, age: 28,
  },
  {
    id: 'kundan-set', cat: 'accessories', en: 'Kundan necklace and earring set', bn: 'কুন্দন নেকলেস ও কানের দুল সেট',
    desc: ['Gold-plated kundan set that pairs with katan and jamdani.', 'কাতান ও জামদানির সাথে মানানসই গোল্ড প্লেটেড কুন্দন সেট।'],
    material: 'metal', price: 2450, art: ['jewelry', 'solid', '#c8102e'], colors: ['gold', 'silver'],
    tags: ['jewellery', 'jewelry', 'necklace', 'gohona', 'গহনা'], badges: ['eid'], rating: 4.7, reviews: 41, age: 11,
  },
  {
    id: 'glass-churi', cat: 'accessories', en: 'Glass churi (set of 24)', bn: 'কাঁচের চুড়ি (২৪টির সেট)',
    desc: ['Hand-painted glass bangles, matched to your saree colour.', 'হাতে রং করা কাঁচের চুড়ি, আপনার শাড়ির রঙে মেলানো।'],
    material: 'mixed', price: 280, art: ['bangles', 'solid', '#c9a227'], colors: ['red', 'maroon', 'bottle', 'royal', 'pink', 'mustard', 'black'],
    tags: ['churi', 'bangles', 'chudi', 'চুড়ি', 'matching'], rating: 4.5, reviews: 98, age: 38,
  },
]

export const PRODUCTS: Product[] = SEEDS.map(product)
