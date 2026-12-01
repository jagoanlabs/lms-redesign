import React from 'react'
import { FiCheck, FiX, FiDownload } from 'react-icons/fi'

const PaymentCard = ({
  payment,
  handleVerify,
  verifyingPayment,
  handleViewProof,
}) => {
  return (
    <div className="bg-white rounded-md p-4 border border-gray-200 shadow-sm">
      <div className="flex items-start justify-between mb-4 gap-3">
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-gray-900 mb-2 line-clamp-2">
            {payment.course_name ||
              payment.payment_details?.course ||
              'Course Name'}
          </h3>
          <p className="text-sm text-gray-600 mb-2">
            {payment.participant_name ||
              payment.payment_details?.participant ||
              'Participant'}
          </p>
          <div className="text-sm text-gray-700 mb-2">
            {payment.discount_amount && payment.discount_amount > 0 ? (
              <div className="space-y-1">
                <div className="line-through text-gray-500 text-xs">
                  Original: Rp {parseInt(payment.original_amount || 0).toLocaleString()}
                </div>
                <div className="text-green-600 font-semibold">
                  Final: Rp {parseInt(payment.final_amount || 0).toLocaleString()}
                </div>
                <div className="text-xs text-green-600">
                  Course: -{Math.round((payment.discount_amount / payment.original_amount) * 100)}% OFF
                </div>
                {payment.coupon_discount && payment.coupon_discount > 0 && (
                  <div className="text-xs text-blue-600">
                    Coupon: - Rp {parseInt(payment.coupon_discount).toLocaleString()}
                  </div>
                )}
              </div>
            ) : (
              <div className="font-semibold">Rp {parseInt(payment.final_amount || 0).toLocaleString()}</div>
            )}
          </div>
          <p className="text-xs text-gray-500 mb-2">
            {new Date(
              payment.enrollment_date || payment.payment_date,
            ).toLocaleDateString('id-ID', {
              year: 'numeric',
              month: 'short',
              day: 'numeric',
            })}
          </p>
          {/* Status Text - Mobile Responsive */}
          <div className="flex items-center gap-2 mt-2">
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
                  payment.status === 'paid'
                    ? 'text-green-600'
                    : payment.status === 'pending'
                      ? 'text-yellow-600'
                      : payment.status === 'rejected'
                        ? 'text-red-600'
                        : 'text-gray-600'
                }`}
              >
                {payment.status}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3">
        {/* Action Buttons */}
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

          {/* Status Text - untuk enrollment status yang sudah diproses */}
          {payment.enrollment_status === 'approved' ? (
            <div className="text-sm text-green-600">
              <div className="font-medium">
                Verified by {payment.verified_by || 'Mentor'}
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

          {/* Status Text - untuk enrollment status rejected */}
          {payment.enrollment_status === 'rejected' ? (
            <div className="text-sm text-red-600">
              <div className="font-medium">Rejected</div>
              {payment.verified_by && (
                <div className="text-xs text-red-500">
                  by {payment.verified_by}
                </div>
              )}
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

        {/* Details Button */}
        <button
          onClick={() => handleViewProof(payment)}
          className="inline-flex items-center gap-2 text-sm text-pink-600 hover:text-pink-700 font-medium self-start"
        >
          <FiDownload className="w-4 h-4" />
          <span>View Details</span>
        </button>
      </div>
    </div>
  )
}

export default PaymentCard
