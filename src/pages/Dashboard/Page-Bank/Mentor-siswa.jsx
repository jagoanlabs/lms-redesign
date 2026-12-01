import React, { useState, useEffect } from 'react'
import { FiCreditCard, FiPlus } from 'react-icons/fi'
// framer-motion not used on this page
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { deleteBankAccount, updateBank as _updateBank, deleteBank } from '../../../utils/api/Bank'

// Components
import {
  BankStats,
  BankAccountList,
  AvailableBanksList,
  AddBankAccountModal,
  UpdateBankAccountModal,
  DeleteConfirmationModal,
  NotificationModal,
  AddBankModal,
  EditBankModal,
  DeleteBankModal,
} from './components'

// Hooks
import { useBankData, useBankForm, useBankUpdate, useModalNotifications } from './hooks'

// Utils
import {
  filterBankAccounts,
  getBankNames,
  copyAccountNumber,
} from './utils/bankUtils'

const BankPage = () => {
  const { isCollapsed } = useSidebar()
  // Ambil role dari localStorage
  const userRole = localStorage.getItem('role') || 'participant'
  const isAdmin = userRole === 'admin'
  
  // State modal tambah bank (untuk admin)
  const [showAddBankModal, setShowAddBankModal] = useState(false)
  // State modal edit bank (untuk admin)
  const [showEditBankModal, setShowEditBankModal] = useState(false)
  const [selectedBankForEdit, setSelectedBankForEdit] = useState(null)
  // State modal delete bank (untuk admin)
  const [showDeleteBankModal, setShowDeleteBankModal] = useState(false)
  const [selectedBankForDelete, setSelectedBankForDelete] = useState(null)
  const [deleteBankLoading, setDeleteBankLoading] = useState(false)
  
  // State untuk search dan filter (untuk mentor/siswa)
  const [searchTerm, setSearchTerm] = useState('')
  const [filter, setFilter] = useState('all')
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [selectedAccountForDelete, setSelectedAccountForDelete] = useState(null)
  
  // State untuk search bank yang tersedia (untuk admin)
  const [bankSearchTerm, setBankSearchTerm] = useState('')

  // Custom hooks
  const { bankAccounts, banks, loading, loadData, refreshKey } = useBankData()
  const { notificationModal, showSuccess, showError } = useModalNotifications()
  
  // Wrapper functions untuk mengubah showToast menjadi modal system
  const showToastWrapper = (message, type) => {
    if (type === 'success') {
      showSuccess('Berhasil!', message.replace(/✅\s*/, ''))
    } else if (type === 'error') {
      showError('Gagal!', message.replace(/❌\s*/, ''))
    }
  }

  // Hooks untuk mentor/siswa (selalu dipanggil, tapi hanya digunakan jika bukan admin)
  const bankFormHook = useBankForm(loadData, showToastWrapper)
  const bankUpdateHook = useBankUpdate(loadData, showToastWrapper, banks)

  // Destructure hooks
  const {
    showAddModal,
    setShowAddModal,
    formData,
    formErrors,
    isSubmitting,
    handleInputChange,
    handleSubmitForm,
    handleCloseModal,
  } = bankFormHook

  const {
    showUpdateModal,
    selectedAccount,
    formData: updateFormData,
    formErrors: updateFormErrors,
    isSubmitting: isUpdating,
    handleInputChange: handleUpdateInputChange,
    handleSubmitForm: handleUpdateSubmitForm,
    handleCloseModal: handleUpdateCloseModal,
    handleOpenUpdateModal,
  } = bankUpdateHook

  // Filter dan utility functions (hanya untuk mentor/siswa)
  const filteredAccounts = !isAdmin ? filterBankAccounts(bankAccounts, searchTerm, filter) : []
  const bankNames = !isAdmin ? getBankNames(bankAccounts) : []

  // JavaScript untuk menyembunyikan header di mobile ketika sidebar terbuka
  useEffect(() => {
    const header = document.querySelector('header')
    if (!header) return

    // Tambahkan CSS untuk header responsive
    header.style.transition = 'all 0.3s ease'

    const checkSidebarState = () => {
      // Cari sidebar mobile yang terbuka berdasarkan z-index tinggi
      const mobileSidebar = document.querySelector('aside[style*="z-index: 70"], aside[style*="z-index: 80"], aside.z-\\[70\\], aside.z-\\[80\\]')
      
      if (mobileSidebar && window.innerWidth <= 767) {
        // Sembunyikan header di mobile
        header.style.transform = 'translateX(-100%)'
        header.style.opacity = '0'
        header.style.pointerEvents = 'none'
      } else {
        // Tampilkan header kembali
        header.style.transform = 'translateX(0)'
        header.style.opacity = '1'
        header.style.pointerEvents = 'auto'
      }
    }

    // Check setiap 200ms untuk performa yang lebih baik
    const interval = setInterval(checkSidebarState, 200)
    
    // Check sekali saat mount
    checkSidebarState()
    
    // Tambahkan event listener untuk resize window
    const handleResize = () => {
      checkSidebarState()
    }
    window.addEventListener('resize', handleResize)
    
    return () => {
      clearInterval(interval)
      window.removeEventListener('resize', handleResize)
    }
  }, [])

  // Handle copy account number (hanya untuk mentor/siswa)
  const handleCopyAccount = (accountNumber) => {
    if (isAdmin) return
    copyAccountNumber(accountNumber)
    showSuccess(
      'Berhasil!',
      `Nomor rekening ${accountNumber} telah disalin ke clipboard!`
    )
  }

  // Handle delete account (hanya untuk mentor/siswa)
  const handleDeleteAccount = async () => {
    if (isAdmin || !selectedAccountForDelete) return

    try {
      await deleteBankAccount(selectedAccountForDelete.id)
      await loadData() // Reload data
      setShowDeleteModal(false)
      setSelectedAccountForDelete(null)

      // Notifikasi sukses yang user-friendly
      showSuccess(
        'Berhasil!',
        `Akun bank ${selectedAccountForDelete.bank_name} telah berhasil dihapus.`
      )
    } catch (error) {

      // Notifikasi error yang user-friendly
      showError(
        'Gagal Menghapus',
        `Maaf, gagal menghapus akun bank ${selectedAccountForDelete.bank_name}. ${error.message}`
      )
    }
  }

  // Handle delete modal (hanya untuk mentor/siswa)
  const handleDeleteModal = (account) => {
    if (isAdmin) return
    setSelectedAccountForDelete(account)
    setShowDeleteModal(true)
  }

  const handleCancelDelete = () => {
    if (isAdmin) return
    setShowDeleteModal(false)
    setSelectedAccountForDelete(null)
  }

  // Handle tambah akun bank untuk mentor/participant
  const handleAddBankAccount = () => {
    setShowAddModal(true)
  }

  // Handle edit bank untuk admin
  const handleEditBank = (bank) => {
    setSelectedBankForEdit(bank)
    setShowEditBankModal(true)
  }

  // Handle delete bank untuk admin
  const handleDeleteBank = (bank) => {
    setSelectedBankForDelete(bank)
    setShowDeleteBankModal(true)
  }

  // Handle confirm delete bank
  const handleConfirmDeleteBank = async () => {
    if (!selectedBankForDelete) return

    setDeleteBankLoading(true)
    try {
      await deleteBank(selectedBankForDelete.id)
      await loadData()
      setShowDeleteBankModal(false)
      setSelectedBankForDelete(null)
      showSuccess('Berhasil!', `Bank "${selectedBankForDelete.name}" berhasil dihapus`)
    } catch (error) {
      showError('Gagal!', `Gagal menghapus bank: ${error.message}`)
    } finally {
      setDeleteBankLoading(false)
    }
  }

  // Handle bank updated
  const handleBankUpdated = async () => {
    await loadData()
    showSuccess('Berhasil!', 'Bank berhasil diperbarui')
  }


  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">
            {/* Header Section with Stats Cards Skeleton - Mobile First Design */}
            <div className="mb-6 sm:mb-8">
              {/* Mobile Skeleton */}
              <div className="block sm:hidden">
                <div className="bg-white rounded-md p-3 sm:p-4 border border-gray-200 animate-pulse">
                  {/* Mobile Stats Cards Skeleton */}
                  <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
                    <div className="bg-gray-50 rounded-md p-2.5 sm:p-3 text-center">
                      <div className="h-5 sm:h-6 w-6 sm:w-8 bg-gray-300 rounded mx-auto mb-1 sm:mb-2"></div>
                      <div className="h-3 w-12 sm:w-16 bg-gray-200 rounded mx-auto"></div>
                    </div>
                    <div className="bg-gray-50 rounded-md p-2.5 sm:p-3 text-center">
                      <div className="h-5 sm:h-6 w-6 sm:w-8 bg-gray-300 rounded mx-auto mb-1 sm:mb-2"></div>
                      <div className="h-3 w-10 sm:w-12 bg-gray-200 rounded mx-auto"></div>
                    </div>
                  </div>
                  
                  {/* Button skeleton */}
                  <div className="h-8 sm:h-10 w-full bg-gray-300 rounded-md"></div>
                </div>
              </div>

              {/* Desktop Skeleton */}
              <div className="hidden sm:block">
                <div className="bg-white rounded-md p-6 border border-gray-200 animate-pulse">
                  {/* Header Skeleton - Desktop */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex-1 min-w-0">
                      <div className="h-6 w-48 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 w-64 bg-gray-200 rounded"></div>
                    </div>
                    <div className="h-10 w-32 bg-gray-300 rounded-md"></div>
                  </div>

                  {/* Stats Cards Skeleton - Desktop */}
                  <div className="grid grid-cols-3 gap-4">
                    {[...Array(3)].map((_, idx) => (
                      <div key={idx} className="bg-gray-50 rounded-md p-4 text-center">
                        <div className="h-8 w-12 bg-gray-300 rounded mx-auto mb-2"></div>
                        <div className="h-4 w-24 bg-gray-200 rounded mx-auto"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Bank Account List Skeleton - Mobile Responsive */}
            <div className="bg-white rounded-md border border-gray-200 p-3 sm:p-4 md:p-6 animate-pulse">
              {/* Search and Filter Skeleton - Mobile Responsive */}
              <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 md:gap-4 mb-3 sm:mb-4 md:mb-6">
                <div className="flex-1">
                  <div className="h-3 w-12 sm:w-16 bg-gray-300 rounded mb-1 sm:mb-2"></div>
                  <div className="h-8 sm:h-9 md:h-10 w-full bg-gray-200 rounded-md"></div>
                </div>
                <div className="flex-1">
                  <div className="h-3 w-16 sm:w-20 bg-gray-300 rounded mb-1 sm:mb-2"></div>
                  <div className="h-8 sm:h-9 md:h-10 w-full bg-gray-200 rounded-md"></div>
                </div>
              </div>

              {/* Table Skeleton - Mobile Responsive */}
              <div className="overflow-x-auto -mx-3 sm:mx-0">
                <div className="min-w-full inline-block align-middle">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                          <div className="h-3 w-4 bg-gray-300 rounded"></div>
                        </th>
                        <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                          <div className="h-3 w-8 bg-gray-300 rounded"></div>
                        </th>
                        <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                          <div className="h-3 w-12 bg-gray-300 rounded"></div>
                        </th>
                        <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                          <div className="h-3 w-16 bg-gray-300 rounded"></div>
                        </th>
                        <th className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                          <div className="h-3 w-8 bg-gray-300 rounded"></div>
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {[...Array(3)].map((_, idx) => (
                        <tr key={idx}>
                          <td className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                            <div className="h-3 w-4 bg-gray-200 rounded"></div>
                          </td>
                          <td className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                            <div className="h-3 w-16 bg-gray-200 rounded"></div>
                          </td>
                          <td className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                            <div className="h-3 w-20 bg-gray-200 rounded"></div>
                          </td>
                          <td className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                            <div className="h-3 w-24 bg-gray-200 rounded"></div>
                          </td>
                          <td className="px-3 sm:px-4 md:px-6 py-2 sm:py-3">
                            <div className="flex gap-1">
                              <div className="h-4 w-4 bg-gray-200 rounded"></div>
                              <div className="h-4 w-4 bg-gray-200 rounded"></div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="flex-1 p-3 sm:p-4 md:p-6 lg:p-8">
          {/* Header Section with Stats Cards - Mobile First Design */}
          <div className="mb-6 sm:mb-8">
            {/* Mobile Header - Layout seperti gambar kedua */}
            <div className="block sm:hidden">
              <div className="bg-white rounded-md p-3 sm:p-4 border border-gray-200">
                {/* Stats Cards - Mobile Layout seperti gambar kedua */}
                <div className="grid grid-cols-2 gap-2 sm:gap-3 mb-3 sm:mb-4">
                  {/* Total Bank Account */}
                  <div className="bg-gray-50 rounded-md p-2.5 sm:p-3 text-center border border-gray-200">
                    <div className="text-lg sm:text-xl font-bold text-gray-900">
                      {bankAccounts.length}
                    </div>
                    <div className="text-xs text-gray-600">
                      Total Bank Account
                    </div>
                  </div>

                  {/* Bank Tersedia */}
                  <div className="bg-gray-50 rounded-md p-2.5 sm:p-3 text-center border border-gray-200">
                    <div className="text-lg sm:text-xl font-bold text-gray-900">
                      {banks.length}
                    </div>
                    <div className="text-xs text-gray-600">
                      Bank Tersedia
                    </div>
                  </div>
                </div>

                {/* Akun Utama card dihilangkan sesuai permintaan */}

                {/* Action Buttons - Mobile (sync removed) */}
                <div className="mt-3 sm:mt-4 space-y-2">
                  {/* Add Button - Mobile */}
                  {isAdmin ? (
                    <button
                      onClick={() => setShowAddBankModal(true)}
                      className="w-full bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium"
                    >
                      <FiPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                      Tambah Bank
                    </button>
                  ) : (
                    <button
                      onClick={handleAddBankAccount}
                      className="w-full bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 sm:py-2.5 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium"
                    >
                      <FiPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                      Tambah Akun Bank
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Desktop Header - Layout original */}
            <div className="hidden sm:block">
              <div className="bg-white rounded-md p-6 border border-gray-200">
                {/* Header - Desktop */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-xl font-semibold text-gray-900">
                      Account Management
                    </h1>
                    <p className="text-sm text-gray-600">
                      Kelola bank Anda dengan mudah dan aman
                    </p>
                  </div>

                  {/* Action Buttons - Desktop (sync removed) */}
                  <div className="flex items-center gap-3">
                    {/* Add Button */}
                    {isAdmin ? (
                      <button
                        onClick={() => setShowAddBankModal(true)}
                        className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors text-sm font-medium"
                      >
                        <FiPlus className="w-4 h-4" />
                        Tambah Bank
                      </button>
                    ) : (
                      <button
                        onClick={handleAddBankAccount}
                        className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors text-sm font-medium"
                      >
                        <FiPlus className="w-4 h-4" />
                        Tambah Akun Bank
                      </button>
                    )}
                  </div>
                </div>

                {/* Stats Cards - Desktop */}
                <div className="grid grid-cols-2 gap-4">
                  {/* Total Bank Account */}
                  <div className="bg-gray-50 rounded-md p-4 text-center border border-gray-200">
                    <div className="text-2xl font-bold text-gray-900">
                      {bankAccounts.length}
                    </div>
                    <div className="text-sm text-gray-600">
                      Total Bank Account
                    </div>
                  </div>

                  {/* Bank Tersedia */}
                  <div className="bg-gray-50 rounded-md p-4 text-center border border-gray-200">
                    <div className="text-2xl font-bold text-gray-900">
                      {banks.length}
                    </div>
                    <div className="text-sm text-gray-600">
                      Bank Tersedia
                    </div>
                  </div>

                  {/* Akun Utama card dihilangkan di desktop */}
                </div>
              </div>
            </div>
          </div>

          {/* Main Content - Conditional Rendering Based on Role */}
          {isAdmin ? (
            // Admin: Tampilkan daftar bank yang tersedia
            <AvailableBanksList
              banks={banks}
              searchTerm={bankSearchTerm}
              setSearchTerm={setBankSearchTerm}
              onEditBank={handleEditBank}
              onDeleteBank={handleDeleteBank}
            />
          ) : (
            // Mentor & Siswa: Tampilkan daftar akun bank yang dimiliki
            <BankAccountList
              key={refreshKey} // Force re-render when data changes
              filteredAccounts={filteredAccounts}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              filter={filter}
              setFilter={setFilter}
              bankNames={bankNames}
              onCopyAccount={handleCopyAccount}
              onDeleteAccount={handleDeleteModal}
              onEditAccount={handleOpenUpdateModal}
            />
          )}
        </div>
      </div>

      {/* Modals */}
      {/* Modal Tambah Bank (hanya untuk admin) */}
      {isAdmin && (
        <>
          <AddBankModal
            show={showAddBankModal}
            onClose={() => setShowAddBankModal(false)}
            onBankAdded={loadData}
          />
          
          <EditBankModal
            show={showEditBankModal}
            onClose={() => {
              setShowEditBankModal(false)
              setSelectedBankForEdit(null)
            }}
            onBankUpdated={handleBankUpdated}
            selectedBank={selectedBankForEdit}
          />
          
          <DeleteBankModal
            show={showDeleteBankModal}
            onClose={() => {
              setShowDeleteBankModal(false)
              setSelectedBankForDelete(null)
            }}
            onConfirm={handleConfirmDeleteBank}
            selectedBank={selectedBankForDelete}
            loading={deleteBankLoading}
          />
        </>
      )}
      
      {/* Modal Tambah Akun Bank (hanya untuk mentor/siswa) */}
      {!isAdmin && (
        <>
          <AddBankAccountModal
            showAddModal={showAddModal}
            formData={formData}
            formErrors={formErrors}
            isSubmitting={isSubmitting}
            banks={banks}
            handleInputChange={handleInputChange}
            handleSubmitForm={handleSubmitForm}
            handleCloseModal={handleCloseModal}
          />

          <UpdateBankAccountModal
            showUpdateModal={showUpdateModal}
            selectedAccount={selectedAccount}
            formData={updateFormData}
            formErrors={updateFormErrors}
            isSubmitting={isUpdating}
            banks={banks}
            handleInputChange={handleUpdateInputChange}
            handleSubmitForm={handleUpdateSubmitForm}
            handleCloseModal={handleUpdateCloseModal}
          />

          <DeleteConfirmationModal
            showDeleteModal={showDeleteModal}
            selectedAccount={selectedAccountForDelete}
            onCancel={handleCancelDelete}
            onConfirm={handleDeleteAccount}
          />
        </>
      )}

      {/* Notification Modal */}
      <NotificationModal
        isOpen={notificationModal.isOpen}
        onOk={notificationModal.onOk}
        title={notificationModal.title}
        message={notificationModal.message}
        type={notificationModal.type}
      />
    </div>
  )
}

export default BankPage