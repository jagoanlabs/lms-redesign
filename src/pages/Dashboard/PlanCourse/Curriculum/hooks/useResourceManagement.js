import { useState, useCallback } from 'react'
import { deleteResource, addResource, linkResourceToSubChapter } from '../../../../utils/api/content/resourceApi'

export const useResourceManagement = ({
  fetchSections,
  fetchAvailableResources,
  // Modal functions
  showConfirm,
  showSuccess,
  showError,
  showWarning,
}) => {
  const [showResourceModal, setShowResourceModal] = useState(false)
  const [selectedResource, setSelectedResource] = useState(null)
  const [currentResourceContext, setCurrentResourceContext] = useState({
    sectionIdx: null,
    itemIdx: null,
  })
  const [uploadingFiles, setUploadingFiles] = useState(new Set())

  // Handle resource selection from modal
  const handleResourceSelection = useCallback((resource) => {
    setSelectedResource(resource)
  }, [])

  // Handle adding selected resource
  const handleAddSelectedResource = useCallback(async (sections) => {
    if (!selectedResource) {
      alert('Pilih resource terlebih dahulu!')
      return
    }

    const { sectionIdx, itemIdx } = currentResourceContext
    try {
      // Get the current item
      const item = sections[sectionIdx].items[itemIdx]

      if (!item || !item.id) {
        throw new Error('Item tidak valid atau tidak memiliki ID')
      }

      // Check if item has a valid UUID (not temporary ID)
      const isTemporaryId = item.id && item.id.toString().startsWith('temp-')
      
      if (isTemporaryId) {
        await showWarning('Cannot add resource', 'Tunggu hingga item tersimpan di backend terlebih dahulu')
        return
      }

      // Validasi resource yang dipilih

      if (!selectedResource.id) {
        throw new Error('Resource tidak memiliki ID yang valid')
      }

      // PERBAIKAN: Sesuai dengan Postman - hanya kirim sub_chapter_id dan file_id sebagai JSON

      // Call API to link resource - menggunakan fungsi baru dari resourceApi.js
      await linkResourceToSubChapter(item.id, selectedResource.id)

      // Refresh sections to get updated data from backend
      await fetchSections()

      setShowResourceModal(false)
      setSelectedResource(null)
      setCurrentResourceContext({ sectionIdx: null, itemIdx: null })

      // Show success message
      await showSuccess('Resource added!', 'Resource berhasil ditambahkan ke sub-chapter')
    } catch (err) {
      let errorMessage = 'Gagal menambahkan resource'
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }

      await showError('Add failed!', errorMessage)
    }
  }, [selectedResource, currentResourceContext, fetchSections])

  // Handle adding new resource (file upload)
  const handleAddResource = useCallback(async (file, sectionIdx, itemIdx, sections) => {
    const item = sections[sectionIdx].items[itemIdx]
    const uploadKey = `${sectionIdx}-${itemIdx}-${file.name}`

    // Set uploading state untuk item ini
    setUploadingFiles((prev) => new Set(prev).add(uploadKey))

    try {
      // Check if item has a valid UUID (not temporary ID)
      const isTemporaryId = item.id && item.id.toString().startsWith('temp-')
      
      if (isTemporaryId) {
        await showWarning('Cannot add resource', 'Tunggu hingga item tersimpan di backend terlebih dahulu')
        return
      }

      // Show loading state (no modal needed for loading)

      const formData = new FormData()
      formData.append('sub_chapter_id', item.id)
      formData.append('title', file.name || 'Resource')
      formData.append('file_type', 'file')
      formData.append('file_path', file) // file asli

      await addResource(formData)

      // Close loading toast
      // Loading toast closed

      // Refresh sections to get updated data
      await fetchSections()

      await showSuccess('Resource added!', `File "${file.name}" berhasil ditambahkan ke sub-chapter`)
    } catch (err) {
      let errorMessage = 'Gagal menambahkan resource'
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }

      await showError('Upload failed!', errorMessage)
    } finally {
      // Remove uploading state untuk item ini
      setUploadingFiles((prev) => {
        const newSet = new Set(prev)
        newSet.delete(uploadKey)
        return newSet
      })
    }
  }, [fetchSections])

  // Delete resource from backend
  const handleDeleteResource = useCallback(async (resourceId) => {
    if (!resourceId) {
      await showError('Invalid Resource ID', 'ID resource tidak valid atau tidak ditemukan')
      return
    }

    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Apakah Anda yakin ingin menghapus resource ini? File yang terkait akan ikut terhapus.',
      type: 'danger',
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal'
    })

    if (!confirmed) return

    try {
      await deleteResource(resourceId)

      // Refresh sections untuk mendapatkan data terbaru
      await fetchSections()

      await showSuccess('Resource deleted!', 'Resource berhasil dihapus')
    } catch (err) {
      let errorMessage = 'Gagal menghapus resource'
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }

      await showError('Delete failed!', errorMessage)
    }
  }, [fetchSections])

  // Close resource modal
  const closeResourceModal = useCallback(() => {
    setShowResourceModal(false)
    setSelectedResource(null)
    setCurrentResourceContext({ sectionIdx: null, itemIdx: null })
  }, [])

  // Open resource modal
  const openResourceModal = useCallback(async (sectionIdx, itemIdx) => {
    setCurrentResourceContext({ sectionIdx, itemIdx })
    setShowResourceModal(true)
    // Refresh resources when modal opens
    await fetchAvailableResources()
  }, [fetchAvailableResources])

  return {
    // State
    showResourceModal,
    selectedResource,
    currentResourceContext,
    uploadingFiles,
    // Actions
    handleResourceSelection,
    handleAddSelectedResource,
    handleAddResource,
    handleDeleteResource,
    closeResourceModal,
    openResourceModal,
    // Setters (for direct access if needed)
    setShowResourceModal,
    setSelectedResource,
    setCurrentResourceContext,
    setUploadingFiles,
  }
}