import { useState, useCallback } from 'react'

export const useModalNotifications = () => {
  // State untuk berbagai jenis modal
  const [confirmModal, setConfirmModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'warning',
    confirmText: 'Ya',
    cancelText: 'Batal',
    onConfirm: null,
    onCancel: null
  })

  const [notificationModal, setNotificationModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    type: 'success',
    onOk: null
  })

  const [inputModal, setInputModal] = useState({
    isOpen: false,
    title: '',
    message: '',
    inputLabel: 'Input',
    inputPlaceholder: 'Masukkan data...',
    inputType: 'text',
    defaultValue: '',
    confirmText: 'Simpan',
    cancelText: 'Batal',
    required: true,
    showVisibilityOption: false,
    defaultVisibility: 'tertutup',
    onConfirm: null,
    onCancel: null
  })

  // Fungsi untuk menampilkan konfirmasi modal
  const showConfirm = useCallback(({
    title = 'Konfirmasi',
    message = 'Apakah Anda yakin?',
    type = 'warning',
    confirmText = 'Ya',
    cancelText = 'Batal'
  }) => {
    return new Promise((resolve) => {
      setConfirmModal({
        isOpen: true,
        title,
        message,
        type,
        confirmText,
        cancelText,
        onConfirm: () => {
          setConfirmModal(prev => ({ ...prev, isOpen: false }))
          resolve(true)
        },
        onCancel: () => {
          setConfirmModal(prev => ({ ...prev, isOpen: false }))
          resolve(false)
        }
      })
    })
  }, [])

  // Fungsi untuk menampilkan notifikasi modal
  const showNotification = useCallback(({
    title = 'Notifikasi',
    message = '',
    type = 'success'
  }) => {
    return new Promise((resolve) => {
      setNotificationModal({
        isOpen: true,
        title,
        message,
        type,
        onOk: () => {
          setNotificationModal(prev => ({ ...prev, isOpen: false }))
          resolve()
        }
      })
    })
  }, [])

  // Fungsi untuk menampilkan input modal
  const showInput = useCallback(({
    title = 'Input Data',
    message = 'Masukkan data yang diperlukan:',
    inputLabel = 'Input',
    inputPlaceholder = 'Masukkan data...',
    inputType = 'text',
    defaultValue = '',
    confirmText = 'Simpan',
    cancelText = 'Batal',
    required = true,
    showVisibilityOption = false,
    defaultVisibility = 'tertutup'
  }) => {
    return new Promise((resolve) => {
      setInputModal({
        isOpen: true,
        title,
        message,
        inputLabel,
        inputPlaceholder,
        inputType,
        defaultValue,
        confirmText,
        cancelText,
        required,
        showVisibilityOption,
        defaultVisibility,
        onConfirm: (value) => {
          setInputModal(prev => ({ ...prev, isOpen: false }))
          resolve({ confirmed: true, value })
        },
        onCancel: () => {
          setInputModal(prev => ({ ...prev, isOpen: false }))
          resolve({ confirmed: false, value: null })
        }
      })
    })
  }, [])

  // Fungsi untuk menampilkan loading toast (diganti dengan notification)
  const showLoading = useCallback(() => {
    return {
      close: () => {
        // Tidak perlu implementasi karena kita tidak menggunakan loading toast
      }
    }
  }, [])

  // Fungsi untuk menampilkan success notification
  const showSuccess = useCallback((title = 'Berhasil!', message = 'Tindakan berhasil dilakukan') => {
    return showNotification({ title, message, type: 'success' })
  }, [showNotification])

  // Fungsi untuk menampilkan error notification
  const showError = useCallback((title = 'Terjadi Kesalahan', message = 'Silakan coba lagi') => {
    return showNotification({ title, message, type: 'error' })
  }, [showNotification])

  // Fungsi untuk menampilkan warning notification
  const showWarning = useCallback((title = 'Peringatan', message = 'Perhatian!') => {
    return showNotification({ title, message, type: 'warning' })
  }, [showNotification])

  // Fungsi untuk menampilkan info notification
  const showInfo = useCallback((title = 'Informasi', message = 'Informasi penting') => {
    return showNotification({ title, message, type: 'info' })
  }, [showNotification])

  return {
    // State
    confirmModal,
    notificationModal,
    inputModal,
    
    // Functions
    showConfirm,
    showNotification,
    showInput,
    showLoading,
    showSuccess,
    showError,
    showWarning,
    showInfo
  }
}
