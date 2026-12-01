import React, { useState } from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'

// Components
import {
  UploadForm,
  SearchFilter,
  ResourceList,
  ImagePreviewModal,
} from './components'

// Custom Modal Components
import ConfirmationModal from './components/ConfirmationModal'
import NotificationModal from './components/NotificationModal'

// Hooks
import { useResourceData, useResourceActions, useImagePreview } from './hooks'

// Utils
import { filterResources } from './utils/index'

const Resources = () => {
  const { isCollapsed } = useSidebar()
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedType, setSelectedType] = useState('All')
  const [showUploadModal, setShowUploadModal] = useState(false)

  // Custom hooks
  const { resources, loading, error, fetchResources } = useResourceData()
  const {
    handleDelete,
    handleUpload,
    showConfirmModal,
    showNotificationModal,
    modalData,
    notificationData,
    closeConfirmModal,
    closeNotificationModal,
  } = useResourceActions(fetchResources)
  const { previewImage, setPreviewImage } = useImagePreview()

  // Filter resources
  const filteredResources = filterResources(resources, searchTerm, selectedType)



  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {/* Header Section with Stats Cards - Mobile First Design */}
            <div className="mb-6 sm:mb-8">
              {/* Mobile Header - Layout seperti gambar kedua */}
              <div className="block sm:hidden">
                <div className="bg-white rounded-md p-4 border border-gray-200">
                  {/* Stats Cards - Mobile Layout seperti gambar kedua */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {/* Total Resources */}
                    <div className="bg-gray-50 rounded-md p-3 text-center">
                      <div className="text-xl font-bold text-gray-900">
                        {resources.length}
                      </div>
                      <div className="text-xs text-gray-600">
                        Total Resources
                      </div>
                    </div>

                    {/* Filtered Resources */}
                    <div className="bg-gray-50 rounded-md p-3 text-center">
                      <div className="text-xl font-bold text-gray-900">
                        {filteredResources.length}
                      </div>
                      <div className="text-xs text-gray-600">
                        Filtered Resources
                      </div>
                    </div>
                  </div>

                  {/* File Types - Full width card */}
                  <div className="bg-gray-50 rounded-md p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {new Set(resources.map(r => r.file_type || r.type)).size}
                    </div>
                    <div className="text-xs text-gray-600">
                      File Types
                    </div>
                  </div>

                  {/* Upload Button - Mobile */}
                  <div className="mt-4">
                    <button
                      onClick={() => setShowUploadModal(true)}
                      className="w-full bg-pink-600 hover:bg-pink-700 text-white px-4 py-2.5 rounded-md flex items-center justify-center gap-2 transition-colors text-sm font-medium cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                      Upload File
                    </button>
                  </div>
                </div>
              </div>

              {/* Desktop Header - Layout original */}
              <div className="hidden sm:block">
                <div className="bg-white rounded-md p-6 shadow-sm border border-gray-100">
                  {/* Header - Desktop */}
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex-1 min-w-0">
                      <h1 className="text-xl font-semibold text-gray-900">
                        Resources
                      </h1>
                      <p className="text-sm text-gray-600 mt-1">
                        Kumpulan resource dan materi pendukung untuk pembelajaran
                      </p>
                    </div>

                    {/* Upload Button - Desktop */}
                    <div className="flex-shrink-0">
                      <button
                        onClick={() => setShowUploadModal(true)}
                        className="bg-pink-600 hover:bg-pink-700 text-white px-4 py-2 rounded-md flex items-center gap-2 transition-colors text-sm font-medium cursor-pointer"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                        </svg>
                        Upload File
                      </button>
                    </div>
                  </div>

                  {/* Stats Cards - Desktop */}
                  <div className="grid grid-cols-3 gap-4">
                    {/* Total Resources */}
                    <div className="bg-gray-50 rounded-md p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {resources.length}
                        </div>
                        <div className="text-sm text-gray-600">
                          Total Resources
                        </div>
                      </div>
                    </div>

                    {/* Filtered Resources */}
                    <div className="bg-gray-50 rounded-md p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {filteredResources.length}
                        </div>
                        <div className="text-sm text-gray-600">
                          Filtered Resources
                        </div>
                      </div>
                    </div>

                    {/* File Types */}
                    <div className="bg-gray-50 rounded-md p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {new Set(resources.map(r => r.file_type || r.type)).size}
                        </div>
                        <div className="text-sm text-gray-600">
                          File Types
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Upload File Section - Mobile Responsive */}
            {showUploadModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-2 sm:p-4">
                <div className="bg-white rounded-lg shadow-2xl w-full max-w-2xl mx-auto animate-slideUp max-h-[95vh] overflow-y-auto">
                  <div className="p-4 sm:p-6">
                    <div className="flex items-center justify-between mb-4 sm:mb-6">
                      <h2 className="text-lg sm:text-xl font-bold text-gray-900">Upload File</h2>
                      <button
                        onClick={() => setShowUploadModal(false)}
                        className="text-gray-400 hover:text-gray-600 p-1.5 sm:p-2 rounded-md hover:bg-gray-100 transition-colors"
                      >
                        <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    </div>
                    <UploadForm 
                      handleUpload={handleUpload} 
                      onClose={() => setShowUploadModal(false)}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Search and Filter Section */}
            <SearchFilter
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              selectedType={selectedType}
              setSelectedType={setSelectedType}
              resources={resources}
            />

            {/* Resources Grid */}
            {loading ? (
              <div className="space-y-6 animate-pulse">
                {/* Resources Grid Skeleton */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[...Array(6)].map((_, i) => (
                    <div key={i} className="bg-white rounded-md shadow border border-gray-200 overflow-hidden">
                      {/* File Icon Skeleton */}
                      <div className="p-6 text-center border-b border-gray-100">
                        <div className="w-16 h-16 bg-gray-200 rounded-md mx-auto mb-3"></div>
                        <div className="h-4 w-32 bg-gray-200 rounded mx-auto mb-2"></div>
                        <div className="h-3 w-24 bg-gray-200 rounded mx-auto"></div>
                      </div>
                      
                      {/* File Info Skeleton */}
                      <div className="p-4 space-y-3">
                        <div className="h-4 w-full bg-gray-200 rounded"></div>
                        <div className="h-3 w-3/4 bg-gray-200 rounded"></div>
                        <div className="h-3 w-1/2 bg-gray-200 rounded"></div>
                      </div>
                      
                      {/* Action Buttons Skeleton */}
                      <div className="p-4 border-t border-gray-100">
                        <div className="flex gap-2">
                          <div className="h-8 w-16 bg-gray-200 rounded"></div>
                          <div className="h-8 w-16 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <div className="text-red-500 mb-4">
                  <svg
                    className="mx-auto h-12 w-12 mb-2"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                  <p className="text-lg font-semibold">Gagal memuat data</p>
                  <p className="text-sm">{error}</p>
                </div>
                <button
                  onClick={fetchResources}
                  className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition-colors"
                >
                  Coba Lagi
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 gap-3 sm:gap-4 items-stretch">
                <ResourceList
                  filteredResources={filteredResources}
                  handleDelete={handleDelete}
                  setPreviewImage={setPreviewImage}
                />
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      <ImagePreviewModal
        previewImage={previewImage}
        setPreviewImage={setPreviewImage}
      />

      {/* Confirmation Modal */}
      <ConfirmationModal
        isOpen={showConfirmModal}
        onClose={closeConfirmModal}
        onConfirm={modalData.onConfirm}
        title={modalData.title}
        message={modalData.message}
        fileName={modalData.fileName}
        type={modalData.type}
        confirmText={modalData.type === 'danger' ? 'Hapus' : 'Konfirmasi'}
        cancelText="Batal"
      />

      {/* Notification Modal */}
      <NotificationModal
        isOpen={showNotificationModal}
        onClose={closeNotificationModal}
        title={notificationData.title}
        message={notificationData.message}
        type={notificationData.type}
        autoClose={true}
        duration={1500}
      />

      {/* CSS untuk animasi modal */}
      <style>{`
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideInRight {
          animation: slideInRight 0.4s ease-out;
        }

        /* Custom scrollbar untuk modal */
        .modal-content::-webkit-scrollbar {
          width: 6px;
        }

        .modal-content::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 3px;
        }

        .modal-content::-webkit-scrollbar-thumb {
          background: #ec4899;
          border-radius: 3px;
        }

        .modal-content::-webkit-scrollbar-thumb:hover {
          background: #db2777;
        }

        /* Upload progress bar styling */
        .upload-progress {
          transition: width 0.3s ease-out;
        }

        /* Drag and drop styling */
        .drag-active {
          border-color: #3b82f6;
          background-color: #eff6ff;
          transform: scale(1.02);
        }

        .file-selected {
          border-color: #10b981;
          background-color: #f0fdf4;
        }

        /* Modal backdrop blur */
        .modal-backdrop {
          backdrop-filter: blur(8px);
          -webkit-backdrop-filter: blur(8px);
        }

        /* Button hover effects */
        .btn-hover {
          transition: all 0.2s ease-out;
        }

        .btn-hover:hover {
          transform: translateY(-1px);
          box-shadow: 0 10px 25px rgba(0, 0, 0, 0.1);
        }

        /* File type icons */
        .file-icon {
          transition: all 0.2s ease-out;
        }

        .file-icon:hover {
          transform: scale(1.1);
        }
      `}</style>
    </div>
  )
}

export default Resources