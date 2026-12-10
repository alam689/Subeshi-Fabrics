import { useId, useState, type ReactNode } from 'react'
import { useI18n } from '../lib/i18n'

export interface FacetOption {
  key: string
  label: string
  count: number
  /** Optional leading mark, e.g. a colour dot. */
  mark?: ReactNode
}

/**
 * A multi-select filter group: heading, "n selected", and a checkbox per option with its count.
 * Long lists scroll inside the group; with many options a search box appears.
 */
export function FacetGroup({
  title,
  options,
  selected,
  onChange,
  searchable = options.length > 8,
}: {
  title: string
  options: FacetOption[]
  selected: string[]
  onChange: (keys: string[]) => void
  searchable?: boolean
}) {
  const { t, num } = useI18n()
  const id = useId()
  const [q, setQ] = useState('')
  const shown = q ? options.filter((o) => o.label.toLowerCase().includes(q.toLowerCase())) : options
  const toggle = (k: string) => onChange(selected.includes(k) ? selected.filter((x) => x !== k) : [...selected, k])

  if (!options.length) return null
  return (
    <fieldset>
      <legend className="text-[15px] font-bold tracking-wide text-stone-900 uppercase">{title}</legend>
      <div className="mt-1 mb-3 flex items-center justify-between text-sm text-stone-500">
        <span>{t('facet.selected', { n: selected.length })}</span>
        {selected.length > 0 && (
          <button type="button" onClick={() => onChange([])} className="text-xs font-semibold text-wine-700 hover:underline">
            {t('facet.clear')}
          </button>
        )}
      </div>
      {searchable && (
        <input className="input mb-2 py-1.5! text-xs" placeholder={t('facet.search', { what: title.toLowerCase() })} value={q} onChange={(e) => setQ(e.target.value)} aria-label={t('facet.search', { what: title.toLowerCase() })} />
      )}
      <ul className="max-h-56 space-y-1 overflow-y-auto pr-1 [scrollbar-width:thin]">
        {shown.map((o) => {
          const on = selected.includes(o.key)
          const empty = o.count === 0 && !on
          return (
            <li key={o.key}>
              <label htmlFor={`${id}-${o.key}`} className={`flex cursor-pointer items-center gap-2.5 rounded-md py-1 text-[15px] ${empty ? 'text-stone-400' : 'text-stone-700 hover:text-wine-800'}`}>
                <input id={`${id}-${o.key}`} type="checkbox" checked={on} disabled={empty} onChange={() => toggle(o.key)} className="h-4 w-4 shrink-0 rounded border-stone-300 accent-wine-700" />
                {o.mark}
                <span className={on ? 'font-semibold text-wine-900' : ''}>
                  {o.label} <span className="text-stone-500">({num(o.count)})</span>
                </span>
              </label>
            </li>
          )
        })}
        {!shown.length && <li className="py-1 text-xs text-stone-400">—</li>}
      </ul>
    </fieldset>
  )
}
