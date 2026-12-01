import React from 'react'
import { FiX, FiTrash2, FiAlertTriangle } from 'react-icons/fi'
import { FaBuilding } from 'react-icons/fa'

const DeleteBankModal = ({ show, onClose, onConfirm, selectedBank, loading }) => {
  if (!show || !selectedBank) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md animate-fade-in">
        {/* Header */}
        <div className="px-6 py-5 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-red-100 rounded-md flex items-center justify-center">
                <FiAlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Hapus Bank</h2>
                <p className="text-sm text-gray-500">Konfirmasi penghapusan bank</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-md hover:bg-gray-100 flex items-center justify-center transition-colors"
              disabled={loading}
            >
              <FiX className="w-4 h-4 text-gray-400" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Bank Info */}
          <div className="bg-gray-50 rounded-md p-4 mb-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-pink-100 rounded-md flex items-center justify-center">
                <FaBuilding className="w-6 h-6 text-pink-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 text-lg">
                  {selectedBank.name}
                </h3>
                <div className="flex items-center gap-4 mt-1">
                  <span className="text-sm text-gray-500">
                    ID: {selectedBank.id}
                  </span>
                  <span className="text-sm text-gray-500">
                    Kode: {selectedBank.code || 'N/A'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Warning Message */}
          <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
            <div className="flex items-start gap-3">
              <FiAlertTriangle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
              <div>
                <h4 className="font-medium text-red-800 mb-1">
                  Peringatan!
                </h4>
                <p className="text-sm text-red-700">
                  Anda akan menghapus bank <strong>"{selectedBank.name}"</strong> dari sistem. 
                  Tindakan ini tidak dapat dibatalkan dan akan mempengaruhi semua data terkait bank ini.
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors disabled:opacity-50"
              disabled={loading}
            >
              Batal
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex-1 px-4 py-3 bg-red-600 hover:bg-red-700 text-white rounded-md font-medium transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              disabled={loading}
            >
              {loading ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-md animate-spin"></div>
                  Menghapus...
                </>
              ) : (
                <>
                  <FiTrash2 className="w-4 h-4" />
                  Hapus Bank
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DeleteBankModal
