import { Link, useLocation } from 'react-router-dom'
import { useScan } from '../context/ScanContext.jsx'

/**
 * Navbar — top navigation bar with logo and contextual actions.
 */
export default function Navbar() {
  const { pathname } = useLocation()
  const { resetScan } = useScan()

  const isHome = pathname === '/'

  return (
    <nav className="fixed top-0 inset-x-0 z-50">
      {/* Background blur strip */}
      <div className="absolute inset-0 bg-slate-950/70 backdrop-blur-xl border-b border-white/5" />

      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* ── Logo ── */}
        <Link
          to="/"
          onClick={resetScan}
          className="flex items-center gap-2.5 group"
        >
          {/* Icon mark */}
          <div className="relative w-8 h-8 rounded-lg bg-gradient-to-br from-teal-600 to-teal-400
                          flex items-center justify-center shadow-lg shadow-teal-900/50
                          group-hover:shadow-teal-600/40 transition-shadow duration-300">
            {/* Pill cross icon */}
            <svg viewBox="0 0 24 24" fill="none" className="w-5 h-5 text-white" strokeWidth="2">
              <path d="M12 2L12 22M2 12L22 12" stroke="currentColor" strokeLinecap="round"/>
              <rect x="3" y="3" width="18" height="18" rx="4" stroke="currentColor" strokeWidth="1.5"/>
            </svg>
            {/* Pulse ring */}
            <div className="absolute inset-0 rounded-lg ring-2 ring-teal-400/0
                            group-hover:ring-teal-400/40 transition-all duration-300" />
          </div>

          <span className="font-display font-bold text-xl tracking-tight">
            <span className="gradient-text">Med</span>
            <span className="text-slate-200">Scan</span>
          </span>
        </Link>

        {/* ── Right side ── */}
        <div className="flex items-center gap-2">
          {/* Badge showing current section */}
          {!isHome && (
            <span className="hidden sm:flex badge">
              {pathname === '/scan'   && '📷 Scanner'}
              {pathname === '/result' && '💊 Results'}
            </span>
          )}

          {/* Back to home (when not on home) */}
          {!isHome && (
            <Link
              to="/"
              onClick={resetScan}
              className="btn-secondary text-sm px-4 py-2"
            >
              ← Home
            </Link>
          )}

          {/* Scan CTA (only on home) */}
          {isHome && (
            <Link to="/scan" className="btn-primary text-sm px-5 py-2.5">
              Scan Now
            </Link>
          )}
        </div>
      </div>
    </nav>
  )
}
