import React from 'react'
import { FiFilter, FiRefreshCw, FiSearch } from 'react-icons/fi'

const FilterControls = ({ 
  statusFilter, 
  applyFilter, 
  onRefresh,
  totalCount,
  filteredCount,
  searchQuery,
  setSearchQuery,
}) => {
  return (
    <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 mb-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        {/* Filter Section */}
        <div className="flex flex-col sm:flex-row sm:items-center gap-3">
          <div className="flex items-center gap-2">
            <FiFilter className="w-4 h-4 text-gray-500" />
            <span className="text-sm font-medium text-gray-700">Filter Status:</span>
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => applyFilter(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors cursor-pointer"
          >
            <option value="all">Semua Status</option>
            <option value="pending">Pending / Baru</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Count & Refresh Section */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          {/* Search */}
          <div className="relative flex-1 sm:flex-none sm:w-72">
            <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              type="text"
              placeholder="Cari course atau participant..."
              className="w-full pl-9 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
            />
          </div>

          <div className="text-sm text-gray-600">
            <span className="font-medium">{filteredCount}</span> dari{' '}
            <span className="font-medium">{totalCount}</span> enrollment
          </div>
          
          <button
            onClick={onRefresh}
            className="flex items-center gap-2 px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-md transition-colors cursor-pointer"
            title="Refresh data"
          >
            <FiRefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default FilterControls
