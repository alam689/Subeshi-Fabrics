import { Link, useSearchParams } from 'react-router-dom'
import { COLOR_FAMILIES, COLORS, type ColorFamily } from '@sf/shared'
import { PriceLine } from '../components/ProductCard'
import { ProductArt, Spinner, SwatchDot } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useCatalog } from '../state/catalog'

const GROUPS: { key: 'lace' | 'fabric' | 'wear' | 'access'; cats: string[] }[] = [
  { key: 'lace', cats: ['lace'] },
  { key: 'fabric', cats: ['fabrics', 'than'] },
  { key: 'access', cats: ['accessories', 'tailoring'] },
  { key: 'wear', cats: ['three-piece', 'saree', 'party-dress'] },
]

export default function Match() {
  const { t, L } = useI18n()
  const [params, setParams] = useSearchParams()
  const { products, loading } = useCatalog()
  const family = (params.get('family') as ColorFamily | null) ?? null
  const shade = params.get('shade')

  const hits = family
    ? products.flatMap((p) =>
        p.variants
          .filter((v) => COLORS[v.color]?.family === family && (!shade || v.color === shade))
          .filter((v, i, xs) => xs.findIndex((x) => x.color === v.color) === i)
          .map((v) => ({ p, color: v.color, inStock: p.variants.some((x) => x.color === v.color && x.stock > 0) })),
      )
    : []
  const shades = family ? Object.values(COLORS).filter((c) => c.family === family && products.some((p) => p.variants.some((v) => v.color === c.key))) : []

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <p className="eyebrow text-gold-600">✦ {t('brand.name')}</p>
      <h1 className="font-title mt-1 text-3xl text-wine-900 md:text-5xl">{t('match.title')}</h1>
      <div className="zari-rule mt-3 w-24" />
      <p className="mt-4 max-w-2xl text-stone-600">{t('match.sub')}</p>

      <section className="mt-8 rounded-3xl bg-white p-6 ring-1 ring-stone-200">
        <h2 className="label">{t('match.pick')}</h2>
        <div className="mt-3 flex flex-wrap gap-4">
          {COLOR_FAMILIES.map((f) => (
            <button key={f.key} onClick={() => setParams({ family: f.key })} className="group flex w-16 flex-col items-center gap-1.5" aria-pressed={family === f.key}>
              <span className={`h-12 w-12 rounded-full border-4 border-white shadow-md transition group-hover:scale-110 ${family === f.key ? 'ring-2 ring-wine-700 ring-offset-2' : ''}`} style={{ backgroundColor: f.hex }} />
              <span className={`text-center text-[11px] leading-tight ${family === f.key ? 'font-semibold text-wine-800' : 'text-stone-600'}`}>{L(f.name)}</span>
            </button>
          ))}
        </div>
        {shades.length > 1 && (
          <div className="mt-5 flex flex-wrap gap-2 border-t border-stone-100 pt-5">
            <button className={`chip ${!shade ? 'chip-on' : ''}`} onClick={() => setParams({ family: family! })}>
              {L(COLOR_FAMILIES.find((f) => f.key === family)!.name)}
            </button>
            {shades.map((c) => (
              <button key={c.key} className={`chip ${shade === c.key ? 'chip-on' : ''}`} onClick={() => setParams({ family: family!, shade: c.key })}>
                <SwatchDot colorKey={c.key} size="h-3.5 w-3.5" /> {L(c.name)}
              </button>
            ))}
          </div>
        )}
      </section>

      {loading ? (
        <Spinner />
      ) : (
        family && (
          <>
            <p className="mt-8 text-sm text-stone-500">{t('match.results', { n: hits.length })}</p>
            {GROUPS.map((g) => {
              const xs = hits.filter((h) => g.cats.includes(h.p.categoryId))
              if (!xs.length) return null
              return (
                <section key={g.key} className="mt-8">
                  <h2 className="mb-4 font-semibold text-wine-950">{t(`match.group.${g.key}`)}</h2>
                  <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                    {xs.map(({ p, color, inStock }) => (
                      <Link key={p.id + color} to={`/p/${p.slug}?color=${color}`} className={`group ${inStock ? '' : 'opacity-50'}`}>
                        <ProductArt art={p.art} colorKey={color} productId={p.id} className="aspect-square rounded-2xl transition group-hover:scale-[1.02]" />
                        <p className="mt-2 flex items-center gap-1.5 text-[11px] text-stone-500">
                          <SwatchDot colorKey={color} size="h-3 w-3" /> {L(COLORS[color].name)}
                        </p>
                        <p className="line-clamp-2 text-xs font-medium group-hover:text-wine-800">{L(p.name)}</p>
                        <PriceLine p={p} />
                      </Link>
                    ))}
                  </div>
                </section>
              )
            })}
          </>
        )
      )}
    </div>
  )
}
