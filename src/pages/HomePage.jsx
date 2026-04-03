import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'

/**
 * HomePage — landing page with hero section, features, and CTA.
 */
export default function HomePage() {
  const { t } = useTranslation()

  const features = [
    {
      icon: '📷',
      titleKey: 'features.instantScan',
      descKey: 'features.instantDesc',
    },
    {
      icon: '💊',
      titleKey: 'features.fullProfile',
      descKey: 'features.fullDesc',
    },
    {
      icon: '⚠️',
      titleKey: 'features.safetyAlerts',
      descKey: 'features.safetyDesc',
    },
    {
      icon: '🔄',
      titleKey: 'features.interactions',
      descKey: 'features.interactionsDesc',
    },
  ]

  const steps = [
    { num: '01', labelKey: 'steps.step1',  descKey: 'steps.step1Desc' },
    { num: '02', labelKey: 'steps.step2', descKey: 'steps.step2Desc' },
    { num: '03', labelKey: 'steps.step3',   descKey: 'steps.step3Desc' },
  ]

  return (
    <div className="min-h-[calc(100dvh-4rem)]">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="relative flex flex-col items-center justify-center
                          min-h-screen sm:min-h-[calc(100dvh-4rem)] px-4 text-center overflow-hidden">

        {/* Decorative ring behind text */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                     w-[300px] h-[300px] sm:w-[500px] sm:h-[500px] rounded-full border border-teal-800/20
                     animate-spin-slow pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                     w-[400px] h-[400px] sm:w-[700px] sm:h-[700px] rounded-full border border-teal-900/10
                     pointer-events-none"
        />

        {/* Badge */}
        <div className="opacity-0 animate-fade-up delay-100 mb-6">
          <span className="badge">
            <span className="w-1.5 h-1.5 rounded-full bg-teal-400 animate-pulse" />
            AI-Powered Medicine Analysis
          </span>
        </div>

        {/* Headline */}
        <h1 className="opacity-0 animate-fade-up delay-200
                       text-3xl sm:text-5xl md:text-6xl lg:text-7xl
                       leading-[1.1] mb-4 sm:mb-6 max-w-3xl">
          <span>{t('hero.title1')}</span>
          <br />
          <span>{t('hero.title2')}</span>
          <br />
          <span className="text-2xl sm:text-4xl md:text-5xl">
            {t('hero.title3')}
          </span>
        </h1>

        {/* Subtext */}
        <p className="opacity-0 animate-fade-up delay-300
                      text-slate-600 text-sm sm:text-base md:text-lg max-w-xl leading-relaxed mb-6 sm:mb-10">
          {t('hero.subtitle')}
        </p>

        {/* CTAs */}
        <div className="opacity-0 animate-fade-up delay-400 flex flex-col gap-3 sm:gap-4 w-full sm:w-auto sm:flex-row">
          <Link to="/scan" className="btn-primary text-sm sm:text-base px-6 sm:px-10 py-3 sm:py-4">
            <span className="flex items-center justify-center gap-2">
              <span>📷</span> <span className="hidden sm:inline">{t('hero.btnScan')}</span><span className="sm:hidden">Scan</span>
            </span>
          </Link>
          <a
            href="#how-it-works"
            className="btn-secondary text-sm sm:text-base px-6 sm:px-10 py-3 sm:py-4"
          >
            {t('hero.btnHowItWorks')} ↓
          </a>
        </div>

        {/* Floating pill illustration */}
        <div className="opacity-0 animate-fade-up delay-500 mt-8 sm:mt-16 animate-float hidden sm:block">
          <div className="glass rounded-2xl px-4 py-3 sm:px-6 sm:py-4 flex items-center gap-3 sm:gap-4 max-w-xs sm:max-w-sm">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-600 to-teal-400
                            flex items-center justify-center text-2xl shadow-lg shadow-teal-900/50">
              💊
            </div>
            <div className="text-left">
              <p className="text-slate-800 font-display font-semibold text-sm">Paracetamol 500mg</p>
              <p className="text-slate-600 text-xs font-mono mt-0.5">Scan detected · 0.3s</p>
            </div>
            <div className="ml-auto">
              <span className="w-2.5 h-2.5 rounded-full bg-teal-400 block animate-pulse" />
            </div>
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1
                        text-slate-600 opacity-0 animate-fade-up delay-600">
          <span className="text-xs font-mono tracking-widest uppercase">Scroll</span>
          <div className="w-px h-8 bg-gradient-to-b from-slate-600 to-transparent" />
        </div>
      </section>

      {/* ══════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════ */}
      <section id="how-it-works" className="py-12 sm:py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <span className="badge mb-3 sm:mb-4 inline-flex">{t('steps.process')}</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl">
              {t('steps.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
            {steps.map((step, i) => (
              <div
                key={step.num}
                className="glass rounded-2xl p-6 text-center
                           opacity-0 animate-fade-up hover:-translate-y-1 transition-transform duration-300"
                style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'forwards' }}
              >
                <div className="font-mono text-4xl font-bold text-teal-800/80 mb-3">{step.num}</div>
                <h3 className="mb-2">{t(step.labelKey)}</h3>
                <p className="text-slate-700 text-sm leading-relaxed">{t(step.descKey)}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURES
      ══════════════════════════════════════ */}
      <section className="py-12 sm:py-24 px-4 border-t border-slate-200">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-8 sm:mb-16">
            <span className="badge mb-3 sm:mb-4 inline-flex">{t('features.highlights')}</span>
            <h2 className="text-2xl sm:text-3xl md:text-4xl">
              {t('features.title')}
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {features.map((f, i) => (
              <div
                key={f.titleKey}
                className="glass rounded-2xl p-6 flex items-start gap-4
                           opacity-0 animate-fade-up hover:border-teal-800/40 transition-all duration-300"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
              >
                <span className="w-12 h-12 rounded-xl bg-teal-900/40 border border-teal-800/30
                                 flex items-center justify-center text-2xl flex-shrink-0">
                  {f.icon}
                </span>
                <div>
                  <h3 className="mb-1">{t(f.titleKey)}</h3>
                  <p className="text-slate-700 text-sm leading-relaxed">{t(f.descKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BOTTOM CTA
      ══════════════════════════════════════ */}
      <section className="py-12 sm:py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="glass rounded-2xl sm:rounded-3xl p-6 sm:p-12 border border-teal-900/30">
            <div className="text-4xl sm:text-5xl mb-4 sm:mb-6 animate-float inline-block">🔬</div>
            <h2 className="text-2xl sm:text-3xl mb-3 sm:mb-4">
              {t('cta.title')}
            </h2>
            <p className="text-sm sm:text-base text-slate-700 mb-6 sm:mb-8 leading-relaxed">
              {t('cta.description')}
            </p>
            <Link to="/scan" className="btn-primary text-sm sm:text-base px-6 sm:px-12 py-3 sm:py-4 inline-flex items-center gap-2">
              <span>📷</span> <span className="hidden sm:inline">{t('cta.btnStart')}</span><span className="sm:hidden">{t('cta.btnStartShort')}</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-6 sm:py-8 px-4 border-t border-white/5 text-center">
        <p className="text-slate-600 text-sm font-mono">
          {t('footer.medscan')}
        </p>
        <p className="text-slate-700 text-xs mt-1">
          {t('footer.disclaimer')}
        </p>
      </footer>
    </div>
  )
}
