import React from 'react'
import { FaEdit, FaTrash, FaFolder } from 'react-icons/fa'

const SubcategoryCard = ({
  subcategory,
  index,
  selectedIds,
  toggleSelectOne,
  handleEdit,
  handleDelete,
  deleteLoading,
  editLoading,
  showAdd,
}) => {
  return (
    <div className="px-4 sm:px-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
          <input
            type="checkbox"
            checked={selectedIds.includes(subcategory.id)}
            onChange={() => toggleSelectOne(subcategory.id)}
            className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4 flex-shrink-0"
          />
          <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full flex items-center justify-center flex-shrink-0">
            <FaFolder className="text-white w-3 h-3 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">
              {subcategory.name}
            </h3>
            <p className="text-xs sm:text-sm text-gray-500">
              Subcategory #{index + 1}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
          <button
            onClick={() => handleEdit(subcategory)}
            className="p-1.5 sm:p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded transition-colors"
            title="Edit"
            disabled={
              editLoading || deleteLoading === subcategory.id || showAdd
            }
          >
            <FaEdit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={() => handleDelete(subcategory.id)}
            className="p-1.5 sm:p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded transition-colors"
            title="Delete"
            disabled={
              deleteLoading === subcategory.id || editLoading || showAdd
            }
          >
            {deleteLoading === subcategory.id ? (
              <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <FaTrash className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default SubcategoryCard
