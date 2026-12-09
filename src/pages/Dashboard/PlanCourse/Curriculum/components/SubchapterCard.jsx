import React, { useState } from 'react'
import { FaEdit, FaTrash, FaEye, FaEyeSlash, FaFileAlt, FaVideo, FaFilePdf, FaFileAudio, FaImages, FaChalkboardTeacher, FaQuestionCircle, FaTasks, FaChevronDown, FaChevronRight, FaChevronUp, FaChevronDown as FaChevronDownIcon, FaEye as FaPreview } from 'react-icons/fa'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { getYouTubeThumbnail } from '../utils/curriculumHelpers'

const CONTENT_TYPE_ICONS = {
  video: FaVideo,
  text: FaFileAlt,
  slide: FaFilePdf,
  google_slide: FaImages,
  audio: FaFileAudio
}

const CONTENT_TYPE_LABELS = {
  video: 'Video',
  text: 'Text Article',
  slide: 'PDF Slide',
  google_slide: 'Google Slide',
  audio: 'Audio'
}

const SUBCHAPTER_TYPE_ICONS = {
  lecture: FaChalkboardTeacher,
  quiz: FaQuestionCircle,
  tugas: FaTasks
}

const SUBCHAPTER_TYPE_LABELS = {
  lecture: 'Lecture',
  quiz: 'Quiz',
  tugas: 'Tugas'
}

// React Quill configuration for inline editing
const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'indent': '-1'}, { 'indent': '+1' }],
    ['link'],
    ['clean']
  ],
}

const quillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'bullet', 'indent', 'link'
]

