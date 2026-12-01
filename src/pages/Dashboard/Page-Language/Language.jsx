import React from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { useLanguage } from './hooks/useLanguage'
import {
  LanguageHeader,
  AddLanguageModal,
  LoadingSkeleton,
  ErrorState,
  EmptyState,
  LanguagesList,
  NotificationModal,
  ConfirmModal,
} from './components'

const Language = () => {
  const { isCollapsed } = useSidebar()
  const {
    // State
    languages,
    loading,
    error,
    successMsg,
    newLang,
    editId,
    editName,
    saving,
    deleting,
    isAdmin,
    showAddModal,
    confirmModal,

    // Setters
    setNewLang,
    setEditName,
    setShowAddModal,

    // Handlers
    fetchLanguages,
    handleAdd,
    handleEdit,
    handleEditSave,
    handleDelete,
    closeConfirmModal,
    handleConfirmDelete,
    cancelEdit,
  } = useLanguage()

  // State untuk NotificationModal
  const [showNotificationModal, setShowNotificationModal] = React.useState(false)
  const [notificationData, setNotificationData] = React.useState({
    title: '',
    message: '',
    type: 'success'
  })

  // Handle success/error messages dengan modal
  React.useEffect(() => {
    if (successMsg) {
      setNotificationData({
        title: 'Berhasil!',
        message: successMsg,
        type: 'success'
      })
      setShowNotificationModal(true)
    }
  }, [successMsg])

  React.useEffect(() => {
    if (error) {
      setNotificationData({
        title: 'Terjadi Kesalahan',
        message: error,
        type: 'error'
      })
      setShowNotificationModal(true)
    }
  }, [error])

  const handleNotificationClose = () => {
    setShowNotificationModal(false)
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {/* Header Section */}
            <LanguageHeader 
              isAdmin={isAdmin}
              onAddClick={() => setShowAddModal(true)}
            />

            {/* Languages Content */}
            {loading ? (
              <LoadingSkeleton />
            ) : error ? (
              <ErrorState error={error} fetchLanguages={fetchLanguages} />
            ) : languages.length === 0 ? (
              <EmptyState />
            ) : (
              <LanguagesList
                languages={languages}
                editId={editId}
                editName={editName}
                setEditName={setEditName}
                saving={saving}
                deleting={deleting}
                isAdmin={isAdmin}
                handleEdit={handleEdit}
                handleEditSave={handleEditSave}
                handleDelete={handleDelete}
                cancelEdit={cancelEdit}
              />
            )}
          </div>
        </div>
      </div>

      {/* Add Language Modal */}
      <AddLanguageModal
        showModal={showAddModal}
        onClose={() => {
          setShowAddModal(false)
          setNewLang('')
        }}
        newLang={newLang}
        setNewLang={setNewLang}
        saving={saving}
        handleAdd={handleAdd}
      />

      {/* Confirm Modal */}
      <ConfirmModal
        confirmModal={confirmModal}
        closeConfirmModal={closeConfirmModal}
        handleConfirmDelete={handleConfirmDelete}
      />

      {/* Notification Modal */}
      <NotificationModal
        isOpen={showNotificationModal}
        onOk={handleNotificationClose}
        title={notificationData.title}
        message={notificationData.message}
        type={notificationData.type}
        autoHide={notificationData.type === 'success'}
        autoHideDelay={1500}
      />
    </div>
  )
}

export default Language
