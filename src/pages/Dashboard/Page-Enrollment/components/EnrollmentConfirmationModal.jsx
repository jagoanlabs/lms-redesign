import React from 'react'
import { FaCheck, FaTimes, FaExclamationTriangle } from 'react-icons/fa'

const EnrollmentConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  type,
  payment,
  loading = false
}) => {
  if (!isOpen) return null

  const getModalContent = () => {
    switch (type) {
      case 'approve':
        return {
          icon: <FaCheck className="w-8 h-8 text-green-600" />,
          title: 'Setujui Pembayaran',
          message: `Apakah Anda yakin ingin menyetujui pembayaran dari ${payment?.participant_name || 'peserta'} untuk kursus "${payment?.course_name || 'Unknown Course'}"?`,
          confirmText: 'Ya, Setujui',
          confirmClass: 'bg-green-600 hover:bg-green-700 text-white',
          cancelText: 'Batal'
        }
      case 'reject':
        return {
          icon: <FaTimes className="w-8 h-8 text-red-600" />,
          title: 'Tolak Pembayaran',
          message: `Apakah Anda yakin ingin menolak pembayaran dari ${payment?.participant_name || 'peserta'} untuk kursus "${payment?.course_name || 'Unknown Course'}"?`,
          confirmText: 'Ya, Tolak',
          confirmClass: 'bg-red-600 hover:bg-red-700 text-white',
          cancelText: 'Batal'
        }
      default:
        return {
          icon: <FaExclamationTriangle className="w-8 h-8 text-yellow-600" />,
          title: 'Konfirmasi',
          message: 'Apakah Anda yakin ingin melakukan tindakan ini?',
          confirmText: 'Ya',
          confirmClass: 'bg-blue-600 hover:bg-blue-700 text-white',
          cancelText: 'Batal'
        }
    }
  }

  const content = getModalContent()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-md shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 scale-100">
        {/* Header */}
        <div className="flex items-center justify-center p-6 border-b border-gray-200">
          <div className="flex items-center justify-center w-16 h-16 bg-gray-100 rounded-md">
            {content.icon}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-3">
            {content.title}
          </h3>
          <p className="text-gray-600 mb-6 leading-relaxed">
            {content.message}
          </p>

          {/* Payment Details */}
          {payment && (
            <div className="bg-gray-50 rounded-md p-4 mb-6 text-left">
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <span className="font-medium text-gray-700">Peserta:</span>
                  <p className="text-gray-900">{payment.participant_name || '-'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Kursus:</span>
                  <p className="text-gray-900 line-clamp-1">{payment.course_name || '-'}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Jumlah:</span>
                  <p className="text-gray-900">
                    {payment.final_amount ? `Rp ${Number(payment.final_amount).toLocaleString('id-ID')}` : '-'}
                  </p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Status:</span>
                  <p className="text-gray-900 capitalize">{payment.status || '-'}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {content.cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-3 rounded-md font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${content.confirmClass}`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Memproses...</span>
              </div>
            ) : (
              content.confirmText
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default EnrollmentConfirmationModal
