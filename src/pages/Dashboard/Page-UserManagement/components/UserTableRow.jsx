import React from 'react'
import { FaEdit, FaTrash, FaUserShield, FaEye } from 'react-icons/fa'

const UserTableRow = ({
  user,
  selectedIds,
  toggleSelectOne,
  openEdit,
  openRole,
  openDelete,
  openDetail,
}) => {
  return (
    <tr className="hover:bg-gray-50 transition-colors">
      <td className="py-3 px-4">
        <input
          type="checkbox"
          checked={selectedIds.includes(user.id)}
          onChange={() => toggleSelectOne(user.id)}
          className="rounded border-gray-300 text-pink-600 focus:ring-pink-500 w-4 h-4"
        />
      </td>
      <td className="py-3 px-4">
        <div className="font-medium text-gray-900 text-sm truncate">
          {user.name}
        </div>
      </td>
      <td className="py-3 px-4">
        <div className="text-gray-600 text-sm truncate">
          {user.email}
        </div>
      </td>
      <td className="py-3 px-4">
        <span
          className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
            user.role === 'mentor'
              ? 'bg-green-100 text-green-800'
              : 'bg-blue-100 text-blue-800'
          }`}
        >
          {user.role === 'mentor' ? 'Mentor' : 'Peserta'}
        </span>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center justify-center gap-1">
          <button
            onClick={() => openDetail(user.id)}
            className="p-1.5 text-gray-400 hover:text-purple-600 hover:bg-purple-50 rounded transition-colors"
            title="Lihat Detail"
            aria-label={`Lihat detail ${user.name}`}
          >
            <FaEye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openEdit(user)}
            className="p-1.5 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded transition-colors"
            title="Edit"
            aria-label={`Edit ${user.name}`}
          >
            <FaEdit className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openRole(user)}
            className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
            title="Ubah Peran"
            aria-label={`Ubah peran ${user.name}`}
          >
            <FaUserShield className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={() => openDelete(user.id)}
            className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded transition-colors"
            title="Hapus"
            aria-label={`Hapus ${user.name}`}
          >
            <FaTrash className="w-3.5 h-3.5" />
          </button>
        </div>
      </td>
    </tr>
  )
}

export default UserTableRow