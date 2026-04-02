import { Link } from 'react-router-dom'

export default function NotFoundPage() {
  return (
    <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4">
      <div className="text-center space-y-6 opacity-0 animate-fade-up">
        <div className="text-8xl animate-float inline-block">💊</div>
        <div>
          <h1 className="font-display font-extrabold text-6xl gradient-text mb-2">404</h1>
          <p className="text-slate-400 text-lg">This page doesn't exist.</p>
        </div>
        <Link to="/" className="btn-primary inline-flex items-center gap-2 px-8 py-3">
          ← Back to Home
        </Link>
      </div>
    </div>
  )
}
