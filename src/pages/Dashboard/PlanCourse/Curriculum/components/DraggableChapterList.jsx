import React from 'react'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import {
  useSortable,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { FaGripVertical } from 'react-icons/fa'
import ChapterCard from './ChapterCard'

const DraggableChapterItem = ({ chapter, onEdit, onDelete, onToggleExpansion, isExpanded, onAddSubchapter, children }) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: chapter.id })

  // Debug logging
  console.log('DraggableChapterItem - Chapter:', chapter.title, 'isExpanded:', isExpanded, 'onToggleExpansion:', typeof onToggleExpansion)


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
          onClick={(e) => e.stopPropagation()} // Prevent event bubbling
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

const DraggableChapterList = ({ 
  chapters, 
  onReorder, 
  onEdit, 
  onDelete, 
  onToggleExpansion, 
  isChapterExpanded,
  onAddSubchapter,
  children 
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  )

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (active.id !== over.id) {
      const oldIndex = chapters.findIndex((chapter) => chapter.id === active.id)
      const newIndex = chapters.findIndex((chapter) => chapter.id === over.id)
      
      const newOrder = arrayMove(chapters, oldIndex, newIndex)
      onReorder(newOrder)
    }
  }

  // Debug logging
  console.log('DraggableChapterList - chapters:', chapters.length, 'onToggleExpansion:', typeof onToggleExpansion, 'isChapterExpanded:', typeof isChapterExpanded)

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={chapters.map(chapter => chapter.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-4">
          {chapters.map((chapter) => (
            <DraggableChapterItem
              key={chapter.id}
              chapter={chapter}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleExpansion={onToggleExpansion}
              isExpanded={isChapterExpanded(chapter.id)}
              onAddSubchapter={onAddSubchapter}
            >
              {typeof children === 'function' ? children(chapter) : children}
            </DraggableChapterItem>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

export default DraggableChapterList
