import { useEffect, useMemo, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { mentorsPendingQuery } from '../../../../hooks/queries/notifications'
import { toast } from 'react-toastify'
import {
  getAllUsers,
  getUserDetail,
  createUser,
  updateUser,
  deleteUser,
  deleteUsersBulk,
  changeUserRole,
  approveMentor,
  rejectMentor,
} from '../../../../utils/api/management/userApi'

// Array kosong tetap agar dependensi hook tidak berubah di setiap render
const NO_USERS = []

export const useUserManagement = () => {
  // State utama
  // Daftar user dari TanStack Query; filter role, pencarian, dan urutan dihitung dari state
  const usersQuery = useQuery({ queryKey: ['users'], queryFn: () => getAllUsers() })
  const [searchQuery, setSearchQuery] = useState('')
  // Error dari aksi (hapus, ubah role, dll.) disimpan terpisah dari error memuat daftar
  const [actionError, setError] = useState(null)
  const loading = usersQuery.isPending
  const error = actionError || (usersQuery.isError ? usersQuery.error?.message : null)
  const [selectedIds, setSelectedIds] = useState([])
  const [sortKey, setSortKey] = useState('name')
  const [sortDir, setSortDir] = useState('asc')
  const [roleFilter, setRoleFilter] = useState('')
  const [page, setPage] = useState(1)
  const [perPage] = useState(10)
  const [undoDelete, setUndoDelete] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)

  // State untuk mentor pending
  // Mentor pending: cache bersama dengan badge sidebar (hanya dimuat untuk admin)
  const isAdminViewer = (localStorage.getItem('role') || sessionStorage.getItem('role') || '') === 'admin'
  const pendingQuery = useQuery({ ...mentorsPendingQuery, enabled: isAdminViewer })
  const mentorsPending = pendingQuery.data ?? NO_USERS
  const pendingLoading = isAdminViewer && pendingQuery.isFetching
  const [pendingActionError, setPendingError] = useState(null)
  const pendingError = pendingActionError || (pendingQuery.isError ? pendingQuery.error?.message : null)
  // 'users' atau 'pending'; ?tab=pending membuka langsung tab mentor pending (dari Dashboard admin)
  const [activeTab, setActiveTab] = useState(() =>
    new URLSearchParams(window.location.search).get('tab') === 'pending' ? 'pending' : 'users',
  )
  const [approveLoading, setApproveLoading] = useState(null) // id yang sedang di-approve
  const [rejectLoading, setRejectLoading] = useState(null) // id yang sedang di-reject

  // State untuk create user
  const [showCreate, setShowCreate] = useState(false)
  const [createForm, setCreateForm] = useState({
    name: '',
    email: '',
    password: '',
    password_confirmation: '',
    role: ''
  })
  const [createLoading, setCreateLoading] = useState(false)
  const [createError, setCreateError] = useState(null)

  // State untuk edit user
  const [showEdit, setShowEdit] = useState(false)
  const [editUser, setEditUser] = useState(null)
  const [editForm, setEditForm] = useState({ name: '', email: '' })
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState(null)

  // State untuk change role
  const [showRole, setShowRole] = useState(false)
  const [roleUser, setRoleUser] = useState(null)
  const [roleValue, setRoleValue] = useState('participant')
  const [roleLoading, setRoleLoading] = useState(false)
  const [roleError, setRoleError] = useState(null)

  // State untuk delete user
  const [showDelete, setShowDelete] = useState(false)
  const [deleteUserId, setDeleteUserId] = useState(null)
  const [deleteLoading, setDeleteLoading] = useState(false)

  // State untuk bulk operations
  const [showBulkRole, setShowBulkRole] = useState(false)
  const [bulkRole, setBulkRole] = useState('participant')
  const [bulkRoleLoading, setBulkRoleLoading] = useState(false)
  const [bulkRoleError, setBulkRoleError] = useState(null)

  // State untuk user detail
  const [showDetail, setShowDetail] = useState(false)
  const [userDetail, setUserDetail] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [detailError, setDetailError] = useState(null)

  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [confirmModalData, setConfirmModalData] = useState({
    type: '',
    user: null
  })
  const [notificationModalData, setNotificationModalData] = useState({
    title: '',
    message: '',
    type: 'success',
    user: null
  })

  // Helper functions for modals
  const showNotification = (title, message, type = 'success', user = null) => {
    setNotificationModalData({ title, message, type, user })
    setShowNotificationModal(true)
  }

  const showConfirmation = (type, user) => {
    setConfirmModalData({ type, user })
    setShowConfirmModal(true)
  }

  const closeConfirmModal = () => {
    setShowConfirmModal(false)
    setConfirmModalData({ type: '', user: null })
  }

  const closeNotificationModal = () => {
    setShowNotificationModal(false)
    setNotificationModalData({ title: '', message: '', type: 'success', user: null })
  }

  const rawUsers = usersQuery.data
  const users = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    // Admin tidak ditampilkan; lalu filter role, pencarian, dan urutkan
    return (Array.isArray(rawUsers) ? rawUsers : [])
      .filter((user) => user.role !== 'admin')
      .filter((u) => !roleFilter || u.role === roleFilter)
      .filter(
        (u) =>
          !q ||
          (u.name || '').toLowerCase().includes(q) ||
          (u.email || '').toLowerCase().includes(q),
      )
      .sort((a, b) => {
        const valA = a[sortKey]?.toLowerCase?.() || ''
        const valB = b[sortKey]?.toLowerCase?.() || ''
        if (valA < valB) return sortDir === 'asc' ? -1 : 1
        if (valA > valB) return sortDir === 'asc' ? 1 : -1
        return 0
      })
  }, [rawUsers, roleFilter, searchQuery, sortKey, sortDir])

  // Muat ulang daftar (dipanggil setelah aksi; mutasi API juga membatalkan cache otomatis)
  const fetchUsers = () => {
    setError(null)
    return usersQuery.refetch()
  }

  const fetchMentorsPending = () => {
    setPendingError(null)
    return pendingQuery.refetch()
  }

  // Handle approve mentor
  const handleApproveMentor = async (id) => {
    const mentor = mentorsPending.find((m) => m.id === id)
    setApproveLoading(id)
    try {
      await approveMentor(id)
      setSuccessMsg('Mentor berhasil di-approve!')
      fetchMentorsPending() // Refresh list
      fetchUsers() // Sync user table status
      // Badge sidebar ikut diperbarui otomatis: mutasi API membatalkan cache TanStack Query
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', 'Mentor berhasil di-approve!', 'success', mentor)
    } catch (err) {
      setPendingError(err.message)
      showNotification('Gagal!', `Gagal approve mentor: ${err.message}`, 'error', mentor)
    } finally {
      setApproveLoading(null)
    }
  }

  // Handle reject mentor
  const handleRejectMentor = async (id) => {
    const mentor = mentorsPending.find((m) => m.id === id)
    setRejectLoading(id)
    try {
      await rejectMentor(id)
      setSuccessMsg('Mentor berhasil di-reject!')
      fetchMentorsPending() // Refresh list
      fetchUsers() // Sync user table status
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', 'Mentor berhasil di-reject!', 'success', mentor)
    } catch (err) {
      setPendingError(err.message)
      showNotification('Gagal!', `Gagal reject mentor: ${err.message}`, 'error', mentor)
    } finally {
      setRejectLoading(null)
    }
  }

  // Detail user handlers
  const openDetail = async (id) => {
    setShowDetail(true)
    setDetailLoading(true)
    setDetailError(null)
    setUserDetail(null)
    
    // Cari user dari tabel atau mentor pending untuk mendapatkan role
    const currentUser = users.find(u => u.id === id) || mentorsPending.find(m => m.id === id)
    
    try {
      const data = await getUserDetail(id)
      // Gabungkan role dari tabel dengan detail dari API
      const userWithRole = {
        message: data.message || 'Data user berhasil ditampilkan',
        data: {
          ...data,
          role: currentUser?.role || data?.role || 'mentor', // default ke mentor untuk pending
          user_role: currentUser?.role || 'mentor', // backup
        }
      }
      setUserDetail(userWithRole)
    } catch (err) {
      setDetailError(err.message)
      toast.error(`Gagal memuat detail user: ${err.message}`)
    } finally {
      setDetailLoading(false)
    }
  }

  const closeDetail = () => {
    setShowDetail(false)
    setUserDetail(null)
    setDetailError(null)
  }

  // Selection handlers
  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === (Array.isArray(users) ? users.length : 0))
      setSelectedIds([])
    else setSelectedIds((Array.isArray(users) ? users : []).map((u) => u.id))
  }

  // Create user handlers
  const openCreate = () => {
    setCreateForm({
      name: '',
      email: '',
      password: '',
      password_confirmation: '',
      role: ''
    })
    setShowCreate(true)
    setCreateError(null)
  }

  const closeCreate = () => {
    setShowCreate(false)
    setCreateError(null)
  }

  const handleCreateSubmit = async (e) => {
    e.preventDefault()
    
    // Validasi password confirmation
    if (createForm.password !== createForm.password_confirmation) {
      setCreateError('Password dan konfirmasi password tidak sama')
      return
    }

    setCreateLoading(true)
    setCreateError(null)
    
    try {
      await createUser(createForm)
      setSuccessMsg('User berhasil ditambahkan!')
      fetchUsers()
      setShowCreate(false)
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', 'User berhasil ditambahkan!', 'success')
    } catch (err) {
      setCreateError(err.message)
      showNotification('Gagal!', `Gagal menambahkan user: ${err.message}`, 'error')
    } finally {
      setCreateLoading(false)
    }
  }

  // Edit user handlers
  const openEdit = (user) => {
    setEditUser(user)
    setEditForm({ name: user.name, email: user.email })
    setShowEdit(true)
    setEditError(null)
  }

  const closeEdit = () => {
    setShowEdit(false)
    setEditUser(null)
    setEditError(null)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setEditLoading(true)
    setEditError(null)
    try {
      await updateUser(editUser.id, editForm)
      setSuccessMsg('User updated!')
      fetchUsers()
      setShowEdit(false)
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', 'User berhasil diperbarui!', 'success', editUser)
    } catch (err) {
      setEditError(err.message)
      showNotification('Gagal!', `Gagal memperbarui user: ${err.message}`, 'error', editUser)
    } finally {
      setEditLoading(false)
    }
  }

  // Change role handlers
  const openRole = (user) => {
    setRoleUser(user)
    setRoleValue(user.role)
    setShowRole(true)
    setRoleError(null)
  }

  const closeRole = () => {
    setShowRole(false)
    setRoleUser(null)
    setRoleError(null)
  }

  const handleRoleSubmit = async (e) => {
    e.preventDefault()
    setRoleLoading(true)
    setRoleError(null)
    try {
      await changeUserRole(roleUser.id, roleValue)
      setSuccessMsg('Role updated!')
      fetchUsers()
      setShowRole(false)
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', `Role user berhasil diubah menjadi ${roleValue}!`, 'success', roleUser)
    } catch (err) {
      setRoleError(err.message)
      showNotification('Gagal!', `Gagal mengubah role user: ${err.message}`, 'error', roleUser)
    } finally {
      setRoleLoading(false)
    }
  }

  // Delete user handlers
  const openDelete = (id) => {
    const user = users.find(u => u.id === id)
    showConfirmation('delete', user)
  }

  const closeDelete = () => {
    setShowDelete(false)
    setDeleteUserId(null)
  }

  // Dipanggil dari modal konfirmasi halaman; sukses/gagal ditampilkan sebagai toast lewat successMsg/error
  const handleDelete = async () => {
    setDeleteLoading(true)
    try {
      await deleteUser(deleteUserId)
      setSuccessMsg('User deleted!')
      fetchUsers()
      setShowDelete(false)
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleteLoading(false)
    }
  }

  // Handle confirm action
  const handleConfirmAction = async () => {
    const { type, user } = confirmModalData

    // Tutup modal konfirmasi terlebih dahulu
    closeConfirmModal()

    try {
      setDeleteLoading(true)
      if (type === 'delete') {
        if (!user || !user.id) {
          return
        }
        await deleteUser(user.id)
        setSuccessMsg('User berhasil dihapus!')
        fetchUsers()
        setTimeout(() => setSuccessMsg(null), 2000)
        showNotification('Berhasil!', 'User berhasil dihapus!', 'success', user)
      } else if (type === 'bulk-delete') {
        // Konfirmasi hapus massal
        const ids = [...selectedIds]
        const deleted = users.filter((u) => ids.includes(u.id))
        await deleteUsersBulk(ids)
        setUndoDelete({ users: deleted, type: 'bulk' })
        setSuccessMsg('Pengguna berhasil dihapus!')
        fetchUsers()
        setSelectedIds([])
        setTimeout(() => setSuccessMsg(null), 2000)
        showNotification('Berhasil!', `${deleted.length} user berhasil dihapus!`, 'success', { count: deleted.length })
      }
    } catch (err) {
      showNotification('Gagal!', `Gagal menghapus user: ${err.message}`, 'error', user)
    } finally {
      setDeleteLoading(false)
    }
  }

  // Bulk operations handlers
  const handleBulkDelete = async () => {
    const deleted = users.filter((u) => selectedIds.includes(u.id))
    showConfirmation('bulk-delete', { count: selectedIds.length, users: deleted })
  }

  const handleBulkDeleteConfirm = async () => {
    const deleted = users.filter((u) => selectedIds.includes(u.id))
    try {
      // Panggil endpoint bulk delete (1 request)
      await deleteUsersBulk(selectedIds)
      setUndoDelete({ users: deleted, type: 'bulk' })
      setSuccessMsg('Pengguna berhasil dihapus!')
      fetchUsers()
      setSelectedIds([])
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', `${deleted.length} user berhasil dihapus!`, 'success', { count: deleted.length })
    } catch (err) {
      showNotification('Gagal!', `Gagal menghapus ${selectedIds.length} user: ${err.message}`, 'error', { count: selectedIds.length })
    }
  }

  const handleUndoDelete = async () => {
    if (undoDelete?.users) {
      for (const u of undoDelete.users) {
        // Asumsi ada API restoreUser, jika tidak, gunakan addUser
        await updateUser(u.id, u) // atau addUser(u)
      }
      setUndoDelete(null)
      fetchUsers()
      toast.success('Penghapusan dibatalkan!')
    }
  }

  const handleBulkRole = () => {
    setShowBulkRole(true)
    setBulkRole('participant')
    setBulkRoleError(null)
  }

  const closeBulkRole = () => {
    setShowBulkRole(false)
    setBulkRoleError(null)
  }

  const handleBulkRoleSubmit = async (e) => {
    e.preventDefault()
    setBulkRoleLoading(true)
    setBulkRoleError(null)
    try {
      for (const id of selectedIds) await changeUserRole(id, bulkRole)
      setSuccessMsg('Roles updated!')
      fetchUsers()
      setShowBulkRole(false)
      setSelectedIds([])
      setTimeout(() => setSuccessMsg(null), 2000)
      showNotification('Berhasil!', `Role ${selectedIds.length} user berhasil diubah menjadi ${bulkRole}!`, 'success', { count: selectedIds.length, role: bulkRole })
    } catch (err) {
      setBulkRoleError(err.message)
      showNotification('Gagal!', `Gagal mengubah role ${selectedIds.length} user: ${err.message}`, 'error', { count: selectedIds.length })
    } finally {
      setBulkRoleLoading(false)
    }
  }

  // Search handler: pencarian selalu dihitung dari daftar lengkap
  const handleSearch = (query) => {
    setSearchQuery(query || '')
  }

  // Sort handler
  const handleSort = (key) => {
    // Urutan dihitung ulang otomatis dari sortKey/sortDir (sebelumnya selalu tertinggal satu klik)
    setSortKey(key)
    setSortDir(sortDir === 'asc' ? 'desc' : 'asc')
  }


  // Fetch mentors pending when active tab is pending (untuk refresh data)
  const { refetch: refetchPending } = pendingQuery
  useEffect(() => {
    if (activeTab === 'pending' && isAdminViewer) refetchPending()
  }, [activeTab, isAdminViewer, refetchPending])

  return {
    // State
    users,
    loading,
    error,
    selectedIds,
    sortKey,
    sortDir,
    roleFilter,
    page,
    perPage,
    undoDelete,
    successMsg,
    
    // Create user state
    showCreate,
    createForm,
    createLoading,
    createError,
    
    // Edit user state
    showEdit,
    editUser,
    editForm,
    editLoading,
    editError,
    
    // Role state
    showRole,
    roleUser,
    roleValue,
    roleLoading,
    roleError,
    
    // Delete state
    showDelete,
    deleteUserId,
    deleteLoading,
    
    // Bulk operations state
    showBulkRole,
    bulkRole,
    bulkRoleLoading,
    bulkRoleError,
    
    // User detail state
    showDetail,
    userDetail,
    detailLoading,
    detailError,

    // Modal states
    showConfirmModal,
    showNotificationModal,
    confirmModalData,
    notificationModalData,

    // Mentor pending state
    mentorsPending,
    pendingLoading,
    pendingError,
    activeTab,
    approveLoading,
    rejectLoading,

    // Setters
    setRoleFilter,
    setPage,
    setCreateForm,
    setEditForm,
    setRoleValue,
    setBulkRole,
    setSelectedIds,
    setActiveTab,

    // Handlers
    fetchUsers,
    fetchMentorsPending,
    toggleSelectOne,
    toggleSelectAll,
    
    // Detail handlers
    openDetail,
    closeDetail,
    
    // Create handlers
    openCreate,
    closeCreate,
    handleCreateSubmit,
    
    // Edit handlers
    openEdit,
    closeEdit,
    handleEditSubmit,
    
    // Role handlers
    openRole,
    closeRole,
    handleRoleSubmit,
    
    // Delete handlers
    openDelete,
    closeDelete,
    handleDelete,
    handleBulkDelete,
    handleBulkDeleteConfirm,
    handleUndoDelete,
    
    // Bulk role handlers
    handleBulkRole,
    closeBulkRole,
    handleBulkRoleSubmit,
    
    // Mentor pending handlers
    handleApproveMentor,
    handleRejectMentor,
    
    // Modal handlers
    handleConfirmAction,
    closeConfirmModal,
    closeNotificationModal,
    
    // Other handlers
    handleSearch,
    handleSort,
  }
}