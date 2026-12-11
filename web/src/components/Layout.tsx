import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { adminApi } from '@sf/shared'
import { useI18n } from '../lib/i18n'
import { useAuth } from '../state/auth'
import { useCart } from '../state/cart'
import { useCatalog } from '../state/catalog'
import { useWishlist } from '../state/wishlist'
import { Art } from './Art'
import { BrandMark } from './BrandMark'
import { IconBag, IconHeart, IconPhone, IconSearch } from './icons'

// Same layout as HomeBasket's storefront (demo bar, header with search and account menu, category pills,
// three-column footer), dressed in the Subeshi wine-and-gold theme.

function Logo({ light = false }: { light?: boolean }) {
  const { t } = useI18n()
  return (
    <Link to="/" className="flex shrink-0 items-center" aria-label={t('brand.name')}>
      <BrandMark light={light} />
    </Link>
  )
}

/** Keyed on the URL query so it resets when the search changes. */
function SearchBox({ initial }: { initial: string }) {
  const { t } = useI18n()
  const navigate = useNavigate()
  const [q, setQ] = useState(initial)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (q.trim()) navigate(`/search?q=${encodeURIComponent(q.trim())}`)
  }

  return (
    <form onSubmit={submit} role="search" className="relative w-full">
      <input
        className="input rounded-full! border-stone-300 bg-stone-50 py-2.5 pr-12 pl-4"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t('search.placeholder')}
        aria-label={t('search.placeholder')}
      />
      <button type="submit" className="absolute top-1 right-1 grid h-[calc(100%-0.5rem)] place-items-center rounded-full bg-navy-900 px-3 text-white hover:bg-navy-800" aria-label="Search">
        <IconSearch className="h-4 w-4" />
      </button>
    </form>
  )
}

function Header() {
  const { t, lang, setLang } = useI18n()
  const { customer, logout } = useAuth()
  const { count } = useCart()
  const { ids } = useWishlist()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const query = params.get('q') ?? ''

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3">
        <Logo />
        <div className="hidden flex-1 md:block">
          <SearchBox key={query} initial={query} />
        </div>
        <nav className="ml-auto flex items-center gap-1 text-sm md:ml-0">
          <button
            type="button"
            className="rounded-lg border border-stone-300 px-2.5 py-1.5 text-xs font-semibold text-stone-700 hover:bg-stone-100"
            onClick={() => setLang(lang === 'en' ? 'bn' : 'en')}
            aria-label="Switch language"
          >
            {lang === 'en' ? 'বাংলা' : 'English'}
          </button>
          <Link to="/wishlist" className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-stone-700 hover:bg-stone-100" aria-label={t('nav.wishlist')}>
            <IconHeart className="h-5 w-5" />
            {ids.length > 0 && <span className="text-xs font-semibold">{ids.length}</span>}
          </Link>
          {customer ? (
            <div className="group relative">
              <button type="button" className="rounded-lg px-2.5 py-1.5 font-medium text-stone-700 hover:bg-stone-100">
                {customer.name.split(' ')[0]} ▾
              </button>
              <div className="invisible absolute top-full right-0 w-44 rounded-lg border border-stone-200 bg-white py-1 shadow-lg group-focus-within:visible group-hover:visible">
                <Link to="/orders" className="block px-4 py-2 hover:bg-stone-50">{t('nav.orders')}</Link>
                <Link to="/account" className="block px-4 py-2 hover:bg-stone-50">{t('nav.account')}</Link>
                <Link to="/wishlist" className="block px-4 py-2 hover:bg-stone-50">{t('nav.wishlist')}</Link>
                <button
                  type="button"
                  className="block w-full px-4 py-2 text-left hover:bg-stone-50"
                  onClick={async () => {
                    await logout()
                    navigate('/')
                  }}
                >
                  {t('nav.logout')}
                </button>
              </div>
            </div>
          ) : (
            <Link to="/login" className="rounded-lg px-2.5 py-1.5 font-medium text-stone-700 hover:bg-stone-100">
              {t('nav.login')}
            </Link>
          )}
          <Link to="/cart" className="ml-1 inline-flex items-center gap-1.5 rounded-full bg-navy-900 px-3 py-1.5 font-semibold text-white hover:bg-navy-800" aria-label={t('nav.cart')}>
            <IconBag className="h-4.5 w-4.5" /> <span>{count}</span>
          </Link>
        </nav>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBox key={query} initial={query} />
      </div>
      <CategoryNav />
    </header>
  )
}

function CategoryNav() {
  const { categories } = useCatalog()
  const { t, L } = useI18n()
  const pill = (active: boolean) =>
    `flex items-center gap-1.5 whitespace-nowrap rounded-full px-3 py-1 ${active ? 'bg-navy-900 text-white' : 'text-stone-600 hover:bg-navy-50 hover:text-navy-900'}`
  return (
    <nav className="border-t border-stone-100 bg-white" aria-label="Categories">
      <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 text-sm">
        {categories.map((c) => (
          <NavLink key={c.id} to={`/c/${c.slug}`} className={({ isActive }) => pill(isActive)}>
            <Art shape={c.shape} pattern={c.pattern} color={c.tint} accent="#ffffff" className="h-4 w-4 shrink-0" />
            {L(c.name)}
          </NavLink>
        ))}
        <NavLink to="/match" className={({ isActive }) => `${pill(isActive)} font-semibold ${isActive ? '' : 'text-gold-600!'}`}>
          ✦ {t('nav.match')}
        </NavLink>
      </div>
    </nav>
  )
}

function Footer() {
  const { t } = useI18n()
  return (
    <footer className="mt-16 bg-navy-950">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 text-sm text-navy-100/80 sm:grid-cols-3">
        <div className="space-y-3">
          <Logo light />
          <p>{t('footer.about')}</p>
          <p>
            {t('footer.address')}
            <br />
            {t('footer.hours')}
          </p>
          <a href="tel:+8801681135767" className="flex items-center gap-2 font-semibold text-white hover:text-mint-300">
            <IconPhone /> {t('top.call')}
          </a>
        </div>
        <div>
          <h4 className="eyebrow mb-3 text-mint-300">{t('footer.policies')}</h4>
          <ul className="space-y-2">
            {(['terms', 'returns', 'delivery', 'privacy'] as const).map((k) => (
              <li key={k}>
                <Link to={`/policy/${k}`} className="hover:text-white">{t(`policy.${k}`)}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4 className="eyebrow mb-3 text-mint-300">{t('footer.help')}</h4>
          <ul className="space-y-2">
            <li><Link to="/orders" className="hover:text-white">{t('nav.orders')}</Link></li>
            <li><Link to="/account" className="hover:text-white">{t('nav.account')}</Link></li>
            <li><Link to="/match" className="hover:text-white">{t('nav.match')}</Link></li>
          </ul>
        </div>
      </div>
    </footer>
  )
}

function DemoBar() {
  const { t } = useI18n()
  return (
    <div className="bg-navy-950 px-4 py-1.5 text-center text-xs text-navy-100/80">
      {t('demo.note')}{' '}
      <button
        type="button"
        className="underline hover:text-white"
        onClick={async () => {
          await adminApi.resetDemo()
          localStorage.removeItem('sf.cart.v1')
          location.href = import.meta.env.BASE_URL
        }}
      >
        {t('footer.reset')}
      </button>
      {' · '}
      <Link to="/admin" className="underline hover:text-white">
        Admin
      </Link>
    </div>
  )
}

export function Layout() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <DemoBar />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
