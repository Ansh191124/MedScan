/**
 * Loader — animated spinner with optional message.
 * Uses a DNA/molecule aesthetic fitting the medical theme.
 */
export default function Loader({ message = 'Analysing medicine…', size = 'lg' }) {
  const sizes = {
    sm: { ring: 'w-8 h-8',   dot: 'w-1.5 h-1.5', text: 'text-xs' },
    md: { ring: 'w-12 h-12', dot: 'w-2 h-2',     text: 'text-sm' },
    lg: { ring: 'w-16 h-16', dot: 'w-2.5 h-2.5', text: 'text-sm' },
  }
  const s = sizes[size] || sizes.lg

  return (
    <div className="flex flex-col items-center justify-center gap-6 py-8" role="status">
      {/* Concentric rotating rings */}
      <div className="relative flex items-center justify-center">
        {/* Outer ring */}
        <div className={`${s.ring} rounded-full border-2 border-teal-800 border-t-teal-400 animate-spin`} />

        {/* Middle ring — counter-rotate */}
        <div
          className={`absolute rounded-full border-2 border-transparent border-b-teal-600`}
          style={{
            width: '70%', height: '70%',
            animation: 'spin 1.5s linear infinite reverse',
          }}
        />

        {/* Core pulse */}
        <div className={`absolute ${s.dot} rounded-full bg-teal-400 animate-pulse-slow`} />

        {/* Orbiting dot */}
        <div
          className="absolute"
          style={{ animation: 'spin 2s linear infinite' }}
        >
          <div
            className="w-1.5 h-1.5 rounded-full bg-teal-300 shadow-[0_0_6px_2px_rgba(94,234,212,0.6)]"
            style={{ transform: `translateX(${size === 'lg' ? '30' : size === 'md' ? '22' : '14'}px)` }}
          />
        </div>
      </div>

      {/* Message */}
      {message && (
        <div className="text-center space-y-1">
          <p className={`${s.text} text-slate-300 font-body font-medium`}>{message}</p>
          <div className="flex items-center justify-center gap-1">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full bg-teal-500/60 animate-bounce"
                style={{ animationDelay: `${i * 150}ms` }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
