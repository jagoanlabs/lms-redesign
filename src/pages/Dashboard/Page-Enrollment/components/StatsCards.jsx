import React from 'react'
import { FiEye, FiClock, FiCheckCircle, FiXCircle } from 'react-icons/fi'

const StatsCards = ({ payments }) => {
  // Hitung statistik berdasarkan enrollment status dan payment status
  const totalPayments = payments?.length || 0
  const pendingEnrollments =
    payments?.filter(
      (p) =>
        p.enrollment_status === 'pending' &&
        (p.status === 'paid' || p.status === 'pending'),
    ).length || 0
  const approvedEnrollments =
    payments?.filter((p) => p.enrollment_status === 'approved').length || 0
  const rejectedEnrollments =
    payments?.filter((p) => p.enrollment_status === 'rejected').length || 0

  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3 lg:gap-4 mb-4 sm:mb-6">
      <div className="bg-white rounded-md p-2 sm:p-3 lg:p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col items-center text-center">
          <div className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-blue-100 rounded-md flex items-center justify-center mb-1 sm:mb-2">
            <FiEye className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-blue-600" />
          </div>
          <p className="text-xs font-medium text-gray-600 mb-1">
            Total
          </p>
          <p className="text-sm sm:text-lg lg:text-xl font-bold text-gray-900">
            {totalPayments}
          </p>
        </div>
      </div>
      <div className="bg-white rounded-md p-2 sm:p-3 lg:p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col items-center text-center">
          <div className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-yellow-100 rounded-md flex items-center justify-center mb-1 sm:mb-2">
            <FiClock className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-yellow-600" />
          </div>
          <p className="text-xs font-medium text-gray-600 mb-1">
            Menunggu Approval
          </p>
          <p className="text-sm sm:text-lg lg:text-xl font-bold text-yellow-600">
            {pendingEnrollments}
          </p>
        </div>
      </div>
      <div className="bg-white rounded-md p-2 sm:p-3 lg:p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col items-center text-center">
          <div className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-green-100 rounded-md flex items-center justify-center mb-1 sm:mb-2">
            <FiCheckCircle className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-green-600" />
          </div>
          <p className="text-xs font-medium text-gray-600 mb-1">
            Approved
          </p>
          <p className="text-sm sm:text-lg lg:text-xl font-bold text-green-600">
            {approvedEnrollments}
          </p>
        </div>
      </div>
      <div className="bg-white rounded-md p-2 sm:p-3 lg:p-4 shadow-sm border border-gray-100">
        <div className="flex flex-col items-center text-center">
          <div className="w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 bg-red-100 rounded-md flex items-center justify-center mb-1 sm:mb-2">
            <FiXCircle className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 text-red-600" />
          </div>
          <p className="text-xs font-medium text-gray-600 mb-1">
            Rejected
          </p>
          <p className="text-sm sm:text-lg lg:text-xl font-bold text-red-600">
            {rejectedEnrollments}
          </p>
        </div>
      </div>
    </div>
  )
}

export default StatsCards
