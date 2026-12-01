import React from 'react'
import UserTableRow from './UserTableRow'
import LoadingSkeleton from './LoadingSkeleton'
import EmptyState from './EmptyState'

const UserTable = ({
  users,
  loading,
  selectedIds,
  sortKey,
  sortDir,
  page,
  perPage,
  toggleSelectAll,
  toggleSelectOne,
  openEdit,
  openRole,
  openDelete,
  openDetail,
  handleSort,
}) => {
  if (loading) {
    return <LoadingSkeleton />
  }

  return (
    <div className="bg-white rounded-md border border-gray-200 overflow-hidden">
      {/* Mobile Cards View - Enhanced */}
      <div className="block sm:hidden">
        {(Array.isArray(users) ? users.length : 0) === 0 ? (
          <div className="p-6 sm:p-8 text-center text-gray-500">
            <div className="text-sm">Tidak ada pengguna ditemukan.</div>
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {users
              .slice((page - 1) * perPage, page * perPage)
              .map((user) => (
                <div key={user.id} className="p-3 sm:p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center space-x-3 min-w-0 flex-1">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(user.id)}
                        onChange={() => toggleSelectOne(user.id)}
                        className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4 flex-shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="font-medium text-gray-900 text-sm truncate">{user.name}</div>
                        <div className="text-xs text-gray-500 truncate">{user.email}</div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2 flex-shrink-0">
                      <span
                        className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                          user.role === 'mentor'
                            ? 'bg-green-100 text-green-800'
                            : 'bg-blue-100 text-blue-800'
                        }`}
                      >
                        {user.role === 'mentor' ? 'Mentor' : 'Peserta'}
                      </span>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end space-x-1">
                    <button
                      onClick={() => openDetail(user.id)}
                      className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
                      title="Lihat Detail"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M10 12a2 2 0 100-4 2 2 0 000 4z"/>
                        <path fillRule="evenodd" d="M.458 10C1.732 5.943 5.522 3 10 3s8.268 2.943 9.542 7c-1.274 4.057-5.064 7-9.542 7S1.732 14.057.458 10zM14 10a4 4 0 11-8 0 4 4 0 018 0z" clipRule="evenodd"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => openEdit(user)}
                      className="p-1.5 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded transition-colors"
                      title="Edit"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => openRole(user)}
                      className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
                      title="Ubah Peran"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd"/>
                      </svg>
                    </button>
                    <button
                      onClick={() => openDelete(user.id)}
                      className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
                      title="Hapus"
                    >
                      <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M9 2a1 1 0 000 2h2a1 1 0 100-2H9zM4 5a2 2 0 012-2h8a2 2 0 012 2v6a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm3 4a1 1 0 102 0v3a1 1 0 11-2 0V9zm4 0a1 1 0 10-2 0v3a1 1 0 002 0V9z" clipRule="evenodd"/>
                      </svg>
                    </button>
                  </div>
                </div>
              ))}
          </div>
        )}
      </div>

      {/* Desktop Table View - Enhanced */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="bg-gray-50 border-b border-gray-200">
              <th className="w-12 py-3 px-4 text-left">
                <input
                  type="checkbox"
                  checked={
                    selectedIds.length ===
                      (Array.isArray(users) ? users.length : 0) &&
                    selectedIds.length > 0
                  }
                  onChange={toggleSelectAll}
                  className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4"
                />
              </th>
              <th
                className="py-3 px-4 text-left cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('name')}
                title="Urutkan nama"
              >
                <div className="flex items-center gap-1 text-sm font-medium text-gray-700">
                  Nama
                  {sortKey === 'name' && (
                    <span className="text-xs text-gray-500">
                      {sortDir === 'asc' ? '▲' : '▼'}
                    </span>
                  )}
                </div>
              </th>
              <th
                className="py-3 px-4 text-left cursor-pointer hover:bg-gray-100 transition-colors"
                onClick={() => handleSort('email')}
                title="Urutkan email"
              >
                <div className="flex items-center gap-1 text-sm font-medium text-gray-700">
                  Email
                  {sortKey === 'email' && (
                    <span className="text-xs text-gray-500">
                      {sortDir === 'asc' ? '▲' : '▼'}
                    </span>
                  )}
                </div>
              </th>
              <th className="py-3 px-4 text-left text-sm font-medium text-gray-700">
                Peran
              </th>
              <th className="w-32 py-3 px-4 text-center text-sm font-medium text-gray-700">
                Aksi
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-100">
            {(Array.isArray(users) ? users.length : 0) === 0 ? (
              <EmptyState />
            ) : (
              users
                .slice((page - 1) * perPage, page * perPage)
                .map((user) => (
                  <UserTableRow
                    key={user.id}
                    user={user}
                    selectedIds={selectedIds}
                    toggleSelectOne={toggleSelectOne}
                    openEdit={openEdit}
                    openRole={openRole}
                    openDelete={openDelete}
                    openDetail={openDetail}
                  />
                ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}

export default UserTable