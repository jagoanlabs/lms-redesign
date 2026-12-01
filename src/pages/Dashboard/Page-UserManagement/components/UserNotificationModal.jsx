import React, { useEffect } from 'react'
import { FaCheck, FaTimes, FaExclamationTriangle, FaInfoCircle } from 'react-icons/fa'

const UserNotificationModal = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'success',
  user = null,
  autoClose = true,
  duration = 3000
}) => {
  useEffect(() => {
    if (isOpen && autoClose) {
      const timer = setTimeout(() => {
        onClose()
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [isOpen, autoClose, duration, onClose])

  if (!isOpen) return null

  const getModalContent = () => {
    switch (type) {
      case 'success':
        return {
          icon: <FaCheck className="w-8 h-8 text-green-600" />,
          bgColor: 'bg-green-50',
          borderColor: 'border-green-200',
          iconBg: 'bg-green-100'
        }
      case 'error':
        return {
          icon: <FaTimes className="w-8 h-8 text-red-600" />,
          bgColor: 'bg-red-50',
          borderColor: 'border-red-200',
          iconBg: 'bg-red-100'
        }
      case 'warning':
        return {
          icon: <FaExclamationTriangle className="w-8 h-8 text-yellow-600" />,
          bgColor: 'bg-yellow-50',
          borderColor: 'border-yellow-200',
          iconBg: 'bg-yellow-100'
        }
      case 'info':
        return {
          icon: <FaInfoCircle className="w-8 h-8 text-blue-600" />,
          bgColor: 'bg-blue-50',
          borderColor: 'border-blue-200',
          iconBg: 'bg-blue-100'
        }
      default:
        return {
          icon: <FaInfoCircle className="w-8 h-8 text-gray-600" />,
          bgColor: 'bg-gray-50',
          borderColor: 'border-gray-200',
          iconBg: 'bg-gray-100'
        }
    }
  }

  const content = getModalContent()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className={`bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 scale-100 border ${content.borderColor}`}>
        {/* Header */}
        <div className="flex items-center justify-center p-6 border-b border-gray-200">
          <div className={`flex items-center justify-center w-16 h-16 rounded-full ${content.iconBg}`}>
            {content.icon}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 text-center">
          <h3 className="text-xl font-bold text-gray-900 mb-3">
            {title}
          </h3>
          <p className="text-gray-600 mb-6 leading-relaxed">
            {message}
          </p>

          {/* User Details */}
          {user && user.id && (
            <div className={`${content.bgColor} rounded-lg p-4 mb-6`}>
              <div className="space-y-3 text-sm">
                <div className="flex">
                  <span className="font-medium text-gray-700 w-20 flex-shrink-0">Nama:</span>
                  <span className="text-gray-900 ml-2">{user.name || '-'}</span>
                </div>
                <div className="flex">
                  <span className="font-medium text-gray-700 w-20 flex-shrink-0">Email:</span>
                  <span className="text-gray-900 ml-2">{user.email || '-'}</span>
                </div>
                {user.role && (
                  <div className="flex">
                    <span className="font-medium text-gray-700 w-20 flex-shrink-0">Role:</span>
                    <span className="text-gray-900 ml-2 capitalize">{user.role}</span>
                  </div>
                )}
                {user.count && (
                  <div className="flex">
                    <span className="font-medium text-gray-700 w-20 flex-shrink-0">Jumlah:</span>
                    <span className="text-gray-900 ml-2">{user.count} user</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Auto Close Indicator */}
          {autoClose && (
            <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
              <div className="w-2 h-2 bg-gray-400 rounded-full animate-pulse"></div>
              <span>Modal akan tertutup otomatis dalam {Math.ceil(duration / 1000)} detik</span>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors cursor-pointer"
          >
            Tutup
          </button>
        </div>
      </div>
    </div>
  )
}

export default UserNotificationModal
