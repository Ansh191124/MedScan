/**
 * ResultCard
 * Displays a single category of medicine information.
 *
 * @param {string}        icon    — emoji or icon
 * @param {string}        title   — section title (deprecated, use titleKey)
 * @param {string}        titleKey — i18n translation key for section title
 * @param {string|Array}  content — text or array of strings (bullet list)
 * @param {string}        variant — 'default' | 'warning' | 'danger' | 'info'
 * @param {number}        delay   — CSS animation delay in ms
 */
import { useTranslation } from 'react-i18next'

export default function ResultCard({
  icon,
  title,
  titleKey,
  content,
  variant = 'default',
  delay = 0,
}) {
  const { t } = useTranslation()
  const displayTitle = titleKey ? t(titleKey) : title
  const variantStyles = {
    default: {
      border: 'border-teal-900/60',
      icon:   'bg-teal-900/30 text-teal-700',
      title:  'text-teal-800',
      dot:    'bg-teal-600',
    },
    warning: {
      border: 'border-amber-900/60',
      icon:   'bg-amber-900/30 text-amber-700',
      title:  'text-amber-800',
      dot:    'bg-amber-600',
    },
    danger: {
      border: 'border-red-900/60',
      icon:   'bg-red-900/30 text-red-700',
      title:  'text-red-700',
      dot:    'bg-red-600',
    },
    info: {
      border: 'border-blue-900/60',
      icon:   'bg-blue-900/30 text-blue-700',
      title:  'text-blue-800',
      dot:    'bg-blue-600',
    },
  }

  const v = variantStyles[variant] || variantStyles.default
  const items = Array.isArray(content) ? content : [content]

  return (
    <div
      className={`glass rounded-2xl p-5 border ${v.border}
                  opacity-0 animate-fade-up hover:border-opacity-70
                  transition-all duration-300 hover:-translate-y-0.5`}
      style={{ animationDelay: `${delay}ms`, animationFillMode: 'forwards' }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 mb-3">
        <span className={`w-9 h-9 rounded-xl ${v.icon} flex items-center justify-center text-lg flex-shrink-0`}>
          {icon}
        </span>
        <h3 className={`font-display font-semibold text-sm tracking-wide uppercase ${v.title}`}>
          {displayTitle}
        </h3>
      </div>

      {/* Content */}
      <div className="space-y-2 pl-1">
        {items.map((item, i) => (
          <div key={i} className="flex items-start gap-2.5">
            {items.length > 1 && (
              <span className={`mt-[7px] w-1.5 h-1.5 rounded-full flex-shrink-0 ${v.dot}`} />
            )}
            <p className="text-slate-700 text-sm leading-relaxed font-body">{item}</p>
          </div>
        ))}
      </div>
    </div>
  )
}
