import React, { useState } from 'react'
import { getImageUrl } from '../../../../utils/api/content/ResourceSideApi'

const ImagePreview = ({ resource, setPreviewImage }) => {
  const [imageError, setImageError] = useState(false)
  const imageUrl = getImageUrl(resource.downloadUrl, resource.id)

  if (resource.type !== 'gambar' || !imageUrl) {
    return null
  }

  return (
    <div className="mb-4">
      {!imageError ? (
        <img
          src={imageUrl}
          alt={resource.name}
          className="w-full h-32 object-cover rounded-md border border-gray-200 cursor-pointer hover:opacity-80 transition-opacity"
          onError={() => setImageError(true)}
          onClick={() =>
            setPreviewImage({ url: imageUrl, name: resource.name })
          }
          title="Klik untuk preview gambar"
        />
      ) : (
        <div className="w-full h-32 bg-gray-100 rounded-md border border-gray-200 flex items-center justify-center">
          <svg
            className="w-8 h-8 text-gray-400"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
              clipRule="evenodd"
            />
          </svg>
        </div>
      )}
    </div>
  )
}

export default ImagePreview
