import React from 'react'
import { FaEdit, FaTrash, FaFolder } from 'react-icons/fa'

const CategoryCard = ({
  category,
  index,
  selectedIds,
  toggleSelectOne,
  handleEdit,
  openConfirmModal,
  deleteLoading,
  editLoading,
  showAdd,
  handleDragStart,
  handleDragEnter,
  handleDragEnd,
  deleteError,
}) => {
  return (
    <div
      className="px-4 sm:px-6 py-3 sm:py-4 hover:bg-gray-50 transition-colors cursor-move"
      draggable
      onDragStart={() => handleDragStart(index)}
      onDragEnter={() => handleDragEnter(index)}
      onDragEnd={handleDragEnd}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center space-x-3 sm:space-x-4 min-w-0 flex-1">
          <input
            type="checkbox"
            checked={selectedIds.includes(category.id)}
            onChange={() => toggleSelectOne(category.id)}
            className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4 flex-shrink-0"
          />
          <div className="h-8 w-8 sm:h-10 sm:w-10 bg-gradient-to-br from-pink-400 to-pink-600 rounded-md flex items-center justify-center flex-shrink-0">
            <FaFolder className="text-white w-3 h-3 sm:w-4 sm:h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="font-medium text-gray-900 text-sm sm:text-base truncate">{category.name}</h3>
            <p className="text-xs sm:text-sm text-gray-500">Category #{index + 1}</p>
          </div>
        </div>
        <div className="flex space-x-1 sm:space-x-2 flex-shrink-0">
          <button
            onClick={() => handleEdit(category)}
            className="p-1.5 sm:p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors"
            title="Edit category"
            disabled={editLoading || deleteLoading === category.id || showAdd}
          >
            <FaEdit className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
          <button
            onClick={() => openConfirmModal([category.id], [category.name])}
            className="p-1.5 sm:p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors"
            title="Delete category"
            disabled={deleteLoading === category.id || editLoading || showAdd}
          >
            {deleteLoading === category.id ? (
              <div className="w-3.5 h-3.5 sm:w-4 sm:h-4 border-2 border-pink-600 border-t-transparent rounded-md animate-spin"></div>
            ) : (
              <FaTrash className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            )}
          </button>
        </div>
      </div>
      {deleteError && deleteLoading === category.id && (
        <div className="text-red-500 text-xs sm:text-sm mt-2 ml-11 sm:ml-14">{deleteError}</div>
      )}
    </div>
  )
}

export default CategoryCard
