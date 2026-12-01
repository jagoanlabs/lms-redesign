import React from 'react'
export const LearningToolsSection = () => (
  <div className="max-w-2xl py-16 mx-auto text-center">
    <div className="mb-2 text-2xl font-bold">Learning reminders</div>
    <div className="mb-6 text-gray-500">
      Set up push notifications or calendar events to stay on track for your
      learning goals.
    </div>
    <button
      className="flex items-center gap-2 px-5 py-2 mx-auto font-semibold text-white bg-pink-600 rounded"
      disabled
    >
      <span className="text-lg font-bold">+</span> Add a learning reminder
    </button>
  </div>
)
