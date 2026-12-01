import React from 'react'
import { FaPlus, FaTrash } from 'react-icons/fa'

const StatusMessages = ({ successMsg, error }) => {
  return (
    <>
      {successMsg && (
        <div className="mb-6 bg-green-50 border border-green-200 rounded-xl p-3 sm:p-4">
          <div className="flex items-center">
            <FaPlus className="text-green-500 mr-2 sm:mr-3 w-4 h-4" />
            <span className="text-green-800 font-medium text-sm sm:text-base">
              {successMsg}
            </span>
          </div>
        </div>
      )}

      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-xl p-3 sm:p-4">
          <div className="flex items-center">
            <FaTrash className="text-red-500 mr-2 sm:mr-3 w-4 h-4" />
            <span className="text-red-800 font-medium text-sm sm:text-base">
              {error}
            </span>
          </div>
        </div>
      )}
    </>
  )
}

export default StatusMessages
