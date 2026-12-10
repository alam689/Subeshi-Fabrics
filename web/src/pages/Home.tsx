import { Link } from 'react-router-dom'
import { COLOR_FAMILIES, type Product } from '@sf/shared'
import { Art } from '../components/Art'
import { HeroSlider } from '../components/HeroSlider'
import { IconChevron, IconPalette, IconRuler, IconScissors, IconTruck } from '../components/icons'
import { ProductGrid } from '../components/ProductCard'
import { ErrorBox, SectionTitle, Spinner } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useCatalog } from '../state/catalog'

function Row({ title, to, products }: { title: string; to: string; products: Product[] }) {
  const { t } = useI18n()
  if (!products.length) return null
  return (
    <section className="mx-auto mt-16 max-w-7xl px-4">
      <SectionTitle
        title={title}
        action={
          <Link to={to} className="flex items-center gap-1 text-sm font-semibold text-wine-700 hover:text-wine-900">
            {t('common.viewAll')} <IconChevron className="h-4 w-4" />
          </Link>
        }
      />
      <ProductGrid products={products} />
    </section>
  )
}

export default function Home() {
  const { t, L } = useI18n()
  const { categories, products, slides, loading, error, reload } = useCatalog()

  const newest = [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8)
  const best = [...products].sort((a, b) => b.reviews * b.rating - a.reviews * a.rating).slice(0, 4)
  const sarees = products.filter((p) => p.categoryId === 'saree').slice(0, 4)
  const fabric = ['fabrics', 'than', 'lace'].flatMap((c) => products.filter((p) => p.categoryId === c).slice(0, 2)).slice(0, 4)

  const services = [
    { icon: <IconScissors />, title: t('svc.tailor.title'), body: t('svc.tailor.body'), to: '/c/three-piece' },
    { icon: <IconPalette />, title: t('svc.match.title'), body: t('svc.match.body'), to: '/match' },
    { icon: <IconRuler />, title: t('svc.than.title'), body: t('svc.than.body'), to: '/c/fabrics' },
    { icon: <IconTruck />, title: t('svc.cod.title'), body: t('svc.cod.body'), to: '/policy/delivery' },
  ]

  return (
    <div>
      <div className="mx-auto max-w-7xl px-4 pt-6">
        <HeroSlider slides={slides} />
      </div>

      <section className="mx-auto mt-14 max-w-7xl px-4">
        <SectionTitle title={t('home.shopByCategory')} />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {categories.map((c) => (
            <Link key={c.id} to={`/c/${c.slug}`} className="group flex items-center gap-3 overflow-hidden rounded-2xl border border-stone-200/70 p-3 transition hover:-translate-y-0.5 hover:shadow-md" style={{ backgroundColor: c.tint }}>
              <Art shape={c.shape} pattern={c.pattern} color={c.id === 'tailoring' ? '#0b5d3b' : c.id === 'accessories' ? '#7a1f3d' : '#a8436b'} accent="#c9a227" className="h-20 w-16 shrink-0 transition group-hover:scale-105" />
              <span>
                <span className="block font-semibold text-wine-950">{L(c.name)}</span>
                <span className="mt-0.5 line-clamp-2 block text-xs text-stone-600">{L(c.blurb)}</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="mx-auto mt-10 max-w-7xl px-4">
          <ErrorBox error={error} retry={reload} />
        </div>
      ) : (
        <>
          <Row title={t('home.new')} to="/products?sort=new" products={newest} />

          <section className="mx-auto mt-16 max-w-7xl px-4">
            <div className="relative overflow-hidden rounded-3xl bg-gold-50 ring-1 ring-gold-200">
              <div className="grid items-center gap-8 p-8 md:grid-cols-2 md:p-12">
                <div>
                  <p className="eyebrow text-gold-600">✦ {t('nav.match')}</p>
                  <h2 className="font-title mt-2 text-3xl text-wine-900 md:text-4xl">{t('home.matchBanner.title')}</h2>
                  <p className="mt-3 max-w-md text-stone-600">{t('home.matchBanner.body')}</p>
                  <Link to="/match" className="btn-primary mt-6">
                    {t('home.matchBanner.cta')}
                  </Link>
                </div>
                <div className="flex flex-wrap gap-3">
                  {COLOR_FAMILIES.map((f) => (
                    <Link key={f.key} to={`/match?family=${f.key}`} className="group flex flex-col items-center gap-1.5">
                      <span className="h-12 w-12 rounded-full border-4 border-white shadow-md transition group-hover:scale-110" style={{ backgroundColor: f.hex }} />
                      <span className="text-[11px] text-stone-600">{L(f.name)}</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </section>

          <Row title={t('home.sarees')} to="/c/saree" products={sarees} />

          <section className="mx-auto mt-16 max-w-7xl px-4">
            <SectionTitle title={t('home.services')} />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {services.map((s) => (
                <Link key={s.title} to={s.to} className="card group p-6 transition hover:border-wine-200 hover:shadow-md">
                  <span className="grid h-12 w-12 place-items-center rounded-xl bg-wine-50 text-wine-700 transition group-hover:bg-wine-800 group-hover:text-white">{s.icon}</span>
                  <h3 className="mt-4 font-semibold text-wine-950">{s.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600">{s.body}</p>
                </Link>
              ))}
            </div>
          </section>

          <Row title={t('home.fabric')} to="/c/fabrics" products={fabric} />
          <Row title={t('home.best')} to="/products" products={best} />
        </>
      )}
    </div>
  )
}
