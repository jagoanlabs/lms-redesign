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
import SimpleDraggableChapter from './SimpleDraggableChapter'

const SimpleDraggableChapterList = ({ 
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

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={chapters.map(chapter => chapter.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-4">
          {chapters.map((chapter) => (
            <SimpleDraggableChapter
              key={chapter.id}
              chapter={chapter}
              onEdit={onEdit}
              onDelete={onDelete}
              onToggleExpansion={onToggleExpansion}
              isExpanded={isChapterExpanded(chapter.id)}
              onAddSubchapter={onAddSubchapter}
            >
              {typeof children === 'function' ? children(chapter) : children}
            </SimpleDraggableChapter>
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

export default SimpleDraggableChapterList
