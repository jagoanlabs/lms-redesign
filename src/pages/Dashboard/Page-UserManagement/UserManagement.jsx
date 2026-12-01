import React from 'react'
import DashboardHeader from '../../../components/DashboardHeader'
import Sidebar from '../../../components/Sidebar'
import { useSidebar } from '../../../hooks/useSidebar'
import { useUserManagement } from './hooks/useUserManagement'
import {
  UserManagementHeader,
  StatusMessages,
  UserTable,
  MentorPendingTable,
  Pagination,
  BulkActions,
  CreateUserModal,
  EditModal,
  RoleModal,
  DeleteModal,
  UserDetailModal,
  UserConfirmationModal,
  UserNotificationModal,
} from './components'

const UserManagement = () => {
  const { isCollapsed } = useSidebar()
  const {
    // State
    users,
    loading,
    error,
    selectedIds,
    sortKey,
    sortDir,
    roleFilter,
    page,
    perPage,
    undoDelete,
    successMsg,
    
    // Create user state
    showCreate,
    createForm,
    createLoading,
    createError,
    
    // Edit user state
    showEdit,
    editForm,
    editLoading,
    editError,
    
    // Role state
    showRole,
    roleValue,
    roleLoading,
    roleError,
    
    // Delete state
    showDelete,
    deleteLoading,
    
    // Bulk operations state
    setSelectedIds,

    // User detail state
    showDetail,
    userDetail,
    detailLoading,
    detailError,

    // Modal states
    showConfirmModal,
    showNotificationModal,
    confirmModalData,
    notificationModalData,

    // Mentor pending state
    mentorsPending,
    pendingLoading,
    pendingError,
    activeTab,
    approveLoading,
    rejectLoading,

    // Setters
    setRoleFilter,
    setPage,
    setCreateForm,
    setEditForm,
    setRoleValue,
    setActiveTab,

    // Handlers
    toggleSelectOne,
    toggleSelectAll,
    
    // Detail handlers
    openDetail,
    closeDetail,
    
    // Create handlers
    openCreate,
    closeCreate,
    handleCreateSubmit,
    
    // Edit handlers
    openEdit,
    closeEdit,
    handleEditSubmit,
    
    // Role handlers
    openRole,
    closeRole,
    handleRoleSubmit,
    
    // Delete handlers
    openDelete,
    closeDelete,
    handleDelete,
    handleBulkDelete,
    handleUndoDelete,
    
    // Mentor pending handlers
    handleApproveMentor,
    handleRejectMentor,
    
    // Modal handlers
    handleConfirmAction,
    closeConfirmModal,
    closeNotificationModal,
    
    // Other handlers
    handleSearch,
    handleSort,
  } = useUserManagement()

  return (
    <>
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            {/* Header */}
            <UserManagementHeader
              roleFilter={roleFilter}
              setRoleFilter={setRoleFilter}
              handleSearch={handleSearch}
              openCreate={openCreate}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              mentorsPendingCount={mentorsPending?.length || 0}
            />

            {/* Status Messages */}
            <StatusMessages
              successMsg={successMsg}
              error={activeTab === 'pending' ? pendingError : error}
              undoDelete={undoDelete}
              handleUndoDelete={handleUndoDelete}
            />

            {/* Tab Content dengan Transisi */}
            <div className="relative min-h-[400px]">
              {/* User Table Tab */}
              <div
                className={`transition-all duration-300 ease-in-out ${
                  activeTab === 'users'
                    ? 'opacity-100 translate-x-0 pointer-events-auto'
                    : 'opacity-0 translate-x-4 pointer-events-none absolute inset-0'
                }`}
              >
                {/* User Table */}
                <UserTable
                  users={users}
                  loading={loading}
                  selectedIds={selectedIds}
                  sortKey={sortKey}
                  sortDir={sortDir}
                  page={page}
                  perPage={perPage}
                  toggleSelectAll={toggleSelectAll}
                  toggleSelectOne={toggleSelectOne}
                  openEdit={openEdit}
                  openRole={openRole}
                  openDelete={openDelete}
                  openDetail={openDetail}
                  handleSort={handleSort}
                />

                {/* Pagination */}
                <Pagination
                  page={page}
                  users={users}
                  perPage={perPage}
                  setPage={setPage}
                />

                {/* Bulk Actions */}
                <BulkActions
                  selectedIds={selectedIds}
                  handleBulkDelete={handleBulkDelete}
                  setSelectedIds={setSelectedIds}
                />
              </div>

              {/* Mentor Pending Tab */}
              <div
                className={`transition-all duration-300 ease-in-out ${
                  activeTab === 'pending'
                    ? 'opacity-100 translate-x-0 pointer-events-auto'
                    : 'opacity-0 -translate-x-4 pointer-events-none absolute inset-0'
                }`}
              >
                {/* Mentor Pending Table */}
                <MentorPendingTable
                  mentorsPending={mentorsPending}
                  loading={pendingLoading}
                  approveLoading={approveLoading}
                  rejectLoading={rejectLoading}
                  handleApproveMentor={handleApproveMentor}
                  handleRejectMentor={handleRejectMentor}
                  page={page}
                  perPage={perPage}
                />

                {/* Pagination */}
                <Pagination
                  page={page}
                  users={mentorsPending}
                  perPage={perPage}
                  setPage={setPage}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modals */}
      
      {/* User Detail Modal */}
      <UserDetailModal
        showDetail={showDetail}
        userDetail={userDetail}
        detailLoading={detailLoading}
        detailError={detailError}
        closeDetail={closeDetail}
      />

      {/* Create User Modal */}
      <CreateUserModal
        showCreate={showCreate}
        createForm={createForm}
        setCreateForm={setCreateForm}
        createLoading={createLoading}
        createError={createError}
        handleCreateSubmit={handleCreateSubmit}
        closeCreate={closeCreate}
      />

      {/* Edit Modal */}
      <EditModal
        showEdit={showEdit}
        editForm={editForm}
        setEditForm={setEditForm}
        editLoading={editLoading}
        editError={editError}
        handleEditSubmit={handleEditSubmit}
        closeEdit={closeEdit}
      />

      {/* Role Modal */}
      <RoleModal
        showRole={showRole}
        roleValue={roleValue}
        setRoleValue={setRoleValue}
        roleLoading={roleLoading}
        roleError={roleError}
        handleRoleSubmit={handleRoleSubmit}
        closeRole={closeRole}
      />

      {/* Delete Modal */}
      <DeleteModal
        showDelete={showDelete}
        deleteLoading={deleteLoading}
        handleDelete={handleDelete}
        closeDelete={closeDelete}
      />

      {/* Confirmation Modal */}
      <UserConfirmationModal
        isOpen={showConfirmModal}
        onClose={closeConfirmModal}
        onConfirm={handleConfirmAction}
        type={confirmModalData.type}
        user={confirmModalData.user}
        loading={deleteLoading}
      />

      {/* Notification Modal */}
      <UserNotificationModal
        isOpen={showNotificationModal}
        onClose={closeNotificationModal}
        title={notificationModalData.title}
        message={notificationModalData.message}
        type={notificationModalData.type}
        user={notificationModalData.user}
      />
    </>
  )
}

export default UserManagement