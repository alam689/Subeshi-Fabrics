import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import type { Address, Measurements } from '@sf/shared'
import { api } from '../api'
import { AddressForm } from '../components/AddressForm'
import { IconRuler } from '../components/icons'
import { EMPTY_MEASURE, MeasurementForm, type MeasureDraft } from '../components/MeasurementForm'
import { Alert, Spinner } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useAuth } from '../state/auth'
import { useToast } from '../state/toast'

export default function Account() {
  const { customer, ready } = useAuth()
  if (!ready) return <Spinner />
  if (!customer) return <Navigate to="/login?next=/account" replace />
  return <AccountView />
}

function AccountView() {
  const { t, num } = useI18n()
  const { customer, setCustomer, logout } = useAuth()
  const toast = useToast()
  const c = customer!
  const [name, setName] = useState(c.name)
  const [email, setEmail] = useState(c.email)
  const [editAddr, setEditAddr] = useState<Address | 'new' | null>(null)
  const [editM, setEditM] = useState<(MeasureDraft & { id?: string }) | null>(null)
  const [err, setErr] = useState('')

  const saveProfile = async () => {
    try {
      setCustomer(await api.updateProfile({ name, email }))
      toast(t('account.saved'))
    } catch (e) {
      toast((e as Error).message, 'error')
    }
  }

  const saveMeasure = async () => {
    if (!editM) return
    setErr('')
    try {
      setCustomer(await api.saveMeasurements(editM))
      setEditM(null)
      toast(t('account.saved'))
    } catch (e) {
      setErr((e as Error).message)
    }
  }

  const mSummary = (m: Measurements) =>
    [
      [t('measure.bust'), m.bust],
      [t('measure.waist'), m.waist],
      [t('measure.hip'), m.hip],
      [t('measure.length'), m.length],
    ]
      .map(([k, v]) => `${k} ${num(v as number)}"`)
      .join(' · ')

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-title text-3xl text-wine-900 md:text-4xl">{t('account.title')}</h1>
          <div className="zari-rule mt-3 w-24" />
        </div>
        <div className="flex gap-2">
          <Link to="/orders" className="btn-outline">
            {t('nav.orders')}
          </Link>
          <button className="btn-outline" onClick={logout}>
            {t('nav.logout')}
          </button>
        </div>
      </div>

      <section className="card mt-8 p-5">
        <h2 className="mb-4 font-semibold">{t('account.profile')}</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <label className="label" htmlFor="pname">
              {t('account.name')}
            </label>
            <input id="pname" className="input" value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="pemail">
              {t('account.email')}
            </label>
            <input id="pemail" className="input" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <p className="label">{t('login.mobile')}</p>
            <p className="py-2 font-mono text-sm">{c.mobile}</p>
          </div>
        </div>
        <button className="btn-primary mt-4" onClick={saveProfile}>
          {t('account.save')}
        </button>
      </section>

      <section className="card mt-6 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-semibold">
            <IconRuler className="h-5 w-5 text-violet-700" /> {t('account.measurements')}
          </h2>
          {!editM && (
            <button className="text-sm font-semibold text-wine-700 underline" onClick={() => setEditM({ ...EMPTY_MEASURE })}>
              + {t('account.addMeasurements')}
            </button>
          )}
        </div>
        {!c.measurements.length && !editM && <p className="text-sm text-stone-500">{t('account.noMeasurements')}</p>}
        <ul className="space-y-2">
          {c.measurements.map((m) => (
            <li key={m.id} className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-stone-50 px-4 py-3 text-sm">
              <span>
                <span className="font-semibold">{m.label}</span>
                <span className="ml-2 text-stone-500">{mSummary(m)}</span>
              </span>
              <span className="flex gap-3 text-xs font-semibold">
                <button className="text-wine-700 underline" onClick={() => setEditM(m)}>
                  {t('account.edit')}
                </button>
                <button className="text-stone-500 underline hover:text-red-700" onClick={async () => setCustomer(await api.deleteMeasurements(m.id))}>
                  {t('account.delete')}
                </button>
              </span>
            </li>
          ))}
        </ul>
        {editM && (
          <div className="mt-4 rounded-xl border border-violet-200 bg-violet-50/40 p-4">
            <MeasurementForm value={editM} onChange={(m) => setEditM({ ...editM, ...m })} />
            {err && (
              <div className="mt-3">
                <Alert tone="error">{err}</Alert>
              </div>
            )}
            <div className="mt-4 flex gap-2">
              <button className="btn-primary" onClick={saveMeasure}>
                {t('account.save')}
              </button>
              <button className="btn-outline" onClick={() => setEditM(null)}>
                {t('account.cancel')}
              </button>
            </div>
          </div>
        )}
      </section>

      <section className="card mt-6 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-semibold">{t('account.addresses')}</h2>
          {!editAddr && (
            <button className="text-sm font-semibold text-wine-700 underline" onClick={() => setEditAddr('new')}>
              + {t('checkout.addAddress')}
            </button>
          )}
        </div>
        <ul className="grid gap-3 sm:grid-cols-2">
          {c.addresses.map((a) => (
            <li key={a.id} className="rounded-xl border border-stone-200 p-4 text-sm">
              <p className="font-semibold">{a.label}</p>
              <p className="mt-1 text-stone-600">
                {a.name} · {a.mobile}
                <br />
                {a.line}, {a.area}, {a.district}
              </p>
              <p className="mt-2 flex gap-3 text-xs font-semibold">
                <button className="text-wine-700 underline" onClick={() => setEditAddr(a)}>
                  {t('account.edit')}
                </button>
                <button className="text-stone-500 underline hover:text-red-700" onClick={async () => setCustomer(await api.deleteAddress(a.id))}>
                  {t('account.delete')}
                </button>
              </p>
            </li>
          ))}
        </ul>
        {editAddr && (
          <div className="mt-4 rounded-xl bg-stone-50 p-4">
            <AddressForm
              key={editAddr === 'new' ? 'new' : editAddr.id}
              initial={editAddr === 'new' ? { label: 'Home', name: c.name, mobile: c.mobile, district: '', area: '', line: '' } : editAddr}
              onSave={async (a) => {
                setCustomer(await api.saveAddress(a))
                setEditAddr(null)
              }}
              onCancel={() => setEditAddr(null)}
            />
          </div>
        )}
      </section>
    </div>
  )
}
