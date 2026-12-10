import { useCallback, useEffect, useState } from 'react'
import { Navigate, NavLink, Route, Routes } from 'react-router-dom'
import { adminApi, can, type Area, type Staff } from '@sf/shared'
import { BrandMark } from '../components/BrandMark'
import { I18nProvider } from '../lib/i18n'
import { Loading, NotifyCtx, SessionCtx } from './lib'
import Customers from './pages/Customers'
import Dashboard from './pages/Dashboard'
import Login from './pages/Login'
import OrderDetail from './pages/OrderDetail'
import Orders from './pages/Orders'
import Products from './pages/Products'
import Tailoring from './pages/Tailoring'

const NAV: { to: string; label: string; area: Area; icon: string }[] = [
  { to: '/admin', label: 'Dashboard', area: 'dashboard', icon: '◧' },
  { to: '/admin/orders', label: 'Orders', area: 'orders', icon: '▤' },
  { to: '/admin/tailoring', label: 'Tailoring', area: 'tailoring', icon: '✂' },
  { to: '/admin/products', label: 'Products & stock', area: 'products', icon: '▦' },
  { to: '/admin/customers', label: 'Customers', area: 'customers', icon: '☺' },
]

const ROLE_LABEL = { owner: 'Owner', manager: 'Manager', tailor: 'Tailor', packer: 'Packing & dispatch' }

/** The back office at /admin: loaded only when someone opens it. */
export default function AdminApp() {
  const [staff, setStaff] = useState<Staff | null | undefined>(undefined)
  const [toast, setToast] = useState<{ text: string; tone: 'ok' | 'error' } | null>(null)

  useEffect(() => {
    void adminApi.me().then(setStaff)
  }, [])

  const notify = useCallback((text: string, tone: 'ok' | 'error' = 'ok') => {
    setToast({ text, tone })
    setTimeout(() => setToast(null), 3000)
  }, [])

  const signOut = async () => {
    await adminApi.signOut()
    setStaff(null)
  }

  let body
  if (staff === undefined) body = <Loading />
  else if (!staff) body = <Login onSignIn={setStaff} />
  else {
    const nav = NAV.filter((n) => can(staff.role, n.area))
    const home = nav[0].to
    body = (
      <SessionCtx.Provider value={{ staff, signOut }}>
        <div className="flex min-h-screen">
          <aside className="sticky top-0 hidden h-screen w-56 shrink-0 flex-col bg-wine-950 text-wine-100 md:flex">
            <div className="p-4">
              <BrandMark light />
              <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-gold-300">Back office</p>
            </div>
            <nav className="flex-1 space-y-0.5 px-2">
              {nav.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/admin'} className={({ isActive }) => `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm ${isActive ? 'bg-wine-800 font-semibold text-white' : 'text-wine-200 hover:bg-wine-900'}`}>
                  <span className="w-4 text-center opacity-80">{n.icon}</span>
                  {n.label}
                </NavLink>
              ))}
            </nav>
            <div className="border-t border-wine-900 p-4 text-xs">
              <p className="font-semibold text-white">{staff.name}</p>
              <p className="text-wine-300">{ROLE_LABEL[staff.role]}</p>
              <div className="mt-3 flex gap-3">
                <button onClick={signOut} className="underline hover:text-white">
                  Sign out
                </button>
                <a href={import.meta.env.BASE_URL} className="underline hover:text-white">
                  Store ↗
                </a>
              </div>
            </div>
          </aside>
          <div className="min-w-0 flex-1">
            <header className="flex items-center gap-2 overflow-x-auto border-b border-stone-200 bg-white px-3 py-2 md:hidden">
              {nav.map((n) => (
                <NavLink key={n.to} to={n.to} end={n.to === '/admin'} className={({ isActive }) => `whitespace-nowrap rounded-md px-2.5 py-1.5 text-xs ${isActive ? 'bg-wine-800 text-white' : 'text-stone-600'}`}>
                  {n.label}
                </NavLink>
              ))}
              <button onClick={signOut} className="ml-auto text-xs underline">
                Sign out
              </button>
            </header>
            <main className="mx-auto max-w-7xl p-4 md:p-6">
              <Routes>
                {can(staff.role, 'dashboard') && <Route index element={<Dashboard />} />}
                {can(staff.role, 'orders') && <Route path="orders" element={<Orders />} />}
                {can(staff.role, 'orders') && <Route path="orders/:id" element={<OrderDetail />} />}
                {can(staff.role, 'tailoring') && <Route path="tailoring" element={<Tailoring />} />}
                {can(staff.role, 'products') && <Route path="products" element={<Products />} />}
                {can(staff.role, 'customers') && <Route path="customers" element={<Customers />} />}
                <Route path="*" element={<Navigate to={home} replace />} />
              </Routes>
            </main>
          </div>
        </div>
      </SessionCtx.Provider>
    )
  }

  return (
    <I18nProvider>
      <NotifyCtx.Provider value={notify}>
        <div className="sf-admin min-h-screen bg-stone-100 text-sm">
          {body}
          {toast && (
            <div className={`fixed right-4 bottom-4 z-50 rounded-md px-4 py-2 text-sm font-medium text-white shadow-lg ${toast.tone === 'ok' ? 'bg-stone-900' : 'bg-red-700'}`} role="status">
              {toast.text}
            </div>
          )}
        </div>
      </NotifyCtx.Provider>
    </I18nProvider>
  )
}
