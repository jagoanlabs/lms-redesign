import React from 'react'

const BulkRoleModal = ({
  showBulkRole,
  selectedIds,
  bulkRole,
  setBulkRole,
  bulkRoleLoading,
  bulkRoleError,
  handleBulkRoleSubmit,
  closeBulkRole,
}) => {
  if (!showBulkRole) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md relative">
        <button
          className="absolute top-2 right-3 text-gray-400 hover:text-pink-600 text-2xl font-bold"
          onClick={closeBulkRole}
        >
          ×
        </button>
        <h2 className="text-lg font-bold mb-4 text-pink-700">
          Ubah Peran Massal ({selectedIds.length} dipilih)
        </h2>
        <form onSubmit={handleBulkRoleSubmit} className="flex flex-col gap-4">
          <select
            value={bulkRole}
            onChange={(e) => setBulkRole(e.target.value)}
            className="border rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-pink-300"
          >
            <option value="mentor">Mentor</option>
            <option value="participant">Peserta</option>
          </select>
          {bulkRoleError && (
            <div className="text-red-500 text-sm">{bulkRoleError}</div>
          )}
          <div className="flex gap-3 mt-2">
            <button
              type="submit"
              className="bg-pink-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed focus:ring-2 focus:ring-pink-400"
              disabled={bulkRoleLoading}
            >
              {bulkRoleLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              type="button"
              className="px-6 py-2 rounded-lg border border-gray-300 text-gray-600 hover:bg-gray-100 focus:ring-2 focus:ring-pink-200"
              onClick={closeBulkRole}
              disabled={bulkRoleLoading}
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default BulkRoleModal
