import { useState } from 'react'
import { createBankAccount } from '../../../../utils/api/Bank'

export const useBankForm = (loadData, showToast) => {
  const [showAddModal, setShowAddModal] = useState(false)
  const [formData, setFormData] = useState({
    bank_id: '',
    account_number: '',
    account_name: '',
  })
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target

    // Khusus untuk account_number, hanya terima angka
    if (name === 'account_number') {
      const numericValue = value.replace(/[^0-9]/g, '')
      setFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }))

      // Real-time validation untuk account_number
      if (numericValue.length > 0) {
        if (numericValue.length < 10) {
          setFormErrors((prev) => ({
            ...prev,
            [name]: 'Nomor rekening minimal 10 digit',
          }))
        } else if (numericValue.length > 16) {
          setFormErrors((prev) => ({
            ...prev,
            [name]: 'Nomor rekening maksimal 16 digit',
          }))
        } else {
          // Clear error jika sudah valid
          setFormErrors((prev) => ({
            ...prev,
            [name]: '',
          }))
        }
      } else {
        // Clear error jika kosong
        setFormErrors((prev) => ({
          ...prev,
          [name]: '',
        }))
      }
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }))

      // Clear error when user starts typing untuk field lain
      if (formErrors[name]) {
        setFormErrors((prev) => ({
          ...prev,
          [name]: '',
        }))
      }
    }
  }

  // Validate form
  const validateForm = () => {
    const errors = {}

    if (!formData.bank_id) {
      errors.bank_id = 'Pilih bank terlebih dahulu'
    }

    if (!formData.account_number) {
      errors.account_number = 'Nomor rekening wajib diisi'
    } else if (formData.account_number.length < 10) {
      errors.account_number = 'Nomor rekening minimal 10 digit'
    } else if (formData.account_number.length > 16) {
      errors.account_number = 'Nomor rekening maksimal 16 digit'
    }

    if (!formData.account_name) {
      errors.account_name = 'Nama pemilik rekening wajib diisi'
    } else if (formData.account_name.length < 2) {
      errors.account_name = 'Nama pemilik rekening minimal 2 karakter'
    }

    setFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle submit form
  const handleSubmitForm = async (e) => {
    e.preventDefault()

    if (!validateForm()) return

    try {
      setIsSubmitting(true)
      await createBankAccount(formData)

      // Reset form dan close modal
      setFormData({
        bank_id: '',
        account_number: '',
        account_name: '',
      })
      setFormErrors({})
      setShowAddModal(false)

      // Reload data
      await loadData()

      // Notifikasi sukses yang user-friendly
      showToast(
        `✅ Berhasil! Akun bank baru telah berhasil ditambahkan.`,
        'success',
      )
    } catch (error) {

      // Notifikasi error yang user-friendly
      showToast(
        `❌ Maaf, gagal menambahkan akun bank baru. ${error.message}`,
        'error',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Reset form when modal closes
  const handleCloseModal = () => {
    setShowAddModal(false)
    setFormData({
      bank_id: '',
      account_number: '',
      account_name: '',
    })
    setFormErrors({})
  }

  return {
    showAddModal,
    setShowAddModal,
    formData,
    formErrors,
    isSubmitting,
    handleInputChange,
    handleSubmitForm,
    handleCloseModal,
  }
}
