import { useState, type FormEvent } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { api } from '../api'
import { BrandMark } from '../components/BrandMark'
import { Alert } from '../components/ui'
import { useI18n } from '../lib/i18n'
import { useAuth } from '../state/auth'
import { useToast } from '../state/toast'

export default function Login() {
  const { t } = useI18n()
  const { setCustomer } = useAuth()
  const toast = useToast()
  const nav = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next') || '/account'
  const [mobile, setMobile] = useState('')
  const [step, setStep] = useState<'mobile' | 'code'>('mobile')
  const [known, setKnown] = useState(true)
  const [demoCode, setDemoCode] = useState('')
  const [code, setCode] = useState('')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [err, setErr] = useState('')

  const run = async (fn: () => Promise<void>) => {
    setBusy(true)
    setErr('')
    try {
      await fn()
    } catch (e) {
      setErr((e as Error).message)
    } finally {
      setBusy(false)
    }
  }

  const send = (e: FormEvent) => {
    e.preventDefault()
    void run(async () => {
      const r = await api.requestOtp(mobile.trim())
      setKnown(r.known)
      setDemoCode(r.demoCode)
      setStep('code')
    })
  }

  const verify = (e: FormEvent) => {
    e.preventDefault()
    void run(async () => {
      const c = await api.signIn(mobile.trim(), code.trim(), name)
      setCustomer(c)
      toast(t('login.welcome', { name: c.name }))
      nav(next, { replace: true })
    })
  }

  return (
    <div className="mx-auto max-w-md px-4 py-14">
      <div className="card p-8">
        <div className="flex justify-center">
          <BrandMark />
        </div>
        <h1 className="font-title mt-6 text-center text-2xl text-wine-900">{t('login.title')}</h1>
        <p className="mt-1 text-center text-sm text-stone-500">{t('login.sub')}</p>

        {step === 'mobile' ? (
          <form onSubmit={send} className="mt-7 space-y-4">
            <div>
              <label className="label" htmlFor="mobile">
                {t('login.mobile')}
              </label>
              <input id="mobile" className="input text-base" inputMode="tel" autoComplete="tel" placeholder="01XXXXXXXXX" value={mobile} onChange={(e) => setMobile(e.target.value)} required autoFocus />
            </div>
            {err && <Alert tone="error">{err}</Alert>}
            <button className="btn-primary w-full py-3" disabled={busy}>
              {t('login.send')}
            </button>
            <button type="button" className="w-full text-xs text-stone-500 underline" onClick={() => setMobile('01712345678')}>
              {t('login.demoUser')}
            </button>
          </form>
        ) : (
          <form onSubmit={verify} className="mt-7 space-y-4">
            <Alert tone="info">{t('login.demoCode', { code: demoCode })}</Alert>
            <div>
              <label className="label" htmlFor="code">
                {t('login.code')}
              </label>
              <input id="code" className="input text-center text-lg tracking-[0.6em]" inputMode="numeric" maxLength={4} value={code} onChange={(e) => setCode(e.target.value)} required autoFocus />
            </div>
            {!known && (
              <div>
                <label className="label" htmlFor="name">
                  {t('login.name')}
                </label>
                <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} required autoComplete="name" />
              </div>
            )}
            {err && <Alert tone="error">{err}</Alert>}
            <button className="btn-primary w-full py-3" disabled={busy}>
              {t('login.verify')}
            </button>
            <button type="button" className="w-full text-xs text-stone-500 underline" onClick={() => setStep('mobile')}>
              {t('login.change')} ({mobile})
            </button>
          </form>
        )}
      </div>
    </div>
  )
}
