import { useI18n } from '../lib/i18n'

/** The Subeshi logo: a monogram over a woven border, with the shop name beside it. */
export function BrandMark({ light = false, compact = false }: { light?: boolean; compact?: boolean }) {
  const { lang } = useI18n()
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg viewBox="0 0 44 44" className="h-10 w-10 shrink-0" aria-hidden>
        <rect width="44" height="44" rx="11" fill={light ? '#fbf7f1' : '#5c1838'} />
        <path d="M6 35 Q14 31 22 35 T38 35" fill="none" stroke="#cfa040" strokeWidth="2.2" />
        <text x="22" y="28" textAnchor="middle" fontFamily="Cormorant Garamond, Georgia, serif" fontSize="24" fontWeight="700" fill={light ? '#5c1838' : '#fbf7f1'}>
          S
        </text>
      </svg>
      {!compact && (
        <span className="leading-none">
          <span className={`block font-display text-[1.55rem] font-bold tracking-tight ${light ? 'text-ivory' : 'text-wine-900'}`}>
            {lang === 'bn' ? 'সুবেশী' : 'Subeshi'}
          </span>
          <span className={`block text-[10px] font-semibold uppercase tracking-[0.32em] ${light ? 'text-gold-300' : 'text-gold-600'}`}>
            {lang === 'bn' ? 'ফেব্রিক্স' : 'Fabrics'}
          </span>
        </span>
      )}
    </span>
  )
}
