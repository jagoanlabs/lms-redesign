import React from 'react'

const ProfileCancelModal = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-md flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-md p-4 sm:p-6 max-w-md w-full mx-4">
        <div className="flex items-start sm:items-center mb-4 gap-3 sm:gap-4">
          <div className="w-10 h-10 sm:w-12 sm:h-12 bg-yellow-100 rounded-md flex items-center justify-center flex-shrink-0">
            <svg
              className="w-5 h-5 sm:w-6 sm:h-6 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
              Batalkan Perubahan?
            </h3>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Anda memiliki perubahan yang belum disimpan. Apakah Anda yakin
              ingin membatalkannya?
            </p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row justify-end gap-2 sm:gap-3">
          <button
            onClick={onCancel}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm"
          >
            Lanjutkan Edit
          </button>
          <button
            onClick={onConfirm}
            className="w-full sm:w-auto px-4 py-2.5 sm:py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors text-sm"
          >
            Batalkan Perubahan
          </button>
        </div>
      </div>
    </div>
  )
}

export default ProfileCancelModal
