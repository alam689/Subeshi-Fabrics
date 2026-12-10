import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { BRANDS, COLOR_FAMILIES, COLORS, discountPercent, MATERIALS, PRODUCT_TYPES, searchProducts, type Product } from '@sf/shared'
import { FacetGroup, type FacetOption } from '../components/FacetGroup'
import { IconClose, IconFilter } from '../components/icons'
import { ProductGrid } from '../components/ProductCard'
import { Empty, ErrorBox, Spinner } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useCatalog } from '../state/catalog'

type Sort = 'popular' | 'new' | 'low' | 'high'
const PRICE_BANDS = {
  u1000: (p: Product) => p.price < 100_000,
  '1to5': (p: Product) => p.price >= 100_000 && p.price <= 500_000,
  o5000: (p: Product) => p.price > 500_000,
} as const

/** Multi-select facets. Each reads the values a product has for it; the URL keeps them comma-separated. */
const FACETS = {
  brand: (p: Product) => [p.brand],
  type: (p: Product) => [p.type],
  color: (p: Product) => [...new Set(p.variants.map((v) => COLORS[v.color]?.family).filter(Boolean) as string[])],
  material: (p: Product) => [p.material],
} as const
type Facet = keyof typeof FACETS
const FACET_KEYS = Object.keys(FACETS) as Facet[]

