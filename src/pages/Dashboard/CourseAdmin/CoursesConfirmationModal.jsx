import React from 'react'
import { 
  FaExclamationTriangle, 
  FaTrash, 
  FaCheck, 
  FaTimes, 
  FaEye 
} from 'react-icons/fa'

const CoursesConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  type, // 'delete', 'publish', 'unpublish', 'bulk-delete', 'bulk-publish', 'bulk-unpublish'
  course,
  loading = false
}) => {
  if (!isOpen) return null

  const getModalContent = () => {
    switch (type) {
      case 'delete':
        return {
          icon: <FaTrash className="w-8 h-8 text-red-500" />,
          title: 'Hapus Course',
          message: 'Apakah Anda yakin ingin menghapus course ini? Tindakan ini tidak dapat dibatalkan.',
          confirmText: 'Ya, Hapus',
          cancelText: 'Batal',
          confirmClass: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
          bgColor: 'bg-red-50'
        }
      case 'publish':
        return {
          icon: <FaCheck className="w-8 h-8 text-green-500" />,
          title: 'Publish Course',
          message: 'Apakah Anda yakin ingin mempublish course ini? Course akan dapat dilihat oleh semua pengguna.',
          confirmText: 'Ya, Publish',
          cancelText: 'Batal',
          confirmClass: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
          bgColor: 'bg-green-50'
        }
      case 'unpublish':
        return {
          icon: <FaTimes className="w-8 h-8 text-orange-500" />,
          title: 'Unpublish Course',
          message: 'Apakah Anda yakin ingin meng-unpublish course ini? Course tidak akan dapat dilihat oleh pengguna.',
          confirmText: 'Ya, Unpublish',
          cancelText: 'Batal',
          confirmClass: 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500',
          bgColor: 'bg-orange-50'
        }
      case 'bulk-delete':
        return {
          icon: <FaTrash className="w-8 h-8 text-red-500" />,
          title: 'Hapus Multiple Course',
          message: `Apakah Anda yakin ingin menghapus ${course?.count || 0} course sekaligus? Tindakan ini tidak dapat dibatalkan.`,
          confirmText: 'Ya, Hapus Semua',
          cancelText: 'Batal',
          confirmClass: 'bg-red-600 hover:bg-red-700 focus:ring-red-500',
          bgColor: 'bg-red-50'
        }
      case 'bulk-publish':
        return {
          icon: <FaCheck className="w-8 h-8 text-green-500" />,
          title: 'Publish Multiple Course',
          message: `Apakah Anda yakin ingin mempublish ${course?.count || 0} course sekaligus? Course akan dapat dilihat oleh semua pengguna.`,
          confirmText: 'Ya, Publish Semua',
          cancelText: 'Batal',
          confirmClass: 'bg-green-600 hover:bg-green-700 focus:ring-green-500',
          bgColor: 'bg-green-50'
        }
      case 'bulk-unpublish':
        return {
          icon: <FaTimes className="w-8 h-8 text-orange-500" />,
          title: 'Unpublish Multiple Course',
          message: `Apakah Anda yakin ingin meng-unpublish ${course?.count || 0} course sekaligus? Course tidak akan dapat dilihat oleh pengguna.`,
          confirmText: 'Ya, Unpublish Semua',
          cancelText: 'Batal',
          confirmClass: 'bg-orange-600 hover:bg-orange-700 focus:ring-orange-500',
          bgColor: 'bg-orange-50'
        }
      default:
        return {
          icon: <FaExclamationTriangle className="w-8 h-8 text-yellow-500" />,
          title: 'Konfirmasi',
          message: 'Apakah Anda yakin ingin melanjutkan?',
          confirmText: 'Ya',
          cancelText: 'Batal',
          confirmClass: 'bg-gray-600 hover:bg-gray-700 focus:ring-gray-500',
          bgColor: 'bg-gray-50'
        }
    }
  }

  const content = getModalContent()

  const getImageUrl = (url) => {
    if (
      !url ||
      url === null ||
      url === undefined ||
      typeof url !== 'string' ||
      url.trim() === '' ||
      url === 'null' ||
      url === 'undefined'
    ) {
      return 'data:image/svg+xml;charset=UTF-8,%3Csvg width="40" height="40" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="40" height="40" fill="%23f3f4f6"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="%239ca3af" font-family="Arial" font-size="12"%3EIMG%3C/text%3E%3C/svg%3E'
    }

    if (url.startsWith('http')) {
      return url
    }

  const BASE_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
  return `${BASE_URL}/storage/${url}`
  }

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm()
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md mx-auto animate-slideUp">
        {/* Header */}
        <div className="flex items-center justify-center pt-6 pb-4">
          <div className={`flex items-center justify-center w-20 h-20 ${content.bgColor} rounded-md`}>
            {content.icon}
          </div>
        </div>

        {/* Content */}
        <div className="px-6 pb-6">
          <div className="text-center">
            <h3 className="text-xl font-bold text-gray-900 mb-3">
              {content.title}
            </h3>
            <p className="text-gray-600 mb-4">
              {content.message}
            </p>
            
            {/* Course Info - Only show for single course actions */}
            {course && course.id && !type.startsWith('bulk-') && (
              <div className="bg-gray-50 rounded-md p-4 mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <img
                    src={getImageUrl(course.thumbnail)}
                    alt={course.title}
                    className="w-12 h-12 object-cover rounded-md border flex-shrink-0"
                    onError={(e) => {
                      e.target.src = 'data:image/svg+xml;charset=UTF-8,%3Csvg width="40" height="40" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="40" height="40" fill="%23fecaca"/%3E%3Ctext x="20" y="25" text-anchor="middle" fill="%23dc2626" font-family="Arial" font-size="12"%3EERR%3C/text%3E%3C/svg%3E'
                    }}
                  />
                  <div className="flex-1 text-left">
                    <h4 className="font-semibold text-gray-900 text-sm break-all">
                      {course.title}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {course.category} • {course.created_by}
                    </p>
                  </div>
                </div>
                
                {/* Course Stats */}
                <div className="flex justify-between text-xs text-gray-600 pt-2 border-t border-gray-200">
                  <span>
                    {course.students_count || 0} siswa terdaftar
                  </span>
                  <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                    course.is_published 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {course.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
              </div>
            )}

            {/* Bulk Action Info */}
            {type.startsWith('bulk-') && (
              <div className="bg-gray-50 rounded-md p-4 mb-6">
                <div className="text-center">
                  <div className="w-16 h-16 mx-auto mb-3 bg-gray-200 rounded-md flex items-center justify-center">
                    <span className="text-2xl font-bold text-gray-600">
                      {course?.count || 0}
                    </span>
                  </div>
                  <h4 className="font-semibold text-gray-900 text-sm mb-1">
                    {course?.count || 0} Course Dipilih
                  </h4>
                  <p className="text-xs text-gray-500">
                    Tindakan ini akan diterapkan pada semua course yang dipilih
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-center gap-3 px-6 pb-6">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-opacity-50 disabled:opacity-50 disabled:cursor-not-allowed font-medium"
          >
            {content.cancelText}
          </button>
          <button
            onClick={handleConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-3 text-white rounded-md transition-colors focus:outline-none focus:ring-2 focus:ring-opacity-50 font-medium disabled:opacity-50 disabled:cursor-not-allowed ${content.confirmClass} ${loading ? 'cursor-wait' : ''}`}
          >
            {loading ? (
              <div className="flex items-center justify-center gap-2">
                <div className="animate-spin rounded-md h-4 w-4 border-b-2 border-white"></div>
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

export default CoursesConfirmationModal