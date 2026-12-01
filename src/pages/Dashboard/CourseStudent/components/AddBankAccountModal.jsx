import React, { useState, useRef, useEffect } from 'react'
import { FiCreditCard, FiX, FiPlus, FiSearch } from 'react-icons/fi'
import { toast } from 'react-toastify'
import { createBankAccount } from '../../../../utils/api/Bank'

const AddBankAccountModal = ({
  show,
  onClose,
  onBankAccountAdded,
  banks = []
}) => {
  const [formData, setFormData] = useState({
    bank_id: '',
    account_number: '',
    account_name: '',
  })
  const [formErrors, setFormErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [isDropdownOpen, setIsDropdownOpen] = useState(false)
  const [selectedBankName, setSelectedBankName] = useState('')
  const dropdownRef = useRef(null)
  const searchInputRef = useRef(null)

  // Filter banks based on search query
  const filteredBanks = banks.filter(bank =>
    bank.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  // Get selected bank name when formData.bank_id changes
  useEffect(() => {
    if (formData.bank_id) {
      const selectedBank = banks.find(bank => bank.id === formData.bank_id)
      if (selectedBank) {
        setSelectedBankName(selectedBank.name)
        setSearchQuery('')
      }
    } else {
      setSelectedBankName('')
      setSearchQuery('')
    }
  }, [formData.bank_id, banks])

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false)
        if (!formData.bank_id) {
          setSearchQuery('')
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [formData.bank_id])

  const handleBankSelect = (bank) => {
    setFormData(prev => ({ ...prev, bank_id: bank.id }))
    setSelectedBankName(bank.name)
    setSearchQuery('')
    setIsDropdownOpen(false)
    // Clear error
    if (formErrors.bank_id) {
      setFormErrors(prev => ({ ...prev, bank_id: '' }))
    }
  }

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value)
    setIsDropdownOpen(true)
    if (!e.target.value && formData.bank_id) {
      setFormData(prev => ({ ...prev, bank_id: '' }))
      setSelectedBankName('')
    }
  }

  const handleSearchFocus = () => {
    setIsDropdownOpen(true)
  }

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
      
      // Call real API
      const response = await createBankAccount(formData)
      
      // Extract bank account data from response
      const bankAccountData = response?.data || response
      
      // Transform data untuk konsistensi dengan Page-Bank
      const bankAccount = {
        id: bankAccountData.id || bankAccountData.bank_account_id,
        bank_id: bankAccountData.bank_id || formData.bank_id,
        bank_name: banks.find(bank => bank.id === formData.bank_id)?.name || bankAccountData.bank_name || 'Bank',
        bank_code: banks.find(bank => bank.id === formData.bank_id)?.code || bankAccountData.bank_code || 'BANK',
        account_number: bankAccountData.account_number || formData.account_number,
        account_name: bankAccountData.account_name || formData.account_name,
        account_type: 'participant',
        user_id: bankAccountData.user_id || localStorage.getItem('user_id') || localStorage.getItem('id') || 'current_user',
        created_at: bankAccountData.created_at || new Date().toISOString(),
        updated_at: bankAccountData.updated_at || new Date().toISOString()
      }
      
      // Dispatch custom event untuk notifikasi ke Page-Bank
      const bankAccountAddedEvent = new CustomEvent('bankAccountAdded', {
        detail: { bankAccount: bankAccount }
      })
      window.dispatchEvent(bankAccountAddedEvent)

      // Reset form dan close modal
      setFormData({
        bank_id: '',
        account_number: '',
        account_name: '',
      })
      setFormErrors({})
      onClose()

      // Callback untuk menambahkan bank account ke parent
      onBankAccountAdded && onBankAccountAdded(bankAccount)

      // Notifikasi sukses
      toast.success('✅ Bank account berhasil ditambahkan!', {
        position: 'top-right',
        autoClose: 3000,
      })
      
    } catch (error) {
      
      // Handle different error types
      let errorMessage = 'Gagal menambahkan bank account. Silakan coba lagi.'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      toast.error(`❌ ${errorMessage}`, {
        position: 'top-right',
        autoClose: 3000,
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Reset form when modal closes
  const handleCloseModal = () => {
    setFormData({
      bank_id: '',
      account_number: '',
      account_name: '',
    })
    setFormErrors({})
    onClose()
  }

  if (!show) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-md sm:rounded-lg shadow-2xl w-full max-w-sm sm:max-w-md lg:max-w-lg max-h-[95vh] sm:max-h-[90vh] overflow-y-auto mx-2">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 lg:p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 sm:space-x-4 flex-1 min-w-0">
            <div className="p-2 sm:p-3 bg-pink-100 rounded-md sm:rounded-md flex-shrink-0">
              <FiCreditCard className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800 truncate">
                Tambah Bank Account
              </h3>
              <p className="text-sm sm:text-base text-gray-600 truncate">
                Tambahkan rekening bank untuk pembayaran
              </p>
            </div>
          </div>
          <button
            onClick={handleCloseModal}
            className="p-2 sm:p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md sm:rounded-md transition-all duration-200 flex-shrink-0 ml-2 sm:ml-3"
          >
            <FiX className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <form
          onSubmit={handleSubmitForm}
          className="p-4 sm:p-5 lg:p-6 space-y-4 sm:space-y-5 lg:space-y-6"
        >
          {/* Bank Selection with Search */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Pilih Bank <span className="text-red-500">*</span>
            </label>
            <div className="relative" ref={dropdownRef}>
              {/* Search Input */}
              <div className="relative">
                <FiSearch className="absolute left-3 sm:left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4 sm:w-5 sm:h-5 pointer-events-none z-10" />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={selectedBankName || searchQuery}
                  onChange={handleSearchChange}
                  onFocus={handleSearchFocus}
                  placeholder="Cari bank..."
                  className={`w-full pl-10 sm:pl-12 pr-10 py-3 sm:py-4 border-2 rounded-md sm:rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white ${
                    formErrors.bank_id ? 'border-red-300' : 'border-gray-200'
                  }`}
                />
                <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              {/* Dropdown List */}
              {isDropdownOpen && (
                <div className="absolute z-50 w-full mt-2 bg-white border-2 border-gray-200 rounded-md shadow-lg max-h-60 overflow-y-auto">
                  {filteredBanks.length > 0 ? (
                    filteredBanks.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        onClick={() => handleBankSelect(bank)}
                        className={`w-full text-left px-4 py-3 hover:bg-pink-50 transition-colors duration-150 ${
                          formData.bank_id === bank.id ? 'bg-pink-100 text-pink-700 font-medium' : 'text-gray-700'
                        }`}
                      >
                        {bank.name}
                      </button>
                    ))
                  ) : (
                    <div className="px-4 py-3 text-gray-500 text-center">
                      Tidak ada bank yang ditemukan
                    </div>
                  )}
                </div>
              )}
            </div>
            {formErrors.bank_id && (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.bank_id}
              </p>
            )}
          </div>

          {/* Account Number */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Nomor Rekening <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="account_number"
              value={formData.account_number}
              onChange={handleInputChange}
              placeholder="Masukkan nomor rekening (hanya angka)"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={16}
              className={`w-full px-4 sm:px-5 py-3 sm:py-4 border-2 rounded-md sm:rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white ${
                formErrors.account_number
                  ? 'border-red-300'
                  : formData.account_number.length >= 10 &&
                      formData.account_number.length <= 16
                    ? 'border-green-300'
                    : 'border-gray-200'
              }`}
            />
            {formErrors.account_number ? (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.account_number}
              </p>
            ) : (
              <p className="mt-2 text-xs sm:text-sm text-gray-500">
                Panjang nomor rekening: {formData.account_number.length}/16
              </p>
            )}
          </div>

          {/* Account Name */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2 sm:mb-3">
              Nama Pemilik Rekening <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              name="account_name"
              value={formData.account_name}
              onChange={handleInputChange}
              placeholder="Masukkan nama pemilik rekening"
              maxLength={50}
              className={`w-full px-4 sm:px-5 py-3 sm:py-4 border-2 rounded-md sm:rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white ${
                formErrors.account_name ? 'border-red-300' : 'border-gray-200'
              }`}
            />
            {formErrors.account_name && (
              <p className="mt-2 text-sm text-red-600">
                {formErrors.account_name}
              </p>
            )}
          </div>

          {/* Submit Button */}
          <div className="pt-2 sm:pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className={`w-full py-3 sm:py-4 px-6 sm:px-8 rounded-md sm:rounded-md font-semibold text-sm sm:text-base transition-all duration-200 ${
                isSubmitting
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-pink-600 hover:bg-pink-700 hover:scale-105 active:scale-95'
              } text-white shadow-lg hover:shadow-xl`}
            >
              {isSubmitting ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 sm:h-5 sm:w-5 border-b-2 border-white"></div>
                  <span>Menambahkan...</span>
                </div>
              ) : (
                <div className="flex items-center justify-center space-x-2">
                  <FiPlus className="w-4 h-4 sm:w-5 sm:h-5" />
                  <span>Tambah Bank Account</span>
                </div>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default AddBankAccountModal
