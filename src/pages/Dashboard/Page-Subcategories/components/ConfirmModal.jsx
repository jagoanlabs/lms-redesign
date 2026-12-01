import React from 'react'
import { FaExclamationCircle } from 'react-icons/fa'

const ConfirmModal = ({
  confirmModal,
  closeConfirmModal,
  handleConfirmDelete,
}) => {
  if (!confirmModal.open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-4">
      <div className="bg-white rounded-md shadow-2xl w-full max-w-md mx-auto border-2 border-red-200 transform transition-all duration-300 ease-out">
        {/* Header with Icon - Mobile Responsive */}
        <div className="flex flex-col items-center p-4 sm:p-6">
          <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-md bg-red-100 flex items-center justify-center mb-3 sm:mb-4">
            <FaExclamationCircle className="w-8 h-8 sm:w-12 sm:h-12 text-red-600" />
          </div>
          
          <h3 className="text-lg sm:text-xl font-bold text-gray-900 text-center mb-2">
            Konfirmasi Tindakan
          </h3>
          
          <p className="text-xs sm:text-sm text-gray-600 text-center mb-4 sm:mb-6">
            Apakah Anda yakin ingin menghapus{' '}
            {confirmModal.ids.length > 1 ? 'subkategori-subkategori ini' : 'subkategori ini'}?
            Data yang terkait akan ikut terhapus.
          </p>

          {/* Items to be deleted - Mobile Responsive */}
          <div className="mb-4 sm:mb-6 p-3 sm:p-4 bg-gray-50 rounded-md w-full">
            <h3 className="text-xs sm:text-sm font-semibold text-gray-800 mb-2">
              {confirmModal.ids.length > 1 ? 'Subkategori yang akan dihapus:' : 'Subkategori yang akan dihapus:'}
            </h3>
            <div className="space-y-1">
              {confirmModal.names.map((name, i) => (
                <div key={i} className="text-xs sm:text-sm text-gray-600">
                  • {name}
                </div>
              ))}
            </div>
          </div>

          {/* Help Text - Mobile Responsive */}
          <div className="text-center mb-4 sm:mb-6">
            <p className="text-xs text-gray-500">
              Tindakan ini dapat diubah atau dibatalkan kapan saja sesuai kebutuhan
            </p>
          </div>

          {/* Action Buttons - Mobile Responsive */}
          <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 w-full">
            <button
              onClick={closeConfirmModal}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-2 text-gray-600 bg-white border-2 border-gray-300 rounded-md font-medium hover:bg-gray-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 text-sm sm:text-base"
            >
              Batal
            </button>
            <button
              onClick={handleConfirmDelete}
              className="flex-1 px-4 sm:px-6 py-2.5 sm:py-2 text-red-600 bg-white border-2 border-red-200 rounded-md font-medium hover:bg-red-50 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 text-sm sm:text-base"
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