export default function Listing({ mode }: { mode: 'all' | 'category' | 'search' }) {
  const { t, L, num } = useI18n()
  const { slug } = useParams()
  const [params, setParams] = useSearchParams()
  const { categories, products, loading, error, reload } = useCatalog()
  const [drawer, setDrawer] = useState(false)

  const q = params.get('q') ?? ''
  const sort = (params.get('sort') as Sort) || 'popular'
  const price = (params.get('price') ?? '') as keyof typeof PRICE_BANDS | ''
  const stitch = params.get('stitch') === '1'
  const sale = params.get('sale') === '1'
  const category = categories.find((c) => c.slug === slug)
  const picked = useMemo(
    () => Object.fromEntries(FACET_KEYS.map((f) => [f, (params.get(f) ?? '').split(',').filter(Boolean)])) as Record<Facet, string[]>,
    [params],
  )

  const set = (k: string, v: string) => {
    const next = new URLSearchParams(params)
    if (v) next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }
  const setFacet = (f: Facet, keys: string[]) => set(f, keys.join(','))

  const base = useMemo(() => {
    if (mode === 'search') return searchProducts(products, q)
    if (mode === 'category') return products.filter((p) => p.categoryId === category?.id)
    return products
  }, [mode, products, q, category])

  /** Every active filter except `skip`: facet counts ignore their own group, so options stay additive. */
  const passes = (p: Product, skip?: Facet) =>
    FACET_KEYS.every((f) => f === skip || !picked[f].length || FACETS[f](p).some((v) => picked[f].includes(v))) &&
    (!price || PRICE_BANDS[price](p)) &&
    (!stitch || !!p.stitch) &&
    (!sale || discountPercent(p) > 0)

  const shown = useMemo(() => {
    let xs = base.filter((p) => passes(p))
    if (sort === 'new') xs = [...xs].sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    else if (sort === 'low') xs = [...xs].sort((a, b) => a.price - b.price)
    else if (sort === 'high') xs = [...xs].sort((a, b) => b.price - a.price)
    else if (mode !== 'search') xs = [...xs].sort((a, b) => b.reviews * b.rating - a.reviews * a.rating)
    return xs
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, picked, price, stitch, sale, sort, mode])

  const labelOf = (f: Facet, key: string): string =>
    f === 'brand' ? L(BRANDS[key]?.name ?? { en: key, bn: key }) : f === 'type' ? L(PRODUCT_TYPES[key] ?? { en: key, bn: key }) : f === 'material' ? L(MATERIALS[key] ?? { en: key, bn: key }) : L(COLOR_FAMILIES.find((c) => c.key === key)?.name ?? { en: key, bn: key })

  /** Options for a facet: values present in this listing, with counts under the other filters. */
  const optionsFor = (f: Facet): FacetOption[] => {
    const counts = new Map<string, number>()
    for (const p of base) for (const v of FACETS[f](p)) counts.set(v, (counts.get(v) ?? 0) + (passes(p, f) ? 1 : 0))
    const keys = f === 'color' ? COLOR_FAMILIES.map((c) => c.key).filter((k) => counts.has(k)) : [...counts.keys()].sort((a, b) => labelOf(f, a).localeCompare(labelOf(f, b)))
    return keys.map((k) => ({
      key: k,
      label: labelOf(f, k),
      count: counts.get(k) ?? 0,
      mark: f === 'color' ? <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15" style={{ backgroundColor: COLOR_FAMILIES.find((c) => c.key === k)?.hex }} /> : undefined,
    }))
  }

  const chips = FACET_KEYS.flatMap((f) => picked[f].map((k) => ({ f, k })))
  const anyFilter = chips.length > 0 || !!price || stitch || sale
  const clear = () => {
    const next = new URLSearchParams()
    if (q) next.set('q', q)
    if (params.get('sort')) next.set('sort', params.get('sort')!)
    setParams(next, { replace: true })
  }

  const title = mode === 'search' ? t('search.results', { q }) : category ? L(category.name) : t('listing.all')
  const FACET_TITLE: Record<Facet, string> = { brand: t('facet.brand'), type: t('facet.type'), color: t('listing.color'), material: t('listing.material') }

  const filters = (
    <div className="space-y-8">
      {mode !== 'category' && (
        <div>
          <h3 className="text-[15px] font-bold tracking-wide text-stone-900 uppercase">{t('listing.category')}</h3>
          <ul className="mt-3 space-y-1.5 text-[15px]">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/c/${c.slug}`} className="text-stone-700 hover:text-wine-800">
                  {L(c.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
      {FACET_KEYS.map((f) => {
        const options = optionsFor(f)
        return options.length > 1 || picked[f].length ? <FacetGroup key={f} title={FACET_TITLE[f]} options={options} selected={picked[f]} onChange={(keys) => setFacet(f, keys)} /> : null
      })}
      <fieldset>
        <legend className="text-[15px] font-bold tracking-wide text-stone-900 uppercase">{t('listing.price')}</legend>
        <div className="mt-3 flex flex-col gap-1.5 text-[15px] text-stone-700">
          {(['', 'u1000', '1to5', 'o5000'] as const).map((b) => (
            <label key={b} className="flex cursor-pointer items-center gap-2.5">
              <input type="radio" name="price" checked={price === b} onChange={() => set('price', b)} className="h-4 w-4 accent-wine-700" />
              {t(b ? `listing.price.${b}` : 'listing.price.any')}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="space-y-2 text-[15px] text-stone-700">
        <label className="flex cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={stitch} onChange={(e) => set('stitch', e.target.checked ? '1' : '')} className="h-4 w-4 accent-wine-700" />✂ {t('listing.stitchable')}
        </label>
        <label className="flex cursor-pointer items-center gap-2.5">
          <input type="checkbox" checked={sale} onChange={(e) => set('sale', e.target.checked ? '1' : '')} className="h-4 w-4 accent-wine-700" />
          {t('listing.onSale')}
        </label>
      </div>
      {anyFilter && (
        <button onClick={clear} className="text-sm font-semibold text-wine-700 underline">
          {t('listing.clear')}
        </button>
      )}
    </div>
  )


  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <div className="mb-6">
        {category && <p className="eyebrow text-gold-600">{L(category.blurb)}</p>}
        <h1 className="font-title mt-1 text-3xl text-wine-900 md:text-4xl">{title}</h1>
        <div className="zari-rule mt-3 w-24" />
      </div>

      <div className="grid gap-8 lg:grid-cols-[250px_1fr]">
        <aside className="hidden lg:block">{filters}</aside>
        <div>
          <div className="mb-5 flex items-center justify-between gap-3">
            <p className="text-sm text-stone-500">{t('listing.count', { n: shown.length })}</p>
            <div className="flex items-center gap-2">
              <button className="btn-outline lg:hidden" onClick={() => setDrawer(true)}>
                <IconFilter className="h-4 w-4" /> {t('listing.filters')}
                {anyFilter && <span className="h-2 w-2 rounded-full bg-wine-700" />}
              </button>
              <select className="input w-auto! py-2" value={sort} onChange={(e) => set('sort', e.target.value === 'popular' ? '' : e.target.value)} aria-label={t('listing.sort')}>
                {(['popular', 'new', 'low', 'high'] as const).map((s) => (
                  <option key={s} value={s}>
                    {t(`listing.sort.${s}`)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {chips.length > 0 && (
            <div className="mb-5 flex flex-wrap gap-2">
              {chips.map(({ f, k }) => (
                <button key={f + k} onClick={() => setFacet(f, picked[f].filter((x) => x !== k))} className="chip chip-on">
                  {labelOf(f, k)} <IconClose className="h-3.5 w-3.5" />
                </button>
              ))}
            </div>
          )}
          {loading ? (
            <Spinner />
          ) : error ? (
            <ErrorBox error={error} retry={reload} />
          ) : shown.length ? (
            <ProductGrid products={shown} />
          ) : (
            <Empty
              action={
                anyFilter ? (
                  <button className="btn-outline" onClick={clear}>
                    {t('listing.clear')}
                  </button>
                ) : undefined
              }
            >
              {mode === 'search' && !anyFilter ? (
                <>
                  {t('search.none', { q })}
                  <br />
                  <span className="text-sm text-stone-500">{t('search.hint')}</span>
                </>
              ) : (
                t('listing.empty')
              )}
            </Empty>
          )}
        </div>
      </div>

      {drawer && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} aria-label={t('common.close')} />
          <div className="absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-lg font-semibold">{t('listing.filters')}</h2>
              <button onClick={() => setDrawer(false)} aria-label={t('common.close')}>
                <IconClose />
              </button>
            </div>
            {filters}
            <button className="btn-primary mt-8 w-full" onClick={() => setDrawer(false)}>
              {t('listing.apply')} ({num(shown.length)})
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
