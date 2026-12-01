import React from 'react'
import { FaExclamationTriangle, FaTrash, FaInfoCircle, FaCheckCircle } from 'react-icons/fa'

const ConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  message,
  type = 'warning', // 'warning', 'danger', 'info', 'success'
  confirmText = 'Konfirmasi',
  cancelText = 'Batal',
  fileName = '',
}) => {
  if (!isOpen) return null

  const getIcon = () => {
    switch (type) {
      case 'danger':
        return <FaTrash className="w-6 h-6 text-red-500" />
      case 'info':
        return <FaInfoCircle className="w-6 h-6 text-blue-500" />
      case 'success':
        return <FaCheckCircle className="w-6 h-6 text-green-500" />
      default:
        return <FaExclamationTriangle className="w-6 h-6 text-yellow-500" />
    }
  }

  const getButtonColors = () => {
    switch (type) {
      case 'danger':
        return 'bg-red-600 hover:bg-red-700 focus:ring-red-500'
      case 'info':
        return 'bg-blue-600 hover:bg-blue-700 focus:ring-blue-500'
      case 'success':
        return 'bg-green-600 hover:bg-green-700 focus:ring-green-500'
      default:
        return 'bg-yellow-600 hover:bg-yellow-700 focus:ring-yellow-500'
    }
  }

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm()
    }
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md mx-auto animate-slideUp">
        {/* Header - Mobile Responsive */}
        <div className="flex items-center justify-center pt-4 sm:pt-6 pb-3 sm:pb-4">
          <div className="flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-md">
            {getIcon()}
          </div>
        </div>

        {/* Content - Mobile Responsive */}
        <div className="px-4 sm:px-6 pb-4 sm:pb-6">
          <div className="text-center">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2">
              {title}
            </h3>
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              {message}
            </p>
            {fileName && (
              <div className="bg-gray-50 rounded-md p-2 sm:p-3 mb-3 sm:mb-4">
                <p className="text-xs sm:text-sm font-medium text-gray-700 break-all">
                  "{fileName}"
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Footer - Mobile Responsive */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-3 px-4 sm:px-6 pb-4 sm:pb-6">
          <button
            onClick={onClose}
            className="w-full sm:flex-1 px-4 py-2.5 sm:py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 text-sm sm:text-base"
          >
            {cancelText}
          </button>
          <button
            onClick={handleConfirm}
            className={`w-full sm:flex-1 px-4 py-2.5 sm:py-2 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-50 text-sm sm:text-base ${getButtonColors()}`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmationModal