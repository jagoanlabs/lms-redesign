import React from 'react'
import { FaCheck, FaTimes } from 'react-icons/fa'
import LoadingSkeleton from './LoadingSkeleton'
import EmptyState from './EmptyState'

const MentorPendingTable = ({
  mentorsPending,
  loading,
  approveLoading,
  rejectLoading,
  handleApproveMentor,
  handleRejectMentor,
  page,
  perPage,
}) => {
  if (loading) {
    return <LoadingSkeleton />
  }

  const paginatedMentors = mentorsPending.slice((page - 1) * perPage, page * perPage)

  return (
    <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
      {/* Mobile Cards View */}
      <div className="block sm:hidden">
        {(Array.isArray(mentorsPending) ? mentorsPending.length : 0) === 0 ? (
          <div className="p-6 sm:p-8 text-center text-gray-500">
            <div className="text-sm">Tidak ada mentor pending ditemukan.</div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {paginatedMentors.map((mentor) => (
              <div key={mentor.id} className="p-3 sm:p-4 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="font-medium text-gray-900 text-sm truncate">
                      {mentor.name}
                    </div>
                    <div className="text-xs text-gray-500 truncate mt-1">
                      {mentor.email}
                    </div>
                    {mentor.date_of_birth && (
                      <div className="text-xs text-gray-400 mt-1">
                        Tanggal Lahir: {new Date(mentor.date_of_birth).toLocaleDateString('id-ID')}
                      </div>
                    )}
                  </div>
                  <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800 flex-shrink-0">
                    Pending
                  </span>
                </div>
                <div className="mt-3 flex justify-end space-x-2">
                  <button
                    onClick={() => handleApproveMentor(mentor.id)}
                    disabled={approveLoading === mentor.id || rejectLoading === mentor.id}
                    className="p-2 text-white bg-green-600 hover:bg-green-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-medium"
                    title="Approve"
                  >
                    {approveLoading === mentor.id ? (
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FaCheck className="w-3 h-3" />
                        <span className="hidden xs:inline">Approve</span>
                      </>
                    )}
                  </button>
                  <button
                    onClick={() => handleRejectMentor(mentor.id)}
                    disabled={approveLoading === mentor.id || rejectLoading === mentor.id}
                    className="p-2 text-white bg-red-600 hover:bg-red-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1 text-xs font-medium"
                    title="Reject"
                  >
                    {rejectLoading === mentor.id ? (
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <FaTimes className="w-3 h-3" />
                        <span className="hidden xs:inline">Reject</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Desktop Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                Nama
              </th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                Email
              </th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                Tanggal Lahir
              </th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                Status
              </th>
              <th className="w-48 py-3 px-4 text-center text-sm font-medium text-gray-700">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {(Array.isArray(mentorsPending) ? mentorsPending.length : 0) === 0 ? (
              <EmptyState />
            ) : (
              paginatedMentors.map((mentor) => (
                <tr key={mentor.id} className="hover:bg-gray-50 transition-colors">
                  <td className="py-3 px-4">
                    <div className="font-medium text-gray-900 text-sm">
                      {mentor.name}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-gray-600 text-sm">
                      {mentor.email}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <div className="text-gray-600 text-sm">
                      {mentor.date_of_birth
                        ? new Date(mentor.date_of_birth).toLocaleDateString('id-ID')
                        : '-'}
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-yellow-100 text-yellow-800">
                      Pending
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <div className="flex items-center justify-center gap-2">
                      <button
                        onClick={() => handleApproveMentor(mentor.id)}
                        disabled={approveLoading === mentor.id || rejectLoading === mentor.id}
                        className="px-3 py-1.5 text-white bg-green-600 hover:bg-green-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 text-xs font-medium"
                        title="Approve"
                      >
                        {approveLoading === mentor.id ? (
                          <>
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <FaCheck className="w-3 h-3" />
                            <span>Approve</span>
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => handleRejectMentor(mentor.id)}
                        disabled={approveLoading === mentor.id || rejectLoading === mentor.id}
                        className="px-3 py-1.5 text-white bg-red-600 hover:bg-red-700 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-1.5 text-xs font-medium"
                        title="Reject"
                      >
                        {rejectLoading === mentor.id ? (
                          <>
                            <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>Processing...</span>
                          </>
                        ) : (
                          <>
                            <FaTimes className="w-3 h-3" />
                            <span>Reject</span>
                          </>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default MentorPendingTable

