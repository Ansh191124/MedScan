import { useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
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
        <Loader message="Analysing medicine with AI…" size="lg" />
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
            <h2 className="font-display font-bold text-2xl text-red-400 mb-2">Scan Failed</h2>
            <p className="text-slate-400 text-sm leading-relaxed">{error}</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => { resetScan(); navigate('/scan') }}
              className="btn-primary px-8 py-3 text-sm"
            >
              🔄 Try Again
            </button>
            <Link to="/" onClick={resetScan} className="btn-secondary px-6 py-3 text-sm text-center">
              ← Home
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

  const cards = [
    {
      icon: '🩺',
      title: 'Uses & Indications',
      content: norm(uses),
      variant: 'default',
      delay: 100,
    },
    {
      icon: '📏',
      title: 'Dosage',
      content: norm(dosage),
      variant: 'info',
      delay: 200,
    },
    {
      icon: '⏰',
      title: 'Timing & Frequency',
      content: norm(timing),
      variant: 'info',
      delay: 300,
    },
    {
      icon: '⚠️',
      title: 'Side Effects',
      content: norm(side_effects),
      variant: 'warning',
      delay: 400,
    },
    {
      icon: '🚨',
      title: 'Warnings',
      content: norm(warnings),
      variant: 'danger',
      delay: 500,
    },
    {
      icon: '🔗',
      title: 'Drug Interactions',
      content: norm(interactions),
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
                  <span className="w-2 h-2 rounded-full bg-teal-400 animate-pulse" />
                  <span className="badge text-xs">Identified</span>
                </div>

                {/* Medicine name */}
                <h1 className="font-display font-extrabold text-2xl sm:text-3xl
                               gradient-text text-glow leading-tight">
                  {name}
                </h1>
                <p className="text-slate-500 text-xs font-mono mt-2">
                  AI analysis complete · {new Date().toLocaleTimeString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ── Disclaimer ── */}
        <div className="opacity-0 animate-fade-up delay-100
                        glass-light rounded-xl px-4 py-3 flex items-start gap-3
                        border border-amber-900/20">
          <span className="text-amber-400 text-lg mt-0.5 flex-shrink-0">⚕️</span>
          <p className="text-slate-400 text-xs leading-relaxed">
            <strong className="text-amber-400">Medical Disclaimer:</strong> This information is for
            educational purposes only. Always consult a licensed healthcare professional
            before taking any medication.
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
            <span>🔄</span> Scan Another Medicine
          </button>
          <button
            onClick={() => {
              const text = [
                `Medicine: ${name}`,
                '',
                `Uses: ${norm(uses).join(', ')}`,
                `Dosage: ${norm(dosage).join(', ')}`,
                `Timing: ${norm(timing).join(', ')}`,
                `Side Effects: ${norm(side_effects).join(', ')}`,
                `Warnings: ${norm(warnings).join(', ')}`,
                `Interactions: ${norm(interactions).join(', ')}`,
                '',
                'Generated by MedScan',
              ].join('\n')
              navigator.clipboard?.writeText(text)
                .then(() => toast.success('Copied to clipboard!'))
                .catch(() => toast.error('Copy failed'))
            }}
            className="btn-secondary flex-1 py-4 flex items-center justify-center gap-2"
          >
            <span>📋</span> Copy Info
          </button>
        </div>

      </div>
    </div>
  )
}
