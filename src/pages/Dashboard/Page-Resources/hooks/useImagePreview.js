import { useState, useEffect } from 'react'

export const useImagePreview = () => {
  const [previewImage, setPreviewImage] = useState(null)

  useEffect(() => {
    const handleEscape = (e) => {
      if (e.key === 'Escape') {
        setPreviewImage(null)
      }
    }

    if (previewImage) {
      document.addEventListener('keydown', handleEscape)
      document.body.style.overflow = 'hidden'
    }

    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = 'unset'
    }
  }, [previewImage])

  return {
    previewImage,
    setPreviewImage,
  }
}
