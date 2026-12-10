import { CATEGORIES } from './data/catalog'
import { BRANDS, PRODUCT_TYPES } from './data/brands'
import { COLORS, MATERIALS } from './data/palette'
import type { Product } from './types'

/** Spellings people type for the same thing, in English, Banglish and Bangla. */
const SYNONYMS: string[][] = [
  ['saree', 'sari', 'shari', 'sharee', 'শাড়ি', 'শাড়ী'],
  ['three piece', 'threepiece', '3 piece', '3pc', 'থ্রি পিস', 'থ্রিপিস', 'থ্রি-পিস'],
  ['than', 'thaan', 'bolt', 'থান'],
  ['lace', 'les', 'laces', 'লেইস', 'লেস'],
  ['orna', 'urna', 'dupatta', 'ওড়না', 'উড়না'],
  ['fabric', 'kapor', 'kapur', 'cloth', 'gaj', 'goj', 'কাপড়', 'গজ'],
  ['jamdani', 'jamdhani', 'জামদানি'],
  ['katan', 'kaatan', 'কাতান'],
  ['gown', 'gaun', 'গাউন'],
  ['hijab', 'hejab', 'হিজাব'],
  ['churi', 'chudi', 'bangles', 'চুড়ি'],
  ['thread', 'suta', 'sutha','সুতা'],
  ['matching', 'maching', 'ম্যাচিং'],
  ['tailoring', 'darji', 'dorji', 'sewing', 'দর্জি', 'সেলাই'],
]

export function normalize(s: string): string {
  return s.toLowerCase().replace(/[-_.,]/g, ' ').replace(/\s+/g, ' ').trim()
}

function expand(q: string): string[] {
  const n = normalize(q)
  const out = new Set([n])
  for (const group of SYNONYMS) {
    if (group.some((w) => n.includes(normalize(w)))) group.forEach((w) => out.add(normalize(w)))
  }
  return [...out]
}

function haystack(p: Product): string {
  const cat = CATEGORIES.find((c) => c.id === p.categoryId)
  const mat = MATERIALS[p.material]
  const colors = p.variants.map((v) => COLORS[v.color]).flatMap((c) => (c ? [c.name.en, c.name.bn] : []))
  return normalize(
    [p.name.en, p.name.bn, ...p.tags, cat?.name.en, cat?.name.bn, mat?.en, mat?.bn, BRANDS[p.brand]?.name.en, BRANDS[p.brand]?.name.bn, PRODUCT_TYPES[p.type]?.en, PRODUCT_TYPES[p.type]?.bn, ...colors].filter(Boolean).join(' | '),
  )
}

/** Products matching the query, best first. Empty query returns nothing. */
export function searchProducts(products: Product[], q: string): Product[] {
  const terms = expand(q)
  if (!terms[0]) return []
  const words = terms[0].split(' ').filter(Boolean)
  return products
    .map((p) => {
      const h = haystack(p)
      let score = 0
      for (const t of terms) if (h.includes(t)) score += 3
      for (const w of words) if (h.includes(w)) score += 1
      if (normalize(p.name.en).startsWith(terms[0]) || normalize(p.name.bn).startsWith(terms[0])) score += 2
      return { p, score }
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p)
}
