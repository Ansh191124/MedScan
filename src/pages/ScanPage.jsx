import { useState, useRef, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import CameraPreview from '../components/CameraPreview.jsx'
import Loader from '../components/Loader.jsx'
import { useScan } from '../context/ScanContext.jsx'
import { useDragDrop } from '../hooks/useDragDrop.js'
import { scanMedicine } from '../services/api.js'

/**
 * ScanPage
 * Two input methods:
 *  1. Live camera capture via CameraPreview
 *  2. Drag-and-drop / file picker upload
 */
export default function ScanPage() {
  const navigate = useNavigate()
  const { setCapturedImage, setScanResult, setError, resetScan } = useScan()

  const [processing, setProcessing]     = useState(false)
  const [previewURL, setPreviewURL]     = useState(null)   // shows captured/dropped image
  const [capturedBlob, setCapturedBlob] = useState(null)   // blob ready for upload
  const [activeTab, setActiveTab]       = useState('camera') // 'camera' | 'upload'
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
      toast.success('Medicine identified!', { icon: '💊' })
      navigate('/result')
    } catch (err) {
      const msg = err.message || 'Failed to analyse medicine.'
      setError(msg)
      toast.error(msg)
      // Navigate to result page to show the error state
      navigate('/result')
    } finally {
      setProcessing(false)
    }
  }, [navigate, setCapturedImage, setScanResult, setError, resetScan])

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
          <Loader message="Identifying medicine with AI…" size="lg" />
          <p className="text-slate-500 text-xs font-mono">
            Sending to analysis engine…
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
          <span className="badge">Scanner</span>
          <h1 className="font-display font-bold text-3xl text-slate-100 mt-3">
            Scan a Medicine
          </h1>
          <p className="text-slate-400 text-sm">
            Use your camera or upload an image of the medicine label.
          </p>
        </div>

        {/* ── Tab Switcher ── */}
        <div className="glass-light rounded-2xl p-1.5 flex gap-1.5
                        opacity-0 animate-fade-up delay-100">
          {[
            { id: 'camera', label: '📷 Camera',       },
            { id: 'upload', label: '📁 Upload Image',  },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 rounded-xl text-sm font-display font-medium
                          transition-all duration-200
                          ${activeTab === tab.id
                            ? 'bg-teal-600 text-white shadow-md shadow-teal-900/50'
                            : 'text-slate-400 hover:text-slate-200'}`}
            >
              {tab.label}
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
              <p className="text-slate-300 font-display font-medium mb-1">
                {isDragging ? 'Drop to scan' : 'Drop image here'}
              </p>
              <p className="text-slate-500 text-sm">
                or <span className="text-teal-400 underline underline-offset-2">browse files</span>
              </p>
              <p className="text-slate-600 text-xs mt-3 font-mono">
                JPG · PNG · WebP · max 10 MB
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

        {/* ── Gemini AI notice ── */}
        <div className="opacity-0 animate-fade-up delay-300
                        glass-light rounded-xl px-4 py-3 flex items-start gap-3">
          <span className="text-teal-400 text-lg mt-0.5">✨</span>
          <div>
            <p className="text-slate-300 text-sm font-medium">Powered by Ollama (Local AI)</p>
            <p className="text-slate-500 text-xs mt-0.5">
              Point at any medicine label or packaging for instant AI analysis.
              Make sure your <code className="font-mono text-teal-400 bg-slate-800/60 px-1 rounded">VITE_OLLAMA_MODEL</code> is
              set in <code className="font-mono text-teal-400 bg-slate-800/60 px-1 rounded">.env</code>.
            </p>
          </div>
        </div>

      </div>
    </div>
  )
}
