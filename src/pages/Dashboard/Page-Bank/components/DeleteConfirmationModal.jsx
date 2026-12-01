import React from 'react'
import { FiAlertTriangle, FiX } from 'react-icons/fi'

const DeleteConfirmationModal = ({
  showDeleteModal,
  selectedAccount,
  onCancel,
  onConfirm,
}) => {
  if (!showDeleteModal || !selectedAccount) return null

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-3 sm:p-4">
      <div className="bg-white rounded-md sm:rounded-lg shadow-2xl w-full max-w-sm sm:max-w-md mx-2 transform transition-all duration-300 scale-100 opacity-100">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-4 sm:p-5 lg:p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <div className="p-2 sm:p-3 bg-red-100 rounded-md sm:rounded-md flex-shrink-0">
              <FiAlertTriangle className="w-5 h-5 sm:w-6 sm:h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg sm:text-xl lg:text-2xl font-semibold text-gray-800">
                Konfirmasi Hapus
              </h3>
              <p className="text-sm sm:text-base text-gray-600">
                Hapus akun bank ini?
              </p>
            </div>
          </div>
          <button
            onClick={onCancel}
            className="p-2 sm:p-3 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md sm:rounded-md transition-all duration-200 flex-shrink-0"
          >
            <FiX className="w-5 h-5 sm:w-6 sm:h-6" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-5 lg:p-6">
          <div className="mb-4 sm:mb-6">
            <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
              Anda yakin ingin menghapus akun bank{' '}
              <span className="font-semibold text-gray-800">
                {selectedAccount.bank_name}
              </span>{' '}
              dengan nomor rekening{' '}
              <span className="font-mono font-semibold text-gray-800">
                {selectedAccount.account_number}
              </span>
              ?
            </p>
            <div className="bg-red-50 border border-red-200 rounded-md sm:rounded-md p-3 sm:p-4">
              <p className="text-sm sm:text-base text-red-700">
                <strong>⚠️ Peringatan:</strong> Tindakan ini tidak dapat dibatalkan.
                Semua data akun bank akan dihapus secara permanen.
              </p>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <button
              onClick={onCancel}
              className="flex-1 px-4 sm:px-6 py-3 sm:py-4 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 hover:border-gray-400 rounded-md sm:rounded-md transition-all duration-200 font-medium text-sm sm:text-base"
            >
              Batal
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 px-4 sm:px-6 py-3 sm:py-4 bg-red-600 hover:bg-red-700 text-white rounded-md sm:rounded-md transition-all duration-200 font-medium text-sm sm:text-base shadow-lg hover:shadow-xl"
            >
              Hapus Akun
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DeleteConfirmationModal