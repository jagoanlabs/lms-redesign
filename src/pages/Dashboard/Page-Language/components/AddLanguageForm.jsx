import React from 'react'

const AddLanguageModal = ({
  showModal,
  onClose,
  newLang,
  setNewLang,
  saving,
  handleAdd,
}) => {
  if (!showModal) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-md mx-auto animate-slideUp">
        <div className="p-4 sm:p-6">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <h2 className="text-lg sm:text-xl font-bold text-gray-900">Add New Language</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 p-1.5 sm:p-2 rounded-md hover:bg-gray-100 transition-colors"
            >
              <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          <form onSubmit={handleAdd} className="space-y-4">
            <div>
              <label htmlFor="languageName" className="block text-xs sm:text-sm font-medium text-gray-700 mb-2">
                Language Name
              </label>
              <input
                id="languageName"
                type="text"
                className="w-full border border-gray-300 rounded-md px-3 py-2.5 sm:py-2 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm"
                placeholder="Enter language name..."
                value={newLang}
                onChange={(e) => setNewLang(e.target.value)}
                disabled={saving}
                autoFocus
              />
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-end gap-3 pt-4">
              <button
                type="button"
                onClick={onClose}
                disabled={saving}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving || !newLang.trim()}
                className="w-full sm:w-auto px-6 py-2.5 sm:py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 transition-colors disabled:bg-gray-300 disabled:cursor-not-allowed disabled:transform-none flex items-center justify-center gap-2 text-sm"
              >
                {saving ? (
                  <>
                    <svg
                      className="animate-spin h-4 w-4"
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
                    Saving...
                  </>
                ) : (
                  'Add Language'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default AddLanguageModal
