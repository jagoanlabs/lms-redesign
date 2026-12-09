import { useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { API_BASE_URL } from '../../../../utils/api/config'
import { masterDataKeys, useLanguages } from '../../../../hooks/queries/masterData'

export const useLanguage = () => {
  // State utama
  const queryClient = useQueryClient()
  // Daftar bahasa dari TanStack Query (dipakai bersama form landing page kursus)
  const languagesQuery = useLanguages()
  const languages = languagesQuery.data ?? []
  const loading = languagesQuery.isPending
  // Error mutasi (tambah/ubah/hapus) disimpan terpisah dari error memuat daftar
  const [mutationError, setError] = useState(null)
  const error =
    mutationError || (languagesQuery.isError ? languagesQuery.error?.message || 'Gagal mengambil data bahasa' : null)
  const [successMsg, setSuccessMsg] = useState(null)
  const [newLang, setNewLang] = useState('')
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)

  // State untuk confirmation modal
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    id: null,
    name: '',
  })

  // Ambil role dari localStorage/sessionStorage
  const role =
    localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const isAdmin = role === 'admin'

  // Muat ulang daftar bahasa. Mutasi di hook ini memakai fetch biasa (bukan axios),
  // jadi cache tidak dibatalkan otomatis dan harus diinvalidasi di sini.
  const fetchLanguages = () => {
    setError(null)
    return queryClient.invalidateQueries({ queryKey: masterDataKeys.languages })
  }

  // Add language (admin only)
  const handleAdd = async (e) => {
    e.preventDefault()
    if (!newLang.trim()) return
    setSaving(true)
    try {
      const token =
        localStorage.getItem('token') || sessionStorage.getItem('token')
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`${API_BASE_URL}/languages`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: newLang }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Gagal menambah bahasa')
      setNewLang('')
      setShowAddModal(false)
      fetchLanguages()
      setSuccessMsg('Bahasa berhasil ditambahkan!')
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Edit language (admin only)
  const handleEdit = (id, name) => {
    setEditId(id)
    setEditName(name)
  }

  const handleEditSave = async (e) => {
    e.preventDefault()
    if (!editName.trim()) return
    setSaving(true)
    try {
      const token =
        localStorage.getItem('token') || sessionStorage.getItem('token')
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`${API_BASE_URL}/languages/${editId}`, {
        method: 'PUT',
        headers,
        body: JSON.stringify({ name: editName }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Gagal update bahasa')
      setEditId(null)
      setEditName('')
      fetchLanguages()
      setSuccessMsg('Bahasa berhasil diperbarui!')
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  // Delete language (admin only)
  const handleDelete = (id) => {
    if (!id) return
    
    // Find the language to get its name
    const language = languages.find(l => l.id === id)
    const name = language?.name || 'Unknown'
    
    // Open confirmation modal for single delete
    setConfirmModal({ open: true, id, name })
  }

  // Confirmation modal handlers
  const openConfirmModal = (id, name) => {
    setConfirmModal({ open: true, id, name })
  }

  const closeConfirmModal = () => {
    setConfirmModal({ open: false, id: null, name: '' })
  }

  const handleConfirmDelete = async () => {
    if (!confirmModal?.id) return
    
    setDeleting(confirmModal.id)
    try {
      const token =
        localStorage.getItem('token') || sessionStorage.getItem('token')
      const headers = {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      }
      if (token) headers['Authorization'] = `Bearer ${token}`
      const res = await fetch(`${API_BASE_URL}/languages/${confirmModal.id}`, {
        method: 'DELETE',
        headers,
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Gagal hapus bahasa')
      fetchLanguages()
      setSuccessMsg('Bahasa berhasil dihapus!')
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setError(err.message)
    } finally {
      setDeleting(null)
      closeConfirmModal()
    }
  }

  // Cancel edit
  const cancelEdit = () => {
    setEditId(null)
    setEditName('')
  }

  return {
    // State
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

    // Setters
    setNewLang,
    setEditName,
    setShowAddModal,

    // Handlers
    fetchLanguages,
    handleAdd,
    handleEdit,
    handleEditSave,
    handleDelete,
    openConfirmModal,
    closeConfirmModal,
    handleConfirmDelete,
    cancelEdit,
  }
}
