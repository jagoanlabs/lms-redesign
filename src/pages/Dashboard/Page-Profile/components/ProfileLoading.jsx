import React from 'react'
import SidebarResponsive from '../../../../components/Sidebar'
import DashboardHeader from '../../../../components/DashboardHeader'
import { useSidebar } from '../../../../hooks/useSidebar'

const ProfileLoading = () => {
  const { isCollapsed } = useSidebar()
  
  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f4f6f8' }}>
      <SidebarResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-7xl mx-auto">
            {/* Skeleton Header Halaman */}
            <div className="mb-6 animate-pulse">
              <div className="h-6 w-32 bg-gray-300 rounded mb-2"></div>
              <div className="h-4 w-80 bg-gray-300 rounded"></div>
            </div>

            {/* Skeleton Area Konten */}
            <div className="flex flex-col lg:flex-row gap-6">
              {/* Sidebar Kiri - Skeleton Card Info Profile */}
              <div className="w-full lg:w-auto lg:max-w-md space-y-6 flex flex-col">
                {/* Skeleton Card Foto Profile */}
                <div className="bg-white rounded-lg p-6 w-full animate-pulse">
                  <div className="flex flex-col items-center text-center">
                    {/* Skeleton Foto Profile */}
                    <div className="w-20 h-20 rounded-full bg-gray-300 mb-4"></div>
                    
                    {/* Skeleton Info Profile */}
                    <div className="h-5 w-24 bg-gray-300 rounded mb-1"></div>
                    <div className="h-4 w-16 bg-gray-300 rounded mb-1"></div>
                    <div className="h-4 w-32 bg-gray-300 rounded"></div>
                  </div>
                </div>

                {/* Skeleton Card Informasi Pribadi */}
                <div className="bg-white rounded-lg p-6 w-full animate-pulse">
                  <div className="flex items-center mb-4">
                    <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
                    <div className="h-4 w-32 bg-gray-300 rounded"></div>
                  </div>
                  <div className="space-y-3">
                    {[...Array(5)].map((_, i) => (
                      <div key={i} className="flex justify-between">
                        <div className="h-4 w-20 bg-gray-300 rounded"></div>
                        <div className="h-4 w-24 bg-gray-300 rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skeleton Card Informasi Profesional */}
                <div className="bg-white rounded-lg p-6 w-full animate-pulse">
                  <div className="flex items-center mb-4">
                    <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
                    <div className="h-4 w-36 bg-gray-300 rounded"></div>
                  </div>
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex justify-between">
                        <div className="h-4 w-16 bg-gray-300 rounded"></div>
                        <div className="h-4 w-28 bg-gray-300 rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Skeleton Card Media Sosial */}
                <div className="bg-white rounded-lg p-6 w-full animate-pulse">
                  <div className="flex items-center mb-4">
                    <div className="w-4 h-4 bg-gray-300 rounded mr-2"></div>
                    <div className="h-4 w-24 bg-gray-300 rounded"></div>
                  </div>
                  <div className="space-y-3">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="flex justify-between">
                        <div className="h-4 w-16 bg-gray-300 rounded"></div>
                        <div className="h-4 w-32 bg-gray-300 rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Sidebar Kanan - Skeleton Card Form Edit */}
              <div className="w-full lg:flex-1">
                <div className="bg-white rounded-lg p-6 animate-pulse">
                  {/* Skeleton Header Form */}
                  <div className="flex items-center justify-between border-b border-gray-200 pb-4 mb-4">
                    <div>
                      <div className="h-5 w-40 bg-gray-300 rounded mb-1"></div>
                      <div className="h-4 w-64 bg-gray-300 rounded"></div>
                    </div>
                    <div className="h-8 w-12 bg-gray-300 rounded"></div>
                  </div>

                  {/* Skeleton Field Form */}
                  <div className="space-y-6">
                    {/* Skeleton Section Informasi Dasar */}
                    <div>
                      <div className="h-4 w-32 bg-gray-300 rounded mb-4"></div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {[...Array(6)].map((_, i) => (
                          <div key={i} className="space-y-2">
                            <div className="h-4 w-20 bg-gray-300 rounded"></div>
                            <div className="h-10 bg-gray-300 rounded-md"></div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Skeleton Section Informasi Profesional */}
                    <div>
                      <div className="h-4 w-36 bg-gray-300 rounded mb-4"></div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {[...Array(4)].map((_, i) => (
                          <div key={i} className="space-y-2">
                            <div className="h-4 w-16 bg-gray-300 rounded"></div>
                            <div className="h-10 bg-gray-300 rounded-md"></div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Skeleton Section Media Sosial */}
                    <div>
                      <div className="h-4 w-24 bg-gray-300 rounded mb-4"></div>
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                        {[...Array(3)].map((_, i) => (
                          <div key={i} className="space-y-2">
                            <div className="h-4 w-16 bg-gray-300 rounded"></div>
                            <div className="h-10 bg-gray-300 rounded-md"></div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProfileLoading
