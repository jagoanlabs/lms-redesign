import { useState } from 'react'
import {
  addFile,
  deleteFile,
} from '../../../../utils/api/content/ResourceSideApi'

export const useResourceActions = (fetchResources) => {
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [modalData, setModalData] = useState({})
  const [notificationData, setNotificationData] = useState({})

  const showNotification = (title, message, type = 'success') => {
    setNotificationData({ title, message, type })
    setShowNotificationModal(true)
  }

  const showConfirmation = (title, message, fileName, onConfirm, type = 'warning') => {
    setModalData({ title, message, fileName, onConfirm, type })
    setShowConfirmModal(true)
  }



  const handleDelete = (fileId, fileName) => {
    showConfirmation(
      'Konfirmasi Hapus',
      'Apakah Anda yakin ingin menghapus file ini? Tindakan ini tidak dapat dibatalkan.',
      fileName,
      () => confirmDelete(fileId, fileName),
      'danger'
    )
  }

  const confirmDelete = async (fileId, fileName) => {
    try {
      await deleteFile(fileId)
      showNotification(
        'Berhasil!',
        `File "${fileName}" berhasil dihapus`,
        'success'
      )
      fetchResources() // Refresh the list
    } catch (err) {
      showNotification(
        'Gagal!',
        `Gagal menghapus file: ${err.message}`,
        'error'
      )
    } finally {
      setShowConfirmModal(false)
    }
  }

  const handleUpload = async (formData) => {
    try {
      await addFile(formData)
      showNotification(
        'Berhasil!',
        'File berhasil diupload dan disimpan',
        'success'
      )
      fetchResources()
      return true
    } catch (err) {
      showNotification(
        'Gagal!',
        `Gagal upload file: ${err.message}`,
        'error'
      )
      return false
    }
  }

  const closeConfirmModal = () => {
    setShowConfirmModal(false)
  }

  const closeNotificationModal = () => {
    setShowNotificationModal(false)
  }

  return {
    handleDelete,
    handleUpload,
    // Modal states
    showConfirmModal,
    showNotificationModal,
    modalData,
    notificationData,
    closeConfirmModal,
    closeNotificationModal,
  }
}