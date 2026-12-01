import React from 'react'

const LanguageHeader = ({ isAdmin, onAddClick }) => {
  return (
    <div className="mb-6 sm:mb-8">
      <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
              Language Management
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Manage available languages for the platform
            </p>
          </div>

          {/* Action Button - Mobile Responsive */}
          {isAdmin && (
            <div className="flex-shrink-0">
              <button
                onClick={onAddClick}
                className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium"
              >
                <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z"
                    clipRule="evenodd"
                  />
                </svg>
                <span className="hidden xs:inline">Add Language</span>
                <span className="xs:hidden">Add</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default LanguageHeader
