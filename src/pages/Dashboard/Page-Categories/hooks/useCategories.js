import { useState, useEffect, useRef } from 'react'
import {
  getAllCategories,
  deleteCategoriesBulk,
  updateCategory,
  addCategory as addCategoryAPI,
} from '../../../../utils/api/content'

export const useCategories = () => {
  // State utama
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
  const [orderChanged, setOrderChanged] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')

  // State untuk modal
  const [showAdd, setShowAdd] = useState(false)
  const [showEdit, setShowEdit] = useState(false)
  const [editId, setEditId] = useState(null)
  const [editName, setEditName] = useState('')
  const [editLoading, setEditLoading] = useState(false)
  const [editError, setEditError] = useState(null)

  // State untuk add multiple
  const [addNames, setAddNames] = useState([''])
  const [addError, setAddError] = useState(null)
  const [addLoading, setAddLoading] = useState(false)

  // State untuk delete
  const [deleteLoading, setDeleteLoading] = useState(null)
  const [deleteError, setDeleteError] = useState(null)

  // State untuk bulk actions
  const [selectedIds, setSelectedIds] = useState([])

  // State untuk confirmation modal
  const [confirmModal, setConfirmModal] = useState({
    open: false,
    ids: [],
    names: [],
  })



  // Refs untuk drag and drop
  const dragItem = useRef()
  const dragOverItem = useRef()

  // Computed values
  const allIds = categories.map((c) => c.id)
  const isAllSelected =
    allIds.length > 0 && allIds.every((id) => selectedIds.includes(id))

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase()),
  )

  // Fetch categories
  const fetchCategories = () => {
    setLoading(true)
    setError(null)
    getAllCategories()
      .then((data) => setCategories(data))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }

  // Bulk selection handlers
  const toggleSelectAll = () => {
    if (isAllSelected) setSelectedIds([])
    else setSelectedIds([...allIds])
  }

  const toggleSelectOne = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const clearSelection = () => setSelectedIds([])

  // Add category handlers
  const handleAddNameChange = (idx, value) => {
    setAddNames((prev) => prev.map((n, i) => (i === idx ? value : n)))
  }

  const handleAddNameRemove = (idx) => {
    setAddNames((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleAddNameAdd = () => {
    setAddNames((prev) => [...prev, ''])
  }

  const handleAddDragEnd = (result) => {
    if (!result.destination) return
    const items = Array.from(addNames)
    const [removed] = items.splice(result.source.index, 1)
    items.splice(result.destination.index, 0, removed)
    setAddNames(items)
  }

  const addCategory = async (e) => {
    e.preventDefault()
    setAddError(null)
    setAddLoading(true)
    const names = addNames.map((n) => n.trim()).filter((n) => n)
    if (names.length === 0) {
      setAddError('Please enter at least one category name.')
      setAddLoading(false)
      return
    }
    try {
      for (const name of names) {
        await addCategoryAPI({ name })
      }
      setAddNames([''])
      setShowAdd(false)
      setSuccessMsg('Kategori berhasil ditambahkan!')
      fetchCategories()
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setAddError(err.message)
    } finally {
      setAddLoading(false)
    }
  }

  // Edit category handlers
  const handleEdit = (cat) => {
    setEditId(cat.id)
    setEditName(cat.name)
    setEditError(null)
    setShowEdit(true)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    setEditLoading(true)
    setEditError(null)
    try {
      await updateCategory(editId, { name: editName })
      setEditId(null)
      setEditName('')
      setShowEdit(false) // Tutup modal edit setelah berhasil
      fetchCategories()
      setSuccessMsg('Kategori berhasil diperbarui!')
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setEditError(err.message)
    } finally {
      setEditLoading(false)
    }
  }

  const closeEditModal = () => {
    setShowEdit(false)
    setEditId(null)
    setEditName('')
    setEditError(null)
  }

  // Delete category handlers
  const handleDelete = (id) => {
    if (!id) return
    
    // Find the category to get its name
    const category = categories.find(c => c.id === id)
    const name = category?.name || 'Unknown'
    
    // Open confirmation modal for single delete
    openConfirmModal([id], [name])
  }



  // Confirmation modal handlers
  const openConfirmModal = (ids, names) =>
    setConfirmModal({ open: true, ids, names })

  const closeConfirmModal = () =>
    setConfirmModal({ open: false, ids: [], names: [] })

  const handleConfirmDelete = async () => {
    if (!confirmModal?.ids || confirmModal.ids.length === 0) return
    
    // Set loading state untuk bulk
    setDeleteLoading('bulk')
    
    try {
      // Bulk delete satu request sesuai Postman
      await deleteCategoriesBulk(confirmModal.ids)
      
      // Refresh data dan tampilkan pesan sukses
      fetchCategories()
      setSuccessMsg('Kategori berhasil dihapus!')
      setTimeout(() => setSuccessMsg(null), 2000)
      
    } catch (err) {
      setDeleteError(err?.message || 'Terjadi kesalahan')
      setError(err?.message || 'Terjadi kesalahan')
    } finally {
      setDeleteLoading(null)
      closeConfirmModal()
    }
  }

  // Drag and drop handlers
  const handleDragStart = (index) => {
    dragItem.current = index
  }

  const handleDragEnter = (index) => {
    dragOverItem.current = index
  }

  const handleDragEnd = () => {
    if (editId || showAdd) return // disable drag while editing/adding
    const listCopy = [...categories]
    const dragIdx = dragItem.current
    const hoverIdx = dragOverItem.current
    if (dragIdx === hoverIdx || dragIdx == null || hoverIdx == null) return
    const draggedItem = listCopy[dragIdx]
    listCopy.splice(dragIdx, 1)
    listCopy.splice(hoverIdx, 0, draggedItem)
    setCategories(listCopy)
    setOrderChanged(true)
    dragItem.current = null
    dragOverItem.current = null
  }

  // Modal close handlers
  const closeAddModal = () => {
    setShowAdd(false)
    setAddNames([''])
    setAddError(null)
  }

  // Initialize
  useEffect(() => {
    fetchCategories()
  }, [])

  return {
    // State
    categories,
    loading,
    error,
    successMsg,
    orderChanged,
    searchTerm,
    showAdd,
    showEdit,
    editId,
    editName,
    editLoading,
    editError,
    addNames,
    addError,
    addLoading,
    deleteLoading,
    deleteError,
    selectedIds,
    confirmModal,
    filteredCategories,
    isAllSelected,

  // Setters
  setSearchTerm,
  setShowAdd,
  setEditName,
  setSuccessMsg,
  setOrderChanged,

    // Handlers
    fetchCategories,
    toggleSelectAll,
    toggleSelectOne,
    clearSelection,
    handleAddNameChange,
    handleAddNameRemove,
    handleAddNameAdd,
    handleAddDragEnd,
    addCategory,
    handleEdit,
    handleEditSubmit,
    closeEditModal,
    handleDelete,
    openConfirmModal,
    closeConfirmModal,
    handleConfirmDelete,
    handleDragStart,
    handleDragEnter,
    handleDragEnd,
    closeAddModal,
  }
}
