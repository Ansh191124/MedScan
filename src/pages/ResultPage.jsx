import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import ResultCard from '../components/ResultCard.jsx'
import Loader from '../components/Loader.jsx'
import { useScan } from '../context/ScanContext.jsx'

/**
 * ResultPage
 * Displays the medicine analysis result or an error state.
 * Guards against direct navigation (no result → redirect to /scan).
 */
export default function ResultPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { scanResult, capturedImage, isLoading, error, resetScan } = useScan()

  /* Guard: if no result and not loading, go back to scan */
  useEffect(() => {
    if (!scanResult && !isLoading && !error) {
      navigate('/scan', { replace: true })
    }
  }, [scanResult, isLoading, error, navigate])

  /* ── Loading state ── */
  if (isLoading) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4">
        <Loader message={t('result.analyzing')} size="lg" />
      </div>
    )
  }

  /* ── Error state ── */
  if (error) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4">
        <div className="glass rounded-3xl p-10 max-w-md w-full text-center space-y-6">
          <div className="w-20 h-20 rounded-full bg-red-900/20 border border-red-800/30
                          flex items-center justify-center text-4xl mx-auto">
            ❌
          </div>
          <div>
            <h2 className="text-2xl mb-2" style={{ color: '#dc2626' }}>{t('result.failed')}</h2>
            <p className="text-slate-700 text-sm leading-relaxed">{error}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => { resetScan(); navigate('/scan') }}
              className="btn-primary px-8 py-3 text-sm"
            >
              🔄 {t('result.tryAgain')}
            </button>
            <Link to="/" onClick={resetScan} className="btn-secondary px-6 py-3 text-sm text-center">
              ← {t('nav.home')}
            </Link>
          </div>
        </div>
      </div>
    )
  }

  if (!scanResult) return null

  const {
    name,
    uses,
    dosage,
    timing,
    side_effects,
    warnings,
    interactions,
  } = scanResult

  /* Normalise all fields to arrays for consistent rendering */
  const norm = (v) => (Array.isArray(v) ? v : v ? [v] : ['No information available.'])

  /* Format interactions - handle both string arrays and object arrays */
  const formatInteractions = (ints) => {
    if (!Array.isArray(ints)) {
      return ints ? [String(ints)] : ['No interactions found.']
    }
    
    return ints.map((interaction) => {
      // If it's an object (from database), format it nicely
      if (typeof interaction === 'object' && interaction !== null) {
        const { medicine, severity, reason, advice } = interaction
        const severityBadge = severity ? ` [${severity.toUpperCase()}]` : ''
        const adviceText = advice ? ` — ${advice}` : ''
        return `${medicine}${severityBadge}: ${reason || 'Interaction'}${adviceText}`
      }
      // If it's a string (from AI), use as-is
      return String(interaction)
    })
  }

  const cards = [
    {
      icon: '🩺',
      titleKey: 'result.uses',
      content: norm(uses),
      variant: 'default',
      delay: 100,
    },
    {
      icon: '📏',
      titleKey: 'result.dosage',
      content: norm(dosage),
      variant: 'info',
      delay: 200,
    },
    {
      icon: '⏰',
      titleKey: 'result.timing',
      content: norm(timing),
      variant: 'info',
      delay: 300,
    },
    {
      icon: '⚠️',
      titleKey: 'result.sideEffects',
      content: norm(side_effects),
      variant: 'warning',
      delay: 400,
    },
    {
      icon: '🚨',
      titleKey: 'result.warnings',
      content: norm(warnings),
      variant: 'danger',
      delay: 500,
    },
    {
      icon: '🔗',
      titleKey: 'result.interactions',
      content: formatInteractions(interactions),
      variant: 'warning',
      delay: 600,
    },
  ]

  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-10">
      <div className="max-w-2xl mx-auto space-y-8">

        {/* ── Hero banner ── */}
        <div className="opacity-0 animate-fade-up">
          <div className="glass rounded-3xl p-6 border border-teal-900/40">
            <div className="flex items-start gap-5">

              {/* Captured image thumbnail */}
              {capturedImage && (
                <div className="w-20 h-20 rounded-2xl overflow-hidden flex-shrink-0
                                ring-2 ring-teal-700/40 shadow-lg shadow-teal-900/30">
                  <img
                    src={capturedImage}
                    alt="Scanned medicine"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="flex-1 min-w-0">
                {/* Status badge */}
                <div className="flex items-center gap-2 mb-2">
                  <span className="w-2 h-2 rounded-full bg-teal-500 animate-pulse" />
                  <span className="badge text-xs">{t('result.identified')}</span>
                </div>

                {/* Medicine name */}
                <h1 className="text-2xl sm:text-3xl leading-tight">
                  {name}
                </h1>
                <p className="text-slate-600 text-xs font-mono mt-2">
                  {t('result.complete')} · {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Disclaimer ── */}
        <div className="opacity-0 animate-fade-up delay-100
                        glass-light rounded-xl px-4 py-3 flex items-start gap-3
                        border border-amber-900/20">
          <span className="text-amber-500 text-lg mt-0.5 flex-shrink-0">⚕️</span>
          <p className="text-slate-700 text-xs leading-relaxed">
            <strong className="text-amber-600">{t('result.disclaimer')}</strong>
          </p>
        </div>

        {/* ── Result cards grid ── */}
        <div className="grid sm:grid-cols-2 gap-4">
          {cards.map((card) => (
            <ResultCard key={card.title} {...card} />
          ))}
        </div>

        {/* ── Action buttons ── */}
        <div className="opacity-0 animate-fade-up delay-600
                        flex flex-col sm:flex-row gap-4 pt-4">
          <button
            onClick={() => {
              resetScan()
              navigate('/scan')
            }}
            className="btn-primary flex-1 py-4 flex items-center justify-center gap-2"
          >
            <span>🔄</span> {t('result.scanAnother')}
          </button>
          <button
            onClick={() => {
              const text = [
                `${t('result.medicine')}: ${name}`,
                '',
                `${t('result.uses')}: ${norm(uses).join(', ')}`,
                `${t('result.dosage')}: ${norm(dosage).join(', ')}`,
                `${t('result.timing')}: ${norm(timing).join(', ')}`,
                `${t('result.sideEffects')}: ${norm(side_effects).join(', ')}`,
                `${t('result.warnings')}: ${norm(warnings).join(', ')}`,
                `${t('result.interactions')}: ${norm(interactions).join(', ')}`,
                '',
                `${t('result.generatedBy')}`,
              ].join('\n')
              navigator.clipboard?.writeText(text)
                .then(() => toast.success(t('result.copiedClipboard'), { icon: '✅' }))
                .catch(() => toast.error(t('result.copyFailed')))
            }}
            className="btn-secondary flex-1 py-4 flex items-center justify-center gap-2"
          >
            <span>📋</span> {t('result.copyInfo')}
          </button>
        </div>

      </div>
    </div>
  )
}
