import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import toast from 'react-hot-toast'
import CameraPreview from '../components/CameraPreview.jsx'
import Loader from '../components/Loader.jsx'
import { useScan } from '../context/ScanContext.jsx'
import { useDragDrop } from '../hooks/useDragDrop.js'
import { scanMedicine, getMedicineInfoByName } from '../services/api.js'
import { searchMedicineByName } from '../services/supabase.js'

/**
 * ScanPage
 * Two input methods:
 *  1. Live camera capture via CameraPreview
 *  2. Drag-and-drop / file picker upload
 */
export default function ScanPage() {
  const navigate = useNavigate()
  const { t } = useTranslation()
  const { setCapturedImage, setScanResult, setError, resetScan } = useScan()

  const [processing, setProcessing]     = useState(false)
  const [previewURL, setPreviewURL]     = useState(null)   // shows captured/dropped image
  const [capturedBlob, setCapturedBlob] = useState(null)   // blob ready for upload
  const [activeTab, setActiveTab]       = useState('camera') // 'camera' | 'upload' | 'search'
  const [searchQuery, setSearchQuery]   = useState('')
  const [searchResults, setSearchResults] = useState(null)
  const [searching, setSearching]       = useState(false)
  const fileInputRef = useRef(null)

  /* ─── Core: send image to API ─── */
  const processImage = useCallback(async (blob, dataURL) => {
    setProcessing(true)
    setPreviewURL(dataURL)
    setCapturedBlob(blob)
    setCapturedImage(dataURL)
    resetScan()
    setCapturedImage(dataURL)

    try {
      const result = await scanMedicine(
        new File([blob], 'scan.jpg', { type: 'image/jpeg' }),
      )
      setScanResult(result)
      toast.success(t('scan.medicineIdentified'), { icon: '💊' })
      navigate('/result')
    } catch (err) {
      const msg = err.message || t('scan.failedAnalysis')
      setError(msg)
      toast.error(msg)
      // Navigate to result page to show the error state
      navigate('/result')
    } finally {
      setProcessing(false)
    }
  }, [navigate, setCapturedImage, setScanResult, setError, resetScan, t])

  /* ─── Camera capture callback ─── */
  const handleCameraCapture = useCallback(({ blob, dataURL }) => {
    processImage(blob, dataURL)
  }, [processImage])

  /* ─── Drag-drop / file input callback ─── */
  const handleFileDrop = useCallback((file) => {
    const reader = new FileReader()
    reader.onload = (e) => {
      processImage(file, e.target.result)
    }
    reader.readAsDataURL(file)
  }, [processImage])

  const { isDragging, dragError, onDragOver, onDragLeave, onDrop, onFileInput } =
    useDragDrop(handleFileDrop)

  /* ─── Retry ─── */
  const handleRetry = () => {
    setPreviewURL(null)
    setCapturedBlob(null)
    setProcessing(false)
    resetScan()
  }

  /* ─── Text Search ─── */
  const handleSearch = useCallback(async (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) {
      toast.error(t('scan.enterMedicineName'))
      return
    }

    setSearching(true)
    const language = localStorage.getItem('language') || 'en'

    try {
      // Step 1: Try database lookup first
      console.log(`🔍 Searching database for: "${searchQuery}" (${language})`)
      let dbResult = await searchMedicineByName(searchQuery, language)
      
      if (dbResult) {
        console.log('✅ Found in database!')
        
        // Check if result is missing critical fields (uses, dosage, timing, warnings)
        const hasMissingFields = !dbResult.uses || !dbResult.dosage || !dbResult.timing || !dbResult.warnings
        
        if (hasMissingFields) {
          console.log('📚 Database result incomplete, enhancing with AI...')
          try {
            const aiEnhancement = await getMedicineInfoByName(searchQuery, language)
            // Merge: database data takes priority, AI fills gaps
            dbResult = {
              ...aiEnhancement,   // Start with AI data
              ...dbResult,        // Override with database data
              source: 'database+ai',
            }
            console.log('✨ Enhanced with AI data')
          } catch (aiErr) {
            console.warn('⚠️ AI enhancement failed, using database data:', aiErr.message)
            // Continue with database data only
          }
        }
        
        setScanResult(dbResult)
        toast.success(t('scan.medicineFound'), { icon: '📚' })
        navigate('/result')
        return
      }

      // Step 2: If not found in database, use AI fallback
      console.log('🤖 Not in database, trying AI...')
      toast.loading(t('scan.searchingWithAI'), { id: 'search-ai' })
      
      const aiResult = await getMedicineInfoByName(searchQuery, language)
      setScanResult(aiResult)
      toast.success(t('scan.foundWithAI'), { icon: '🤖' })
      navigate('/result')
    } catch (err) {
      console.error('❌ Search error:', err.message)
      const errMsg = err.message || t('scan.searchError')
      toast.error(errMsg)
    } finally {
      setSearching(false)
      toast.dismiss('search-ai')
    }
  }, [searchQuery, setScanResult, navigate, t])

  /* ─── Show processing overlay if image captured ─── */
  if (processing && previewURL) {
    return (
      <div className="min-h-[calc(100dvh-4rem)] flex items-center justify-center px-4">
        <div className="glass rounded-3xl p-10 max-w-sm w-full text-center space-y-6">
          {/* Preview thumbnail */}
          <div className="relative w-32 h-32 rounded-2xl overflow-hidden mx-auto ring-2 ring-teal-600/30">
            <img src={previewURL} alt="Captured" className="w-full h-full object-cover" />
            <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-[1px]" />
          </div>
          <Loader message={t('scan.analyzing')} size="lg" />
          <p className="text-slate-500 text-xs font-mono">
            {t('scan.sendingAnalysis')}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-[calc(100dvh-4rem)] px-4 py-10">
      <div className="max-w-lg mx-auto space-y-8">

        {/* ── Header ── */}
        <div className="text-center space-y-2 opacity-0 animate-fade-up">
          <span className="badge">{t('scan.badge')}</span>
          <h1 className="text-3xl mt-3">
            {t('scan.title')}
          </h1>
          <p className="text-slate-700 text-sm">
            {t('scan.subtitle')}
          </p>
        </div>

        {/* ── Tab Switcher ── */}
        <div className="glass-light rounded-2xl p-1.5 flex gap-1.5
                        opacity-0 animate-fade-up delay-100">
          {[
            { id: 'camera', labelKey: 'scan.cameraTab',       },
            { id: 'upload', labelKey: 'scan.uploadTab',  },
            { id: 'search', labelKey: 'scan.searchTab',  },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-display font-medium
                          transition-all duration-200
                          ${activeTab === tab.id
                            ? 'bg-teal-600 text-white shadow-md shadow-teal-900/50'
                            : 'text-slate-700 hover:text-slate-900'}`}
            >
              {t(tab.labelKey)}
            </button>
          ))}
        </div>

        {/* ── Camera Tab ── */}
        {activeTab === 'camera' && (
          <div className="opacity-0 animate-fade-up delay-200">
            <CameraPreview
              onCapture={handleCameraCapture}
              disabled={processing}
            />
          </div>
        )}

        {/* ── Upload Tab ── */}
        {activeTab === 'upload' && (
          <div className="opacity-0 animate-fade-up delay-200 space-y-4">
            {/* Drop zone */}
            <div
              onDragOver={onDragOver}
              onDragLeave={onDragLeave}
              onDrop={onDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`glass rounded-2xl border-2 border-dashed border-teal-900/40
                          p-12 text-center cursor-pointer
                          transition-all duration-200 hover:border-teal-700/50 hover:bg-teal-900/10
                          ${isDragging ? 'drop-active' : ''}`}
            >
              <div className={`text-5xl mb-4 transition-transform duration-200 ${isDragging ? 'scale-125' : ''}`}>
                {isDragging ? '⬇️' : '🖼️'}
              </div>
              <p className="text-slate-800 font-display font-medium mb-1">
                {isDragging ? t('scan.dropToScan') : t('scan.dropHere')}
              </p>
              <p className="text-slate-600 text-sm">
                {t('scan.orBrowse')} <span className="text-teal-600 underline underline-offset-2">{t('scan.browse')}</span>
              </p>
              <p className="text-slate-500 text-xs mt-3 font-mono">
                {t('scan.fileTypes')}
              </p>
            </div>

            {/* Drag error */}
            {dragError && (
              <div className="flex items-center gap-2 px-4 py-3 rounded-xl
                              bg-red-900/20 border border-red-800/30 text-red-400 text-sm">
                <span>⚠️</span> {dragError}
              </div>
            )}

            {/* Hidden file input */}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={onFileInput}
              className="hidden"
            />
          </div>
        )}

        {/* ── Search Tab ── */}
        {activeTab === 'search' && (
          <div className="opacity-0 animate-fade-up delay-200 space-y-4">
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t('scan.searchPlaceholder')}
                  disabled={searching}
                  className="w-full px-4 py-3 rounded-xl glass border border-teal-900/20
                            focus:outline-none focus:ring-2 focus:ring-teal-600/50 focus:border-transparent
                            text-slate-900 placeholder-slate-500 disabled:opacity-50"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xl">🔍</span>
              </div>
              <button
                type="submit"
                disabled={searching || !searchQuery.trim()}
                className="w-full py-3 px-4 rounded-xl bg-teal-600 hover:bg-teal-700
                          text-white font-display font-medium transition-all duration-200
                          disabled:opacity-50 disabled:cursor-not-allowed
                          active:scale-95 shadow-md shadow-teal-900/30"
              >
                {searching ? t('scan.searching') : t('scan.searchButton')}
              </button>
            </form>
            
            {searching && (
              <div className="flex items-center justify-center py-8">
                <Loader message={t('scan.searchingMedicine')} size="sm" />
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  )
}
