import React from 'react'
import PaymentCard from './PaymentCard'
import PaymentTableRow from './PaymentTableRow'

const PaymentList = ({
  payments,
  getStatusBadge,
  handleVerify,
  verifyingPayment,
  handleViewProof,
}) => {
  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
      <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
        <h2 className="text-lg font-semibold text-gray-900">
          Payment Requests
        </h2>
      </div>

      {/* Mobile Card Layout */}
      <div className="block sm:hidden">
        <div className="space-y-4 p-4">
          {payments.map((payment) => (
            <PaymentCard
              key={payment.id}
              payment={payment}
              getStatusBadge={getStatusBadge}
              handleVerify={handleVerify}
              verifyingPayment={verifyingPayment}
              handleViewProof={handleViewProof}
            />
          ))}
        </div>
      </div>

      {/* Desktop Table Layout */}
      <div className="hidden sm:block">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/4">
                  Course
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">
                  Participant
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">
                  Amount
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                  Date
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                  Status
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/12">
                  Proof
                </th>
                <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider w-1/6">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {payments.map((payment) => (
                <PaymentTableRow
                  key={payment.id}
                  payment={payment}
                  getStatusBadge={getStatusBadge}
                  handleVerify={handleVerify}
                  verifyingPayment={verifyingPayment}
                  handleViewProof={handleViewProof}
                />
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default PaymentList
