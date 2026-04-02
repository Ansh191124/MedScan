import { Link } from 'react-router-dom'

/**
 * HomePage — landing page with hero section, features, and CTA.
 */
export default function HomePage() {
  const features = [
    {
      icon: '📷',
      title: 'Instant Scan',
      desc: 'Point your camera at any medicine packaging and get AI-powered analysis in seconds.',
    },
    {
      icon: '💊',
      title: 'Full Drug Profile',
      desc: 'Dosage, timing, uses, side effects, warnings, and drug interactions — all in one place.',
    },
    {
      icon: '⚠️',
      title: 'Safety Alerts',
      desc: 'Critical warnings and contraindications highlighted so you never miss important info.',
    },
    {
      icon: '🔄',
      title: 'Drug Interactions',
      desc: 'Know which medicines interact dangerously with each other before combining them.',
    },
  ]

  const steps = [
    { num: '01', label: 'Open Scanner',  desc: 'Tap "Scan Medicine" to launch the camera.' },
    { num: '02', label: 'Point & Shoot', desc: 'Aim at the medicine label or packaging.' },
    { num: '03', label: 'Get Results',   desc: 'AI analyses and returns complete drug info.' },
  ]

  return (
    <div className="min-h-[calc(100dvh-4rem)]">

      {/* ══════════════════════════════════════
          HERO
      ══════════════════════════════════════ */}
      <section className="relative flex flex-col items-center justify-center
                          min-h-[calc(100dvh-4rem)] px-4 text-center overflow-hidden">

        {/* Decorative ring behind text */}
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                     w-[500px] h-[500px] rounded-full border border-teal-800/20
                     animate-spin-slow pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2
                     w-[700px] h-[700px] rounded-full border border-teal-900/10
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
                       font-display font-extrabold text-5xl sm:text-6xl md:text-7xl
                       leading-[1.05] tracking-tight mb-6 max-w-3xl">
          <span className="gradient-text text-glow">MedScan</span>
          <br />
          <span className="text-slate-200">Know your medicine.</span>
          <br />
          <span className="text-slate-400 text-4xl sm:text-5xl md:text-6xl font-bold">Instantly.</span>
        </h1>

        {/* Subtext */}
        <p className="opacity-0 animate-fade-up delay-300
                      text-slate-400 text-lg sm:text-xl max-w-xl leading-relaxed mb-10">
          Point your camera at any medicine label. Our AI instantly identifies it and
          delivers complete drug information — dosage, interactions, and safety warnings.
        </p>

        {/* CTAs */}
        <div className="opacity-0 animate-fade-up delay-400 flex flex-col sm:flex-row gap-4">
          <Link to="/scan" className="btn-primary text-base px-10 py-4">
            <span className="flex items-center gap-2">
              <span>📷</span> Scan Medicine
            </span>
          </Link>
          <a
            href="#how-it-works"
            className="btn-secondary text-base"
          >
            How it works ↓
          </a>
        </div>

        {/* Floating pill illustration */}
        <div className="opacity-0 animate-fade-up delay-500 mt-16 animate-float">
          <div className="glass rounded-2xl px-6 py-4 flex items-center gap-4 max-w-sm">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-600 to-teal-400
                            flex items-center justify-center text-2xl shadow-lg shadow-teal-900/50">
              💊
            </div>
            <div className="text-left">
              <p className="text-slate-200 font-display font-semibold text-sm">Paracetamol 500mg</p>
              <p className="text-slate-500 text-xs font-mono mt-0.5">Scan detected · 0.3s</p>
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
      <section id="how-it-works" className="py-24 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-16">
            <span className="badge mb-4 inline-flex">Process</span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-100">
              Three steps to full <span className="gradient-text">drug clarity</span>
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step, i) => (
              <div
                key={step.num}
                className="glass rounded-2xl p-6 text-center
                           opacity-0 animate-fade-up hover:-translate-y-1 transition-transform duration-300"
                style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'forwards' }}
              >
                <div className="font-mono text-4xl font-bold text-teal-800/60 mb-3">{step.num}</div>
                <h3 className="font-display font-semibold text-teal-300 mb-2">{step.label}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          FEATURES
      ══════════════════════════════════════ */}
      <section className="py-24 px-4 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <div className="text-center mb-16">
            <span className="badge mb-4 inline-flex">Features</span>
            <h2 className="font-display font-bold text-3xl sm:text-4xl text-slate-100">
              Everything you need to know about your medicine
            </h2>
          </div>

          <div className="grid sm:grid-cols-2 gap-5">
            {features.map((f, i) => (
              <div
                key={f.title}
                className="glass rounded-2xl p-6 flex items-start gap-4
                           opacity-0 animate-fade-up hover:border-teal-800/40 transition-all duration-300"
                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
              >
                <span className="w-12 h-12 rounded-xl bg-teal-900/40 border border-teal-800/30
                                 flex items-center justify-center text-2xl flex-shrink-0">
                  {f.icon}
                </span>
                <div>
                  <h3 className="font-display font-semibold text-slate-100 mb-1">{f.title}</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════
          BOTTOM CTA
      ══════════════════════════════════════ */}
      <section className="py-24 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 border border-teal-900/30">
            <div className="text-5xl mb-6 animate-float inline-block">🔬</div>
            <h2 className="font-display font-bold text-3xl text-slate-100 mb-4">
              Ready to scan?
            </h2>
            <p className="text-slate-400 mb-8 leading-relaxed">
              No sign-up required. Point, shoot, and get instant AI-powered medicine information.
            </p>
            <Link to="/scan" className="btn-primary text-base px-12 py-4 inline-flex items-center gap-2">
              <span>📷</span> Start Scanning
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-white/5 text-center">
        <p className="text-slate-600 text-sm font-mono">
          MedScan · AI Medicine Scanner · For informational purposes only
        </p>
        <p className="text-slate-700 text-xs mt-1">
          Always consult a qualified healthcare professional before making medical decisions.
        </p>
      </footer>
    </div>
  )
}
