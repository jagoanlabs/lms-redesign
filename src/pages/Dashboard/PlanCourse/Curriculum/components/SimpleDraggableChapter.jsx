import React from 'react'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { FaGripVertical } from 'react-icons/fa'
import ChapterCard from './ChapterCard'

const SimpleDraggableChapter = ({ 
  chapter, 
  onEdit, 
  onDelete, 
  onToggleExpansion, 
  isExpanded, 
  onAddSubchapter,
  children 
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: chapter.id })

  // Debug logging
  console.log('SimpleDraggableChapter - Chapter:', chapter.title, 'isExpanded:', isExpanded, 'onToggleExpansion:', typeof onToggleExpansion)

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="relative">
      <div className="flex items-start space-x-3">
        {/* Drag Handle */}
        <div
          {...attributes}
          {...listeners}
          className="flex-shrink-0 p-2 text-gray-400 hover:text-gray-600 cursor-grab active:cursor-grabbing transition-colors"
          title="Drag to reorder"
          onClick={(e) => e.stopPropagation()}
        >
          <FaGripVertical className="w-4 h-4" />
        </div>
        
        {/* Chapter Content */}
        <div className="flex-1">
          <ChapterCard
            chapter={chapter}
            onEdit={onEdit}
            onDelete={onDelete}
            onToggleExpand={onToggleExpansion}
            isExpanded={isExpanded}
            onAddSubchapter={onAddSubchapter}
          >
            {children}
          </ChapterCard>
        </div>
      </div>
    </div>
  )
}

export default SimpleDraggableChapter