const SubchapterCard = ({
  subchapter,
  onInlineEdit,
  onDelete,
  onTogglePreview,
  onAddResource,
  onDeleteResource,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [isExpanded, setIsExpanded] = useState(true)
  const [isDescriptionExpanded, setIsDescriptionExpanded] = useState(false)
  const [editTitle, setEditTitle] = useState(subchapter.title || '')
  const [editDescription, setEditDescription] = useState(subchapter.description || '')
  const [previewImage, setPreviewImage] = useState(null)

  // Update local state when subchapter prop changes
  React.useEffect(() => {
    setEditTitle(subchapter.title || '')
    setEditDescription(subchapter.description || '')
  }, [subchapter.title, subchapter.description])

  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = () => {
    if (editTitle.trim()) {
      onInlineEdit({
        ...subchapter,
        title: editTitle.trim(),
        description: editDescription.trim()
      })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditTitle(subchapter.title || '')
    setEditDescription(subchapter.description || '')
    setIsEditing(false)
  }

  const handlePreviewImage = (resource) => {
    // Generate preview URL for images and videos
    let previewUrl = null
    
    if (resource.file_type === 'link' && resource.link) {
      // For link resources, use the link directly
      previewUrl = resource.link
    } else if (resource.file_type === 'file' && resource.file_path) {
      // For file resources, construct the URL
      const baseUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:8000'
      previewUrl = resource.file_path.startsWith('http') 
        ? resource.file_path 
        : `${baseUrl}/storage/${resource.file_path}`
    }
    
    if (previewUrl) {
      setPreviewImage({
        url: previewUrl,
        name: resource.title
      })
    }
  }


  const isImageResource = (resource) => {
    if (resource.file_type === 'link') {
      return resource.link && (
        resource.link.includes('.jpg') || 
        resource.link.includes('.jpeg') || 
        resource.link.includes('.png') || 
        resource.link.includes('.gif') ||
        resource.link.includes('.webp')
      )
    }
    return false
  }

  const isVideoResource = (resource) => {
    console.log('ðŸ” Checking if resource is video:', resource)
    if (resource.file_type === 'link') {
      const isVideo = resource.link && (
        resource.link.includes('youtube.com') || 
        resource.link.includes('youtu.be') ||
        resource.link.includes('vimeo.com')
      )
      console.log('ðŸ” Is video resource:', isVideo, 'Link:', resource.link)
      return isVideo
    }
    return false
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  // Function to check if description needs truncation based on line count
  const shouldTruncateDescription = (description) => {
    if (!description) return false
    
    // Create a temporary element to measure the actual rendered height
    const tempDiv = document.createElement('div')
    tempDiv.style.cssText = `
      position: absolute;
      visibility: hidden;
      width: 100%;
      font-size: 12px;
      line-height: 1.5;
      font-family: inherit;
    `
    tempDiv.innerHTML = description
    document.body.appendChild(tempDiv)
    
    // Calculate line height and number of lines
    const computedStyle = window.getComputedStyle(tempDiv)
    const lineHeight = parseFloat(computedStyle.lineHeight) || parseFloat(computedStyle.fontSize) * 1.5
    const actualHeight = tempDiv.offsetHeight
    const lineCount = Math.round(actualHeight / lineHeight)
    
    // Clean up
    document.body.removeChild(tempDiv)
    
    console.log('ðŸ” Description line check:', {
      actualHeight,
      lineHeight,
      lineCount,
      shouldTruncate: lineCount > 2
    })
    
    return lineCount > 2
  }

  const ContentIcon = CONTENT_TYPE_ICONS[subchapter.content_type] || FaFileAlt
  const contentTypeLabel = CONTENT_TYPE_LABELS[subchapter.content_type] || 'Unknown'
  
  const SubchapterTypeIcon = SUBCHAPTER_TYPE_ICONS[subchapter.subchapter_type] || FaChalkboardTeacher
  const subchapterTypeLabel = SUBCHAPTER_TYPE_LABELS[subchapter.subchapter_type] || 'Lecture'

  return (
    <div className="bg-gray-50 border border-gray-200 rounded-lg mb-3 hover:bg-gray-100 transition-colors duration-200">
      {/* Subchapter Header */}
      <div className="p-3 sm:p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
            <button
              onClick={() => setIsExpanded(!isExpanded)}
              className="p-1 hover:bg-gray-200 rounded transition-colors flex-shrink-0"
              title={isExpanded ? "Collapse subchapter" : "Expand subchapter"}
            >
              <div className="transition-transform duration-300 ease-in-out">
                {isExpanded ? (
                  <FaChevronDown className="w-4 h-4 text-gray-600" />
                ) : (
                  <FaChevronRight className="w-4 h-4 text-gray-600" />
                )}
              </div>
            </button>
            
            {isEditing ? (
              <div className="flex-1 space-y-3">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  placeholder="Subchapter title"
                  autoFocus
                />
                <div className="border border-gray-300 rounded focus-within:ring-2 focus-within:ring-[#587B18]">
                  <ReactQuill
                    value={editDescription}
                    onChange={setEditDescription}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Subchapter description..."
                    style={{ 
                      minHeight: '100px',
                      backgroundColor: 'white'
                    }}
                    className="quill-editor"
                  />
                </div>
                <div className="flex space-x-2">
                  <button
                    onClick={handleSave}
                    className="px-4 py-2 bg-[#587B18] text-white rounded hover:bg-[#1A4602] transition-colors"
                  >
                    Save
                  </button>
                  <button
                    onClick={handleCancel}
                    className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex-1 min-w-0">
                <div className="flex items-center flex-wrap gap-2 mb-2">
                  <SubchapterTypeIcon className="w-4 h-4 sm:w-5 sm:h-5 text-[#587B18] flex-shrink-0" />
                  <h4 className="text-sm sm:text-base font-medium text-gray-900 truncate flex-1 min-w-0">{subchapter.title}</h4>
                  <div className="flex flex-wrap gap-1">
                    <span className="px-2 py-1 bg-[#F4F7EA] text-[#1A4602] text-xs rounded-full whitespace-nowrap">
                      {subchapterTypeLabel}
                    </span>
                    <span className="px-2 py-1 bg-[#F0F7E0] text-[#1A4602] text-xs rounded-full whitespace-nowrap">
                      {contentTypeLabel}
                    </span>
                    {subchapter.is_preview && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full whitespace-nowrap">
                        Preview
                      </span>
                    )}
                  </div>
                </div>
                
                {subchapter.description && (
                  <div className="text-gray-600 text-xs sm:text-sm">
                    <div 
                      className={`prose prose-sm max-w-none transition-all duration-300 ${
                        shouldTruncateDescription(subchapter.description) && !isDescriptionExpanded
                          ? 'line-clamp-2 overflow-hidden'
                          : 'line-clamp-none'
                      }`}
                      dangerouslySetInnerHTML={{ __html: subchapter.description }}
                    />
                    {shouldTruncateDescription(subchapter.description) && (
                      <button
                        onClick={() => {
                          console.log('ðŸ” Toggle description expanded:', !isDescriptionExpanded)
                          setIsDescriptionExpanded(!isDescriptionExpanded)
                        }}
                        className="text-[#587B18] hover:text-[#1A4602] text-xs font-medium mt-1 transition-colors"
                      >
                        {isDescriptionExpanded ? 'Lihat lebih sedikit' : 'Lihat selengkapnya'}
                      </button>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {!isEditing && (
            <div className="flex items-center space-x-1 sm:space-x-2 ml-2 sm:ml-4 flex-shrink-0">
              {/* Move Up/Down Buttons */}
              <div className="flex flex-col space-y-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onMoveUp && onMoveUp(subchapter.id)
                  }}
                  disabled={isFirst}
                  className={`p-1 rounded transition-colors ${
                    isFirst 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-500 hover:text-[#587B18] hover:bg-[#F0F7E0]'
                  }`}
                  title="Move Up"
                >
                  <FaChevronUp className="w-3 h-3" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onMoveDown && onMoveDown(subchapter.id)
                  }}
                  disabled={isLast}
                  className={`p-1 rounded transition-colors ${
                    isLast 
                      ? 'text-gray-300 cursor-not-allowed' 
                      : 'text-gray-500 hover:text-[#587B18] hover:bg-[#F0F7E0]'
                  }`}
                  title="Move Down"
                >
                  <FaChevronDownIcon className="w-3 h-3" />
                </button>
              </div>

              {subchapter.id && !subchapter.id.startsWith('temp_') ? (
                <button
                  onClick={() => onTogglePreview(subchapter.id, !subchapter.is_preview)}
                  className={`p-2 rounded transition-all duration-200 hover:scale-105 ${
                    subchapter.is_preview 
                      ? 'text-green-600 hover:bg-green-50 hover:text-green-700 hover:shadow-md' 
                      : 'text-gray-500 hover:bg-gray-100 hover:text-gray-700 hover:shadow-md'
                  }`}
                  title={subchapter.is_preview ? 'Remove from Preview' : 'Add to Preview'}
                >
                  {subchapter.is_preview ? <FaEye className="w-4 h-4" /> : <FaEyeSlash className="w-4 h-4" />}
                </button>
              ) : (
                <div className="p-2 text-gray-400" title={subchapter.id?.startsWith('temp_') ? 'Subchapter sedang diproses...' : 'Subchapter ID not available'}>
                  <FaEyeSlash className="w-4 h-4" />
                </div>
              )}
              {subchapter.id && !subchapter.id.startsWith('temp_') ? (
                <button
                  onClick={() => onAddResource(subchapter.id)}
                  className="p-2 text-gray-500 hover:text-[#587B18] hover:bg-[#F0F7E0] hover:shadow-md rounded transition-all duration-200 hover:scale-105"
                  title="Add Resource"
                >
                  <FaFileAlt className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-2 text-gray-400" title={subchapter.id?.startsWith('temp_') ? 'Subchapter sedang diproses...' : 'Subchapter ID not available'}>
                  <FaFileAlt className="w-4 h-4" />
                </div>
              )}
              <button
                onClick={handleEdit}
                className="p-2 text-gray-500 hover:text-[#587B18] hover:bg-[#F0F7E0] hover:shadow-md rounded transition-all duration-200 hover:scale-105"
                title="Edit Subchapter"
              >
                <FaEdit className="w-4 h-4" />
              </button>
              {subchapter.id && !subchapter.id.startsWith('temp_') ? (
                <button
                  onClick={() => onDelete(subchapter.id)}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 hover:shadow-md rounded transition-all duration-200 hover:scale-105"
                  title="Delete Subchapter"
                >
                  <FaTrash className="w-4 h-4" />
                </button>
              ) : (
                <div className="p-2 text-gray-400" title={subchapter.id?.startsWith('temp_') ? 'Subchapter sedang diproses...' : 'Subchapter ID not available'}>
                  <FaTrash className="w-4 h-4" />
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Subchapter Content - Expandable */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isExpanded && !isEditing ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="p-3 sm:p-4">
          {/* Content Preview */}
          {subchapter.content_type && (
            <div className="bg-white border border-gray-200 rounded p-2 sm:p-3 mb-3">
              <div className="text-xs sm:text-sm text-gray-500 mb-2">Content:</div>
              {subchapter.content_type === 'video' && subchapter.content_link && (
                <div>
                  {/* Video URL - Clickable */}
                  <div className="mb-3">
                    <a
                      href={subchapter.content_link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs sm:text-sm text-[#587B18] break-all hover:text-[#1A4602] hover:underline transition-colors duration-200 cursor-pointer"
                      onClick={(e) => {
                        e.preventDefault()
                        console.log('ðŸŽ¬ Opening YouTube video:', subchapter.content_link)
                        window.open(subchapter.content_link, '_blank')
                      }}
                    >
                      {subchapter.content_link}
                    </a>
                  </div>
                </div>
              )}
              {subchapter.content_type === 'text' && subchapter.content_text && (
                <div className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: subchapter.content_text }} />
              )}
              {subchapter.content_type === 'slide' && subchapter.content_file && (
                <div className="text-sm text-gray-700">
                  PDF: {subchapter.content_file instanceof File ? subchapter.content_file.name : subchapter.content_file}
                </div>
              )}
              {subchapter.content_type === 'google_slide' && subchapter.content_link && (
                <div className="text-sm text-[#587B18] break-all">
                  {subchapter.content_link}
                </div>
              )}
              {subchapter.content_type === 'audio' && subchapter.content_file && (
                <div className="text-sm text-gray-700">
                  Audio: {subchapter.content_file instanceof File ? subchapter.content_file.name : subchapter.content_file}
                </div>
              )}
            </div>
          )}

          {/* Resources */}
          {subchapter.resources && subchapter.resources.length > 0 && (
            <div className="mb-3">
              <div className="text-xs sm:text-sm text-gray-500 mb-2">Resources:</div>
              <div className="space-y-1">
                {subchapter.resources.map((resource, index) => {
                  console.log('ðŸ” Resource data:', resource)
                  console.log('ðŸ” Resource ID:', resource.id)
                  return (
                    <div key={index} className="flex items-center justify-between text-xs sm:text-sm text-gray-600 bg-white border border-gray-200 rounded px-2 py-1 group">
                      <span className="flex-1 truncate">{resource.title}</span>
                      <div className="flex items-center space-x-1">
                        {/* Preview button for image and video resources */}
                        {(isImageResource(resource) || isVideoResource(resource)) && (
                          <button
                            onClick={() => {
                              console.log('ðŸ” Preview button clicked for resource:', resource)
                              handlePreviewImage(resource)
                            }}
                            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-all duration-200 hover:scale-105"
                            title={isVideoResource(resource) ? "Preview Video" : "Preview Image"}
                          >
                            <FaPreview className="w-3 h-3" />
                          </button>
                        )}
                        {/* Delete button */}
                        {onDeleteResource && resource.id && resource.id !== 'undefined' && !resource.id.startsWith('temp_') && (
                          <button
                            onClick={() => {
                              console.log('ðŸ—‘ï¸ Clicking delete for resource:', resource)
                              onDeleteResource(resource.id)
                            }}
                            className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded transition-all duration-200 hover:scale-105"
                            title="Delete Resource"
                          >
                            <FaTrash className="w-3 h-3" />
                          </button>
                        )}
                        {/* Syncing indicator */}
                        {resource.id && resource.id.startsWith('temp_') && (
                          <span className="px-2 py-1 text-xs text-gray-500 bg-gray-100 rounded">
                            Syncing...
                          </span>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Image Preview Modal */}
      {previewImage && (
        <div
          className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="bg-white rounded-md max-w-4xl max-h-full overflow-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 border-b">
              <h3 className="text-lg font-semibold text-gray-900">
                {previewImage.name}
              </h3>
              <button
                onClick={() => setPreviewImage(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>
            <div className="p-4">
              {/* Check if it's a YouTube video */}
              {(() => {
                const isYouTube = previewImage.url && (previewImage.url.includes('youtube.com') || previewImage.url.includes('youtu.be'))
                console.log('ðŸ” Preview modal - isYouTube:', isYouTube, 'URL:', previewImage.url)
                return isYouTube
              })() ? (
                <div className="relative">
                  <img
                    src={getYouTubeThumbnail(previewImage.url)}
                    alt={previewImage.name}
                    className="w-full h-auto max-h-96 object-contain rounded"
                    onError={(e) => {
                      e.target.style.display = 'none'
                      e.target.nextSibling.style.display = 'flex'
                    }}
                  />
                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="bg-red-600 text-white rounded-full p-4 hover:bg-red-700 transition-colors cursor-pointer">
                      <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z"/>
                      </svg>
                    </div>
                  </div>
                  <div className="hidden w-full h-64 bg-gray-100 items-center justify-center rounded">
                    <div className="text-center">
                      <FaFileAlt className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Thumbnail tidak dapat dimuat</p>
                    </div>
                  </div>
                </div>
              ) : (
                <img
                  src={previewImage.url}
                  alt={previewImage.name}
                  className="w-full h-auto max-h-96 object-contain"
                  onError={(e) => {
                    e.target.style.display = 'none'
                    e.target.nextSibling.style.display = 'flex'
                  }}
                />
              )}
              <div className="hidden w-full h-64 bg-gray-100 items-center justify-center">
                <div className="text-center">
                  <FaFileAlt className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                  <p className="text-gray-500">Gambar tidak dapat dimuat</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default SubchapterCard
