import React from 'react'

const StatusMessages = ({
  successMsg,
  error,
  undoDelete,
  handleUndoDelete,
}) => {
  return (
    <>
      {successMsg && (
        <div className="mb-4 text-green-700 font-semibold bg-green-50 border border-green-200 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base">
          {successMsg}
          {undoDelete && (
            <button
              onClick={handleUndoDelete}
              className="ml-2 sm:ml-4 underline text-pink-700 font-bold"
              aria-label="Batal hapus"
              title="Batal hapus"
            >
              {'Batal hapus'}
            </button>
          )}
        </div>
      )}
      {error && (
        <div className="mb-4 text-red-600 font-semibold bg-red-50 border border-red-200 rounded-lg px-3 sm:px-4 py-2 text-sm sm:text-base">
          Terjadi kesalahan: {error}
        </div>
      )}
    </>
  )
}

export default StatusMessages
