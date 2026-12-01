import React from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { useSubcategories } from './hooks/useSubcategories'
import {
  SubcategoriesHeader,
  StatusMessages,
  NotificationModal,
  LoadingSkeleton,
  EmptyState,
  SubcategoriesList,
  ConfirmModal,
  EditModal,
  AddModal,
} from './components'

const Subcategories = () => {
  const { isCollapsed } = useSidebar()
  const {
    // State
    subcategories,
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
    addCategories,
    addCategoryId,
    addError,
    addLoading,
    deleteLoading,
    selectedIds,
    confirmModal,
    filteredSubcategories,
    isAllSelected,
    selectedCategoryId,
    categories,

    // Setters
    setSearchTerm,
    setShowAdd,
    setEditName,
    setAddCategoryId,

    // Handlers
    handleCategoryFilterChange,
    toggleSelectAll,
    toggleSelectOne,
    handleAddNameChange,
    handleAddNameRemove,
    handleAddNameAdd,
    addSubcat,
    handleEdit,
    handleEditSubmit,
    closeEditModal,
    handleDelete,
    openConfirmModal,
    closeConfirmModal,
    handleConfirmDelete,
    closeAddModal,
  } = useSubcategories()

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
            <SubcategoriesHeader
              subcategories={subcategories}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              setShowAdd={setShowAdd}
              editId={editId}
              selectedCategoryId={selectedCategoryId}
              categories={categories}
              handleCategoryFilterChange={handleCategoryFilterChange}
            />

            {/* Status Messages - Replaced with NotificationModal */}

            {/* Subcategories Content */}
            {loading ? (
              <LoadingSkeleton />
            ) : filteredSubcategories.length === 0 ? (
              <EmptyState
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
                setShowAdd={setShowAdd}
              />
            ) : (
              <SubcategoriesList
                filteredSubcategories={filteredSubcategories}
                selectedIds={selectedIds}
                isAllSelected={isAllSelected}
                toggleSelectAll={toggleSelectAll}
                toggleSelectOne={toggleSelectOne}
                openConfirmModal={openConfirmModal}
                subcategories={subcategories}
                handleEdit={handleEdit}
                handleDelete={handleDelete}
                deleteLoading={deleteLoading}
                editLoading={editLoading}
                showAdd={showAdd}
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
              addCategories={addCategories}
              addCategoryId={addCategoryId}
              handleAddNameChange={handleAddNameChange}
              handleAddNameRemove={handleAddNameRemove}
              handleAddNameAdd={handleAddNameAdd}
              setAddCategoryId={setAddCategoryId}
              addSubcat={addSubcat}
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

export default Subcategories
