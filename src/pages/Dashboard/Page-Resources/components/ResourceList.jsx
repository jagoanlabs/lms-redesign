import React from 'react'
import ResourceCard from './ResourceCard'

const ResourceList = ({
  filteredResources,
  handleDelete,
  setPreviewImage,
}) => {
  if (filteredResources.length === 0) {
    return (
      <div className="col-span-full text-center py-8 sm:py-12">
        <svg
          className="mx-auto h-10 w-10 sm:h-12 sm:w-12 text-gray-400 mb-3 sm:mb-4"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
          />
        </svg>
        <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
          Tidak ada resource ditemukan
        </h3>
        <p className="text-sm sm:text-base text-gray-600 px-4">
          Coba ubah kata kunci pencarian atau pilih tipe yang berbeda.
        </p>
      </div>
    )
  }

  return (
    <>
      {filteredResources.map((resource, idx) => (
        <ResourceCard
          key={idx}
          resource={resource}
          handleDelete={handleDelete}
          setPreviewImage={setPreviewImage}
        />
      ))}
    </>
  )
}

export default ResourceList
