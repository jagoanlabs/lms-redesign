import React from 'react'

const CreateUserModal = ({
  showCreate,
  createForm,
  setCreateForm,
  createLoading,
  createError,
  handleCreateSubmit,
  closeCreate,
}) => {
  if (!showCreate) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-2 sm:p-4">
      <div className="bg-white rounded-md shadow-lg p-4 sm:p-8 w-full max-w-md relative max-h-[95vh] overflow-y-auto">
        <button
          className="absolute top-2 right-2 sm:right-3 text-gray-400 hover:text-pink-600 text-xl sm:text-2xl font-bold z-10"
          onClick={closeCreate}
        >
          ×
        </button>
        <h2 className="text-base sm:text-lg font-bold mb-4 text-pink-700 pr-8">
          Tambah Pengguna Baru
        </h2>
        <form onSubmit={handleCreateSubmit} className="flex flex-col gap-3 sm:gap-4">
          <input
            type="text"
            name="name"
            value={createForm.name}
            onChange={(e) =>
              setCreateForm((f) => ({ ...f, name: e.target.value }))
            }
            placeholder="Nama lengkap"
            className="border rounded-md px-3 sm:px-4 py-2.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
            required
            aria-label="Nama lengkap"
          />
          <input
            type="email"
            name="email"
            value={createForm.email}
            onChange={(e) =>
              setCreateForm((f) => ({ ...f, email: e.target.value }))
            }
            placeholder="Email aktif"
            className="border rounded-md px-3 sm:px-4 py-2.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
            required
            aria-label="Email aktif"
          />
          <input
            type="password"
            name="password"
            value={createForm.password}
            onChange={(e) =>
              setCreateForm((f) => ({ ...f, password: e.target.value }))
            }
            placeholder="Password"
            className="border rounded-md px-3 sm:px-4 py-2.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
            required
            aria-label="Password"
          />
          <input
            type="password"
            name="password_confirmation"
            value={createForm.password_confirmation}
            onChange={(e) =>
              setCreateForm((f) => ({ ...f, password_confirmation: e.target.value }))
            }
            placeholder="Konfirmasi Password"
            className="border rounded-md px-3 sm:px-4 py-2.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
            required
            aria-label="Konfirmasi Password"
          />
          <select
            name="role"
            value={createForm.role}
            onChange={(e) =>
              setCreateForm((f) => ({ ...f, role: e.target.value }))
            }
            className="border rounded-md px-3 sm:px-4 py-2.5 sm:py-2 focus:outline-none focus:ring-2 focus:ring-pink-300 text-sm"
            required
            aria-label="Role"
          >
            <option value="">Pilih Role</option>
            <option value="mentor">Mentor</option>
            <option value="participant">Participant</option>
          </select>
          {createError && (
            <div className="text-red-500 text-xs sm:text-sm">{createError}</div>
          )}
          <div className="flex flex-col sm:flex-row gap-3 mt-2">
            <button
              type="submit"
              className="bg-pink-600 text-white px-4 sm:px-6 py-2.5 sm:py-2 rounded-md font-semibold hover:bg-pink-700 transition disabled:opacity-50 disabled:cursor-not-allowed focus:ring-2 focus:ring-pink-400 text-sm sm:text-base"
              disabled={createLoading}
            >
              {createLoading ? 'Menyimpan...' : 'Simpan'}
            </button>
            <button
              type="button"
              className="px-4 sm:px-6 py-2.5 sm:py-2 rounded-md border border-gray-300 text-gray-600 hover:bg-gray-100 focus:ring-2 focus:ring-pink-200 text-sm sm:text-base"
              onClick={closeCreate}
              disabled={createLoading}
            >
              Batal
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateUserModal