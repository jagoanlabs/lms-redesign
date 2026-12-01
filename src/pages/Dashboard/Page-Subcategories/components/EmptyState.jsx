import React from 'react'
import { FaFolder, FaPlus } from 'react-icons/fa'

const EmptyState = ({ searchTerm, setSearchTerm, setShowAdd }) => {
  return (
    <div className="bg-white rounded-md shadow-sm p-8 sm:p-12 text-center">
      <FaFolder className="mx-auto text-gray-400 text-3xl sm:text-4xl mb-4" />
      <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-2">
        {searchTerm ? 'No subcategories found' : 'No subcategories yet'}
      </h3>
      <p className="text-gray-500 mb-4 text-sm sm:text-base">
        {searchTerm
          ? 'Try adjusting your search criteria'
          : 'Subcategories will appear here once they are created'}
      </p>
      {searchTerm && (
        <button
          onClick={() => setSearchTerm('')}
          className="text-pink-600 hover:text-pink-700 font-medium text-sm sm:text-base"
        >
          Clear search
        </button>
      )}
      {!searchTerm && (
        <button
          className="bg-pink-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-md font-semibold hover:bg-pink-700 transition shadow-lg flex items-center space-x-2 mx-auto text-sm sm:text-base"
          onClick={() => setShowAdd(true)}
        >
          <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
          <span>Add First Subcategory</span>
        </button>
      )}
    </div>
  )
}

export default EmptyState
