import { useState, useCallback } from 'react'

export const useModalNotifications = () => {
  const [notificationModal, setNotificationModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
    onOk: null
  })

  const showSuccess = useCallback((title, message) => {
    return new Promise((resolve) => {
      setNotificationModal({
        isOpen: true,
        title,
        message,
        type: 'success',
        onOk: () => {
          setNotificationModal(prev => ({ ...prev, isOpen: false }))
          resolve()
        }
      })
    })
  }, [])

  const showError = useCallback((title, message) => {
    return new Promise((resolve) => {
      setNotificationModal({
        isOpen: true,
        title,
        message,
        type: 'error',
        onOk: () => {
          setNotificationModal(prev => ({ ...prev, isOpen: false }))
          resolve()
        }
      })
    })
  }, [])

  const showInfo = useCallback((title, message) => {
    return new Promise((resolve) => {
      setNotificationModal({
        isOpen: true,
        title,
        message,
        type: 'info',
        onOk: () => {
          setNotificationModal(prev => ({ ...prev, isOpen: false }))
          resolve()
        }
      })
    })
  }, [])

  const showWarning = useCallback((title, message) => {
    return new Promise((resolve) => {
      setNotificationModal({
        isOpen: true,
        title,
        message,
        type: 'warning',
        onOk: () => {
          setNotificationModal(prev => ({ ...prev, isOpen: false }))
          resolve()
        }
      })
    })
  }, [])

  return {
    notificationModal,
    showSuccess,
    showError,
    showInfo,
    showWarning
  }
}
