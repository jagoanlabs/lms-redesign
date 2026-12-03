import React, { useEffect } from 'react'
import { Check, Globe, Pencil, Plus, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { useLanguage } from './hooks/useLanguage'

interface LanguageItem {
  id: string | number
  name: string
}

interface ConfirmModalState {
  open: boolean
  id?: string | number | null
  name?: string
}

interface UseLanguageReturn {
  languages: LanguageItem[]
  loading: boolean
  error: string | null
  successMsg: string | null
  newLang: string
  editId: string | number | null
  editName: string
  saving: boolean
  deleting: string | number | null
  isAdmin: boolean
  showAddModal: boolean
  confirmModal: ConfirmModalState
  setNewLang: (v: string) => void
  setEditName: (v: string) => void
  setShowAddModal: (v: boolean) => void
  fetchLanguages: () => void
  handleAdd: (e: React.FormEvent) => void
  handleEdit: (lang: LanguageItem) => void
  handleEditSave: (id: string | number) => void
  handleDelete: (id: string | number, name: string) => void
  closeConfirmModal: () => void
  handleConfirmDelete: () => void
  cancelEdit: () => void
}

const Language: React.FC = () => {
  const {
    languages,
    loading,
    error,
    successMsg,
    newLang,
    editId,
    editName,
    saving,
    deleting,
    isAdmin,
    showAddModal,
    confirmModal,
    setNewLang,
    setEditName,
    setShowAddModal,
    fetchLanguages,
    handleAdd,
    handleEdit,
    handleEditSave,
    handleDelete,
    closeConfirmModal,
    handleConfirmDelete,
    cancelEdit,
  } = useLanguage() as UseLanguageReturn

  useEffect(() => {
    if (successMsg) toast.success(successMsg)
  }, [successMsg])

  useEffect(() => {
    if (error) toast.error(error)
  }, [error])

  return (
    <DashboardLayout title="Languages">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Languages
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Kelola daftar bahasa yang tersedia untuk kursus.
            </p>
          </div>
          {isAdmin && (
            <Button
              type="button"
              onClick={() => setShowAddModal(true)}
              size="sm"
              className="gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Bahasa</span>
            </Button>
          )}
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar Bahasa ({languages.length})
            </CardTitle>
          </CardHeader>

          <CardContent className="pt-5">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat daftar bahasa...</p>
              </div>
            ) : error && languages.length === 0 ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center space-y-3">
                <p className="text-sm text-red-700">{error}</p>
                <Button type="button" variant="outline" size="sm" onClick={fetchLanguages}>
                  Coba Lagi
                </Button>
              </div>
            ) : languages.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <Globe className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">Belum ada bahasa</p>
                <p className="text-xs text-[#4A5A4A] mt-1">
                  Tambahkan bahasa pembelajaran untuk kursus Anda.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                      <th className="py-3 px-4 w-14">No</th>
                      <th className="py-3 px-4">Nama Bahasa</th>
                      {isAdmin && <th className="py-3 px-4 w-32 text-right">Aksi</th>}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDEADD] text-sm">
                    {languages.map((lang, idx) => {
                      const isEditing = editId === lang.id
                      return (
                        <tr key={lang.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                          <td className="py-3 px-4 text-[#4A5A4A]">{idx + 1}</td>
                          <td className="py-3 px-4 font-medium text-[#1A1F1A]">
                            {isEditing ? (
                              <Input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="h-9 max-w-xs border-[#587B18] focus-visible:ring-[#587B18]"
                              />
                            ) : (
                              lang.name
                            )}
                          </td>
                          {isAdmin && (
                            <td className="py-3 px-4">
                              <div className="flex items-center justify-end gap-1.5">
                                {isEditing ? (
                                  <>
                                    <button
                                      type="button"
                                      disabled={saving}
                                      onClick={() => handleEditSave(lang.id)}
                                      title="Simpan"
                                      className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                                    >
                                      <Check className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={cancelEdit}
                                      title="Batal"
                                      className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-gray-100"
                                    >
                                      <X className="w-4 h-4" />
                                    </button>
                                  </>
                                ) : (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => handleEdit(lang)}
                                      title="Edit"
                                      className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </button>
                                    <button
                                      type="button"
                                      disabled={deleting === lang.id}
                                      onClick={() => handleDelete(lang.id, lang.name)}
                                      title="Hapus"
                                      className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
                            </td>
                          )}
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Tambah Bahasa</h3>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false)
                  setNewLang('')
                }}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleAdd} className="p-5 space-y-4">
              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Nama Bahasa
                </label>
                <Input
                  type="text"
                  required
                  value={newLang}
                  onChange={(e) => setNewLang(e.target.value)}
                  placeholder="Contoh: Indonesia, English"
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setShowAddModal(false)
                    setNewLang('')
                  }}
                >
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={saving}>
                  {saving ? 'Menyimpan...' : 'Tambah'}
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
                Hapus bahasa &quot;{confirmModal.name || ''}&quot;?
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button type="button" variant="outline" size="sm" onClick={closeConfirmModal}>
                Batal
              </Button>
              <Button type="button" variant="destructive" size="sm" onClick={handleConfirmDelete}>
                Ya, Hapus
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Language
