import React, { useEffect, useState } from 'react'
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Pencil,
  Plus,
  Search,
  Shield,
  Trash2,
  Undo2,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { useUserManagement } from './hooks/useUserManagement'
import MentorReviewPanel from './MentorReviewPanel'
import { mentorChecklist, waitingLabel, type PendingMentor } from './mentorReview'

interface UserItem {
  id: string | number
  name: string
  email: string
  role?: string
  phone_number?: string
  address?: string
  date_of_birth?: string
  organization?: string
  occupation?: string
  affiliate?: string
}

interface UseUserManagementReturn {
  users: UserItem[]
  loading: boolean
  error: string | null
  selectedIds: Array<string | number>
  roleFilter: string
  page: number
  perPage: number
  undoDelete: { count?: number } | null
  successMsg: string | null
  showCreate: boolean
  createForm: {
    name: string
    email: string
    password: string
    password_confirmation: string
    role: string
  }
  createLoading: boolean
  createError: string | null
  showEdit: boolean
  editForm: { name: string; email: string }
  editLoading: boolean
  editError: string | null
  showRole: boolean
  roleValue: string
  roleLoading: boolean
  roleError: string | null
  showDelete: boolean
  deleteLoading: boolean
  setSelectedIds: React.Dispatch<React.SetStateAction<Array<string | number>>>
  showDetail: boolean
  userDetail: UserItem | null
  detailLoading: boolean
  detailError: string | null
  showConfirmModal: boolean
  showNotificationModal: boolean
  confirmModalData: { type?: string; user?: UserItem | null }
  notificationModalData: { title?: string; message?: string; type?: string }
  mentorsPending: UserItem[]
  pendingLoading: boolean
  pendingError: string | null
  activeTab: 'users' | 'pending'
  approveLoading: string | number | null
  rejectLoading: string | number | null
  setRoleFilter: (role: string) => void
  setPage: React.Dispatch<React.SetStateAction<number>>
  setCreateForm: React.Dispatch<
    React.SetStateAction<{
      name: string
      email: string
      password: string
      password_confirmation: string
      role: string
    }>
  >
  setEditForm: React.Dispatch<React.SetStateAction<{ name: string; email: string }>>
  setRoleValue: (val: string) => void
  setActiveTab: (tab: 'users' | 'pending') => void
  toggleSelectOne: (id: string | number) => void
  toggleSelectAll: () => void
  openDetail: (id: string | number) => void
  closeDetail: () => void
  openCreate: () => void
  closeCreate: () => void
  handleCreateSubmit: (e: React.FormEvent) => void
  openEdit: (user: UserItem) => void
  closeEdit: () => void
  handleEditSubmit: (e: React.FormEvent) => void
  openRole: (user: UserItem) => void
  closeRole: () => void
  handleRoleSubmit: (e: React.FormEvent) => void
  openDelete: (user: UserItem) => void
  closeDelete: () => void
  handleDelete: () => void
  handleBulkDelete: () => void
  handleUndoDelete: () => void
  handleApproveMentor: (id: string | number) => void
  handleRejectMentor: (id: string | number, reason?: string) => Promise<void> | void
  handleConfirmAction: () => void
  closeConfirmModal: () => void
  closeNotificationModal: () => void
  handleSearch: (query: string) => void
}

