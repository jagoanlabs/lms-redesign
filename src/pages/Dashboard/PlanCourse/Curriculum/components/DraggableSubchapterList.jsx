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
import SubchapterCard from './SubchapterCard'

const DraggableSubchapterItem = ({ 
  subchapter, 
  onEdit, 
  onInlineEdit,
  onDelete, 
  onTogglePreview, 
  onAddResource,
  onDeleteResource
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: subchapter.id })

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
        
        {/* Subchapter Content */}
        <div className="flex-1">
          <SubchapterCard
            subchapter={subchapter}
            onEdit={onEdit}
            onInlineEdit={onInlineEdit}
            onDelete={onDelete}
            onTogglePreview={onTogglePreview}
            onAddResource={onAddResource}
            onDeleteResource={onDeleteResource}
          />
        </div>
      </div>
    </div>
  )
}

const DraggableSubchapterList = ({ 
  subchapters, 
  onReorder, 
  onEdit, 
  onInlineEdit,
  onDelete, 
  onTogglePreview, 
  onAddResource,
  onDeleteResource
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
      const oldIndex = subchapters.findIndex((subchapter) => subchapter.id === active.id)
      const newIndex = subchapters.findIndex((subchapter) => subchapter.id === over.id)
      
      const newOrder = arrayMove(subchapters, oldIndex, newIndex)
      onReorder(newOrder)
    }
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext items={subchapters.map(subchapter => subchapter.id)} strategy={verticalListSortingStrategy}>
        <div className="space-y-3">
          {subchapters.map((subchapter) => (
            <DraggableSubchapterItem
              key={subchapter.id}
              subchapter={subchapter}
              onEdit={onEdit}
              onInlineEdit={onInlineEdit}
              onDelete={onDelete}
              onTogglePreview={onTogglePreview}
              onAddResource={onAddResource}
              onDeleteResource={onDeleteResource}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}

export default DraggableSubchapterList
