import { useState, useEffect } from 'react'
import {
  getAllSubcategories,
  getSubcategoriesByCategory,
  addSubcategory,
  updateSubcategory,
  getAllCategories,
  deleteSubcategoriesBulk,
} from '../../../../utils/api/content'

export const useSubcategories = () => {
  // State utama
  const [subcategories, setSubcategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [successMsg, setSuccessMsg] = useState(null)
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
  const [addCategories, setAddCategories] = useState([])
  const [addCategoryId, setAddCategoryId] = useState('')
  const [addError, setAddError] = useState(null)
  const [addLoading, setAddLoading] = useState(false)

  // State untuk category filter
  const [selectedCategoryId, setSelectedCategoryId] = useState('')
  const [categories, setCategories] = useState([])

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

  // Computed values
  const allIds = subcategories.filter(s => s?.id).map((s) => s.id)
  const isAllSelected =
    allIds.length > 0 && allIds.every((id) => selectedIds.includes(id))

  // Filter subkategori berdasarkan search term saja (API sudah handle category filtering)
  const filteredSubcategories = subcategories
    .filter((subcategory) => {
      // Filter berdasarkan search term
      const matchesSearch = subcategory?.name?.toLowerCase().includes(searchTerm.toLowerCase())
      return matchesSearch
    })

  // Fetch subcategories
  const fetchSubcategories = () => {
    setLoading(true)
    setError(null)
    getAllSubcategories()
      .then((data) => {
        setSubcategories(data)
      })
      .catch((err) => {
        setError(err?.message || 'Terjadi kesalahan')
      })
      .finally(() => setLoading(false))
  }

  // Fetch subcategories by category
  const fetchSubcategoriesByCategory = (categoryId) => {
    if (!categoryId || categoryId === '') {
      fetchSubcategories() // Ambil semua jika tidak ada filter
      return
    }
    
    setLoading(true)
    setError(null)
    getSubcategoriesByCategory(categoryId)
      .then((data) => {
        setSubcategories(data)
      })
      .catch((err) => {
        setError(err?.message || 'Terjadi kesalahan')
      })
      .finally(() => setLoading(false))
  }

  // Fetch categories for add modal
  const fetchCategories = () => {
    getAllCategories()
      .then((data) => setAddCategories(data))
      .catch(() => setAddCategories([]))
  }

  // Fetch categories for filter dropdown
  const fetchCategoriesForFilter = () => {
    getAllCategories()
      .then((data) => {
        setCategories(data)
      })
      .catch(() => {
        setCategories([])
      })
  }

  // Handler untuk category filter change
  const handleCategoryFilterChange = (categoryId) => {
    setSelectedCategoryId(categoryId)
    
    if (!categoryId || categoryId === '') {
      fetchSubcategories()
    } else {
      fetchSubcategoriesByCategory(categoryId)
    }
  }


  // Bulk selection handlers
  const toggleSelectAll = () => {
    if (isAllSelected) setSelectedIds([])
    else setSelectedIds([...allIds])
  }

  const toggleSelectOne = (id) => {
    if (!id) return
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const clearSelection = () => setSelectedIds([])

  // Add subcategory handlers
  const handleAddNameChange = (idx, value) => {
    if (idx < 0 || !Array.isArray(addNames)) return
    setAddNames((prev) => prev.map((n, i) => (i === idx ? value : n)))
  }

  const handleAddNameRemove = (idx) => {
    if (idx < 0 || !Array.isArray(addNames)) return
    setAddNames((prev) => prev.filter((_, i) => i !== idx))
  }

  const handleAddNameAdd = () => {
    setAddNames((prev) => [...prev, ''])
  }


  const addSubcat = async (e) => {
    e.preventDefault()
    setAddError(null)
    setAddLoading(true)
    const names = addNames.map((n) => n.trim()).filter((n) => n)
    if (names.length === 0) {
      setAddError('Masukkan minimal satu nama subkategori.')
      setAddLoading(false)
      return
    }
    if (!addCategoryId) {
      setAddError('Pilih kategori terlebih dahulu.')
      setAddLoading(false)
      return
    }
    try {
      for (const name of names) {
        const newSub = await addSubcategory({
          name,
          category_id: addCategoryId,
        })
        setSubcategories((prev) => [...prev, newSub])
      }
      setAddNames([''])
      setShowAdd(false)
      setSuccessMsg('Subkategori berhasil ditambahkan!')
      fetchSubcategories()
      setTimeout(() => setSuccessMsg(null), 2000)
    } catch (err) {
      setAddError(err?.message || 'Terjadi kesalahan')
    } finally {
      setAddLoading(false)
    }
  }

  // Edit subcategory handlers
  const handleEdit = (sub) => {
    if (!sub?.id || !sub?.name) return
    setEditId(sub.id)
    setEditName(sub.name)
    setEditError(null)
    setShowEdit(true)
  }

  const handleEditSubmit = async (e) => {
    e.preventDefault()
    if (!editId) {
      setEditError('ID subkategori tidak valid')
      return
    }
    setEditLoading(true)
    setEditError(null)
    try {
      await updateSubcategory(editId, { name: editName })
      setEditId(null)
      setEditName('')
      fetchSubcategories()
      setSuccessMsg('Subkategori berhasil diperbarui!')
      setTimeout(() => setSuccessMsg(null), 2000)
      setShowEdit(false)
    } catch (err) {
      setEditError(err?.message || 'Terjadi kesalahan')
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

  // Delete subcategory handlers
  const handleDelete = (id) => {
    if (!id) return
    
    // Find the subcategory to get its name
    const subcategory = subcategories.find(s => s.id === id)
    const name = subcategory?.name || 'Unknown'
    
    // Open confirmation modal for single delete
    openConfirmModal([id], [name])
  }

  // Confirmation modal handlers
  const openConfirmModal = (ids, names) => {
    if (!ids || !Array.isArray(ids) || ids.length === 0) return
    setConfirmModal({ open: true, ids, names: names || [] })
  }

  const closeConfirmModal = () =>
    setConfirmModal({ open: false, ids: [], names: [] })

  const handleConfirmDelete = async () => {
    if (!confirmModal?.ids || confirmModal.ids.length === 0) return
    
    // Set loading state untuk bulk
    setDeleteLoading('bulk')
    
    try {
      // Bulk delete satu request sesuai Postman
      await deleteSubcategoriesBulk(confirmModal.ids)
      
      // Refresh data dan tampilkan pesan sukses
      fetchSubcategories()
      setSuccessMsg('Subkategori berhasil dihapus!')
      setTimeout(() => setSuccessMsg(null), 2000)
      
    } catch (err) {
      setDeleteError(err?.message || 'Terjadi kesalahan')
      setError(err?.message || 'Terjadi kesalahan')
    } finally {
      setDeleteLoading(null)
      closeConfirmModal()
    }
  }

  // Modal close handlers
  const closeAddModal = () => {
    setShowAdd(false)
    setAddNames([''])
    setAddError(null)
  }

  // Initialize
  useEffect(() => {
    fetchCategoriesForFilter()
    // Load semua subkategori saat pertama kali
    fetchSubcategories()
  }, [])

  useEffect(() => {
    if (showAdd) {
      fetchCategories()
    }
  }, [showAdd])

  // useEffect untuk category filter sudah tidak diperlukan karena kita pakai handleCategoryFilterChange

  return {
    // State
    subcategories,
    loading,
    error,
    successMsg,
    searchTerm,
    showAdd,
    showEdit,
    editId,
    editName,
    editLoading,
    editError,
    addNames,
    addCategories,
    addCategoryId,
    addError,
    addLoading,
    deleteLoading,
    deleteError,
    selectedIds,
    confirmModal,
    filteredSubcategories,
    isAllSelected,
    selectedCategoryId,
    categories,

    // Setters
    setSearchTerm,
    setShowAdd,
    setEditName,
    setAddCategoryId,
    setSelectedCategoryId,

    // Handlers
    fetchSubcategories,
    fetchSubcategoriesByCategory,
    handleCategoryFilterChange,
    toggleSelectAll,
    toggleSelectOne,
    clearSelection,
    handleAddNameChange,
    handleAddNameRemove,
    handleAddNameAdd,
    addSubcat,
    handleEdit,
    handleEditSubmit,
    closeEditModal,
    handleDelete,
    openConfirmModal,
    closeConfirmModal,
    handleConfirmDelete,
    closeAddModal,
  }
}
