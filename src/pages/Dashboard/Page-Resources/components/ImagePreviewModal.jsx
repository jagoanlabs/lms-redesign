import React from 'react'

const ImagePreviewModal = ({ previewImage, setPreviewImage }) => {
  if (!previewImage) return null

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4"
      onClick={() => setPreviewImage(null)}
    >
      <div
        className="bg-white rounded-md max-w-4xl max-h-full overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b">
          <h3 className="text-lg font-semibold text-gray-900">
            {previewImage.name}
          </h3>
          <button
            onClick={() => setPreviewImage(null)}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>
        <div className="p-4">
          <img
            src={previewImage.url}
            alt={previewImage.name}
            className="w-full h-auto max-h-96 object-contain"
          />
        </div>
      </div>
    </div>
  )
}

export default ImagePreviewModal
