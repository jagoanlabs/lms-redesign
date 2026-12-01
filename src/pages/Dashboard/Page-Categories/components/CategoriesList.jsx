import React from 'react'
import CategoryCard from './CategoryCard'

const CategoriesList = ({
  filteredCategories,
  selectedIds,
  isAllSelected,
  toggleSelectAll,
  toggleSelectOne,
  openConfirmModal,
  categories,
  handleEdit,
  deleteLoading,
  editLoading,
  showAdd,
  handleDragStart,
  handleDragEnter,
  handleDragEnd,
  deleteError,
}) => {
  return (
    <div className="bg-white rounded-md shadow-sm overflow-hidden">
      {/* Table Header - Mobile Responsive */}
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-100 bg-gray-50">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-0">
          <div className="flex items-center space-x-3 sm:space-x-4">
            <input
              type="checkbox"
              checked={isAllSelected}
              onChange={toggleSelectAll}
              className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4"
            />
            <span className="text-xs sm:text-sm font-medium text-gray-700">
              {selectedIds.length > 0
                ? `${selectedIds.length} selected`
                : 'Select all'}
            </span>
          </div>
          {selectedIds.length > 0 && (
            <button
              onClick={() =>
                openConfirmModal(
                  selectedIds,
                  categories
                    .filter((c) => selectedIds.includes(c.id))
                    .map((c) => c.name),
                )
              }
              className="w-full sm:w-auto px-3 py-1.5 sm:py-1 text-xs sm:text-sm bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors"
            >
              Delete Selected
            </button>
          )}
        </div>
      </div>

      {/* Categories Cards - Mobile Optimized */}
      <div className="divide-y divide-gray-100">
        {filteredCategories.map((category, idx) => (
          <CategoryCard
            key={category.id}
            category={category}
            index={idx}
            selectedIds={selectedIds}
            toggleSelectOne={toggleSelectOne}
            handleEdit={handleEdit}
            openConfirmModal={openConfirmModal}
            deleteLoading={deleteLoading}
            editLoading={editLoading}
            showAdd={showAdd}
            handleDragStart={handleDragStart}
            handleDragEnter={handleDragEnter}
            handleDragEnd={handleDragEnd}
            deleteError={deleteError}
          />
        ))}
      </div>
    </div>
  )
}

export default CategoriesList
