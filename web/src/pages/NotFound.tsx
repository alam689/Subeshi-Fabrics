import { Link } from 'react-router-dom'
import { Empty } from '../components/ui'
import { useI18n } from '../lib/i18n'

export default function NotFound() {
  const { t } = useI18n()
  return (
    <div className="mx-auto max-w-3xl px-4 py-16">
      <Empty
        action={
          <Link to="/" className="btn-primary">
            {t('common.home')}
          </Link>
        }
      >
        {t('common.notFound')}
      </Empty>
    </div>
  )
}