const UserManagement: React.FC = () => {
  const [searchInput, setSearchInput] = useState('')

  const {
    users,
    loading,
    error,
    selectedIds,
    roleFilter,
    page,
    perPage,
    undoDelete,
    successMsg,
    showCreate,
    createForm,
    createLoading,
    createError,
    showEdit,
    editForm,
    editLoading,
    editError,
    showRole,
    roleValue,
    roleLoading,
    roleError,
    showDelete,
    deleteLoading,
    showDetail,
    userDetail,
    detailLoading,
    detailError,
    showConfirmModal,
    showNotificationModal,
    confirmModalData,
    notificationModalData,
    mentorsPending,
    pendingLoading,
    pendingError,
    activeTab,
    approveLoading,
    rejectLoading,
    setRoleFilter,
    setPage,
    setCreateForm,
    setEditForm,
    setRoleValue,
    setActiveTab,
    toggleSelectOne,
    toggleSelectAll,
    openDetail,
    closeDetail,
    openCreate,
    closeCreate,
    handleCreateSubmit,
    openEdit,
    closeEdit,
    handleEditSubmit,
    openRole,
    closeRole,
    handleRoleSubmit,
    openDelete,
    closeDelete,
    handleDelete,
    handleBulkDelete,
    handleUndoDelete,
    handleApproveMentor,
    handleRejectMentor,
    handleConfirmAction,
    closeConfirmModal,
    closeNotificationModal,
    handleSearch,
  } = useUserManagement() as unknown as UseUserManagementReturn

  const [reviewMentor, setReviewMentor] = useState<PendingMentor | null>(null)

  const decideMentor = async (decision: 'approve' | 'reject', mentor: PendingMentor, reason?: string) => {
    if (decision === 'approve') await handleApproveMentor(mentor.id)
    else await handleRejectMentor(mentor.id, reason)
    setReviewMentor(null)
  }

  useEffect(() => {
    if (successMsg) toast.success(successMsg)
  }, [successMsg])

  useEffect(() => {
    const activeErr = activeTab === 'pending' ? pendingError : error
    if (activeErr) toast.error(activeErr)
  }, [error, pendingError, activeTab])

  useEffect(() => {
    if (showNotificationModal && notificationModalData.message) {
      if (notificationModalData.type === 'error') {
        toast.error(notificationModalData.message)
      } else {
        toast.success(notificationModalData.message)
      }
      closeNotificationModal()
    }
  }, [showNotificationModal, notificationModalData, closeNotificationModal])

  const activeList = activeTab === 'users' ? users : mentorsPending
  const totalPages = Math.max(1, Math.ceil((activeList?.length || 0) / perPage))
  const currentPage = Math.min(page, totalPages)
  const paginatedList = (activeList || []).slice(
    (currentPage - 1) * perPage,
    currentPage * perPage,
  )
  const allOnPageSelected =
    activeTab === 'users' &&
    paginatedList.length > 0 &&
    paginatedList.every((u) => selectedIds.includes(u.id))

  return (
    <DashboardLayout title="Kelola Pengguna">
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Kelola Pengguna
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Kelola akun peserta, mentor, hak akses, dan persetujuan mentor baru.
            </p>
          </div>
          <Button type="button" onClick={openCreate} size="sm" className="gap-1.5 self-start sm:self-auto">
            <Plus className="w-4 h-4" />
            <span>Tambah Pengguna</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            variant="hero"
            title="Total Pengguna"
            value={users.length}
            subtitle="Semua akun terdaftar"
            icon={Users}
          />
          <MetricCard
            title="Mentor Menunggu Persetujuan"
            value={mentorsPending?.length || 0}
            subtitle="Perlu ditinjau admin"
            icon={Clock}
          />
        </div>

        {undoDelete && (
          <div className="rounded-xl border border-[#DDEADD] bg-[#F0F7E0] px-4 py-3 flex items-center justify-between gap-3 text-xs text-[#1A4602]">
            <span>Pengguna berhasil dihapus.</span>
            <Button type="button" variant="outline" size="sm" onClick={handleUndoDelete} className="gap-1.5">
              <Undo2 className="w-3.5 h-3.5" />
              <span>Urungkan</span>
            </Button>
          </div>
        )}

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setActiveTab('users')
                  setPage(1)
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'users'
                    ? 'bg-[#F0F7E0] text-[#1A4602]'
                    : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'
                }`}
              >
                <Users className="w-3.5 h-3.5" />
                <span>Semua Pengguna</span>
                <Badge variant={activeTab === 'users' ? 'eyebrow' : 'chip'} className="px-1.5 py-0 text-[10px]">
                  {users.length}
                </Badge>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveTab('pending')
                  setPage(1)
                }}
                className={`inline-flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                  activeTab === 'pending'
                    ? 'bg-[#F0F7E0] text-[#1A4602]'
                    : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'
                }`}
              >
                <Clock className="w-3.5 h-3.5" />
                <span>Mentor Pending</span>
                {(mentorsPending?.length || 0) > 0 && (
                  <span className="inline-flex items-center justify-center min-w-[18px] h-4 px-1 rounded-full bg-[#C9D829] text-[#1A4602] text-[10px] font-bold">
                    {mentorsPending.length}
                  </span>
                )}
              </button>
            </div>

            {activeTab === 'users' && (
              <div className="flex flex-wrap items-center gap-2">
                {selectedIds.length > 0 && (
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    onClick={handleBulkDelete}
                    className="gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Hapus ({selectedIds.length})</span>
                  </Button>
                )}

                <select
                  value={roleFilter}
                  onChange={(e) => {
                    setRoleFilter(e.target.value)
                    setPage(1)
                  }}
                  className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
                >
                  <option value="">Semua Role</option>
                  <option value="admin">Admin</option>
                  <option value="mentor">Mentor</option>
                  <option value="participant">Participant</option>
                </select>

                <div className="relative w-full sm:w-56">
                  <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                  <Input
                    type="text"
                    value={searchInput}
                    onChange={(e) => {
                      setSearchInput(e.target.value)
                      handleSearch(e.target.value)
                    }}
                    placeholder="Cari nama atau email..."
                    className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
              </div>
            )}
          </CardHeader>

          <CardContent className="pt-5 space-y-4">
            {(activeTab === 'users' ? loading : pendingLoading) ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat data pengguna...</p>
              </div>
            ) : paginatedList.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <Users className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">
                  {activeTab === 'pending'
                    ? 'Tidak ada mentor pending'
                    : 'Tidak ada pengguna ditemukan'}
                </p>
              </div>
            ) : activeTab === 'users' ? (
              <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                      <th className="py-3 px-4 w-10">
                        <input
                          type="checkbox"
                          checked={allOnPageSelected}
                          onChange={toggleSelectAll}
                          aria-label="Pilih semua pengguna"
                          className="rounded border-[#DDEADD] text-[#587B18] focus:ring-[#587B18]"
                        />
                      </th>
                      <th className="py-3 px-4 min-w-[180px]">Nama</th>
                      <th className="py-3 px-4 min-w-[200px]">Email</th>
                      <th className="py-3 px-4 w-32">Role</th>
                      <th className="py-3 px-4 w-36 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDEADD] text-sm">
                    {paginatedList.map((u) => (
                      <tr key={u.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                        <td className="py-3 px-4">
                          <input
                            type="checkbox"
                            checked={selectedIds.includes(u.id)}
                            onChange={() => toggleSelectOne(u.id)}
                            aria-label={`Pilih ${u.name}`}
                            className="rounded border-[#DDEADD] text-[#587B18] focus:ring-[#587B18]"
                          />
                        </td>
                        <td className="py-3 px-4 font-medium text-[#1A1F1A]">{u.name}</td>
                        <td className="py-3 px-4 text-[#4A5A4A]">{u.email}</td>
                        <td className="py-3 px-4">
                          <Badge variant="chip" className="capitalize">
                            {u.role || 'participant'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              type="button"
                              onClick={() => openDetail(u.id)}
                              title="Detail"
                              className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A]"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openEdit(u)}
                              title="Edit"
                              className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                            >
                              <Pencil className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openRole(u)}
                              title="Ubah Role"
                              className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                            >
                              <Shield className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => openDelete(u)}
                              title="Hapus"
                              className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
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
            ) : (
              <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                      <th className="py-3 px-4 min-w-[220px]">Mentor</th>
                      <th className="py-3 px-4 min-w-[200px]">Email</th>
                      <th className="py-3 px-4 w-44">Kelengkapan profil</th>
                      <th className="py-3 px-4 w-36">Mendaftar</th>
                      <th className="py-3 px-4 w-32 text-right">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#DDEADD] text-sm">
                    {(paginatedList as PendingMentor[]).map((mentor) => {
                      const checks = mentorChecklist(mentor)
                      const done = checks.filter((c) => c.ok).length
                      const missingRequired = checks.some((c) => c.required && !c.ok)
                      const busy = approveLoading === mentor.id || rejectLoading === mentor.id
                      return (
                        <tr
                          key={mentor.id}
                          onClick={() => !busy && setReviewMentor(mentor)}
                          className="cursor-pointer hover:bg-[#F7FAF7]/70 transition-colors"
                        >
                          <td className="py-3 px-4">
                            <p className="font-medium text-[#1A1F1A]">{mentor.name}</p>
                            <p className="text-xs text-[#4A5A4A] truncate max-w-[260px]">
                              {[mentor.job_role, mentor.affiliate].filter(Boolean).join(' · ') || 'Pekerjaan & afiliasi belum diisi'}
                            </p>
                          </td>
                          <td className="py-3 px-4 text-[#4A5A4A]">{mentor.email}</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <div className="h-1.5 w-16 overflow-hidden rounded-full bg-[#E5EDE5]" aria-hidden="true">
                                <div
                                  className={`h-full rounded-full ${missingRequired ? 'bg-amber-500' : 'bg-[#4F8A2B]'}`}
                                  style={{ width: `${(done / checks.length) * 100}%` }}
                                />
                              </div>
                              <span className={`text-xs ${missingRequired ? 'text-amber-800' : 'text-[#4A5A4A]'}`}>
                                {done}/{checks.length}{missingRequired ? ' · wajib kurang' : ''}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-xs text-[#4A5A4A]">
                            {waitingLabel(mentor.registered_at) ?? '—'}
                          </td>
                          <td className="py-3 px-4 text-right">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              disabled={busy}
                              onClick={(e) => {
                                e.stopPropagation()
                                setReviewMentor(mentor)
                              }}
                              className="gap-1 h-8 px-2.5 text-xs"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              <span>{busy ? 'Memproses...' : 'Tinjau'}</span>
                            </Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {totalPages > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-[#4A5A4A]">
                <span>
                  Halaman {currentPage} dari {totalPages}
                </span>
                <div className="flex items-center gap-1.5">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create User Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Tambah Pengguna Baru</h3>
              <button type="button" onClick={closeCreate} className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreateSubmit} className="p-5 space-y-3.5">
              {createError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {createError}
                </div>
              )}
              <Input
                type="text"
                required
                placeholder="Nama lengkap"
                value={createForm.name}
                onChange={(e) => setCreateForm((f) => ({ ...f, name: e.target.value }))}
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
              <Input
                type="email"
                required
                placeholder="Email aktif"
                value={createForm.email}
                onChange={(e) => setCreateForm((f) => ({ ...f, email: e.target.value }))}
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
              <Input
                type="password"
                required
                placeholder="Password"
                value={createForm.password}
                onChange={(e) => setCreateForm((f) => ({ ...f, password: e.target.value }))}
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
              <Input
                type="password"
                required
                placeholder="Konfirmasi Password"
                value={createForm.password_confirmation}
                onChange={(e) =>
                  setCreateForm((f) => ({ ...f, password_confirmation: e.target.value }))
                }
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
              <select
                required
                value={createForm.role}
                onChange={(e) => setCreateForm((f) => ({ ...f, role: e.target.value }))}
                className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="">Pilih Role</option>
                <option value="mentor">Mentor</option>
                <option value="participant">Participant</option>
              </select>
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={closeCreate}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={createLoading}>
                  {createLoading ? 'Menyimpan...' : 'Tambah'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showEdit && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-md overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Edit Pengguna</h3>
              <button type="button" onClick={closeEdit} className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleEditSubmit} className="p-5 space-y-4">
              {editError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {editError}
                </div>
              )}
              <Input
                type="text"
                required
                placeholder="Nama lengkap"
                value={editForm.name}
                onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))}
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
              <Input
                type="email"
                required
                placeholder="Email aktif"
                value={editForm.email}
                onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))}
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
              <div className="flex justify-end gap-2 pt-2">
                <Button type="button" variant="outline" size="sm" onClick={closeEdit}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={editLoading}>
                  {editLoading ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Role Modal */}
      {showRole && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl w-full max-w-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Ubah Role Pengguna</h3>
              <button type="button" onClick={closeRole} className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleRoleSubmit} className="p-5 space-y-4">
              {roleError && (
                <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-xs text-red-700">
                  {roleError}
                </div>
              )}
              <select
                required
                value={roleValue}
                onChange={(e) => setRoleValue(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="admin">Admin</option>
                <option value="mentor">Mentor</option>
                <option value="participant">Participant</option>
              </select>
              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" size="sm" onClick={closeRole}>
                  Batal
                </Button>
                <Button type="submit" size="sm" disabled={roleLoading}>
                  {roleLoading ? 'Menyimpan...' : 'Simpan'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* User Detail Modal */}
      {showDetail && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4" onClick={closeDetail}>
          <div
            className="bg-white border border-[#DDEADD] rounded-2xl shadow-xl w-full max-w-md overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Detail Pengguna</h3>
              <button type="button" onClick={closeDetail} className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-5 space-y-3 text-xs">
              {detailLoading ? (
                <p className="text-center text-[#4A5A4A] py-6">Memuat detail...</p>
              ) : detailError ? (
                <p className="text-red-600">{detailError}</p>
              ) : userDetail ? (
                <div className="space-y-2.5">
                  <div>
                    <span className="text-[#4A5A4A]">Nama:</span>
                    <p className="font-semibold text-sm text-[#1A1F1A]">{userDetail.name}</p>
                  </div>
                  <div>
                    <span className="text-[#4A5A4A]">Email:</span>
                    <p className="font-medium text-[#1A1F1A]">{userDetail.email}</p>
                  </div>
                  <div>
                    <span className="text-[#4A5A4A]">Role:</span>
                    <div className="mt-0.5">
                      <Badge variant="chip" className="capitalize">
                        {userDetail.role || 'participant'}
                      </Badge>
                    </div>
                  </div>
                  {userDetail.phone_number && (
                    <div>
                      <span className="text-[#4A5A4A]">Telepon:</span>
                      <p className="text-[#1A1F1A]">{userDetail.phone_number}</p>
                    </div>
                  )}
                  {userDetail.address && (
                    <div>
                      <span className="text-[#4A5A4A]">Alamat:</span>
                      <p className="text-[#1A1F1A]">{userDetail.address}</p>
                    </div>
                  )}
                </div>
              ) : null}
              <div className="flex justify-end pt-3 border-t border-[#DDEADD]">
                <Button type="button" variant="outline" size="sm" onClick={closeDetail}>
                  Tutup
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete / Confirm Modal */}
      {(showDelete || showConfirmModal) && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">Konfirmasi Aksi</h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                {showDelete
                  ? 'Hapus pengguna yang dipilih?'
                  : confirmModalData.type === 'approve'
                    ? `Setujui pengajuan mentor untuk "${confirmModalData.user?.name || ''}"?`
                    : confirmModalData.type === 'reject'
                      ? `Tolak pengajuan mentor untuk "${confirmModalData.user?.name || ''}"?`
                      : `Hapus ${selectedIds.length} pengguna yang dipilih?`}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={showDelete ? closeDelete : closeConfirmModal}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant={confirmModalData.type === 'approve' ? 'primary' : 'destructive'}
                size="sm"
                disabled={deleteLoading}
                onClick={showDelete ? handleDelete : handleConfirmAction}
              >
                {deleteLoading ? 'Memproses...' : 'Ya, Lanjutkan'}
              </Button>
            </div>
          </div>
        </div>
      )}
      {reviewMentor && (
        <MentorReviewPanel
          mentor={reviewMentor}
          busy={approveLoading === reviewMentor.id || rejectLoading === reviewMentor.id}
          onClose={() => setReviewMentor(null)}
          onDecide={decideMentor}
        />
      )}
    </DashboardLayout>
  )
}

export default UserManagement
