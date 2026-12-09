import React, { useEffect } from 'react'
import { FolderTree, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { useCategories } from './hooks/useCategories'

interface CategoryItem {
  id: string | number
  name: string
}

interface ConfirmModalState {
  open: boolean
  type?: 'single' | 'bulk'
  id?: string | number | null
  name?: string
}

interface UseCategoriesReturn {
  categories: CategoryItem[]
  loading: boolean
  error: string | null
  successMsg: string | null
  searchTerm: string
  showAdd: boolean
  showEdit: boolean
  editName: string
  editLoading: boolean
  editError: string | null
  addNames: string[]
  addError: string | null
  addLoading: boolean
  deleteLoading: 'bulk' | null
  selectedIds: Array<string | number>
  confirmModal: ConfirmModalState
  filteredCategories: CategoryItem[]
  isAllSelected: boolean
  setSearchTerm: (v: string) => void
  setShowAdd: (v: boolean) => void
  setEditName: (v: string) => void
  toggleSelectAll: () => void
  toggleSelectOne: (id: string | number) => void
  handleAddNameChange: (idx: number, val: string) => void
  handleAddNameRemove: (idx: number) => void
  handleAddNameAdd: () => void
  addCategory: (e: React.FormEvent) => void
  handleEdit: (cat: CategoryItem) => void
  handleEditSubmit: (e: React.FormEvent) => void
  closeEditModal: () => void
  openConfirmModal: (type: 'single' | 'bulk', id?: string | number | null, name?: string) => void
  closeConfirmModal: () => void
  handleConfirmDelete: () => void
  closeAddModal: () => void
}

const Categories: React.FC = () => {
  const {
    categories,
    loading,
    error,
    successMsg,
    searchTerm,
    showAdd,
    showEdit,
    editName,
    editLoading,
    editError,
    addNames,
    addError,
    addLoading,
    deleteLoading,
    selectedIds,
    confirmModal,
    filteredCategories,
    isAllSelected,
    setSearchTerm,
    setShowAdd,
    setEditName,
    toggleSelectAll,
    toggleSelectOne,
    handleAddNameChange,
    handleAddNameRemove,
    handleAddNameAdd,
    addCategory,
    handleEdit,
    handleEditSubmit,
    closeEditModal,
    openConfirmModal,
    closeConfirmModal,
    handleConfirmDelete,
    closeAddModal,
  } = useCategories() as UseCategoriesReturn

  useEffect(() => {
    if (successMsg) toast.success(successMsg)
  }, [successMsg])

  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  return (
    <DashboardLayout title="Categories">
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Categories
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Kelola kategori utama kursus di platform.
            </p>
          </div>
          <Button type="button" onClick={() => setShowAdd(true)} size="sm" className="gap-1.5 self-start sm:self-auto">
            <Plus className="w-4 h-4" />
            <span>Tambah Kategori</span>
          </Button>
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar Kategori ({categories.length})
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              {selectedIds.length > 0 && (
                <Button
                  type="button"
                  variant="destructive"
                  size="sm"
                  disabled={Boolean(deleteLoading)}
                  onClick={() => openConfirmModal('bulk')}
                  className="gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus ({selectedIds.length})</span>
                </Button>
              )}
              <div className="relative w-full sm:w-64">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Cari kategori..."
                  className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat kategori...</p>
              </div>
            ) : filteredCategories.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <FolderTree className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">
                  {searchTerm ? 'Kategori tidak ditemukan' : 'Belum ada kategori'}
                </p>
                <p className="text-xs text-[#4A5A4A] mt-1">
                  {searchTerm
                    ? 'Coba kata kunci pencarian lain.'
                    : 'Klik "Tambah Kategori" untuk membuat kategori pertama.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                      <th className="py-3 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={isAllSelected}
                          onChange={toggleSelectAll}
                          aria-label="Pilih semua kategori"
                          className="rounded border-[#DDEADD] text-[#587B18] focus:ring-[#587B18]"
                        />
                      </th>
                      <th className="py-3 px-4 w-14">No</th>
                      <th className="py-3 px-4">Nama Kategori</th>
                      <th className="py-3 px-4 w-28 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDEADD] text-sm">
                    {filteredCategories.map((cat, idx) => (
                      <tr key={cat.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(cat.id)}
                            onChange={() => toggleSelectOne(cat.id)}
                            aria-label={`Pilih ${cat.name}`}
                            className="rounded border-[#DDEADD] text-[#587B18] focus:ring-[#587B18]"
                          />
                        </td>
                        <td className="py-3 px-4 text-[#4A5A4A]">{idx + 1}</td>
                        <td className="py-3 px-4 font-medium text-[#1A1F1A]">{cat.name}</td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleEdit(cat)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openConfirmModal('single', cat.id, cat.name)}
                              title="Hapus"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Modal */}
      {showAdd && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Tambah Kategori</h3>
              <button type="button" onClick={closeAddModal} className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={addCategory} className="p-5 space-y-4">
              {addError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {addError}
                </div>
              )}
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                {addNames.map((nameVal, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Input
                      type="text"
                      required
                      value={nameVal}
                      onChange={(e) => handleAddNameChange(idx, e.target.value)}
                      placeholder={`Nama kategori ${idx + 1}`}
                      className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                    />
                    {addNames.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleAddNameRemove(idx)}
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
              <Button type="button" variant="outline" size="sm" onClick={handleAddNameAdd} className="w-full gap-1.5">
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Baris</span>
              </Button>
              <div className="flex justify-end gap-2 pt-2 border-t border-[#DDEADD]">
                <Button type="button" variant="outline" size="sm" onClick={closeAddModal}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={addLoading}>
                  {addLoading ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEdit && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Edit Kategori</h3>
              <button type="button" onClick={closeEditModal} className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              {editError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {editError}
                </div>
              )}
              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Nama Kategori
                </label>
                <Input
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={closeEditModal}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={editLoading}>
                  {editLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {confirmModal.open && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">Konfirmasi Hapus</h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                {confirmModal.type === 'bulk'
                  ? `Hapus ${selectedIds.length} kategori yang dipilih?`
                  : `Hapus kategori "${confirmModal.name || ''}"?`}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeConfirmModal}>
                Batal
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={Boolean(deleteLoading)}
                onClick={handleConfirmDelete}
              >
                {deleteLoading ? 'Menghapus...' : 'Ya, Hapus'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Categories
