import { createContext, useContext, useState, useCallback } from 'react'

/**
 * ScanContext
 * Holds the scanned image and API result globally so
 * ScanPage → ResultPage handoff works across router navigation.
 */
const ScanContext = createContext(null)

export function ScanProvider({ children }) {
  const [capturedImage, setCapturedImage] = useState(null) // base64 data URL
  const [scanResult,    setScanResult]    = useState(null) // API JSON result
  const [isLoading,     setIsLoading]     = useState(false)
  const [error,         setError]         = useState(null)

  /** Clear all scan state (used on retry) */
  const resetScan = useCallback(() => {
    setCapturedImage(null)
    setScanResult(null)
    setIsLoading(false)
    setError(null)
  }, [])

  return (
    <ScanContext.Provider value={{
      capturedImage, setCapturedImage,
      scanResult,    setScanResult,
      isLoading,     setIsLoading,
      error,         setError,
      resetScan,
    }}>
      {children}
    </ScanContext.Provider>
  )
}

/** Hook to consume scan context */
export function useScan() {
  const ctx = useContext(ScanContext)
  if (!ctx) throw new Error('useScan must be used inside <ScanProvider>')
  return ctx
}
