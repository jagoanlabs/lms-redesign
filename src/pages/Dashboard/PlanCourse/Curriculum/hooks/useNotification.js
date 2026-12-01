import { useState, useCallback } from 'react'

export const useNotification = () => {
  const [notification, setNotification] = useState({
    isVisible: false,
    message: '',
    type: 'success'
  })

  const showNotification = useCallback((message, type = 'success') => {
    setNotification({
      isVisible: true,
      message,
      type
    })
  }, [])

  const hideNotification = useCallback(() => {
    setNotification(prev => ({
      ...prev,
      isVisible: false
    }))
  }, [])

  const showSuccess = useCallback((message) => {
    showNotification(message, 'success', 1500)
  }, [showNotification])

  const showError = useCallback((message) => {
    showNotification(message, 'error', 3000) // Error notifications stay longer
  }, [showNotification])

  const showInfo = useCallback((message) => {
    showNotification(message, 'info', 2000)
  }, [showNotification])

  return {
    notification,
    showNotification,
    hideNotification,
    showSuccess,
    showError,
    showInfo
  }
}
