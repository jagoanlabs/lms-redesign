import React from 'react'
import { getTypeColor, formatDate } from '../utils/index'
import ImagePreview from './ImagePreview'

const ResourceCard = ({
  resource,
  handleDelete,
  setPreviewImage,
}) => {
  return (
    <div className="bg-white rounded-md border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all duration-200 overflow-hidden">
      {/* Image Preview untuk tipe gambar - Mobile Responsive */}
      <div className="aspect-video overflow-hidden rounded-t-lg">
        <ImagePreview resource={resource} setPreviewImage={setPreviewImage} />
      </div>

      {/* Content - Mobile Responsive */}
      <div className="p-3 sm:p-4">
        <div className="flex items-start justify-between mb-2 sm:mb-3 gap-2">
          <div className="flex-1 min-w-0">
            <h3 className="text-xs sm:text-sm font-medium text-gray-900 truncate mb-1">
              {resource.name}
            </h3>
            <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2">
              <span
                className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium w-fit ${getTypeColor(resource.type)}`}
              >
                {resource.type}
              </span>
              {resource.createdAt && (
                <span className="text-xs text-gray-500">
                  {formatDate(resource.createdAt)}
                </span>
              )}
            </div>
          </div>
          
          {/* Delete Button - Mobile Responsive */}
          <button
            onClick={() => handleDelete(resource.id, resource.name)}
            className="text-gray-400 hover:text-red-500 hover:bg-red-50 p-1 sm:p-1.5 rounded-md transition-colors flex-shrink-0"
            title="Delete file"
          >
            <svg className="w-3.5 h-3.5 sm:w-4 sm:h-4" fill="currentColor" viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>
      </div>
    </div>
  )
}

export default ResourceCard
