import React from 'react'
import {
  FaRegFileAlt,
  FaQuestionCircle,
  FaClipboardList,
} from 'react-icons/fa'

const AddItemButtons = ({
  sectionIdx,
  loadingStates,
  onAddItem,
}) => {
  const isAddingLecture = loadingStates.addingItem?.sectionIdx === sectionIdx && 
                          loadingStates.addingItem?.type === 'lecture'

  return (
    <div className="bg-white rounded-md border border-gray-200 p-4">
      <h5 className="font-medium text-sm text-gray-900 mb-4">Tambah Item Baru</h5>
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Lecture Button */}
        <button
          className={`flex-1 border border-gray-300 rounded-md px-4 py-3 flex items-center justify-center gap-2 font-medium transition-all duration-200 ${
            isAddingLecture
              ? 'bg-gray-100 text-gray-500 cursor-not-allowed opacity-75'
              : 'text-pink-700 hover:bg-pink-50 hover:border-pink-300 hover:shadow-sm'
          }`}
          onClick={() => onAddItem('lecture')}
          disabled={isAddingLecture}
          type="button"
        >
          {isAddingLecture ? (
            <div className="flex items-center justify-center gap-2 w-full">
              <div className="w-4 h-4 border-2 border-pink-300 border-t-pink-600 rounded-full animate-spin"></div>
              <span className="text-sm">Membuat...</span>
            </div>
          ) : (
            <>
              <FaRegFileAlt className="text-pink-500" size={16} />
              <span className="text-sm">Materi</span>
            </>
          )}
        </button>

        {/* Quiz Button */}
        <button
          className="flex-1 border border-gray-300 rounded-md px-4 py-3 flex items-center justify-center gap-2 bg-gray-50 font-medium text-gray-500 transition-all duration-200 cursor-pointer hover:bg-gray-100 hover:border-gray-400 relative group overflow-visible"
          onClick={() => onAddItem('quiz')}
          type="button"
        >
          <FaQuestionCircle className="text-green-500" size={16} />
          <span className="text-sm">Quiz</span>
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold transition-transform group-hover:scale-110 whitespace-nowrap z-10">
            Soon
          </span>
        </button>

        {/* Assignment Button */}
        <button
          className="flex-1 border border-gray-300 rounded-md px-4 py-3 flex items-center justify-center gap-2 bg-gray-50 font-medium text-gray-500 transition-all duration-200 cursor-pointer hover:bg-gray-100 hover:border-gray-400 relative group overflow-visible"
          onClick={() => onAddItem('assignment')}
          type="button"
        >
          <FaClipboardList className="text-yellow-500" size={16} />
          <span className="text-sm">Tugas</span>
          <span className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs px-1.5 py-0.5 rounded-full font-bold transition-transform group-hover:scale-110 whitespace-nowrap z-10">
            Soon
          </span>
        </button>
      </div>
    </div>
  )
}

export default AddItemButtons