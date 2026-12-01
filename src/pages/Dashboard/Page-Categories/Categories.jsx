import React from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { useCategories } from './hooks/useCategories'
import {
  CategoriesHeader,
  NotificationModal,
  LoadingSkeleton,
  EmptyState,
  CategoriesList,
  ConfirmModal,
  EditModal,
  AddModal,
} from './components'

const Categories = () => {
  const { isCollapsed } = useSidebar()
  const {
    // State
    categories,
    loading,
    error,
    successMsg,
    searchTerm,
    showAdd,
    showEdit,
    editId,
    editName,
    editLoading,
    editError,
    addNames,
    addError,
    addLoading,
    deleteLoading,
    deleteError,
    selectedIds,
    confirmModal,
    filteredCategories,
    isAllSelected,

    // Setters
    setSearchTerm,
    setShowAdd,
    setEditName,

    // Handlers
    toggleSelectAll,
    toggleSelectOne,
    handleAddNameChange,
    handleAddNameRemove,
    handleAddNameAdd,
    handleAddDragEnd,
    addCategory,
    handleEdit,
    handleEditSubmit,
    closeEditModal,
    openConfirmModal,
    closeConfirmModal,
    handleConfirmDelete,
    handleDragStart,
    handleDragEnter,
    handleDragEnd,
    closeAddModal,
  } = useCategories()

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
    <>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            {/* Header Section */}
            <CategoriesHeader
              categories={categories}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setShowAdd={setShowAdd}
              editId={editId}
            />

            {/* Status Messages - Replaced with NotificationModal */}

            {/* Categories Content */}
            {loading ? (
              <LoadingSkeleton />
            ) : filteredCategories.length === 0 ? (
              <EmptyState
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                setShowAdd={setShowAdd}
              />
            ) : (
              <CategoriesList
                filteredCategories={filteredCategories}
                selectedIds={selectedIds}
                isAllSelected={isAllSelected}
                toggleSelectAll={toggleSelectAll}
                toggleSelectOne={toggleSelectOne}
                openConfirmModal={openConfirmModal}
                categories={categories}
                handleEdit={handleEdit}
                deleteLoading={deleteLoading}
                editLoading={editLoading}
                showAdd={showAdd}
                handleDragStart={handleDragStart}
                handleDragEnter={handleDragEnter}
                handleDragEnd={handleDragEnd}
                deleteError={deleteError}
              />
            )}

            {/* Modals */}
            <ConfirmModal
              confirmModal={confirmModal}
              closeConfirmModal={closeConfirmModal}
              handleConfirmDelete={handleConfirmDelete}
            />

            <EditModal
              showEdit={showEdit}
              editName={editName}
              setEditName={setEditName}
              editError={editError}
              editLoading={editLoading}
              handleEditSubmit={handleEditSubmit}
              closeEditModal={closeEditModal}
            />

            <AddModal
              showAdd={showAdd}
              addNames={addNames}
              handleAddNameChange={handleAddNameChange}
              handleAddNameRemove={handleAddNameRemove}
              handleAddNameAdd={handleAddNameAdd}
              handleAddDragEnd={handleAddDragEnd}
              addCategory={addCategory}
              addLoading={addLoading}
              addError={addError}
              closeAddModal={closeAddModal}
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
        </div>
      </div>
    </>
  )
}

export default Categories
