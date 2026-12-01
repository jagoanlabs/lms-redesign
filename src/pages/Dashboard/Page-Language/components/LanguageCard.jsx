import React from 'react'

const LanguageCard = ({
  language,
  index,
  editId,
  editName,
  setEditName,
  saving,
  deleting,
  isAdmin,
  handleEdit,
  handleEditSave,
  handleDelete,
  cancelEdit,
}) => {
  return (
    <div className="px-4 sm:px-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 sm:gap-4 min-w-0 flex-1">
          <div className="w-6 h-6 sm:w-8 sm:h-6 bg-pink-100 rounded flex items-center justify-center flex-shrink-0">
            <span className="text-pink-600 font-medium text-xs sm:text-sm">
              {index + 1}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            {editId === language.id ? (
              <form onSubmit={handleEditSave} className="flex flex-col sm:flex-row gap-2 sm:gap-3">
                <input
                  type="text"
                  className="flex-1 border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-pink-200 focus:border-pink-500 text-sm"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    className="bg-pink-600 text-white px-3 sm:px-4 py-2 rounded-md font-medium hover:bg-pink-700 transition-colors disabled:opacity-50 text-xs sm:text-sm"
                    disabled={saving}
                  >
                    {saving ? 'Saving...' : 'Save'}
                  </button>
                  <button
                    type="button"
                    className="px-3 sm:px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors text-xs sm:text-sm"
                    onClick={cancelEdit}
                    disabled={saving}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <span className="text-gray-900 font-medium text-sm sm:text-base truncate">{language.name}</span>
            )}
          </div>
        </div>
        {isAdmin && editId !== language.id && (
          <div className="flex gap-1 sm:gap-2 flex-shrink-0">
            <button
              className="text-pink-600 hover:text-pink-800 p-1.5 sm:p-2 rounded-md hover:bg-pink-50 transition-colors"
              onClick={() => handleEdit(language.id, language.name)}
              disabled={saving || deleting}
              title="Edit language"
            >
              <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
            </button>
            <button
              className="text-red-600 hover:text-red-800 p-1.5 sm:p-2 rounded-md hover:bg-red-50 transition-colors"
              onClick={() => handleDelete(language.id)}
              disabled={saving || deleting === language.id}
              title="Delete language"
            >
              {deleting === language.id ? (
                <svg
                  className="animate-spin w-3.5 h-3.5 sm:w-4 sm:h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                    fill="none"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8v8z"
                  />
                </svg>
              ) : (
                <svg
                  className="w-3.5 h-3.5 sm:w-4 sm:h-4"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

export default LanguageCard
