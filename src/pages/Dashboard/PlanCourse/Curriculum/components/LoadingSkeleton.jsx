import React from 'react'

const LoadingSkeleton = () => {
  return (
    <div className="space-y-4">
      {/* Skeleton untuk 3 sections */}
      {[...Array(3)].map((_, idx) => (
        <div key={idx} className="bg-white rounded-md shadow-sm border border-gray-100 animate-pulse">
          {/* Skeleton header section */}
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-gray-200 rounded-full shimmer"></div>
              <div className="h-6 bg-gray-200 rounded flex-1 max-w-xs shimmer"></div>
              <div className="w-8 h-8 bg-gray-200 rounded shimmer"></div>
              <div className="w-8 h-8 bg-gray-200 rounded shimmer"></div>
              <div className="w-8 h-8 bg-gray-200 rounded shimmer"></div>
              <div className="w-8 h-8 bg-gray-200 rounded shimmer"></div>
            </div>
          </div>
          
          {/* Skeleton untuk items dalam section */}
          <div className="p-6 pt-4">
            <div className="space-y-3">
              {[...Array(2)].map((_, itemIdx) => (
                <div key={itemIdx} className="bg-gray-50 rounded-md border border-gray-200 p-4">
                  {/* Item header */}
                  <div className="flex items-center gap-3">
                    <div className="w-5 h-5 bg-gray-200 rounded shimmer"></div>
                    <div className="h-4 bg-gray-200 rounded flex-1 max-w-md shimmer"></div>
                    <div className="w-16 h-6 bg-gray-200 rounded-full shimmer"></div>
                    <div className="w-20 h-6 bg-gray-200 rounded shimmer"></div>
                    <div className="w-6 h-6 bg-gray-200 rounded shimmer"></div>
                    <div className="w-6 h-6 bg-gray-200 rounded shimmer"></div>
                    <div className="w-6 h-6 bg-gray-200 rounded shimmer"></div>
                    <div className="w-6 h-6 bg-gray-200 rounded shimmer"></div>
                  </div>
                  
                  {/* Skeleton untuk expanded content */}
                  <div className="mt-4 space-y-4">
                    {/* Content section */}
                    <div className="bg-white rounded-md border border-gray-200 p-4">
                      <div className="h-4 bg-gray-200 rounded w-20 mb-3 shimmer"></div>
                      <div className="h-8 bg-gray-200 rounded shimmer"></div>
                    </div>
                    
                    {/* Description section */}
                    <div className="bg-white rounded-md border border-gray-200 p-4">
                      <div className="h-4 bg-gray-200 rounded w-24 mb-3 shimmer"></div>
                      <div className="h-16 bg-gray-200 rounded shimmer"></div>
                    </div>
                    
                    {/* Resources section */}
                    <div className="bg-white rounded-md border border-gray-200 p-4">
                      <div className="h-4 bg-gray-200 rounded w-20 mb-3 shimmer"></div>
                      <div className="space-y-2">
                        <div className="h-3 bg-gray-200 rounded w-32 shimmer"></div>
                        <div className="h-3 bg-gray-200 rounded w-28 shimmer"></div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
              
              {/* Skeleton untuk add item buttons */}
              <div className="mt-6">
                <div className="h-4 bg-gray-200 rounded w-24 mb-3 shimmer"></div>
                <div className="flex gap-3">
                  <div className="flex-1 h-10 bg-gray-200 rounded-md shimmer"></div>
                  <div className="flex-1 h-10 bg-gray-200 rounded-md shimmer"></div>
                  <div className="flex-1 h-10 bg-gray-200 rounded-md shimmer"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      ))}
      
      {/* Skeleton untuk add section form */}
      <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-gray-200 rounded-full shimmer"></div>
          <div className="flex-1">
            <div className="h-4 bg-gray-200 rounded w-32 mb-2 shimmer"></div>
            <div className="h-3 bg-gray-200 rounded w-48 mb-3 shimmer"></div>
            <div className="flex items-center gap-3">
              <div className="flex-1 h-12 bg-gray-200 rounded-md shimmer"></div>
              <div className="w-24 h-12 bg-gray-200 rounded-md shimmer"></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoadingSkeleton