import React from 'react'

const ErrorState = ({ error, fetchLanguages }) => {
  return (
    <div className="p-8 text-center">
      <div className="w-16 h-16 bg-red-100 rounded-md flex items-center justify-center mx-auto mb-4">
        <svg
          className="w-8 h-8 text-red-500"
          fill="currentColor"
          viewBox="0 0 20 20"
        >
          <path
            fillRule="evenodd"
            d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </div>
      <h3 className="text-lg font-semibold text-gray-900 mb-2">
        Error Loading Languages
      </h3>
      <p className="text-gray-600 mb-4">{error}</p>
      <button
        onClick={fetchLanguages}
        className="bg-pink-600 text-white px-4 py-2 rounded-md font-medium hover:bg-pink-700 transition-colors"
      >
        Try Again
      </button>
    </div>
  )
}

export default ErrorState
