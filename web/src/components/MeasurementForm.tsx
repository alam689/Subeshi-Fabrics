import type { Measurements } from '@sf/shared'
import { useI18n } from '../lib/i18n'

export type MeasureDraft = Omit<Measurements, 'id'>

export const EMPTY_MEASURE: MeasureDraft = { label: '', bust: 0, waist: 0, hip: 0, shoulder: 0, length: 0, sleeve: 0, salwar: 0, note: '' }

const FIELDS = ['bust', 'waist', 'hip', 'shoulder', 'length', 'sleeve', 'salwar'] as const

/** Tailoring measurements in inches. */
export function MeasurementForm({ value, onChange, withLabel = true }: { value: MeasureDraft; onChange: (m: MeasureDraft) => void; withLabel?: boolean }) {
  const { t } = useI18n()
  return (
    <div className="space-y-3">
      {withLabel && (
        <div>
          <label className="label" htmlFor="m-label">
            {t('measure.label')}
          </label>
          <input id="m-label" className="input" placeholder={t('measure.labelHint')} value={value.label} onChange={(e) => onChange({ ...value, label: e.target.value })} />
        </div>
      )}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {FIELDS.map((f) => (
          <div key={f}>
            <label className="label" htmlFor={`m-${f}`}>
              {t(`measure.${f}`)}
            </label>
            <input
              id={`m-${f}`}
              className="input"
              type="number"
              inputMode="decimal"
              min={0}
              max={80}
              step={0.5}
              value={value[f] || ''}
              onChange={(e) => onChange({ ...value, [f]: Number(e.target.value) || 0 })}
            />
          </div>
        ))}
      </div>
      <div>
        <label className="label" htmlFor="m-note">
          {t('measure.note')}
        </label>
        <input id="m-note" className="input" placeholder={t('measure.notePh')} value={value.note} onChange={(e) => onChange({ ...value, note: e.target.value })} />
      </div>
      <p className="text-xs text-stone-500">{t('measure.help')}</p>
    </div>
  )
}
