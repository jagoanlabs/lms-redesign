import React from 'react'
import SidebarResponsive from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { useEnrollment } from './hooks/useEnrollment'
import {
  EnrollmentHeader,
  LoadingState,
  ErrorState,
  EmptyState,
  PaymentList,
  ProofModal,
  EnrollmentConfirmationModal,
  EnrollmentNotificationModal,
  FilterControls,
  Pagination,
} from './components'

const Enrollment = () => {
  const { isCollapsed } = useSidebar()
  const {
    // State
    payments,
    filteredPayments,
    paginatedPayments,
    loading,
    error,
    showProofModal,
    selectedPaymentDetails,
    imageLoading,
    imageError,
    verifyingPayment,

    // Filter dan pagination state
    statusFilter,
    currentPage,
    totalPages,
    itemsPerPage,
    searchQuery,

    // Modal states
    showConfirmModal,
    showNotificationModal,
    confirmModalData,
    notificationModalData,

    // Handlers
    fetchPayments,
    applyFilter,
    handleSearchChange,
    handlePageChange,
    handleVerify,
    handleViewProof,
    handleCloseProofModal,
    getStatusBadge,
    handleConfirmAction,
    closeConfirmModal,
    closeNotificationModal,
  } = useEnrollment()

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <SidebarResponsive />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-4 sm:p-6 lg:p-8">
            <LoadingState />
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error && payments.length === 0) {
    return (
      <div className="flex h-screen bg-gray-50">
        <SidebarResponsive />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-4 sm:p-6 lg:p-8">
            <ErrorState error={error} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <SidebarResponsive />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-yellow-800">{error}</p>
            </div>
          )}

          {/* Header Section with Integrated Stats */}
          <EnrollmentHeader payments={payments} filteredPayments={filteredPayments} />

          {/* Filter Controls */}
          <FilterControls
            statusFilter={statusFilter}
            applyFilter={applyFilter}
            onRefresh={fetchPayments}
            totalCount={payments.length}
            filteredCount={filteredPayments.length}
            searchQuery={searchQuery}
            setSearchQuery={handleSearchChange}
          />

          {/* Payment Requests */}
          {filteredPayments.length === 0 ? (
            <EmptyState statusFilter={statusFilter} totalCount={payments.length} />
          ) : (
            <>
              <PaymentList
                payments={paginatedPayments}
                getStatusBadge={getStatusBadge}
                handleVerify={handleVerify}
                verifyingPayment={verifyingPayment}
                handleViewProof={handleViewProof}
              />
              
              {/* Pagination */}
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                onPageChange={handlePageChange}
                totalItems={filteredPayments.length}
                startIndex={(currentPage - 1) * itemsPerPage}
                endIndex={Math.min(currentPage * itemsPerPage, filteredPayments.length)}
              />
            </>
          )}
        </div>
      </div>

      {/* Proof Modal */}
      <ProofModal
        showProofModal={showProofModal}
        selectedPaymentDetails={selectedPaymentDetails}
        imageLoading={imageLoading}
        imageError={imageError}
        handleCloseProofModal={handleCloseProofModal}
        getStatusBadge={getStatusBadge}
      />

      {/* Confirmation Modal */}
      <EnrollmentConfirmationModal
        isOpen={showConfirmModal}
        onClose={closeConfirmModal}
        onConfirm={handleConfirmAction}
        type={confirmModalData.type}
        payment={confirmModalData.payment}
        loading={verifyingPayment === confirmModalData.payment?.id}
      />

      {/* Notification Modal */}
      <EnrollmentNotificationModal
        isOpen={showNotificationModal}
        onClose={closeNotificationModal}
        title={notificationModalData.title}
        message={notificationModalData.message}
        type={notificationModalData.type}
        payment={notificationModalData.payment}
        autoClose={true}
        duration={3000}
      />
    </div>
  )
}

export default Enrollment
