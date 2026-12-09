import React, { useState } from 'react'
import { FaChevronDown, FaChevronRight, FaEdit, FaTrash, FaPlus, FaChevronUp, FaChevronDown as FaChevronDownIcon } from 'react-icons/fa'

const ChapterCard = ({
  chapter,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
  onAddSubchapter,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  children
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(chapter.title)

  // Debug logging
  console.log('ChapterCard - Chapter:', chapter.title, 'isExpanded:', isExpanded, 'onToggleExpand:', typeof onToggleExpand)



  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSave = () => {
    if (editTitle.trim()) {
      onEdit(chapter.id, { title: editTitle.trim() })
      setIsEditing(false)
    }
  }

  const handleCancel = () => {
    setEditTitle(chapter.title)
    setIsEditing(false)
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSave()
    } else if (e.key === 'Escape') {
      handleCancel()
    }
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm mb-4 hover:shadow-md transition-shadow duration-200">
      {/* Chapter Header */}
      <div className="p-3 sm:p-4 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2 sm:space-x-3 flex-1 min-w-0">
            <button
              onClick={(e) => {
                e.stopPropagation()
                console.log('ChapterCard - Toggle button clicked for:', chapter.title, 'onToggleExpand:', typeof onToggleExpand)
                if (onToggleExpand) {
                  onToggleExpand()
                } else {
                  console.error('onToggleExpand is not a function!')
                }
              }}
              className="p-1 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
              title={isExpanded ? "Collapse chapter" : "Expand chapter"}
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
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                onKeyPress={handleKeyPress}
                onBlur={handleSave}
                className="flex-1 px-3 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-[#587B18] text-sm sm:text-base"
                autoFocus
              />
            ) : (
              <h3 className="text-sm sm:text-base font-semibold text-gray-900 flex-1 truncate">
                {chapter.title}
              </h3>
            )}
          </div>

          <div className="flex items-center space-x-1 sm:space-x-2 flex-shrink-0">
            {!isEditing && (
              <>
                {/* Move Up/Down Buttons */}
                <div className="flex flex-col space-y-1">
                  <button
                    onClick={(e) => {
                      e.stopPropagation()
                      onMoveUp && onMoveUp(chapter.id)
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
                      onMoveDown && onMoveDown(chapter.id)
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
                
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    handleEdit()
                  }}
                  className="p-2 text-gray-500 hover:text-[#587B18] hover:bg-[#F0F7E0] rounded transition-colors"
                  title="Edit Chapter"
                >
                  <FaEdit className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onDelete(chapter.id)
                  }}
                  className="p-2 text-gray-500 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                  title="Delete Chapter"
                >
                  <FaTrash className="w-4 h-4" />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    onAddSubchapter(chapter.id)
                  }}
                  className="flex items-center space-x-1 px-2 sm:px-3 py-1.5 bg-[#587B18] text-white rounded-md hover:bg-[#1A4602] transition-colors text-xs sm:text-sm"
                >
                  <FaPlus className="w-3 h-3" />
                  <span className="hidden sm:inline">Add Subchapter</span>
                  <span className="sm:hidden">Add</span>
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Chapter Content */}
      <div className={`overflow-hidden transition-all duration-300 ease-in-out ${
        isExpanded ? 'max-h-screen opacity-100' : 'max-h-0 opacity-0'
      }`}>
        <div className="p-3 sm:p-4">
          {children}
        </div>
      </div>
    </div>
  )
}

export default ChapterCard
