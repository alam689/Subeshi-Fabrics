import { useEffect, useState, type FormEvent } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { adminApi } from '@sf/shared'
import { useI18n } from '../lib/i18n'
import { useAuth } from '../state/auth'
import { useCart } from '../state/cart'
import { useCatalog } from '../state/catalog'
import { useWishlist } from '../state/wishlist'
import { BrandMark } from './BrandMark'
import { IconBag, IconClose, IconHeart, IconMenu, IconPhone, IconSearch, IconUser } from './icons'

function LangToggle() {
  const { lang, setLang } = useI18n()
  return (
    <div className="flex overflow-hidden rounded-full border border-stone-300 text-xs font-semibold" role="group" aria-label="Language">
      {(['en', 'bn'] as const).map((l) => (
        <button key={l} onClick={() => setLang(l)} className={`px-2.5 py-1 ${lang === l ? 'bg-wine-800 text-white' : 'bg-white text-stone-600 hover:bg-stone-100'}`} aria-pressed={lang === l}>
          {l === 'en' ? 'EN' : 'বাং'}
        </button>
      ))}
    </div>
  )
}

function SearchBox({ onDone }: { onDone?: () => void }) {
  const { t } = useI18n()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!q.trim()) return
    nav(`/search?q=${encodeURIComponent(q.trim())}`)
    onDone?.()
  }
  return (
    <form onSubmit={submit} className="relative w-full" role="search">
      <input className="input rounded-full! border-stone-300 bg-stone-50 py-2.5 pr-4 pl-10" placeholder={t('search.placeholder')} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('search.placeholder')} />
      <IconSearch className="pointer-events-none absolute top-1/2 left-3.5 h-4.5 w-4.5 -translate-y-1/2 text-stone-400" />
    </form>
  )
}

function Header() {
  const { t, L } = useI18n()
  const { count } = useCart()
  const { ids } = useWishlist()
  const { customer } = useAuth()
  const { categories } = useCatalog()
  const [open, setOpen] = useState(false)
  const loc = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [loc.pathname])

  const badge = (n: number) =>
    n > 0 && <span className="absolute -top-1 -right-1 grid h-4.5 min-w-4.5 place-items-center rounded-full bg-gold-400 px-1 text-[10px] font-bold text-wine-950">{n}</span>

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-3 md:gap-6">
        <button className="-ml-1 p-1 text-stone-700 lg:hidden" onClick={() => setOpen(true)} aria-label={t('nav.menu')}>
          <IconMenu />
        </button>
        <Link to="/" aria-label={t('brand.name')}>
          <BrandMark />
        </Link>
        <div className="hidden flex-1 md:block">
          <SearchBox />
        </div>
        <div className="ml-auto flex items-center gap-1 md:ml-0 md:gap-2">
          <div className="hidden sm:block">
            <LangToggle />
          </div>
          <Link to={customer ? '/account' : '/login'} className="relative rounded-full p-2 text-stone-700 hover:bg-stone-100" aria-label={customer ? t('nav.account') : t('nav.login')} title={customer?.name}>
            <IconUser />
          </Link>
          <Link to="/wishlist" className="relative rounded-full p-2 text-stone-700 hover:bg-stone-100" aria-label={t('nav.wishlist')}>
            <IconHeart />
            {badge(ids.length)}
          </Link>
          <Link to="/cart" className="relative rounded-full p-2 text-stone-700 hover:bg-stone-100" aria-label={t('nav.cart')}>
            <IconBag />
            {badge(count)}
          </Link>
        </div>
      </div>
      <div className="px-4 pb-3 md:hidden">
        <SearchBox />
      </div>
      <nav className="hidden border-t border-stone-100 lg:block" aria-label="Categories">
        <div className="mx-auto flex max-w-7xl items-center gap-1 px-4 text-sm">
          {categories.map((c) => (
            <NavLink key={c.id} to={`/c/${c.slug}`} className={({ isActive }) => `whitespace-nowrap border-b-2 px-3 py-2.5 font-medium transition ${isActive ? 'border-wine-700 text-wine-800' : 'border-transparent text-stone-600 hover:text-wine-800'}`}>
              {L(c.name)}
            </NavLink>
          ))}
          <NavLink to="/match" className="ml-auto whitespace-nowrap px-3 py-2.5 font-semibold text-gold-600 hover:text-gold-700">
            ✦ {t('nav.match')}
          </NavLink>
        </div>
      </nav>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true">
          <button className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} aria-label={t('common.close')} />
          <div className="absolute inset-y-0 left-0 flex w-80 max-w-[85vw] flex-col overflow-y-auto bg-white shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-100 p-4">
              <BrandMark />
              <button onClick={() => setOpen(false)} aria-label={t('common.close')}>
                <IconClose />
              </button>
            </div>
            <div className="p-4">
              <LangToggle />
            </div>
            <nav className="flex flex-col px-2 pb-6 text-[15px]">
              <Link to="/products" className="rounded-lg px-3 py-2.5 font-semibold hover:bg-stone-50">
                {t('nav.shop')}
              </Link>
              {categories.map((c) => (
                <Link key={c.id} to={`/c/${c.slug}`} className="rounded-lg px-3 py-2.5 hover:bg-stone-50">
                  {L(c.name)}
                </Link>
              ))}
              <Link to="/match" className="rounded-lg px-3 py-2.5 font-semibold text-gold-600 hover:bg-stone-50">
                ✦ {t('nav.match')}
              </Link>
              <hr className="my-2 border-stone-100" />
              <Link to="/orders" className="rounded-lg px-3 py-2.5 hover:bg-stone-50">
                {t('nav.orders')}
              </Link>
              <Link to={customer ? '/account' : '/login'} className="rounded-lg px-3 py-2.5 hover:bg-stone-50">
                {customer ? t('nav.account') : t('nav.login')}
              </Link>
            </nav>
          </div>
        </div>
      )}
    </header>
  )
}

