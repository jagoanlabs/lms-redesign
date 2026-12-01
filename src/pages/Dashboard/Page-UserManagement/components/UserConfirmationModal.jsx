import React from 'react'
import { FaCheck, FaTimes, FaExclamationTriangle, FaTrash, FaUserEdit } from 'react-icons/fa'

const UserConfirmationModal = ({
  isOpen,
  onClose,
  onConfirm,
  type,
  user,
  loading = false
}) => {
  if (!isOpen) return null

  const getModalContent = () => {
    switch (type) {
      case 'delete':
        return {
          icon: <FaTrash className="w-8 h-8 text-red-600" />,
          title: 'Hapus User',
          message: `Apakah Anda yakin ingin menghapus user "${user?.name || 'Unknown'}" (${user?.email || 'No email'})?`,
          confirmText: 'Ya, Hapus',
          confirmClass: 'bg-red-600 hover:bg-red-700 text-white',
          cancelText: 'Batal'
        }
      case 'edit':
        return {
          icon: <FaUserEdit className="w-8 h-8 text-blue-600" />,
          title: 'Edit User',
          message: `Apakah Anda yakin ingin mengedit data user "${user?.name || 'Unknown'}"?`,
          confirmText: 'Ya, Edit',
          confirmClass: 'bg-blue-600 hover:bg-blue-700 text-white',
          cancelText: 'Batal'
        }
      case 'role':
        return {
          icon: <FaCheck className="w-8 h-8 text-green-600" />,
          title: 'Ubah Role User',
          message: `Apakah Anda yakin ingin mengubah role user "${user?.name || 'Unknown'}" menjadi "${user?.role || 'Unknown'}"?`,
          confirmText: 'Ya, Ubah',
          confirmClass: 'bg-green-600 hover:bg-green-700 text-white',
          cancelText: 'Batal'
        }
      case 'bulk-delete':
        return {
          icon: <FaTrash className="w-8 h-8 text-red-600" />,
          title: 'Hapus Multiple User',
          message: `Apakah Anda yakin ingin menghapus ${user?.count || 0} user yang dipilih?`,
          confirmText: 'Ya, Hapus',
          confirmClass: 'bg-red-600 hover:bg-red-700 text-white',
          cancelText: 'Batal'
        }
      case 'bulk-role':
        return {
          icon: <FaCheck className="w-8 h-8 text-green-600" />,
          title: 'Ubah Role Multiple User',
          message: `Apakah Anda yakin ingin mengubah role ${user?.count || 0} user yang dipilih menjadi "${user?.role || 'Unknown'}"?`,
          confirmText: 'Ya, Ubah',
          confirmClass: 'bg-green-600 hover:bg-green-700 text-white',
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
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full mx-4 transform transition-all duration-300 scale-100">
        {/* Header */}
        <div className="flex items-center justify-center p-6 border-b border-gray-200">
          <div className="flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full">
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

          {/* User Details */}
          {user && user.id && (
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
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
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {content.cancelText}
          </button>
          <button
            onClick={onConfirm}
            disabled={loading}
            className={`flex-1 px-4 py-3 rounded-lg font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${content.confirmClass}`}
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

export default UserConfirmationModal
