import React from 'react'

const SuccessModal = ({ isOpen, onClose, message, title = "Berhasil!" }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-transparent flex items-center justify-center z-50">
      <div className="bg-white rounded-xl shadow-2xl p-6 sm:p-8 max-w-sm w-full mx-4 text-center transform transition-all duration-300 ease-in-out border border-gray-200">
        {/* Success Icon */}
        <div className="flex justify-center mb-6">
          <div className="bg-green-100 rounded-full p-4">
            <svg 
              className="w-12 h-12 text-green-600" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24" 
              xmlns="http://www.w3.org/2000/svg"
            >
              <path 
                strokeLinecap="round" 
                strokeLinejoin="round" 
                strokeWidth="2" 
                d="M5 13l4 4L19 7"
              />
            </svg>
          </div>
        </div>

        {/* Title */}
        <h3 className="text-xl font-bold text-gray-900 mb-4">
          {title}
        </h3>

        {/* Message */}
        <p className="text-gray-700 mb-8 text-base leading-relaxed">
          {message}
        </p>

        {/* OK Button */}
        <button
          onClick={onClose}
          className="w-full bg-green-600 text-white py-3 px-6 rounded-lg font-semibold text-base hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-opacity-50 transition-colors duration-200 transform hover:scale-105"
        >
          OK
        </button>
      </div>
    </div>
  )
}

export default SuccessModal
