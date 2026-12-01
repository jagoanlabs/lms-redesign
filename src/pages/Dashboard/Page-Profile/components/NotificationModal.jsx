import React, { useEffect } from 'react'
import { 
  FaCheckCircle, 
  FaExclamationCircle, 
  FaInfoCircle, 
  FaTimes 
} from 'react-icons/fa'

const NotificationModal = ({ 
  isOpen, 
  onOk, 
  title = 'Notifikasi', 
  message = '',
  type = 'success', // success, error, info, warning
  autoHide = true,
  autoHideDelay = 1500, // 1.5 seconds
  userRole = null,
  showRequiredFields = false
}) => {
  // Auto-hide functionality
  useEffect(() => {
    if (isOpen && autoHide && type === 'success') {
      const timer = setTimeout(() => {
        if (onOk) {
          onOk()
        }
      }, autoHideDelay)

      return () => clearTimeout(timer)
    }
  }, [isOpen, autoHide, autoHideDelay, onOk, type])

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

  // Field wajib berdasarkan role
  const getRequiredFieldsByRole = () => {
    switch (userRole) {
      case 'admin':
        return [
          'Alamat Email',
          'Nomor Telepon', 
          'Tanggal Lahir',
          'Alamat'
        ]
      case 'mentor':
        return [
          'Nama Lengkap',
          'Alamat Email',
          'Nomor Telepon',
          'Tanggal Lahir', 
          'Alamat',
          'Afiliasi'
        ]
      case 'participant':
      default:
        return [
          'Nama Lengkap',
          'Alamat Email',
          'Nomor Telepon',
          'Tanggal Lahir',
          'Alamat',
          'Pekerjaan/Pendidikan Saat Ini',
          'Afiliasi',
          'Sumber Informasi'
        ]
    }
  }

  const { icon, bgColor, borderColor, textColor } = getIconAndColor()
  const requiredFields = getRequiredFieldsByRole()
  const roleDisplay = userRole === 'admin' ? 'Admin' : userRole === 'mentor' ? 'Mentor' : 'Peserta'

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

          {/* Field Requirements Info (for validation errors) */}
          {showRequiredFields && userRole && (
            <div className="mb-6 p-4 bg-gray-50 rounded-md w-full">
              <h3 className="text-sm font-semibold text-gray-800 mb-2">
                Field Wajib untuk {roleDisplay}:
              </h3>
              <ul className="text-xs text-gray-600 space-y-1">
                {requiredFields.map((field, index) => (
                  <li key={index}>• {field}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Help Text */}
          <div className="text-center">
            <p className="text-xs text-gray-500">
              {type === 'success' ? 'Perubahan telah disimpan dan akan diterapkan' : 
               type === 'error' ? 'Silakan coba lagi atau hubungi administrator jika masalah berlanjut' :
               'Informasi penting untuk Anda'}
            </p>
          </div>

          {/* Close Button for non-success types */}
          {type !== 'success' && (
            <div className="mt-6">
              <button
                onClick={onOk}
                className={`px-6 py-2 ${textColor} bg-white border-2 ${borderColor} rounded-md font-medium hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500`}
              >
                {type === 'error' ? 'Saya Mengerti' : 'Oke'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default NotificationModal
