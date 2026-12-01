import React from 'react'
import { FaPlus, FaTrash, FaGripVertical } from 'react-icons/fa'
import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'

const AddModal = ({
  showAdd,
  addNames,
  handleAddNameChange,
  handleAddNameRemove,
  handleAddNameAdd,
  handleAddDragEnd,
  addCategory,
  addLoading,
  addError,
  closeAddModal,
}) => {
  if (!showAdd) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-2 sm:p-4">
      <div className="bg-white rounded-lg shadow-2xl p-4 sm:p-8 w-full max-w-2xl relative max-h-[95vh] overflow-y-auto">
        <button
          className="absolute top-2 sm:top-4 right-2 sm:right-4 text-gray-400 hover:text-gray-600 text-xl sm:text-2xl font-bold z-10"
          onClick={closeAddModal}
        >
          ×
        </button>
        <h2 className="text-lg sm:text-xl font-bold mb-4 sm:mb-6 text-gray-900 pr-8">Add Categories</h2>
        <div className="text-xs sm:text-sm text-gray-600 mb-4 bg-blue-50 p-3 sm:p-4 rounded-md">
          <p className="font-medium mb-2">💡 Tips:</p>
          <ul className="space-y-1 text-xs sm:text-sm">
            <li>• Enter multiple category names to add them all at once</li>
            <li>• Use drag & drop to reorder the categories</li>
            <li>• Empty fields will be automatically ignored</li>
          </ul>
        </div>
        <form onSubmit={addCategory} className="space-y-4">
          <DragDropContext onDragEnd={handleAddDragEnd}>
            <Droppable droppableId="add-names-list">
              {(provided) => (
                <div
                  ref={provided.innerRef}
                  {...provided.droppableProps}
                  className="space-y-3"
                >
                  {addNames.map((name, idx) => (
                    <Draggable key={idx} draggableId={String(idx)} index={idx}>
                      {(prov, snapshot) => (
                        <div
                          ref={prov.innerRef}
                          {...prov.draggableProps}
                          className={`flex items-center gap-2 sm:gap-3 p-2 sm:p-3 bg-gray-50 rounded-md border-2 ${
                            snapshot.isDragging
                              ? 'border-pink-300 shadow-lg'
                              : 'border-transparent'
                          }`}
                        >
                          <span
                            {...prov.dragHandleProps}
                            className="cursor-move text-pink-500 hover:text-pink-600 flex-shrink-0"
                          >
                            <FaGripVertical className="w-3 h-3 sm:w-4 sm:h-4" />
                          </span>
                          <input
                            type="text"
                            value={name}
                            onChange={(e) =>
                              handleAddNameChange(idx, e.target.value)
                            }
                            placeholder={`Category name #${idx + 1}`}
                            className="flex-1 border border-gray-300 rounded-md px-3 sm:px-4 py-2 sm:py-3 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent text-sm"
                            required
                          />
                          {addNames.length > 1 && (
                            <button
                              type="button"
                              className="text-red-500 hover:text-red-700 p-1.5 sm:p-2 hover:bg-red-50 rounded-md transition-colors flex-shrink-0"
                              onClick={() => handleAddNameRemove(idx)}
                              title="Remove"
                            >
                              <FaTrash className="w-3 h-3 sm:w-4 sm:h-4" />
                            </button>
                          )}
                        </div>
                      )}
                    </Draggable>
                  ))}
                  {provided.placeholder}
                </div>
              )}
            </Droppable>
          </DragDropContext>
          <button
            type="button"
            className="text-pink-600 hover:text-pink-700 font-medium flex items-center space-x-2 text-sm sm:text-base"
            onClick={handleAddNameAdd}
          >
            <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
            <span>Add another category</span>
          </button>
          <div className="flex flex-col sm:flex-row gap-3 pt-4">
            <button
              type="submit"
              className="flex-1 bg-pink-600 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-md font-semibold hover:bg-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
              disabled={addLoading}
            >
              {addLoading ? 'Adding...' : 'Add Categories'}
            </button>
            <button
              type="button"
              className="px-4 sm:px-6 py-2.5 sm:py-3 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-50 transition text-sm sm:text-base"
              onClick={closeAddModal}
              disabled={addLoading}
            >
              Cancel
            </button>
          </div>
          {addError && (
            <div className="text-red-500 text-xs sm:text-sm bg-red-50 p-3 rounded-md">
              {addError}
            </div>
          )}
        </form>
      </div>
    </div>
  )
}

export default AddModal
