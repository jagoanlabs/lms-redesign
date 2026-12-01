import React from 'react'
import { FaCheckCircle, FaExclamationCircle } from 'react-icons/fa'

const DeleteModal = ({
  showDelete,
  deleteLoading,
  handleDelete,
  closeDelete,
  deleteError,
  deleteSuccess,
}) => {
  if (!showDelete) return null

  // Modal status: error/success/confirm
  let modalIcon = <FaExclamationCircle className="w-16 h-16 text-pink-600 mb-4" />
  let modalTitle = 'Hapus Pengguna Ini?'
  let modalDesc = 'Apakah Anda yakin ingin menghapus pengguna ini?'
  let okColor = 'bg-pink-600'
  let okText = 'Ya, Hapus'
  let showActions = true
  if (deleteSuccess) {
    modalIcon = <FaCheckCircle className="w-16 h-16 text-green-500 mb-4" />
    modalTitle = 'Berhasil menghapus user'
    modalDesc = 'Data user berhasil dihapus.'
    okColor = 'bg-green-600'
    okText = 'OK'
    showActions = false
  } else if (deleteError) {
    modalIcon = <FaExclamationCircle className="w-16 h-16 text-red-500 mb-4" />
    modalTitle = 'Gagal menghapus user'
    modalDesc = deleteError
    okColor = 'bg-red-600'
    okText = 'OK'
    showActions = false
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm relative flex flex-col items-center">
        <button
          className="absolute top-2 right-3 text-gray-400 hover:text-pink-600 text-2xl font-bold"
          onClick={closeDelete}
        >
          ×
        </button>
        <div className="flex flex-col items-center mb-4">
          {modalIcon}
          <h2 className="text-xl font-bold text-gray-800 mb-2 text-center">{modalTitle}</h2>
        </div>
        <div className="mb-4 text-gray-700 text-center">
          {modalDesc}
        </div>
        {showActions ? (
          <div className="flex gap-3 mt-2">
            <button
              className="bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-pink-700 transition focus:ring-2 focus:ring-pink-400 flex items-center gap-2"
              onClick={handleDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  Menghapus...
                </>
              ) : (
                <>
                  <FaCheckCircle className="w-4 h-4" />
                  Ya, Hapus
                </>
              )}
            </button>
            <button
              className="px-6 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100"
              onClick={closeDelete}
              disabled={deleteLoading}
            >
              Batal
            </button>
          </div>
        ) : (
          <button
            className={`${okColor} text-white px-6 py-2 rounded-lg font-semibold hover:opacity-90 transition focus:ring-2 focus:ring-pink-400 mt-2`}
            onClick={closeDelete}
          >
            {okText}
          </button>
        )}
      </div>
    </div>
  )
}

export default DeleteModal
