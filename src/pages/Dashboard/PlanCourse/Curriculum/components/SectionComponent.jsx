import React from 'react'
import {
  FaRegEdit,
  FaTrash,
  FaChevronDown,
  FaChevronUp,
  FaArrowUp,
  FaArrowDown,
} from 'react-icons/fa'

import SubChapterComponent from './SubChapterComponent'
import AddItemButtons from './AddItemButtons'

const SectionComponent = ({
  section,
  sectionIdx,
  sections,
  loadingStates,
  editingSectionIdx,
  editSectionTitle,
  setEditSectionTitle,
  editingItem,
  editItemTitle,
  setEditItemTitle,
  showContentType,
  setShowContentType,
  descEdit,
  setDescEdit,
  contentEdit,
  setContentEdit,
  uploadingFiles,
  newlyAddedItems,
  setCurrentResourceContext,
  setShowResourceModal,
  fetchAvailableResources,
  onToggleExpand,
  onEditSection,
  onEditSectionSave,
  onDeleteSection,
  onMoveChapter,
  onAddItem,
  onEditItem,
  onEditItemSave,
  onDeleteItem,
  onMoveSubChapter,
  onToggleItemExpand,
  onChangeContentType,
  onSaveContent,
  onSaveDescription,
  onTogglePreviewClick,
  onAddResource,
  onDeleteResource,
  // Modal functions
  showError,
  showConfirm,
}) => {
  return (
    <div
      data-section-id={section.id}
      className="bg-white rounded-md shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 relative"
    >
      {/* Loading overlays */}
      {loadingStates.sections.has('adding') && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-md z-20 flex items-center justify-center">
          <div className="bg-white rounded-md shadow-lg p-4 flex items-center gap-3 border border-gray-100">
            <div className="w-6 h-6 border-2 border-blue-200 border-t-blue-500 rounded-full animate-spin"></div>
            <div className="flex flex-col">
              <span className="text-gray-800 font-medium text-xs">Creating section...</span>
              <span className="text-gray-500 text-xs">Please wait</span>
            </div>
          </div>
        </div>
      )}

      {loadingStates.deletingSection === sectionIdx && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-md z-20 flex items-center justify-center">
          <div className="bg-white rounded-md shadow-lg p-4 flex items-center gap-3 border border-gray-100">
            <div className="w-6 h-6 border-2 border-red-200 border-t-red-500 rounded-full animate-spin"></div>
            <div className="flex flex-col">
              <span className="text-gray-800 font-medium text-xs">Deleting section...</span>
              <span className="text-gray-500 text-xs">Please wait</span>
            </div>
          </div>
        </div>
      )}

      {loadingStates.sections.has(`editing-${sectionIdx}`) && (
        <div className="absolute inset-0 bg-white/95 backdrop-blur-sm rounded-md z-20 flex items-center justify-center">
          <div className="bg-white rounded-md shadow-lg p-4 flex items-center gap-3 border border-gray-100">
            <div className="w-6 h-6 border-2 border-green-200 border-t-green-500 rounded-full animate-spin"></div>
            <div className="flex flex-col">
              <span className="text-gray-800 font-medium text-xs">Saving section...</span>
              <span className="text-gray-500 text-xs">Please wait</span>
            </div>
          </div>
        </div>
      )}

      {/* Section Header */}
      <div className="p-4 sm:p-6 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {/* Section Title */}
            {editingSectionIdx === sectionIdx ? (
              <input
                className="font-semibold text-base text-gray-900 flex-1 border-b-2 border-pink-200 focus:outline-none focus:border-pink-500 bg-transparent py-1"
                value={editSectionTitle}
                onChange={(e) => setEditSectionTitle(e.target.value)}
                onBlur={onEditSectionSave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    onEditSectionSave(sectionIdx)
                  }
                }}
                autoFocus
              />
            ) : (
              <h3
                className="font-semibold text-base text-gray-900 flex-1 cursor-pointer hover:text-pink-600 transition-colors truncate"
                onClick={onEditSection}
              >
                {section.title}
              </h3>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              className="p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors"
              onClick={onEditSection}
              title="Edit Section"
            >
              <FaRegEdit size={16} />
            </button>

            <button
              className={`p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md transition-colors ${
                sectionIdx === 0 ? 'opacity-30 cursor-not-allowed' : ''
              }`}
              onClick={() => onMoveChapter('up')}
              disabled={sectionIdx === 0}
              title={sectionIdx === 0 ? 'Sudah di posisi teratas' : 'Pindah ke atas'}
            >
              <FaArrowUp size={16} />
            </button>

            <button
              className={`p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-md transition-colors ${
                sectionIdx === sections.length - 1 ? 'opacity-30 cursor-not-allowed' : ''
              }`}
              onClick={() => onMoveChapter('down')}
              disabled={sectionIdx === sections.length - 1}
              title={sectionIdx === sections.length - 1 ? 'Sudah di posisi terbawah' : 'Pindah ke bawah'}
            >
              <FaArrowDown size={16} />
            </button>

            <button
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
              onClick={onDeleteSection}
              title="Hapus Section"
            >
              <FaTrash size={16} />
            </button>

            <button
              className="p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors ml-2"
              onClick={onToggleExpand}
              title={section.expanded ? 'Collapse' : 'Expand'}
            >
              {section.expanded ? (
                <FaChevronUp size={16} />
              ) : (
                <FaChevronDown size={16} />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Section Content */}
      <div
        className={`transition-all duration-300 ease-in-out overflow-hidden ${
          section.expanded ? 'max-h-[5000px] opacity-100' : 'max-h-0 opacity-0'
        }`}
      >
        <div className="p-4 sm:p-6 pt-4">
          {/* Sub-chapters */}
          <div className="space-y-3">
            {section.items.map((item, itemIdx) => (
              <SubChapterComponent
                key={item.id || `item-${itemIdx}`}
                item={item}
                sectionIdx={sectionIdx}
                itemIdx={itemIdx}
                section={section}
                loadingStates={loadingStates}
                editingItem={editingItem}
                editItemTitle={editItemTitle}
                setEditItemTitle={setEditItemTitle}
                showContentType={showContentType}
                setShowContentType={setShowContentType}
                descEdit={descEdit}
                setDescEdit={setDescEdit}
                contentEdit={contentEdit}
                setContentEdit={setContentEdit}
                uploadingFiles={uploadingFiles}
                newlyAddedItems={newlyAddedItems}
                setCurrentResourceContext={setCurrentResourceContext}
                setShowResourceModal={setShowResourceModal}
                fetchAvailableResources={fetchAvailableResources}
                onEditItem={() => onEditItem(itemIdx)}
                onEditItemSave={() => onEditItemSave(itemIdx)}
                onDeleteItem={() => onDeleteItem(itemIdx)}
                onMoveSubChapter={(direction) => onMoveSubChapter(itemIdx, direction)}
                onToggleItemExpand={() => onToggleItemExpand(itemIdx)}
                onChangeContentType={(contentType) => onChangeContentType(itemIdx, contentType)}
                onSaveContent={() => onSaveContent(itemIdx)}
                onSaveDescription={() => onSaveDescription(itemIdx)}
                onTogglePreviewClick={onTogglePreviewClick}
                onAddResource={(file) => onAddResource(file, itemIdx)}
                onDeleteResource={onDeleteResource}
                showError={showError}
                showConfirm={showConfirm}
              />
            ))}
          </div>

          {/* Add Item Buttons */}
          <div className="mt-6">
            <AddItemButtons
              sectionIdx={sectionIdx}
              loadingStates={loadingStates}
              onAddItem={onAddItem}
            />
          </div>
        </div>
      </div>
    </div>
  )
}

export default SectionComponent