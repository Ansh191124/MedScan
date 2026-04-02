import { useState, useCallback } from 'react'

/**
 * useDragDrop
 * Provides drag-and-drop file handling for the drop zone.
 *
 * @param {Function} onFileDrop — called with (File) when a valid image is dropped
 * @returns {object} — drag state and event handlers
 */
export function useDragDrop(onFileDrop) {
  const [isDragging, setIsDragging] = useState(false)
  const [dragError,  setDragError]  = useState(null)

  const ACCEPTED = ['image/jpeg', 'image/png', 'image/webp', 'image/gif']

  const onDragOver = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(true)
  }, [])

  const onDragLeave = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
  }, [])

  const processFile = useCallback((file) => {
    setDragError(null)
    if (!file) return

    if (!ACCEPTED.includes(file.type)) {
      setDragError('Please drop a JPG, PNG, or WebP image.')
      return
    }
    if (file.size > 10 * 1024 * 1024) { // 10 MB
      setDragError('Image must be smaller than 10 MB.')
      return
    }
    onFileDrop(file)
  }, [onFileDrop]) // eslint-disable-line react-hooks/exhaustive-deps

  const onDrop = useCallback((e) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragging(false)
    const file = e.dataTransfer?.files?.[0]
    processFile(file)
  }, [processFile])

  const onFileInput = useCallback((e) => {
    const file = e.target.files?.[0]
    processFile(file)
    e.target.value = '' // reset so same file can be re-selected
  }, [processFile])

  return { isDragging, dragError, onDragOver, onDragLeave, onDrop, onFileInput }
}
