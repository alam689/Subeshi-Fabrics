import { useState, type FormEvent } from 'react'
import { DISTRICTS, type Address } from '@sf/shared'
import { useI18n } from '../lib/i18n'
import { Alert } from './ui'

export type AddressDraft = Omit<Address, 'id'> & { id?: string }

export function AddressForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: AddressDraft
  onSave: (a: AddressDraft) => Promise<void>
  onCancel?: () => void
}) {
  const { t, L } = useI18n()
  const [a, setA] = useState(initial)
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')
  const field = (k: keyof AddressDraft) => ({
    id: `addr-${k}`,
    className: 'input',
    value: (a[k] as string) ?? '',
    onChange: (e: { target: { value: string } }) => setA({ ...a, [k]: e.target.value }),
  })

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setErr('')
    try {
      await onSave(a)
    } catch (x) {
      setErr((x as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2">
      <div>
        <label className="label" htmlFor="addr-name">
          {t('address.name')}
        </label>
        <input {...field('name')} required autoComplete="name" />
      </div>
      <div>
        <label className="label" htmlFor="addr-mobile">
          {t('address.mobile')}
        </label>
        <input {...field('mobile')} required inputMode="tel" placeholder="01XXXXXXXXX" autoComplete="tel" />
      </div>
      <div>
        <label className="label" htmlFor="addr-district">
          {t('address.district')}
        </label>
        <select {...field('district')} required>
          <option value="">{t('address.chooseDistrict')}</option>
          {DISTRICTS.map((d) => (
            <option key={d.key} value={d.key}>
              {L(d.name)}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="label" htmlFor="addr-area">
          {t('address.area')}
        </label>
        <input {...field('area')} required />
      </div>
      <div className="sm:col-span-2">
        <label className="label" htmlFor="addr-line">
          {t('address.line')}
        </label>
        <input {...field('line')} required autoComplete="street-address" />
      </div>
      <div>
        <label className="label" htmlFor="addr-label">
          {t('address.label')}
        </label>
        <input {...field('label')} placeholder="Home / Office" />
      </div>
      {err && (
        <div className="sm:col-span-2">
          <Alert tone="error">{err}</Alert>
        </div>
      )}
      <div className="flex gap-2 sm:col-span-2">
        <button className="btn-primary" disabled={busy}>
          {t('address.save')}
        </button>
        {onCancel && (
          <button type="button" className="btn-outline" onClick={onCancel}>
            {t('account.cancel')}
          </button>
        )}
      </div>
    </form>
  )
}
