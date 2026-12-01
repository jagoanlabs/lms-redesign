import React from 'react'
import {
  FaRegEdit,
  FaTrash,
  FaChevronDown,
  FaChevronUp,
  FaArrowUp,
  FaArrowDown,
  FaPlus,
} from 'react-icons/fa'


import ContentEditorComponent from './ContentEditor'
import ResourceManagerComponent from './ResourceManager'
import ContentTypeDropdown from './ContentTypeDropdown'
import DescriptionEditor from './DescriptionEditor'

const SubChapterComponent = ({
  item,
  sectionIdx,
  itemIdx,
  section,
  loadingStates,
  editingItem,
  editItemTitle,
  setEditItemTitle,
  showContentType,
  setShowContentType,
  descEdit,
  setDescEdit,
  contentEdit,
  setContentEdit,
  newlyAddedItems,
  setCurrentResourceContext,
  setShowResourceModal,
  fetchAvailableResources,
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


  // Use the full ContentEditor component
  const ContentEditor = () => (
    <ContentEditorComponent
      item={item}
      sectionIdx={sectionIdx}
      itemIdx={itemIdx}
      contentEdit={contentEdit}
      setContentEdit={setContentEdit}
      onSaveContent={onSaveContent}
      loadingStates={loadingStates}
    />
  )

  // Use the full ResourceManager component
  const ResourceManager = () => (
    <ResourceManagerComponent
      item={item}
      sectionIdx={sectionIdx}
      itemIdx={itemIdx}
      setCurrentResourceContext={setCurrentResourceContext}
      setShowResourceModal={setShowResourceModal}
      onAddResource={onAddResource}
      onDeleteResource={onDeleteResource}
      fetchAvailableResources={fetchAvailableResources}
      showError={showError}
      showConfirm={showConfirm}
    />
  )

  return (
    <React.Fragment key={item.id || `item-${itemIdx}`}>
      <div
        data-item-id={item.id}
        className={`bg-gray-50 rounded-md border border-gray-200 p-4 w-full relative transition-all duration-300 ease-in-out transform hover:shadow-sm
          ${newlyAddedItems.has(item.id) ? 'animate-in slide-in-from-top-4 fade-in duration-500 ease-out' : ''}`}
      >
        {/* Loading overlays */}
        {loadingStates.addingItem?.sectionIdx === sectionIdx && 
         loadingStates.addingItem?.type === item.type && 
         newlyAddedItems.has(item.id) && (
          <div className="absolute inset-0 bg-gray-50/95 backdrop-blur-sm rounded-md z-20 flex items-center justify-center">
            <div className="bg-white rounded-md shadow-lg px-4 py-3 flex items-center gap-3 border border-gray-100">
              <div className="w-5 h-5 border-2 border-pink-200 border-t-pink-500 rounded-full animate-spin"></div>
              <span className="text-gray-700 text-xs font-medium">Creating...</span>
            </div>
          </div>
        )}

        {loadingStates.deletingItem?.sectionIdx === sectionIdx && 
         loadingStates.deletingItem?.itemIdx === itemIdx && (
          <div className="absolute inset-0 bg-gray-50/95 backdrop-blur-sm rounded-md z-20 flex items-center justify-center">
            <div className="bg-white rounded-md shadow-lg px-4 py-3 flex items-center gap-3 border border-gray-100">
              <div className="w-5 h-5 border-2 border-red-200 border-t-red-500 rounded-full animate-spin"></div>
              <span className="text-gray-700 text-xs font-medium">Deleting...</span>
            </div>
          </div>
        )}

        {/* Item Header */}
        <div className="flex items-center gap-3">
          {/* Item Content */}
          <div className="flex-1 min-w-0">
            {editingItem.sectionIdx === sectionIdx && editingItem.itemIdx === itemIdx ? (
              <input
                className="font-medium text-sm text-gray-900 border-b-2 border-pink-200 focus:outline-none focus:border-pink-500 bg-transparent w-full py-1"
                value={editItemTitle}
                onChange={(e) => setEditItemTitle(e.target.value)}
                onBlur={onEditItemSave}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    onEditItemSave()
                  }
                }}
                autoFocus
              />
            ) : (
              <h4
                className="font-medium text-sm text-gray-900 cursor-pointer hover:text-pink-600 transition-colors truncate"
                onClick={onEditItem}
                title={item.title}
              >
                {item.title}
              </h4>
            )}
          </div>

          {/* Status Badge - Always show */}
          <button
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              item.isPreview
                ? 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            data-id={item.id}
            data-preview={String(item.isPreview ?? false)}
            data-sectionidx={sectionIdx}
            data-itemidx={itemIdx}
            onClick={onTogglePreviewClick}
            title={
              item.isPreview
                ? 'Klik untuk jadikan Not Preview'
                : 'Klik untuk jadikan Preview'
            }
          >
            {item.isPreview ? 'Preview' : 'Not Preview'}
          </button>

          {/* Content Type Dropdown */}
          <ContentTypeDropdown
            item={item}
            sectionIdx={sectionIdx}
            itemIdx={itemIdx}
            showContentType={showContentType}
            setShowContentType={setShowContentType}
            onChangeContentType={onChangeContentType}
            onToggleItemExpand={onToggleItemExpand}
          />

          {/* Action Buttons */}
          <div className="flex items-center gap-1 flex-shrink-0">
            <button
              className="p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded transition-colors"
              onClick={onEditItem}
              title="Edit"
            >
              <FaRegEdit size={14} />
            </button>

            <button
              className={`p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors ${
                itemIdx === 0 ? 'opacity-30 cursor-not-allowed' : ''
              }`}
              onClick={() => onMoveSubChapter('up')}
              disabled={itemIdx === 0}
              title={itemIdx === 0 ? 'Sudah di posisi teratas' : 'Pindah ke atas'}
            >
              <FaArrowUp size={14} />
            </button>

            <button
              className={`p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded transition-colors ${
                itemIdx === section.items.length - 1 ? 'opacity-30 cursor-not-allowed' : ''
              }`}
              onClick={() => onMoveSubChapter('down')}
              disabled={itemIdx === section.items.length - 1}
              title={itemIdx === section.items.length - 1 ? 'Sudah di posisi terbawah' : 'Pindah ke bawah'}
            >
              <FaArrowDown size={14} />
            </button>

            <button
              className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
              onClick={onDeleteItem}
              title="Hapus"
            >
              <FaTrash size={14} />
            </button>

            <button
              className="p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded transition-colors ml-1"
              onClick={onToggleItemExpand}
              title={item.expanded ? 'Collapse' : 'Expand'}
            >
              {item.expanded ? (
                <FaChevronUp size={14} />
              ) : (
                <FaChevronDown size={14} />
              )}
            </button>
          </div>
        </div>

        {/* Expanded Content */}
        <div 
          className={`mt-4 transition-all duration-300 ease-in-out overflow-hidden ${
            item.expanded ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0'
          }`}
        >
          {item.expanded && (
            <div className="animate-in slide-in-from-top-1 fade-in duration-200 space-y-6">
              {/* Content Editor */}
              <div className="bg-white rounded-md border border-gray-200 p-4">
                <ContentEditor />
              </div>

              {/* Description Editor */}
              <div>
                {descEdit.sectionIdx === sectionIdx && descEdit.itemIdx === itemIdx ? (
                  <div className="space-y-4">
                    <div className="bg-white rounded-md border border-gray-200 p-4">
                      <DescriptionEditor
                        value={descEdit.value}
                        onChange={(value) => setDescEdit({ ...descEdit, value })}
                        placeholder="Masukkan deskripsi untuk sub-chapter ini..."
                        disabled={loadingStates.savingDescription?.sectionIdx === sectionIdx && 
                                 loadingStates.savingDescription?.itemIdx === itemIdx}
                      />
                    </div>
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        className={`px-6 py-3 rounded-md font-medium transition-all duration-200 text-sm ${
                          loadingStates.savingDescription?.sectionIdx === sectionIdx && 
                          loadingStates.savingDescription?.itemIdx === itemIdx
                            ? 'bg-gray-400 text-white cursor-not-allowed opacity-75'
                            : 'bg-pink-600 hover:bg-pink-700 text-white'
                        }`}
                        onClick={onSaveDescription}
                        disabled={loadingStates.savingDescription?.sectionIdx === sectionIdx && 
                                 loadingStates.savingDescription?.itemIdx === itemIdx}
                        type="button"
                      >
                        {loadingStates.savingDescription?.sectionIdx === sectionIdx && 
                         loadingStates.savingDescription?.itemIdx === itemIdx ? (
                          <div className="flex items-center gap-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Menyimpan...</span>
                          </div>
                        ) : (
                          'Simpan'
                        )}
                      </button>
                      <button
                        className="text-gray-500 px-6 py-3 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors text-sm disabled:opacity-50"
                        onClick={() => setDescEdit({ sectionIdx: null, itemIdx: null, value: '' })}
                        disabled={loadingStates.savingDescription?.sectionIdx === sectionIdx && 
                                 loadingStates.savingDescription?.itemIdx === itemIdx}
                        type="button"
                      >
                        Batal
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Tampilkan deskripsi hanya jika ada isi */}
                    {item.description && (
                      <div 
                        className="text-gray-700 text-sm p-4 bg-gray-50 rounded-md border max-h-40 overflow-y-auto cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => setDescEdit({ sectionIdx, itemIdx, value: item.description || '' })}
                        title="Klik untuk mengedit deskripsi"
                        dangerouslySetInnerHTML={{ __html: item.description }}
                      />
                    )}
                    
                    {/* Tambah/Edit Button untuk Deskripsi */}
                    <div className="flex justify-start">
                      <button
                        className="flex items-center gap-2 px-6 py-3 bg-pink-600 text-white text-sm font-medium rounded-md hover:bg-pink-700 transition-colors"
                        onClick={() => setDescEdit({ sectionIdx, itemIdx, value: item.description || '' })}
                        title={item.description ? "Edit Deskripsi" : "Tambah Deskripsi"}
                      >
                        <FaPlus size={14} />
                        {item.description ? 'Edit Deskripsi' : 'Deskripsi'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Resource Manager */}
              <div>
                <ResourceManager />
              </div>
            </div>
          )}
        </div>
      </div>
    </React.Fragment>
  )
}

export default SubChapterComponent