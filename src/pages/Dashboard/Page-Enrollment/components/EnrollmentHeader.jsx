import React from 'react'

const EnrollmentHeader = ({ payments }) => {
  // Hitung statistik berdasarkan enrollment status dan payment status
  const totalPayments = payments?.length || 0
  // Gunakan status utama (mapping paid->pending sudah dilakukan di hook)
  const pendingEnrollments =
    payments?.filter((p) => (p.status === 'pending')).length || 0
  const approvedEnrollments =
    payments?.filter((p) => (p.status === 'approved')).length || 0
  const rejectedEnrollments =
    payments?.filter((p) => (p.status === 'rejected')).length || 0

  return (
    <div className="mb-8">
      <div className="bg-white rounded-md p-6 shadow-sm border border-gray-100">
        {/* Header - Mobile Responsive */}
        <div className="mb-6">
          <h1 className="text-xl font-semibold text-gray-900">
            Payment Management
          </h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage payment verification and approval
          </p>
        </div>

        {/* Stats Cards - Mobile Responsive */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {/* Total */}
          <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {totalPayments}
              </div>
              <div className="text-sm text-gray-600">
                Total
              </div>
            </div>
          </div>

          {/* Menunggu Approval */}
          <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {pendingEnrollments}
              </div>
              <div className="text-sm text-gray-600">
                Pending
              </div>
            </div>
          </div>

          {/* Approved */}
          <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {approvedEnrollments}
              </div>
              <div className="text-sm text-gray-600">
                Approved
              </div>
            </div>
          </div>

          {/* Rejected */}
          <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {rejectedEnrollments}
              </div>
              <div className="text-sm text-gray-600">
                Rejected
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default EnrollmentHeader
