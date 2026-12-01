import React from 'react'
import getAssetUrl from '../../../../utils/url/getAssetUrl'

const ProofModal = ({
  showProofModal,
  selectedPaymentDetails,
  imageLoading,
  handleCloseProofModal,
  getStatusBadge,
}) => {
  if (!showProofModal || !selectedPaymentDetails) return null


  return (
    <div className="fixed inset-0 bg-black/30 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-md max-w-4xl w-full max-h-[95vh] overflow-hidden">
        <div className="flex items-center justify-between p-3 sm:p-4 border-b border-gray-200">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">
            Detail Pembayaran
          </h3>
          <button
            onClick={handleCloseProofModal}
            className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-md transition-colors"
          >
            <svg
              className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="p-3 sm:p-4 overflow-auto max-h-[calc(95vh-120px)]">
          <div className="space-y-4">
            {/* Detail Payment - Mobile Responsive */}
            <div className="bg-gray-50 rounded-md p-3 sm:p-4">
              <h4 className="text-base sm:text-lg font-semibold text-gray-800 mb-3">
                Informasi Pembayaran
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs sm:text-sm">
                  <div>
                    <p className="text-gray-600">
                      <strong>Original Amount:</strong>
                    </p>
                    <p className="font-semibold text-gray-800">
                      Rp {parseInt(selectedPaymentDetails.original_amount || 0).toLocaleString()}
                    </p>
                  </div>
                  {selectedPaymentDetails.discount_amount && selectedPaymentDetails.discount_amount > 0 && (
                    <div>
                      <p className="text-gray-600">
                        <strong>Course Discount:</strong>
                      </p>
                      <p className="font-semibold text-green-600">
                        - Rp {parseInt(selectedPaymentDetails.discount_amount).toLocaleString()}
                        <span className="text-xs text-gray-500 ml-2">
                          ({Math.round((selectedPaymentDetails.discount_amount / selectedPaymentDetails.original_amount) * 100)}% OFF)
                        </span>
                      </p>
                    </div>
                  )}
                  {/* Fallback untuk course discount jika tidak ada di discount_amount */}
                  {!selectedPaymentDetails.discount_amount && selectedPaymentDetails.original_amount && selectedPaymentDetails.final_amount && 
                   selectedPaymentDetails.original_amount > selectedPaymentDetails.final_amount && (
                    <div>
                      <p className="text-gray-600">
                        <strong>Course Discount:</strong>
                      </p>
                      <p className="font-semibold text-green-600">
                        - Rp {parseInt(selectedPaymentDetails.original_amount - selectedPaymentDetails.final_amount - (selectedPaymentDetails.coupon_discount || 0)).toLocaleString()}
                        <span className="text-xs text-gray-500 ml-2">
                          (Course discount applied)
                        </span>
                      </p>
                    </div>
                  )}
                  {selectedPaymentDetails.coupon_discount && selectedPaymentDetails.coupon_discount > 0 && (
                    <div>
                      <p className="text-gray-600">
                        <strong>Coupon Discount:</strong>
                      </p>
                      <p className="font-semibold text-blue-600">
                        - Rp {parseInt(selectedPaymentDetails.coupon_discount).toLocaleString()}
                      </p>
                    </div>
                  )}
                  {/* Fallback untuk coupon discount jika tidak ada di coupon_discount */}
                  {!selectedPaymentDetails.coupon_discount && selectedPaymentDetails.coupon_code && (
                    <div>
                      <p className="text-gray-600">
                        <strong>Coupon Discount:</strong>
                      </p>
                      <p className="font-semibold text-blue-600">
                        - Rp {parseInt(selectedPaymentDetails.original_amount - selectedPaymentDetails.final_amount - (selectedPaymentDetails.discount_amount || 0)).toLocaleString()}
                        <span className="text-xs text-gray-500 ml-2">
                          (Coupon applied)
                        </span>
                      </p>
                    </div>
                  )}
                  <div>
                    <p className="text-gray-600">
                      <strong>Final Amount:</strong>
                    </p>
                    <p className="font-semibold text-gray-800">
                      Rp {parseInt(selectedPaymentDetails.final_amount || 0).toLocaleString()}
                    </p>
                  </div>
                <div>
                  <p className="text-gray-600">
                    <strong>Status:</strong>
                  </p>
                  <span
                    className={getStatusBadge(selectedPaymentDetails.status)}
                  >
                    {selectedPaymentDetails.status}
                  </span>
                </div>
                <div>
                  <p className="text-gray-600">
                    <strong>Payment Date:</strong>
                  </p>
                  <p className="text-gray-800">
                    {new Date(
                      selectedPaymentDetails.payment_date,
                    ).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                    })}
                  </p>
                </div>
                {selectedPaymentDetails.enrollment_id && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Enrollment ID:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.enrollment_id}
                    </p>
                  </div>
                )}
                {selectedPaymentDetails.payment_details?.payment_method && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Payment Method:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.payment_details.payment_method}
                    </p>
                  </div>
                )}
                {selectedPaymentDetails.coupon_code && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Coupon Code:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.coupon_code}
                    </p>
                  </div>
                )}
                {/* Sembunyikan Enrollment Status sesuai permintaan */}
                {selectedPaymentDetails.verified_by && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Verified By:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.verified_by}
                    </p>
                  </div>
                )}
                {selectedPaymentDetails.verified_date && (
                  <div>
                    <p className="text-gray-600">
                      <strong>Verification Date:</strong>
                    </p>
                    <p className="text-gray-800">
                      {new Date(selectedPaymentDetails.verified_date).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Detail Course & Participant */}
            {selectedPaymentDetails.payment_details && (
              <div className="bg-blue-50 rounded-md p-4">
                <h4 className="text-lg font-semibold text-gray-800 mb-3">
                  Detail Kursus & Peserta
                </h4>
                <div className="space-y-2 text-sm">
                  <div>
                    <p className="text-gray-600">
                      <strong>Course:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.payment_details.course}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">
                      <strong>Participant:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.payment_details.participant}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-600">
                      <strong>Mentor:</strong>
                    </p>
                    <p className="text-gray-800">
                      {selectedPaymentDetails.payment_details.mentor}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Bukti Pembayaran */}
            <div className="bg-green-50 rounded-md p-4">
              <h4 className="text-lg font-semibold text-gray-800 mb-3">
                Bukti Pembayaran
              </h4>
              
              {imageLoading && (
                <div className="text-center">
                  <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin mx-auto mb-3"></div>
                  <p className="text-gray-500 text-sm">Loading image...</p>
                </div>
              )}
              {!imageLoading && (selectedPaymentDetails.proof_of_payment || selectedPaymentDetails.proof_of_payments) ? (
                <div className="text-center">
                  <img
                    src={getAssetUrl(selectedPaymentDetails.proof_of_payment || selectedPaymentDetails.proof_of_payments)}
                    alt="Proof of Payment"
                    className="max-w-full h-auto rounded-md shadow-lg mx-auto"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      if (e.target.nextSibling) {
                        e.target.nextSibling.style.display = 'block';
                      }
                    }}
                  />
                  <div className="hidden text-center text-gray-500">
                    <svg
                      className="w-16 h-16 mx-auto mb-3"
                      viewBox="0 0 24 24"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                    <p className="mb-2">Gagal memuat gambar.</p>
                    <p className="text-xs text-gray-400">
                      Bukti pembayaran tidak dapat ditampilkan.
                    </p>
                  </div>
                </div>
              ) : !imageLoading && !(selectedPaymentDetails.proof_of_payment || selectedPaymentDetails.proof_of_payments) ? (
                <div className="text-center text-gray-500">
                  <svg
                    className="w-16 h-16 mx-auto mb-3"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <p className="mb-2">Tidak ada bukti pembayaran</p>
                  <p className="text-xs text-gray-400">
                    Belum ada bukti pembayaran yang diunggah.
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProofModal
