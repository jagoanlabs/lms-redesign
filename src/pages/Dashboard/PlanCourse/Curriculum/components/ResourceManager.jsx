import React, { useState } from 'react'
import { FaPlus, FaTrash } from 'react-icons/fa'

const ResourceManager = ({
  item,
  sectionIdx,
  itemIdx,
  setCurrentResourceContext,
  setShowResourceModal,
  fetchAvailableResources,
  onAddResource,
  onDeleteResource,
  // Modal functions
  showError,
  showConfirm,
}) => {
  const [fileInputKey, setFileInputKey] = useState(0) // For resetting file input

  const handleFileSelect = async (file) => {
    if (!file) return

    // Validasi file size (max 2MB untuk slide)
    const maxSize = 2 * 1024 * 1024 // 2MB
    if (file.size > maxSize) {
      await showError('File too large!', 'Ukuran file maksimal 2 MB untuk konten slide')
      return
    }

    // Validasi file type
    const allowedTypes = [
      'application/pdf',
      'image/png',
      'image/jpeg',
      'image/jpg',
      'image/gif',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'text/plain',
      'video/mp4',
      'audio/mpeg',
      'audio/mp3',
      'audio/wav',
      'audio/ogg',
      'audio/aac',
      'audio/flac',
      'application/zip',
      'application/x-rar-compressed',
    ]

    if (!allowedTypes.includes(file.type)) {
      await showError('Invalid file type!', 'Format file tidak didukung. Gunakan PDF, gambar, dokumen, video, atau audio.')
      return
    }

    // Show confirmation dialog
    const confirmed = await showConfirm({
      title: 'Konfirmasi Upload File',
      message: `File: ${file.name}\nSize: ${(file.size / 1024 / 1024).toFixed(2)} MB\nType: ${file.type}\n\nLanjutkan upload?`,
      type: 'info',
      confirmText: 'Ya, Upload',
      cancelText: 'Batal'
    })

    if (confirmed) {
      onAddResource(file)
      // Reset file input
      setFileInputKey(prev => prev + 1)
    }
  }

  // Removed unused functions since we now use direct click on resources area

  const handleResourcesClick = () => {
    // Show modal with 2 options
    setCurrentResourceContext({ sectionIdx, itemIdx })
    setShowResourceModal(true)
    fetchAvailableResources()
  }

  return (
    <div>
      
      {/* Resources List - hanya tampilkan jika ada files */}
      {item.resources && item.resources.length > 0 && (
        <div className="space-y-2 mb-3">
          {item.resources.map((res, i) => (
            <div
              key={res.id || i}
              className="flex items-center gap-3 p-2 bg-gray-50 rounded-md border border-gray-100 hover:border-gray-200 transition-colors"
            >
              {/* Resource Icon */}
              <div className="flex-shrink-0">
                <div className="w-6 h-6 bg-blue-100 rounded-md flex items-center justify-center">
                  <svg className="w-3 h-3 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                  </svg>
                </div>
              </div>

              {/* Resource Details */}
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate text-xs">
                  {res.title || res.file_path || 'Resource'}
                </p>
                {res.file_path && (
                  <p className="text-xs text-gray-500 truncate">
                    {typeof res.file_path === 'string' ? res.file_path.split('/').pop() : 'File'}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-1">
                {res.file_path && (
                  <a
                    href={typeof res.file_path === 'string' ? res.file_path : undefined}
                    download={res.title || 'Resource'}
                    className="text-blue-500 hover:text-blue-700 text-xs font-medium px-2 py-1 rounded transition-colors"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Download
                  </a>
                )}
                {res.id && (
                  <button
                    className="text-red-500 hover:text-red-700 p-1 rounded transition-colors"
                    onClick={(e) => {
                      e.stopPropagation()
                      onDeleteResource(res.id)
                    }}
                    title="Delete Resource"
                  >
                    <FaTrash size={10} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* Tambah Button untuk Resources - posisi kiri */}
      <div className="flex justify-start">
        <button
          className="flex items-center gap-2 px-6 py-3 bg-pink-600 text-white text-sm font-medium rounded-md hover:bg-pink-700 transition-colors"
          onClick={handleResourcesClick}
          title="Tambah Resource"
        >
          <FaPlus size={14} />
          Resource
        </button>
      </div>

      {/* Hidden File Input */}
      <input
        key={fileInputKey}
        type="file"
        className="hidden"
        accept="*/*"
        onChange={(e) => {
          if (e.target.files && e.target.files[0]) {
            handleFileSelect(e.target.files[0])
          }
        }}
        id={`file-input-${sectionIdx}-${itemIdx}`}
      />
    </div>
  )
}

export default ResourceManager