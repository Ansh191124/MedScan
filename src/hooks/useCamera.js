import { useState, useRef, useEffect, useCallback } from 'react'

/**
 * useCamera
 * Manages MediaDevices camera stream, capture, and teardown.
 *
 * @returns {object} hook state & actions
 */
export function useCamera() {
  const videoRef        = useRef(null)
  const streamRef       = useRef(null)
  const [isReady,       setIsReady]       = useState(false)
  const [error,         setError]         = useState(null)
  const [facingMode,    setFacingMode]    = useState('environment') // 'environment' = rear camera

  /* ── Start camera stream ── */
  const startCamera = useCallback(async (mode = facingMode) => {
    setError(null)
    setIsReady(false)

    // Stop any existing stream
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width:      { ideal: 1920 },
          height:     { ideal: 1080 },
        },
        audio: false,
      })

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
        setIsReady(true)
      }
    } catch (err) {
      const msg = err.name === 'NotAllowedError'
        ? 'Camera permission denied. Please allow camera access in your browser settings.'
        : err.name === 'NotFoundError'
        ? 'No camera device found on this device.'
        : `Camera error: ${err.message}`
      setError(msg)
    }
  }, [facingMode])

  /* ── Stop stream ── */
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop())
      streamRef.current = null
    }
    setIsReady(false)
  }, [])

  /* ── Flip camera (front / rear) ── */
  const flipCamera = useCallback(() => {
    const next = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(next)
    startCamera(next)
  }, [facingMode, startCamera])

  /* ── Capture current frame → Blob ── */
  const captureFrame = useCallback(() => {
    const video = videoRef.current
    if (!video || !isReady) return null

    const canvas = document.createElement('canvas')
    canvas.width  = video.videoWidth
    canvas.height = video.videoHeight
    canvas.getContext('2d').drawImage(video, 0, 0)

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => {
          const dataURL = canvas.toDataURL('image/jpeg', 0.92)
          resolve({ blob, dataURL })
        },
        'image/jpeg',
        0.92,
      )
    })
  }, [isReady])

  /* ── Auto-start on mount, cleanup on unmount ── */
  useEffect(() => {
    if (navigator.mediaDevices?.getUserMedia) {
      startCamera()
    } else {
      setError('Camera API not supported in this browser.')
    }
    return () => stopCamera()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    videoRef,
    isReady,
    error,
    facingMode,
    startCamera,
    stopCamera,
    flipCamera,
    captureFrame,
  }
}
