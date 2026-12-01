import React from 'react'

const EditModal = ({
  showEdit,
  editName,
  setEditName,
  editError,
  editLoading,
  handleEditSubmit,
  closeEditModal,
}) => {
  if (!showEdit) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl p-4 sm:p-8 w-full max-w-md relative">
        <button
          className="absolute top-2 sm:top-4 right-2 sm:right-4 text-gray-400 hover:text-gray-600 text-xl sm:text-2xl font-bold z-10"
          onClick={closeEditModal}
        >
          ×
        </button>
        <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-gray-900 pr-8">
          Edit Subcategory
        </h2>
        <form onSubmit={handleEditSubmit} className="space-y-4">
          <div>
            <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
              Subcategory Name
            </label>
            <input
              type="text"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full border border-gray-300 rounded-md px-3 sm:px-4 py-2.5 sm:py-3 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
              required
              autoFocus
            />
          </div>
          {editError && (
            <div className="text-red-500 text-xs sm:text-sm bg-red-50 p-3 rounded-md">
              {editError}
            </div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-pink-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-md font-semibold hover:bg-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              disabled={editLoading}
            >
              {editLoading ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50 transition text-sm sm:text-base"
              onClick={closeEditModal}
              disabled={editLoading}
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EditModal
