import React from 'react'
import LanguageCard from './LanguageCard'

const LanguagesList = ({
  languages,
  editId,
  editName,
  setEditName,
  saving,
  deleting,
  isAdmin,
  handleEdit,
  handleEditSave,
  handleDelete,
  cancelEdit,
}) => {
  return (
    <div className="bg-white rounded-md shadow-lg overflow-hidden">
      <div className="px-4 sm:px-6 py-3 sm:py-4 border-b border-gray-200">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 flex items-center gap-2">
          <svg
            className="w-4 h-4 sm:w-5 sm:h-5 text-pink-600"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path
              fillRule="evenodd"
              d="M4 4a2 2 0 00-2 2v4a2 2 0 002 2V6h10a2 2 0 00-2-2H4zm2 6a2 2 0 012-2h8a2 2 0 012 2v4a2 2 0 01-2 2H8a2 2 0 01-2-2v-4zm6 4a2 2 0 100-4 2 2 0 000 4z"
              clipRule="evenodd"
            />
          </svg>
          Available Languages
        </h2>
      </div>

      <div className="divide-y divide-gray-200">
        {languages.map((language, idx) => (
          <LanguageCard
            key={language.id}
            language={language}
            index={idx}
            editId={editId}
            editName={editName}
            setEditName={setEditName}
            saving={saving}
            deleting={deleting}
            isAdmin={isAdmin}
            handleEdit={handleEdit}
            handleEditSave={handleEditSave}
            handleDelete={handleDelete}
            cancelEdit={cancelEdit}
          />
        ))}
      </div>
    </div>
  )
}

export default LanguagesList
