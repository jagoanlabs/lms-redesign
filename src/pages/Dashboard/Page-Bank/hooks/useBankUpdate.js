import { useState } from 'react'
import {
  updateBankAccount,
  getAllBankAccounts,
} from '../../../../utils/api/Bank'
function useBankUpdate(loadData, showToast, banks = []) {
  const [showUpdateModal, setShowUpdateModal] = useState(false)
  const [selectedAccount, setSelectedAccount] = useState(null)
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
      await updateBankAccount(selectedAccount.id, formData)

      // Reset form dan close modal
      setFormData({
        bank_id: '',
        account_number: '',
        account_name: '',
      })
      setFormErrors({})
      setShowUpdateModal(false)
      setSelectedAccount(null)

      // Reload data dengan delay dan retry untuk memastikan backend sudah selesai update
      let retryCount = 0
      const maxRetries = 3

      const reloadWithRetry = async () => {
        try {
          await loadData()
          // Cek apakah data sudah ter-update
          const updatedData = await getAllBankAccounts()
          const updatedAccount = updatedData?.data?.find(
            (acc) => acc.id === selectedAccount.id,
          )

          if (
            updatedAccount &&
            updatedAccount.account_name === formData.account_name
          ) {
            return
          } else {
            if (retryCount < maxRetries) {
              retryCount++
              setTimeout(reloadWithRetry, 1000) // Retry after 1 second
            }
          }
        } catch {
          // Error during retry
        }
      }

      await reloadWithRetry()

      // Notifikasi sukses yang user-friendly
      showToast(`✅ Berhasil! Akun bank telah berhasil diupdate.`, 'success')
    } catch (error) {

      // Notifikasi error yang user-friendly
      showToast(
        `❌ Maaf, gagal mengupdate akun bank. ${error.message}`,
        'error',
      )
    } finally {
      setIsSubmitting(false)
    }
  }

  // Reset form when modal closes
  const handleCloseModal = () => {
    setShowUpdateModal(false)
    setSelectedAccount(null)
    setFormData({
      bank_id: '',
      account_number: '',
      account_name: '',
    })
    setFormErrors({})
  }

  // Open update modal
  const handleOpenUpdateModal = (account) => {
    setSelectedAccount(account)

    // Pre-fill form dengan data yang ada
    // Prefer id from account, fallback to mapping by bank_name using banks list
    let bankId = account.bank_id || account.bank?.id || ''
    if (!bankId && account.bank_name && Array.isArray(banks)) {
      const normalize = (s) => String(s).toLowerCase().replace(/\s+/g, ' ').trim()
      const target = normalize(account.bank_name)
      const matched = banks.find((b) => normalize(b.name) === target)
      if (matched) {
        bankId = matched.id
      } else {
        // No match found
      }
    }
    const prefillData = {
      bank_id: bankId ? String(bankId) : '', // Ensure bank_id is a string
      account_number: account.account_number || '',
      account_name: account.account_name || '',
    }
    
    
    setFormData(prefillData)
    setShowUpdateModal(true)
  }

  return {
    showUpdateModal,
    selectedAccount,
    formData,
    formErrors,
    isSubmitting,
    handleInputChange,
    handleSubmitForm,
    handleCloseModal,
    handleOpenUpdateModal,
  }
}

export { useBankUpdate }
