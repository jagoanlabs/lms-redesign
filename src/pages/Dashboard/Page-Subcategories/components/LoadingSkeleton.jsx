import React from 'react'

const LoadingSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Header Skeleton */}
      <div className="bg-white rounded-md shadow-sm p-6 animate-pulse">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-3">
            <div className="p-2 sm:p-3 bg-gray-200 rounded-md w-10 h-10 sm:w-12 sm:h-12"></div>
            <div className="space-y-2">
              <div className="h-6 sm:h-8 lg:h-9 bg-gray-200 rounded w-48 sm:w-64 lg:w-80"></div>
              <div className="h-4 sm:h-5 lg:h-6 bg-gray-200 rounded w-64 sm:w-80 lg:w-96"></div>
            </div>
          </div>
          <div className="h-10 sm:h-12 bg-gray-200 rounded-md w-32 sm:w-40 lg:w-48"></div>
        </div>
      </div>

      {/* Search and Filter Skeleton */}
      <div className="bg-white rounded-md shadow-sm p-6 animate-pulse">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="h-10 bg-gray-200 rounded-md w-full sm:w-64"></div>
          <div className="h-10 bg-gray-200 rounded-md w-full sm:w-32"></div>
        </div>
      </div>

      {/* Subcategories List Skeleton */}
      <div className="bg-white rounded-md shadow-sm p-6 sm:p-8 animate-pulse">
        <div className="flex items-center justify-between mb-4 sm:mb-6">
          <div className="h-6 w-32 bg-gray-200 rounded"></div>
          <div className="h-6 w-24 bg-gray-200 rounded"></div>
        </div>
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="flex items-center justify-between py-3 sm:py-4 border-b border-gray-100 last:border-b-0"
          >
            <div className="flex items-center space-x-3 sm:space-x-4">
              <div className="h-8 w-8 bg-gray-200 rounded"></div>
              <div className="space-y-2">
                <div className="h-4 w-32 bg-gray-200 rounded"></div>
                <div className="h-3 w-24 bg-gray-200 rounded"></div>
              </div>
            </div>
            <div className="flex gap-2">
              <div className="h-8 w-16 bg-gray-200 rounded"></div>
              <div className="h-8 w-16 bg-gray-200 rounded"></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default LoadingSkeleton
