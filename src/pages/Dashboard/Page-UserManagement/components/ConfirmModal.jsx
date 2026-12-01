import React from 'react'
import { FaExclamationCircle } from 'react-icons/fa'

const ConfirmModal = ({
  confirmModal,
  closeConfirmModal,
  handleConfirmDelete,
}) => {
  if (!confirmModal.open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
      <div className="bg-white rounded-md shadow-2xl w-full max-w-md mx-auto border-2 border-red-200 transform transition-all duration-300 ease-out">
        {/* Header with Icon */}
        <div className="flex flex-col items-center p-6">
          <div className="w-16 h-16 rounded-md bg-red-100 flex items-center justify-center mb-4">
            <FaExclamationCircle className="w-12 h-12 text-red-600" />
          </div>
          
          <h3 className="text-xl font-bold text-gray-900 text-center mb-2">
            Konfirmasi Tindakan
          </h3>
          
          <p className="text-gray-600 text-center mb-6">
            Apakah Anda yakin ingin menghapus pengguna ini?
            Data yang terkait akan ikut terhapus.
          </p>

          {/* Items to be deleted */}
          <div className="mb-6 p-4 bg-gray-50 rounded-md w-full">
            <h3 className="text-sm font-semibold text-gray-800 mb-2">
              Pengguna yang akan dihapus:
            </h3>
            <div className="space-y-1">
              {confirmModal.names && confirmModal.names.length > 0 ? (
                confirmModal.names.map((name, i) => (
                  <div key={i} className="text-sm text-gray-600">
                    • {name}
                  </div>
                ))
              ) : (
                <div className="text-sm text-gray-600">
                  • {confirmModal.name || 'Unknown'}
                </div>
              )}
            </div>
          </div>

          {/* Help Text */}
          <div className="text-center mb-6">
            <p className="text-xs text-gray-500">
              Tindakan ini dapat diubah atau dibatalkan kapan saja sesuai kebutuhan
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 w-full">
            <button
              onClick={closeConfirmModal}
              className="flex-1 px-6 py-2 text-gray-600 bg-white border-2 border-gray-300 rounded-md font-medium hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Batal
            </button>
            <button
              onClick={handleConfirmDelete}
              className="flex-1 px-6 py-2 text-red-600 bg-white border-2 border-red-200 rounded-md font-medium hover:bg-red-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
            >
              Ya, Hapus
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