function Footer() {
  const { t, L } = useI18n()
  const { categories } = useCatalog()
  const resetDemo = async () => {
    await adminApi.resetDemo()
    localStorage.removeItem('sf.cart.v1')
    location.reload()
  }
  return (
    <footer className="mt-16 bg-wine-950 text-wine-100">
      <div className="zari-rule" />
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-1">
          <BrandMark light />
          <p className="mt-4 text-sm leading-relaxed text-wine-200">{t('footer.about')}</p>
        </div>
        <div>
          <h3 className="eyebrow mb-3 text-gold-300">{t('footer.shop')}</h3>
          <ul className="space-y-2 text-sm">
            {categories.map((c) => (
              <li key={c.id}>
                <Link to={`/c/${c.slug}`} className="hover:text-white">
                  {L(c.name)}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-3 text-gold-300">{t('footer.help')}</h3>
          <ul className="space-y-2 text-sm">
            {(['delivery', 'returns', 'terms', 'privacy'] as const).map((k) => (
              <li key={k}>
                <Link to={`/policy/${k}`} className="hover:text-white">
                  {t(`policy.${k}`)}
                </Link>
              </li>
            ))}
            <li>
              <Link to="/orders" className="hover:text-white">
                {t('nav.orders')}
              </Link>
            </li>
          </ul>
        </div>
        <div>
          <h3 className="eyebrow mb-3 text-gold-300">{t('footer.visit')}</h3>
          <p className="text-sm">{t('footer.address')}</p>
          <p className="mt-1 text-sm text-wine-200">{t('footer.hours')}</p>
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-white">
            <IconPhone /> {t('top.call')}
          </p>
          <div className="mt-6 flex gap-2 text-xs">
            {['bKash', 'COD', 'Visa'].map((m) => (
              <span key={m} className="rounded border border-wine-700 px-2 py-1 text-wine-200">
                {m}
              </span>
            ))}
          </div>
        </div>
      </div>
      <div className="border-t border-wine-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-xs text-wine-300">
          <span>© 2026 {t('brand.name')}</span>
          <span className="flex items-center gap-3">
            {t('footer.demo')}
            <button onClick={resetDemo} className="underline hover:text-white">
              {t('footer.reset')}
            </button>
            <Link to="/admin" className="underline hover:text-white">
              Admin
            </Link>
          </span>
        </div>
      </div>
    </footer>
  )
}

export function Layout() {
  const { t } = useI18n()
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <div className="flex min-h-screen flex-col">
      <div className="bg-wine-950 text-center text-xs text-gold-200">
        <p className="mx-auto max-w-7xl px-4 py-2">{t('top.offer')}</p>
      </div>
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
