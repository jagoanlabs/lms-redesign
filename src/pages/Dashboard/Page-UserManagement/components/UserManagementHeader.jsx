import React from 'react'
import { FaPlus } from 'react-icons/fa'

const UserManagementHeader = ({ 
  roleFilter, 
  setRoleFilter, 
  handleSearch, 
  openCreate,
  activeTab,
  setActiveTab,
  mentorsPendingCount = 0
}) => {
  return (
    <div className="mb-6 sm:mb-8">
      <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
        {/* Header - Mobile Responsive */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-4">
          <div className="flex-1 min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
              Manajemen Pengguna
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 mt-1">
              Kelola data pengguna dan peran mereka dalam sistem
            </p>
          </div>

          {/* Action Button - Mobile Responsive */}
          {activeTab === 'users' && (
            <div className="flex-shrink-0">
              <button
                onClick={openCreate}
                className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium"
                aria-label="Tambah pengguna baru"
              >
                <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                <span className="hidden xs:inline">Tambah User</span>
                <span className="xs:hidden">Tambah</span>
              </button>
            </div>
          )}
        </div>

        {/* Tabs Navigation */}
        <div className="mb-4 sm:mb-6 border-b border-gray-200">
          <nav className="flex space-x-1" aria-label="Tabs">
            <button
              onClick={() => {
                setActiveTab('users')
                setRoleFilter('')
              }}
              className={`
                px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 ease-in-out
                ${
                  activeTab === 'users'
                    ? 'bg-pink-50 text-pink-600 border-b-2 border-pink-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              Semua Pengguna
            </button>
            <button
              onClick={() => {
                setActiveTab('pending')
                setRoleFilter('')
              }}
              className={`
                px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 ease-in-out flex items-center gap-2
                ${
                  activeTab === 'pending'
                    ? 'bg-pink-50 text-pink-600 border-b-2 border-pink-600'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                }
              `}
            >
              <span>Mentor Pending</span>
              {mentorsPendingCount > 0 && (
                <span className="w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center animate-bounce">
                  <span className="text-[10px] text-white font-bold leading-none">!</span>
                </span>
              )}
            </button>
          </nav>
        </div>

        {/* Search and Filter - Mobile Optimized - Only show for users tab */}
        {activeTab === 'users' && (
          <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
            <div className="flex-1">
              <input
                type="text"
                placeholder="Cari nama atau email..."
                className="w-full px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm bg-white"
                onChange={(e) => handleSearch(e.target.value)}
                aria-label="Cari pengguna"
              />
            </div>
            <div className="flex-shrink-0">
              <select
                className="w-full sm:w-auto px-3 py-2.5 sm:py-2 border border-gray-300 rounded-md text-gray-700 bg-white focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm min-w-[140px]"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                aria-label="Filter peran"
              >
                <option value="">Semua Peran</option>
                <option value="mentor">Mentor</option>
                <option value="participant">Peserta</option>
              </select>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UserManagementHeader