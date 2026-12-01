import React from 'react'

const BulkActions = ({
  selectedIds,
  handleBulkDelete,
  setSelectedIds,
}) => {
  if (selectedIds.length === 0) return null

  return (
    <div className="sticky bottom-4 left-0 right-0 z-20 flex flex-col sm:flex-row sm:flex-wrap gap-2 mt-4 items-start sm:items-center bg-pink-50 border border-pink-200 rounded-lg px-3 sm:px-4 py-2 shadow-lg mx-1 sm:mx-0">
      <span className="font-semibold text-pink-700 text-sm sm:text-base mb-2 sm:mb-0">
        {selectedIds.length} dipilih
      </span>
      <div className="flex flex-wrap gap-2 w-full sm:w-auto">
        <button
          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1.5 sm:py-1 rounded text-xs sm:text-sm focus:ring-2 focus:ring-red-300 transition-colors"
          onClick={handleBulkDelete}
          aria-label="Hapus massal"
        >
          <span className="sm:hidden">Hapus</span>
          <span className="hidden sm:inline">Hapus Massal</span>
        </button>
        <button
          className="text-gray-500 hover:text-pink-600 underline text-xs sm:text-sm focus:ring-2 focus:ring-pink-300 px-2"
          onClick={() => setSelectedIds([])}
          aria-label="Bersihkan pilihan"
        >
          <span className="sm:hidden">Clear</span>
          <span className="hidden sm:inline">Bersihkan Pilihan</span>
        </button>
      </div>
    </div>
  )
}

export default BulkActions