import React from 'react'

const LoadingSkeleton = () => {
  return (
    <div className="space-y-6">
      {/* Page Header Skeleton */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-6">
        <div className="p-4 sm:p-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
            <div className="h-8 w-32 bg-gray-200 rounded loading-shimmer"></div>
            <div className="h-10 w-32 bg-gray-200 rounded-lg loading-shimmer"></div>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="h-10 bg-gray-200 rounded-lg w-full sm:w-64 loading-shimmer"></div>
            <div className="h-10 bg-gray-200 rounded-lg w-full sm:w-32 loading-shimmer"></div>
          </div>
        </div>
      </div>

      {/* Table Skeleton */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="bg-pink-600 text-white">
                <th className="w-12 py-3 px-4 text-left">
                  <div className="h-4 w-4 bg-white rounded loading-shimmer"></div>
                </th>
                <th className="py-3 px-4 text-left min-w-[150px]">
                  <div className="h-4 w-16 bg-white rounded loading-shimmer"></div>
                </th>
                <th className="py-3 px-4 text-left min-w-[200px]">
                  <div className="h-4 w-16 bg-white rounded loading-shimmer"></div>
                </th>
                <th className="py-3 px-4 text-left min-w-[100px]">
                  <div className="h-4 w-16 bg-white rounded loading-shimmer"></div>
                </th>
                <th className="w-40 py-3 px-4 text-center">
                  <div className="h-4 w-16 bg-white rounded loading-shimmer mx-auto"></div>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Array.from({ length: 6 }).map((_, i) => (
                <tr key={i} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <div className="h-4 w-4 bg-gray-200 rounded loading-shimmer"></div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="space-y-2">
                      <div className="h-4 w-32 bg-gray-200 rounded loading-shimmer"></div>
                      <div className="h-3 w-48 bg-gray-200 rounded loading-shimmer"></div>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-4 w-48 bg-gray-200 rounded loading-shimmer"></div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="h-6 w-16 bg-gray-200 rounded-full loading-shimmer"></div>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <div className="flex gap-2 justify-center">
                      <div className="h-7 w-7 bg-gray-200 rounded-full loading-shimmer"></div>
                      <div className="h-7 w-7 bg-gray-200 rounded-full loading-shimmer"></div>
                      <div className="h-7 w-7 bg-gray-200 rounded-full loading-shimmer"></div>
                      <div className="h-7 w-7 bg-gray-200 rounded-full loading-shimmer"></div>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default LoadingSkeleton