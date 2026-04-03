import { useCallback, useRef } from 'react'
import { useTranslation } from 'react-i18next'
import { useCamera } from '../hooks/useCamera.js'
import Loader from './Loader.jsx'

/**
 * CameraPreview
 * Shows live camera feed with corner brackets and scan line overlay.
 * Exposes a capture button and an optional flip-camera button.
 *
 * @param {Function} onCapture — called with { blob, dataURL } on capture
 * @param {boolean}  disabled  — disables capture while processing
 */
export default function CameraPreview({ onCapture, disabled = false }) {
  const { t } = useTranslation()
  const { videoRef, isReady, error, flipCamera, captureFrame } = useCamera()
  const flashRef = useRef(null)

  /* ── Capture handler ── */
  const handleCapture = useCallback(async () => {
    if (!isReady || disabled) return

    // White flash effect
    if (flashRef.current) {
      flashRef.current.classList.remove('opacity-0')
      flashRef.current.classList.add('opacity-60')
      setTimeout(() => {
        flashRef.current?.classList.remove('opacity-60')
        flashRef.current?.classList.add('opacity-0')
      }, 150)
    }

    const result = await captureFrame()
    if (result) onCapture(result)
  }, [isReady, disabled, captureFrame, onCapture])

  /* ── Error state ── */
  if (error) {
    return (
      <div className="glass rounded-3xl p-8 text-center space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-100/80 border border-red-200
                        flex items-center justify-center mx-auto text-3xl">
          📷
        </div>
        <h3 className="text-lg" style={{ color: '#dc2626' }}>{t('camera.unavailable')}</h3>
        <p className="text-slate-700 text-sm max-w-xs mx-auto leading-relaxed">{error}</p>
        <p className="text-slate-600 text-xs">
          {t('camera.uploadFallback')}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {/* ── Viewfinder ── */}
      <div className="relative rounded-3xl overflow-hidden bg-slate-900 aspect-[4/3]
                      shadow-2xl shadow-teal-900/20 border border-teal-900/30">

        {/* Video element */}
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`w-full h-full object-cover transition-opacity duration-500 ${
            isReady ? 'opacity-100' : 'opacity-0'
          }`}
        />

        {/* Loading overlay while camera warms up */}
        {!isReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-900">
            <Loader message={t('camera.starting')} size="md" />
          </div>
        )}

        {/* Scan line animation */}
        {isReady && (
          <>
            <div className="scan-line-overlay" />
            {/* Subtle vignette */}
            <div className="absolute inset-0 pointer-events-none"
                 style={{
                   background: 'radial-gradient(ellipse at center, transparent 60%, rgba(10,15,30,0.6) 100%)',
                 }}
            />
          </>
        )}

        {/* Corner brackets */}
        {isReady && (
          <>
            {/* TL */}
            <div className="absolute top-4 left-4 w-8 h-8 border-t-2 border-l-2 border-teal-400/70 rounded-tl-lg" />
            {/* TR */}
            <div className="absolute top-4 right-4 w-8 h-8 border-t-2 border-r-2 border-teal-400/70 rounded-tr-lg" />
            {/* BL */}
            <div className="absolute bottom-4 left-4 w-8 h-8 border-b-2 border-l-2 border-teal-400/70 rounded-bl-lg" />
            {/* BR */}
            <div className="absolute bottom-4 right-4 w-8 h-8 border-b-2 border-r-2 border-teal-400/70 rounded-br-lg" />

            {/* Center crosshair */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <div className="relative">
                <div className="w-4 h-px bg-teal-400/40" />
                <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-px h-4 bg-teal-400/40" />
              </div>
            </div>
          </>
        )}

        {/* Capture flash overlay */}
        <div
          ref={flashRef}
          className="absolute inset-0 bg-white opacity-0 pointer-events-none transition-opacity duration-150"
        />

        {/* Disabled overlay */}
        {disabled && (
          <div className="absolute inset-0 bg-slate-900/60 flex items-center justify-center backdrop-blur-sm">
            <Loader message={t('camera.processing')} size="md" />
          </div>
        )}
      </div>

      {/* ── Controls ── */}
      {isReady && (
        <div className="flex items-center justify-between gap-4">
          {/* Flip camera */}
          <button
            onClick={flipCamera}
            disabled={disabled}
            className="glass-light w-12 h-12 rounded-xl flex items-center justify-center
                       text-teal-400 hover:text-teal-300 hover:border-teal-600/40
                       transition-all duration-200 disabled:opacity-40 text-xl"
            title={t('camera.flip')}
          >
            🔄
          </button>

          {/* Capture button — large center shutter */}
          <button
            onClick={handleCapture}
            disabled={disabled}
            className="relative flex-1 max-w-[160px] mx-auto h-14 rounded-2xl
                       bg-gradient-to-r from-teal-600 to-teal-500
                       hover:from-teal-500 hover:to-teal-400
                       text-white font-display font-semibold text-sm tracking-wide
                       shadow-lg shadow-teal-900/50 hover:shadow-teal-700/40
                       transition-all duration-200 hover:scale-[1.03] active:scale-[0.97]
                       disabled:opacity-50 disabled:cursor-not-allowed disabled:scale-100
                       flex items-center justify-center gap-2"
          >
            {disabled ? (
              <>
                <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                {t('camera.scanning')}
              </>
            ) : (
              <>
                <span className="text-lg">📸</span>
                {t('camera.capture')}
              </>
            )}
          </button>

          {/* Placeholder to balance flex */}
          <div className="w-12" />
        </div>
      )}
    </div>
  )
}
