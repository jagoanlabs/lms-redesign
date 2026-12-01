import React, { useRef, useEffect, useState } from 'react'
import {
  FaChevronDown,
  FaPlay,
  FaRegFileAlt,
  FaRegFileAudio,
  FaPlus,
} from 'react-icons/fa'

const ContentTypeDropdown = ({
  item,
  sectionIdx,
  itemIdx,
  showContentType,
  setShowContentType,
  onChangeContentType,
  onToggleItemExpand,
}) => {
  const dropdownId = `${sectionIdx}-${itemIdx}`
  const isOpen = showContentType === dropdownId
  const buttonRef = useRef(null)
  const [dropdownPosition, setDropdownPosition] = useState('bottom')

  // PERBAIKAN: Cek apakah konten sudah diisi untuk menentukan apakah dropdown harus dinonaktifkan
  const hasContent = () => {
    if (!item.contentType) return false
    
    switch (item.contentType) {
      case 'video':
        return !!(item.content_link && item.content_link.trim() !== '')
      case 'slide':
        return !!(item.content_link && item.content_link.trim() !== '') || 
               !!(item.content_file && item.content_file.trim() !== '')
      case 'text':
        return !!(item.content_text && item.content_text.trim() !== '')
      case 'audio':
        return !!(item.content_file && item.content_file.trim() !== '')
      default:
        return false
    }
  }

  const isContentFilled = hasContent()

  // Check if dropdown should open upward
  useEffect(() => {
    if (isOpen && buttonRef.current) {
      const buttonRect = buttonRef.current.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const dropdownHeight = 200 // Approximate dropdown height
      
      // If button is in bottom half of viewport, open upward
      if (buttonRect.bottom + dropdownHeight > viewportHeight - 50) {
        setDropdownPosition('top')
      } else {
        setDropdownPosition('bottom')
      }
    }
  }, [isOpen])

  const contentTypes = [
    {
      type: 'video',
      icon: <FaPlay className="w-3 h-3" />,
      label: 'Video',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-600',
      borderColor: 'border-blue-200',
      hoverBg: 'hover:bg-blue-100',
      iconColor: 'text-blue-500'
    },
    {
      type: 'slide',
      icon: <FaRegFileAlt className="w-3 h-3" />,
      label: 'Slide',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-600',
      borderColor: 'border-purple-200',
      hoverBg: 'hover:bg-purple-100',
      iconColor: 'text-purple-500'
    },
    {
      type: 'text',
      icon: <FaRegFileAlt className="w-3 h-3" />,
      label: 'Text',
      bgColor: 'bg-green-50',
      textColor: 'text-green-600',
      borderColor: 'border-green-200',
      hoverBg: 'hover:bg-green-100',
      iconColor: 'text-green-500'
    },
    {
      type: 'audio',
      icon: <FaRegFileAudio className="w-3 h-3" />,
      label: 'Audio',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-600',
      borderColor: 'border-orange-200',
      hoverBg: 'hover:bg-orange-100',
      iconColor: 'text-orange-500'
    }
  ]

  // Get current content type styling
  const currentType = contentTypes.find(ct => ct.type === item.contentType) || {
    type: null,
    icon: <FaPlus className="w-3 h-3" />,
    label: 'Konten',
    bgColor: 'bg-gray-50',
    textColor: 'text-gray-600',
    borderColor: 'border-gray-200',
    hoverBg: 'hover:bg-gray-100',
    iconColor: 'text-gray-500'
  }

  return (
    <div className="relative">
      {/* Main Badge Button */}
      <button
        ref={buttonRef}
        className={`
          inline-flex items-center justify-center gap-2 px-3 py-1.5 
          text-xs font-semibold rounded-md border
          transition-all duration-200 ease-in-out
          w-20 min-w-[80px] max-w-[80px]
          ${currentType.bgColor} ${currentType.textColor} ${currentType.borderColor}
          ${isContentFilled 
            ? 'cursor-not-allowed opacity-75' 
            : `hover:shadow-md hover:scale-[1.02] ${currentType.hoverBg} focus:outline-none focus:ring-2 focus:ring-offset-1 focus:ring-pink-500`
          }
        `}
        onClick={() => {
          // PERBAIKAN: Nonaktifkan dropdown jika konten sudah diisi
          if (isContentFilled) {
            return
          }
          
          // Auto expand sub-chapter when opening dropdown
          if (!isOpen && !item.expanded && onToggleItemExpand) {
            onToggleItemExpand()
          }
          setShowContentType(isOpen ? null : dropdownId)
        }}
        disabled={isContentFilled}
        type="button"
        title={isContentFilled ? 'Konten sudah diisi, tidak dapat mengubah tipe konten' : 'Pilih tipe konten'}
      >
        <span className={currentType.iconColor}>{currentType.icon}</span>
        <span className="capitalize">{currentType.type ? currentType.label : ` ${currentType.label}`}</span>
        {!isContentFilled && (
          <FaChevronDown 
            className={`w-3 h-3 transition-transform duration-200 ${currentType.textColor} ${
              isOpen ? 'rotate-180' : ''
            }`} 
          />
        )}
      </button>

      {/* Dropdown Menu */}
      {isOpen && !isContentFilled && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-[5]" 
            onClick={() => setShowContentType(null)}
          />
          
          {/* Dropdown Content */}
          <div className={`absolute right-0 bg-white border border-gray-200 rounded-md shadow-xl p-2 z-10 w-48 animate-in fade-in duration-200 ${
            dropdownPosition === 'top' 
              ? 'bottom-9 slide-in-from-bottom-2' 
              : 'top-9 slide-in-from-top-2'
          }`}>
            <div className="px-3 py-2 text-xs font-semibold text-gray-500 border-b border-gray-100 mb-1">
              Pilih tipe konten
            </div>
            
            <div className="space-y-0.5">
              {contentTypes.map((contentType) => {
                const isSelected = item.contentType === contentType.type
                
                return (
                  <button
                    key={contentType.type}
                    className={`
                      flex items-center gap-3 w-full px-3 py-2.5 
                      text-xs font-medium rounded-md
                      transition-all duration-150 ease-in-out
                      ${contentType.textColor}
                      ${isSelected 
                        ? `${contentType.bgColor} ${contentType.borderColor} border` 
                        : 'hover:bg-gray-50'
                      }
                      focus:outline-none focus:ring-1 focus:ring-pink-500
                    `}
                    onClick={() => {
                      onChangeContentType(contentType.type)
                      setShowContentType(null)
                    }}
                  >
                    <span className={contentType.iconColor}>{contentType.icon}</span>
                    <span className="flex-1 text-left capitalize">{contentType.label}</span>
                    {isSelected && (
                      <svg 
                        className="w-3 h-3 ml-auto text-current" 
                        fill="currentColor" 
                        viewBox="0 0 20 20"
                      >
                        <path 
                          fillRule="evenodd" 
                          d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" 
                          clipRule="evenodd" 
                        />
                      </svg>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

export default ContentTypeDropdown