import React, { useEffect } from 'react'
import { 
  FaCheckCircle, 
  FaExclamationCircle, 
  FaInfoCircle, 
  FaTimes 
} from 'react-icons/fa'

const CoursesNotificationModal = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'success',   // 'success' | 'error' | 'info' | 'warning'
  autoClose = true,
  duration = 1500,    // 1.5 seconds like our other modal
  course = null
}) => {
  // Auto-hide functionality (same as NotificationModal)
  useEffect(() => {
    if (isOpen && autoClose && type === 'success') {
      const timer = setTimeout(() => {
        if (onClose) {
          onClose()
        }
      }, duration)

      return () => clearTimeout(timer)
    }
  }, [isOpen, autoClose, duration, onClose, type])

  if (!isOpen) return null

  const getIconAndColor = () => {
    switch (type) {
      case 'success':
        return {
          icon: <FaCheckCircle className="w-12 h-12 text-green-600" />,
          bgColor: 'bg-green-100',
          borderColor: 'border-green-200',
          textColor: 'text-green-600'
        }
      case 'error':
        return {
          icon: <FaExclamationCircle className="w-12 h-12 text-red-600" />,
          bgColor: 'bg-red-100',
          borderColor: 'border-red-200',
          textColor: 'text-red-600'
        }
      case 'warning':
        return {
          icon: <FaExclamationCircle className="w-12 h-12 text-yellow-600" />,
          bgColor: 'bg-yellow-100',
          borderColor: 'border-yellow-200',
          textColor: 'text-yellow-600'
        }
      case 'info':
        return {
          icon: <FaInfoCircle className="w-12 h-12 text-blue-600" />,
          bgColor: 'bg-blue-100',
          borderColor: 'border-blue-200',
          textColor: 'text-blue-600'
        }
      default:
        return {
          icon: <FaCheckCircle className="w-12 h-12 text-green-600" />,
          bgColor: 'bg-green-100',
          borderColor: 'border-green-200',
          textColor: 'text-green-600'
        }
    }
  }

  const getImageUrl = (url) => {
    if (!url || typeof url !== 'string' || url.trim() === '' || url === 'null' || url === 'undefined') {
      return 'data:image/svg+xml;charset=UTF-8,%3Csvg width="40" height="40" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="40" height="40" fill="%23f3f4f6"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="%239ca3af" font-family="Arial" font-size="12"%3EIMG%3C/text%3E%3C/svg%3E'
    }
    if (url.startsWith('http')) return url
    const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
    return `${BASE_URL}/storage/${url}`
  }

  const { icon, bgColor, borderColor, textColor } = getIconAndColor()

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className={`bg-white rounded-md shadow-2xl w-full max-w-md mx-auto border-2 ${borderColor} transform transition-all duration-300 ease-out`}>
        {/* Header with Icon */}
        <div className="flex flex-col items-center p-6">
          <div className={`w-16 h-16 rounded-md ${bgColor} flex items-center justify-center mb-4`}>
            {icon}
          </div>
          
          <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
            {title}
          </h3>
          
          <p className="text-gray-600 text-center mb-6">
            {message}
          </p>

          {/* Course Info (opsional) */}
          {course && (
            <div className="bg-gray-50 rounded-md p-4 border border-gray-200 w-full mb-4">
              <div className="flex items-center gap-3">
                <img
                  src={getImageUrl(course.thumbnail)}
                  alt={course.title}
                  className="w-12 h-12 object-cover rounded-md border flex-shrink-0"
                  onError={(e) => {
                    e.currentTarget.src =
                      'data:image/svg+xml;charset=UTF-8,%3Csvg width="40" height="40" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="40" height="40" fill="%23fecaca"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="%23dc2626" font-family="Arial" font-size="12"%3EERR%3C/text%3E%3C/svg%3E'
                  }}
                />
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-gray-900 text-sm truncate">{course.title}</h4>
                  <p className="text-xs text-gray-500">{course.category}</p>
                </div>
              </div>
            </div>
          )}

          {/* Help Text */}
          <div className="text-center">
            <p className="text-xs text-gray-500">
              {type === 'success' ? 'Tindakan berhasil dilakukan' : 
               type === 'error' ? 'Silakan coba lagi atau hubungi administrator' :
               'Informasi penting untuk Anda'}
            </p>
          </div>

          {/* Close Button for non-success types */}
          {type !== 'success' && (
            <div className="mt-6">
              <button
                onClick={onClose}
                className={`px-6 py-2 ${textColor} bg-white border-2 ${borderColor} rounded-md font-medium hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500`}
              >
                Oke
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default CoursesNotificationModal
