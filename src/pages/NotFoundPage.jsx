import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

export default function NotFoundPage() {
  const { t } = useTranslation()

  return (
    <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4">
      <div className="text-center space-y-6 opacity-0 animate-fade-up">
        <div className="text-8xl animate-float inline-block">💊</div>
        <div>
          <h1 className="text-6xl mb-2">404 NOT FOUND</h1>
          <p className="text-slate-700 text-lg">{t('notFound.message')}</p>
        </div>
        <Link to="/" className="btn-primary inline-flex items-center gap-2 px-8 py-3">
          ← {t('notFound.backHome')}
        </Link>
      </div>
    </div>
  )
}
