import { useTranslation } from 'react-i18next'

export default function LanguageSwitcher() {
  const { i18n } = useTranslation()

  const handleLanguageChange = (lang) => {
    i18n.changeLanguage(lang)
    localStorage.setItem('language', lang)
  }

  return (
    <div className="flex items-center gap-2">
      <button
        onClick={() => handleLanguageChange('en')}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
          i18n.language === 'en'
            ? 'bg-teal-700 text-white'
            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
        }`}
      >
        EN
      </button>
      <button
        onClick={() => handleLanguageChange('hi')}
        className={`px-3 py-1.5 rounded-lg text-sm font-semibold transition-all ${
          i18n.language === 'hi'
            ? 'bg-teal-700 text-white'
            : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
        }`}
      >
        हिंदी
      </button>
    </div>
  )
}
