import React, { useState, useEffect } from 'react'
import { FaTimes, FaUpload, FaSearch, FaFileAlt, FaVideo, FaFilePdf, FaFileAudio, FaImages, FaSpinner } from 'react-icons/fa'
import { getAllResources, addFile, getImageUrl } from '../../../../../utils/api/content/ResourceSideApi'

const FILE_TYPE_ICONS = {
  'application/pdf': FaFilePdf,
  'video/mp4': FaVideo,
  'video/quicktime': FaVideo,
  'audio/mpeg': FaFileAudio,
  'audio/wav': FaFileAudio,
  'audio/ogg': FaFileAudio,
  'image/jpeg': FaImages,
  'image/png': FaImages,
  'image/gif': FaImages,
  'text/plain': FaFileAlt,
  'application/msword': FaFileAlt,
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': FaFileAlt
}

const ResourceModal = ({
  isOpen,
  onClose,
  onSelectResource,
  onUploadFile,
  subchapterId
}) => {
  const [activeTab, setActiveTab] = useState('library') // 'library' or 'upload'
  const [searchQuery, setSearchQuery] = useState('')
  const [uploadFile, setUploadFile] = useState(null)
  const [uploadTitle, setUploadTitle] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [libraryResources, setLibraryResources] = useState([])
  const [loadingResources, setLoadingResources] = useState(false)
  const [filterType, setFilterType] = useState('all')
  const [selectedResource, setSelectedResource] = useState(null)
  const [previewUrl, setPreviewUrl] = useState(null)

  // Load resources from API when modal opens
  useEffect(() => {
    if (isOpen && activeTab === 'library') {
      loadLibraryResources()
    }
  }, [isOpen, activeTab])

  const loadLibraryResources = async () => {
    setLoadingResources(true)
    try {
      const resources = await getAllResources()
      setLibraryResources(resources)
    } catch (error) {
      console.error('Error loading resources:', error)
      setLibraryResources([])
    } finally {
      setLoadingResources(false)
    }
  }

  useEffect(() => {
    if (isOpen) {
      setActiveTab('library')
      setSearchQuery('')
      setUploadFile(null)
      setUploadTitle('')
      setFilterType('all')
      setSelectedResource(null)
      setPreviewUrl(null)
    }
  }, [isOpen])

  // Filter library resources based on search and type
  const filteredLibraryResources = libraryResources.filter(resource => {
    const matchesSearch = resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         resource.type?.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesType = filterType === 'all' || 
                       resource.type?.toLowerCase() === filterType.toLowerCase()
    
    return matchesSearch && matchesType
  })

  // Get available file types for filter
  const availableTypes = ['all', ...new Set(libraryResources.map(r => r.type).filter(Boolean))]

  // Format date for display
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('id-ID', { 
      day: '2-digit', 
      month: 'short', 
      year: 'numeric' 
    })
  }

  // Format file size for display
  const formatFileSize = (bytes) => {
    if (!bytes || bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const handleFileSelect = (file) => {
    setUploadFile(file)
    if (!uploadTitle) {
      setUploadTitle(file.name.replace(/\.[^/.]+$/, '')) // Remove extension
    }
  }
  const handleUpload = async () => {
    if (!uploadFile || !uploadTitle.trim()) {
      return
    }

    setIsUploading(true)
    try {
      // Create FormData for API
      const formData = new FormData()
      formData.append('file', uploadFile)
      formData.append('context', uploadTitle.trim())
      formData.append('type', uploadFile.type)

      // Upload to API
      await addFile(formData)
      
      // Call parent callback
      if (onUploadFile) {
        await onUploadFile({
          file: uploadFile,
          title: uploadTitle.trim(),
          subchapterId
        })
      }
      
      // Refresh library resources
      await loadLibraryResources()
      
      onClose()
    } catch (error) {
      console.error('Upload error:', error)
      alert(`Upload failed: ${error.message}`)
    } finally {
      setIsUploading(false)
    }
  }

  const getFileIcon = (fileType) => {
    return FILE_TYPE_ICONS[fileType] || FaFileAlt
  }

  const handleSelectResource = (resource) => {
    setSelectedResource(resource)
    
    // Generate preview URL for images using getImageUrl like in Page-Resources
    if (resource.type === 'gambar' || (resource.type && resource.type.startsWith('image/'))) {
      const imageUrl = getImageUrl(resource.downloadUrl, resource.id)
      setPreviewUrl(imageUrl)
    } else {
      setPreviewUrl(null)
    }
  }

  const handleAddSelectedResource = async () => {
    if (!selectedResource) {
      alert('Pilih lampiran terlebih dahulu')
      return
    }

    try {
      await onSelectResource(selectedResource)
      onClose()
    } catch (error) {
      console.error('Error adding resource:', error)
      alert(`Failed to add resource: ${error.message}`)
    }
  }


  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-gray-900">Tambah Lampiran</h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <FaTimes className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>

        <div className="p-6">
          {/* Tab Navigation */}
          <div className="flex space-x-1 mb-6">
            <button
              onClick={() => setActiveTab('library')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'library'
                  ? 'bg-[#F0F7E0] text-[#1A4602]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Pilih dari Pustaka
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === 'upload'
                  ? 'bg-[#F0F7E0] text-[#1A4602]'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Unggah File Baru
            </button>
          </div>

          {/* Library Tab */}
          {activeTab === 'library' && (
            <div>
              <div className="mb-4 space-y-3">
                {/* Search Bar */}
                <div className="relative">
                  <FaSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                    placeholder="Cari lampiran..."
                  />
                </div>

                {/* Filter Buttons */}
                <div className="flex flex-wrap gap-2">
                  {availableTypes.map((type) => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                        filterType === type
                          ? 'bg-[#F0F7E0] text-[#1A4602]'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      {type === 'all' ? 'All' : type}
                    </button>
                  ))}
                </div>
              </div>

              <div className="max-h-96 overflow-y-auto">
                {loadingResources ? (
                  <div className="flex items-center justify-center py-8">
                    <FaSpinner className="w-6 h-6 animate-spin text-[#587B18] mr-2" />
                    <span className="text-gray-600">Loading resources...</span>
                  </div>
                ) : filteredLibraryResources.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    {searchQuery || filterType !== 'all' 
                      ? 'Tidak ada lampiran yang cocok dengan pencarian.' 
                      : 'Belum ada lampiran tersedia.'}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredLibraryResources.map((resource) => {
                      const Icon = getFileIcon(resource.type)
                      const isSelected = selectedResource?.id === resource.id
                      return (
                        <button
                          key={resource.id}
                          onClick={() => handleSelectResource(resource)}
                          className={`p-4 border rounded-lg text-left transition-colors ${
                            isSelected
                              ? 'border-[#587B18] bg-[#F0F7E0]'
                              : 'border-gray-200 hover:border-[#587B18]/50 hover:bg-[#F0F7E0]'
                          }`}
                        >
                          <div className="flex items-start space-x-3">
                            <Icon className="w-6 h-6 text-gray-600 mt-1" />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-medium text-gray-900 truncate">{resource.name}</h3>
                              <p className="text-sm text-gray-500 mt-1">
                                {resource.type} · {formatDate(resource.createdAt)}
                              </p>
                            </div>
                            {isSelected && (
                              <div className="text-[#587B18]">
                                <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                </svg>
                              </div>
                            )}
                          </div>
                        </button>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Preview Section */}
              {selectedResource && (
                <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                  <h4 className="text-sm font-medium text-gray-700 mb-2">Preview:</h4>
                  <div className="flex items-start space-x-3">
                    {previewUrl ? (
                      <div className="w-16 h-16 rounded-md border border-gray-200 overflow-hidden flex-shrink-0">
                        <img 
                          src={previewUrl} 
                          alt={selectedResource.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none'
                            e.target.nextSibling.style.display = 'flex'
                          }}
                        />
                        <div className="hidden w-full h-full bg-gray-100 items-center justify-center">
                          <FaFileAlt className="w-6 h-6 text-gray-400" />
                        </div>
                      </div>
                    ) : (
                      <div className="w-16 h-16 bg-gray-100 rounded-md border border-gray-200 flex items-center justify-center flex-shrink-0">
                        <FaFileAlt className="w-6 h-6 text-gray-400" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <h5 className="font-medium text-gray-900 truncate">{selectedResource.name}</h5>
                      <p className="text-sm text-gray-500">{selectedResource.type} · {formatDate(selectedResource.createdAt)}</p>
                    </div>
                  </div>
                </div>
              )}

              {/* Add Resource Button for Library */}
              <div className="mt-6 pt-4 border-t border-gray-200">
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={onClose}
                    className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                  >
                    Batal
                  </button>
                  <button
                    onClick={handleAddSelectedResource}
                    disabled={!selectedResource}
                    className="px-6 py-2 bg-[#587B18] text-white rounded-lg hover:bg-[#1A4602] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Tambahkan Lampiran
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Upload Tab */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Judul File
                </label>
                <input
                  type="text"
                  value={uploadTitle}
                  onChange={(e) => setUploadTitle(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  placeholder="Judul lampiran"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Pilih File
                </label>
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-gray-400 transition-colors">
                  <input
                    type="file"
                    onChange={(e) => handleFileSelect(e.target.files[0])}
                    className="hidden"
                    id="file-upload"
                    accept=".pdf,.mp4,.mov,.mp3,.wav,.ogg,.m4a,.jpg,.jpeg,.png,.gif,.doc,.docx,.txt"
                  />
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center space-y-2"
                  >
                    <FaUpload className="w-8 h-8 text-gray-400" />
                    <span className="text-gray-600">
                      {uploadFile ? uploadFile.name : 'Klik untuk memilih file'}
                    </span>
                    <span className="text-sm text-gray-500">
                      PDF, video, audio, gambar, dokumen
                    </span>
                  </label>
                </div>
                {uploadFile && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-start space-x-3">
                      {/* File Preview */}
                      <div className="w-16 h-16 rounded-md border border-gray-200 overflow-hidden flex-shrink-0">
                        {uploadFile.type && uploadFile.type.startsWith('image/') ? (
                          <img
                            src={URL.createObjectURL(uploadFile)}
                            alt={uploadFile.name}
                            className="w-full h-full object-cover"
                            onError={(e) => {
                              e.target.style.display = 'none'
                              e.target.nextSibling.style.display = 'flex'
                            }}
                          />
                        ) : null}
                        <div className={`${uploadFile.type && uploadFile.type.startsWith('image/') ? 'hidden' : 'flex'} w-full h-full bg-gray-100 items-center justify-center`}>
                          {React.createElement(getFileIcon(uploadFile.type), {
                            className: "w-6 h-6 text-gray-400"
                          })}
                        </div>
                      </div>
                      
                      {/* File Info */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center space-x-2 mb-1">
                          {React.createElement(getFileIcon(uploadFile.type), {
                            className: "w-4 h-4 text-gray-600"
                          })}
                          <span className="text-sm font-medium text-gray-700 truncate">{uploadFile.name}</span>
                        </div>
                        <div className="text-sm text-gray-500">
                          {formatFileSize(uploadFile.size)} · {uploadFile.type || 'Tipe tidak diketahui'}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                >
                  Batal
                </button>
                <button
                  onClick={handleUpload}
                  disabled={!uploadFile || !uploadTitle.trim() || isUploading}
                  className="px-4 py-2 bg-[#587B18] text-white rounded hover:bg-[#1A4602] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  {isUploading ? 'Mengunggah...' : 'Unggah & Tambahkan'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResourceModal