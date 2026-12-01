import React from 'react'
export const NotesSection = () => (
  <div className="max-w-2xl mx-auto">
    <div className="flex flex-col gap-2 mb-4 md:flex-row">
      <input
        type="text"
        className="flex-1 px-3 py-2 border rounded bg-gray-50"
        placeholder="Create a new note at 0:00"
        disabled
      />
      <button
        className="flex items-center gap-1 px-4 py-2 font-semibold text-white bg-pink-600 rounded"
        disabled
      >
        <span className="text-lg font-bold">+</span>
      </button>
    </div>
    <div className="flex gap-2 mb-8">
      <select className="px-3 py-2 text-sm border rounded" disabled>
        <option>All lectures</option>
      </select>
      <select className="px-3 py-2 text-sm border rounded" disabled>
        <option>Sort by most recent</option>
      </select>
    </div>
    <div className="mt-16 text-center text-gray-500">
      Click the "Create a new note" box, the "+" button, or press "B" to make
      your first note.
    </div>
  </div>
)
