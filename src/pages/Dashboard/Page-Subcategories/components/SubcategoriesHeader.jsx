import React from 'react'
import { FaPlus, FaSearch, FaFilter } from 'react-icons/fa'

const SubcategoriesHeader = ({
  searchTerm,
  setSearchTerm,
  setShowAdd,
  editId,
  selectedCategoryId,
  categories,
  handleCategoryFilterChange,
}) => {
  return (
    <div className="mb-6 sm:mb-8">
      <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
        {/* Header - Mobile Responsive */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
              Subcategories Management
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Manage subcategories for better course organization
            </p>
          </div>

          {/* Action Button - Mobile Responsive */}
          <div className="flex-shrink-0">
            <button
              className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium"
              onClick={() => setShowAdd(true)}
              disabled={editId}
            >
              <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
              <span className="hidden xs:inline">Add Subcategory</span>
              <span className="xs:hidden">Tambah</span>
            </button>
          </div>
        </div>

        {/* Search Bar - Mobile Optimized */}
        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
          <div className="flex-1">
            <div className="relative">
              <FaSearch className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <input
                type="text"
                placeholder="Search subcategories..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-8 sm:pl-10 pr-4 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm bg-white"
              />
            </div>
          </div>
          
          {/* Category Filter Dropdown */}
          <div className="flex-shrink-0">
            <div className="relative">
              <FaFilter className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <select
                value={selectedCategoryId}
                onChange={(e) => handleCategoryFilterChange(e.target.value)}
                className="w-full sm:w-auto pl-8 sm:pl-10 pr-8 sm:pr-10 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm bg-white appearance-none"
              >
                <option value="">All Categories</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
          
          <div className="flex-shrink-0">
            <button
              onClick={() => {
                setSearchTerm('')
                handleCategoryFilterChange('')
              }}
              className="w-full sm:w-auto px-3 sm:px-4 py-2.5 sm:py-2 text-gray-600 hover:text-gray-800 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-xs sm:text-sm"
            >
              Clear All
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SubcategoriesHeader
