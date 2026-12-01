import React from 'react'
import { FiCheck, FiX, FiDownload } from 'react-icons/fi'

const PaymentTableRow = ({
  payment,
  handleVerify,
  verifyingPayment,
  handleViewProof,
}) => {
  return (
    <tr className="hover:bg-gray-50 transition-colors duration-200">
      <td className="px-4 py-4">
        <div className="text-sm font-medium text-gray-900 break-words leading-tight">
          {payment.course_name ||
            payment.payment_details?.course ||
            'Course Name'}
        </div>
      </td>
      <td className="px-4 py-4">
        <div className="text-sm text-gray-900 truncate">
          {payment.participant_name ||
            payment.payment_details?.participant ||
            'Participant'}
        </div>
      </td>

      <td className="px-4 py-4">
        <div className="text-sm font-medium text-gray-900">
          {payment.discount_amount && payment.discount_amount > 0 ? (
            <div className="space-y-1">
              <div className="line-through text-gray-500 text-xs">
                Rp {parseInt(payment.original_amount || 0).toLocaleString()}
              </div>
              <div className="text-green-600">
                Rp {parseInt(payment.final_amount || 0).toLocaleString()}
              </div>
              <div className="text-xs text-green-600">
                -{Math.round((payment.discount_amount / payment.original_amount) * 100)}% OFF
              </div>
              {payment.coupon_discount && payment.coupon_discount > 0 && (
                <div className="text-xs text-blue-600">
                  Coupon: - Rp {parseInt(payment.coupon_discount).toLocaleString()}
                </div>
              )}
            </div>
          ) : (
            <div>Rp {parseInt(payment.final_amount || 0).toLocaleString()}</div>
          )}
        </div>
      </td>
       <td className="px-4 py-4">
         <div className="text-sm text-gray-900 whitespace-nowrap">
           {new Date(
             payment.enrollment_date || payment.payment_date,
           ).toLocaleDateString('id-ID', {
             year: 'numeric',
             month: 'short',
             day: 'numeric',
           })}
         </div>
       </td>
       <td className="px-4 py-4">
         <div className="flex flex-col gap-1">
           {payment.enrollment_status && payment.enrollment_status !== 'unknown' ? (
             <span
               className={`text-sm font-medium ${
                 payment.enrollment_status === 'approved'
                   ? 'text-green-600'
                   : payment.enrollment_status === 'pending'
                     ? 'text-yellow-600'
                     : 'text-gray-600'
               }`}
             >
               {payment.enrollment_status}
             </span>
           ) : (
             <span
               className={`text-sm font-medium ${
                 payment.status === 'approved'
                   ? 'text-green-600'
                   : payment.status === 'pending'
                     ? 'text-yellow-600'
                     : payment.status === 'rejected'
                       ? 'text-red-600'
                       : payment.status === 'paid'
                         ? 'text-green-600'
                         : 'text-gray-600'
               }`}
             >
               {payment.status}
             </span>
           )}
         </div>
       </td>
      <td className="px-4 py-4">
        <button
          onClick={() => handleViewProof(payment)}
          className="inline-flex items-center gap-2 text-sm text-pink-600 hover:text-pink-700 font-medium"
        >
          <FiDownload className="w-4 h-4" />
          <span>View Details</span>
        </button>
      </td>
      <td className="px-4 py-4">
        <div className="flex items-center gap-2">
           {/* Tombol Approve - hanya tampil jika payment belum di-approve */}
           {(payment.status === 'paid' || payment.status === 'pending') &&
           payment.enrollment_status !== 'approved' && 
           payment.status !== 'approved' ? (
             <button
               onClick={() => handleVerify(payment.id, 'approved')}
               disabled={verifyingPayment === payment.id}
               className={`p-2 transition-colors duration-200 ${
                 verifyingPayment === payment.id
                   ? 'cursor-not-allowed'
                   : 'text-green-600 hover:text-green-700 hover:bg-green-50 rounded-md'
               }`}
               title="Approve"
             >
               {verifyingPayment === payment.id ? (
                 <div className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin"></div>
               ) : (
                 <FiCheck className="w-4 h-4" />
               )}
             </button>
           ) : null}

           {/* Tombol Reject - hanya tampil jika payment belum di-approve */}
           {(payment.status === 'paid' || payment.status === 'pending') &&
           payment.enrollment_status !== 'approved' && 
           payment.status !== 'approved' ? (
             <button
               onClick={() => handleVerify(payment.id, 'rejected')}
               disabled={verifyingPayment === payment.id}
               className={`p-2 transition-colors duration-200 ${
                 verifyingPayment === payment.id
                   ? 'cursor-not-allowed'
                   : 'text-red-600 hover:text-red-700 hover:bg-red-50 rounded-md'
               }`}
               title="Reject"
             >
               {verifyingPayment === payment.id ? (
                 <div className="w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full animate-spin"></div>
               ) : (
                 <FiX className="w-4 h-4" />
               )}
             </button>
           ) : null}

          {/* Info verifikasi saat approved */}
          {(payment.status === 'approved' || payment.enrollment_status === 'approved') ? (
            <div className="text-sm text-green-600">
              <div className="font-medium">
                Verified by {payment.verified_by || 'mentor'}
              </div>
              {payment.verified_date && (
                <div className="text-xs text-green-500">
                  {new Date(payment.verified_date).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              )}
            </div>
          ) : null}

          {/* Info verifikasi saat rejected */}
          {(payment.status === 'rejected' || payment.enrollment_status === 'rejected') ? (
            <div className="text-sm text-red-600">
              <div className="font-medium">Rejected{payment.verified_by ? ` by ${payment.verified_by}` : ''}</div>
              {payment.verified_date && (
                <div className="text-xs text-red-500">
                  {new Date(payment.verified_date).toLocaleDateString('id-ID', {
                    year: 'numeric',
                    month: 'short',
                    day: 'numeric',
                  })}
                </div>
              )}
            </div>
          ) : null}

        </div>
      </td>
    </tr>
  )
}

export default PaymentTableRow
