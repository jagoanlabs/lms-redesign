import { useState } from 'react'

export const useToast = () => {
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success',
  })

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type })
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' })
    }, 2000)
  }

  const hideToast = () => {
    setToast({ show: false, message: '', type: 'success' })
  }

  return {
    toast,
    showToast,
    hideToast,
  }
}
