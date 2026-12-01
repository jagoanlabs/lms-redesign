import React from 'react'
import { FaFolder, FaPlus } from 'react-icons/fa'

const EmptyState = ({ searchTerm, setSearchTerm, setShowAdd }) => {
  return (
    <div className="bg-white rounded-md shadow-sm p-12 text-center">
      <FaFolder className="mx-auto text-gray-400 text-4xl mb-4" />
      <h3 className="text-lg font-medium text-gray-900 mb-2">
        {searchTerm ? 'No categories found' : 'No categories yet'}
      </h3>
      <p className="text-gray-500 mb-4">
        {searchTerm
          ? 'Try adjusting your search criteria'
          : 'Categories will appear here once they are created'}
      </p>
      {searchTerm && (
        <button
          onClick={() => setSearchTerm('')}
          className="text-pink-600 hover:text-pink-700 font-medium"
        >
          Clear search
        </button>
      )}
      {!searchTerm && (
        <button
          className="bg-pink-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-pink-700 transition shadow-lg flex items-center space-x-2 mx-auto"
          onClick={() => setShowAdd(true)}
        >
          <FaPlus className="w-4 h-4" />
          <span>Add First Category</span>
        </button>
      )}
    </div>
  )
}

export default EmptyState
