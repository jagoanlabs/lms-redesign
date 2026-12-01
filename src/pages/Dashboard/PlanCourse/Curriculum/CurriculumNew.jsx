import React, { useState } from 'react'
import DashboardHeader from '../../../../components/DashboardHeader'
import TabResponsive from '../../../../components/Tab'
import { useSidebar } from '../../../../hooks/useSidebar'
import { FaPlus, FaSpinner } from 'react-icons/fa'
import ErrorBoundary from './components/ErrorBoundary'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

// Import components
import ChapterCard from './components/ChapterCard'
import SubchapterCard from './components/SubchapterCard'
import SubchapterForm from './components/SubchapterForm'
import ResourceModal from './components/ResourceModal'
// Removed drag and drop imports

// Import hooks
import { useCurriculumManager } from './hooks/useCurriculumManager'

const CurriculumNew = () => {
  const { isCollapsed } = useSidebar()
  
  // Notification functions
  const showSuccess = async (message) => {
    await Swal.fire({
      icon: 'success',
      title: message,
      customClass: { popup: 'rounded-md' },
      showConfirmButton: false,
      timer: 1500,
    })
  }

  const showError = async (message) => {
    await Swal.fire({
      icon: 'error',
      title: 'Gagal!',
      text: message,
      confirmButtonColor: '#e11d48',
      confirmButtonText: 'OK',
      customClass: { popup: 'rounded-md' },
    })
  }


  
  // Curriculum management
  const {
    chapters,
    loading,
    error,
    createChapter,
    updateChapterData,
    removeChapter,
    createSubchapter,
    updateSubchapterData,
    removeSubchapter,
    toggleSubchapterPreview,
    addResourceToSubchapter,

    deleteResourceFromSubchapter,
    reorderChapters,
    reorderSubchapters,
    toggleChapterExpansion,
    isChapterExpanded,
    fetchChapters,
    setError
  } = useCurriculumManager()

  // UI State
  const [showChapterForm, setShowChapterForm] = useState(false)
  const [showSubchapterForm, setShowSubchapterForm] = useState(false)
  const [showResourceModal, setShowResourceModal] = useState(false)
  const [editingSubchapter, setEditingSubchapter] = useState(null)
  const [selectedChapterId, setSelectedChapterId] = useState(null)
  const [selectedSubchapterId, setSelectedSubchapterId] = useState(null)
  const [newChapterTitle, setNewChapterTitle] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  // Chapter form handlers
  const handleCreateChapter = async (e) => {
    e.preventDefault()
    if (!newChapterTitle.trim()) return

    setIsSubmitting(true)
    try {
      await createChapter(newChapterTitle.trim())
      setNewChapterTitle('')
      setShowChapterForm(false)
    } catch (err) {
      console.error('Error creating chapter:', err)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleEditChapter = async (chapterId, data) => {
    try {
      await updateChapterData(chapterId, data)
    } catch (err) {
      console.error('Error updating chapter:', err)
    }
  }

  const handleDeleteChapter = async (chapterId) => {
    const result = await Swal.fire({
      title: 'Hapus Chapter?',
      text: 'Apakah Anda yakin ingin menghapus chapter ini? Semua subchapter di dalamnya juga akan ikut terhapus.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-md' }
    })

    if (result.isConfirmed) {
      try {
        await removeChapter(chapterId)
        await Swal.fire({
          title: 'Berhasil!',
          text: 'Chapter berhasil dihapus.',
          icon: 'success',
          confirmButtonColor: '#e11d48',
          customClass: { popup: 'rounded-md' },
          timer: 1500,
          showConfirmButton: false
        })
      } catch (err) {
        console.error('Error deleting chapter:', err)
        await Swal.fire({
          title: 'Gagal!',
          text: 'Gagal menghapus chapter. Silakan coba lagi.',
          icon: 'error',
          confirmButtonColor: '#e11d48',
          customClass: { popup: 'rounded-md' }
        })
      }
    }
  }

  const handleAddSubchapter = (chapterId) => {
    setSelectedChapterId(chapterId)
    setEditingSubchapter(null)
    setShowSubchapterForm(true)
  }

  // Subchapter form handlers
  const handleCreateSubchapter = async (data) => {
    try {
      const newSubchapter = await createSubchapter(selectedChapterId, data)
      console.log('Created subchapter successfully:', newSubchapter)
      
      // Data sudah diupdate di state, tidak perlu fetchChapters() lagi
      // await fetchChapters() // Removed untuk mempercepat loading
      
      setShowSubchapterForm(false)
      setSelectedChapterId(null)
      showSuccess('Data Tersimpan!')
    } catch (err) {
      console.error('Error creating subchapter:', err)
      showError(`Gagal membuat subchapter: ${err.message || 'Terjadi kesalahan'}`)
    }
  }

  const handleEditSubchapter = async (data) => {
    if (!editingSubchapter) {
      console.error('No subchapter selected for editing')
      showError('Tidak ada subchapter yang dipilih untuk diedit.')
      return
    }
    
    if (!editingSubchapter.id) {
      console.error('Subchapter ID is undefined')
      showError('ID subchapter tidak ditemukan. Silakan refresh halaman dan coba lagi.')
      return
    }
    
    try {
      await updateSubchapterData(editingSubchapter.id, data)
      setShowSubchapterForm(false)
      setEditingSubchapter(null)
      showSuccess('Data Tersimpan!')
    } catch (err) {
      console.error('Error updating subchapter:', err)
      showError(`Gagal memperbarui subchapter: ${err.message || 'Terjadi kesalahan'}`)
    }
  }

  const handleDeleteSubchapter = async (subchapterId) => {
    const result = await Swal.fire({
      title: 'Hapus Subchapter?',
      text: 'Apakah Anda yakin ingin menghapus subchapter ini?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-md' }
    })

    if (result.isConfirmed) {
      try {
        await removeSubchapter(subchapterId)
        await Swal.fire({
          title: 'Berhasil!',
          text: 'Subchapter berhasil dihapus.',
          icon: 'success',
          confirmButtonColor: '#e11d48',
          customClass: { popup: 'rounded-md' },
          timer: 1500,
          showConfirmButton: false
        })
      } catch (err) {
        console.error('Error deleting subchapter:', err)
        await Swal.fire({
          title: 'Gagal!',
          text: 'Gagal menghapus subchapter. Silakan coba lagi.',
          icon: 'error',
          confirmButtonColor: '#e11d48',
          customClass: { popup: 'rounded-md' }
        })
      }
    }
  }

  const handleTogglePreview = async (subchapterId, isPreview) => {
    try {
      if (!subchapterId) {
        showError('Subchapter ID tidak ditemukan. Silakan refresh halaman dan coba lagi.')
        return
      }
      await toggleSubchapterPreview(subchapterId, isPreview)
      showSuccess(isPreview ? 'Subchapter ditambahkan ke preview!' : 'Subchapter dihapus dari preview!')
    } catch (err) {
      console.error('Error toggling preview:', err)
      showError(`Gagal mengubah status preview: ${err.message || 'Terjadi kesalahan'}`)
    }
  }

  const handleEditSubchapterClick = (subchapter) => {
    setEditingSubchapter(subchapter)
    setSelectedChapterId(null) // Not needed for editing
    setShowSubchapterForm(true)
  }

  // Handle inline edit (title and description only)
  const handleInlineEdit = async (data) => {
    if (!data.id) {
      showError('ID subchapter tidak ditemukan untuk edit inline.')
      return
    }
    
    console.log('🔄 Starting inline edit:', {
      subchapterId: data.id,
      title: data.title,
      description: data.description
    })
    
    try {
      await updateSubchapterData(data.id, {
        title: data.title,
        description: data.description
      })
      
      console.log('✅ Update successful, refreshing data...')
      
      // Add small delay to ensure backend has processed the update
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // Refresh data from server to ensure persistence
      await fetchChapters()
      
      console.log('✅ Data refreshed successfully')
      
      showSuccess('Data Tersimpan!')
    } catch (err) {
      console.error('❌ Error updating subchapter inline:', err)
      showError(`Gagal memperbarui subchapter: ${err.message || 'Terjadi kesalahan'}`)
    }
  }

  // Resource handlers
  const handleAddResource = (subchapterId) => {
    setSelectedSubchapterId(subchapterId)
    setShowResourceModal(true)
  }

  const handleSelectResource = async (resource) => {
    // Link existing resource to subchapter
    try {
      // Use the existing addResourceToSubchapter function from useCurriculumManager
      await addResourceToSubchapter(selectedSubchapterId, {
        title: resource.name,
        file_type: 'link',
        link: resource.downloadUrl || resource.path
      })
      
      setShowResourceModal(false)
      setSelectedSubchapterId(null)
      showSuccess('Resource berhasil ditambahkan!')
    } catch (err) {
      console.error('Error linking resource:', err)
      showError(`Gagal menambahkan resource: ${err.message || 'Terjadi kesalahan'}`)
    }
  }

  const handleUploadResource = async (resourceData) => {
    try {
      await addResourceToSubchapter(selectedSubchapterId, resourceData)
      setShowResourceModal(false)
      setSelectedSubchapterId(null)
    } catch (err) {
      console.error('Error uploading resource:', err)
    }
  }

  // Move handlers
  const handleMoveChapterUp = (chapterId) => {
    if (!chapters) return
    const currentIndex = chapters.findIndex(ch => ch.id === chapterId)
    if (currentIndex > 0) {
      const newOrder = [...chapters]
      const temp = newOrder[currentIndex]
      newOrder[currentIndex] = newOrder[currentIndex - 1]
      newOrder[currentIndex - 1] = temp
      
      // Update order in backend - pass the new order array directly
      reorderChapters(newOrder)
    }
  }

  const handleMoveChapterDown = (chapterId) => {
    if (!chapters) return
    const currentIndex = chapters.findIndex(ch => ch.id === chapterId)
    if (currentIndex < chapters.length - 1) {
      const newOrder = [...chapters]
      const temp = newOrder[currentIndex]
      newOrder[currentIndex] = newOrder[currentIndex + 1]
      newOrder[currentIndex + 1] = temp
      
      // Update order in backend - pass the new order array directly
      reorderChapters(newOrder)
    }
  }

  const handleMoveSubchapterUp = (subchapterId) => {
    if (!chapters) return
    const chapter = chapters.find(ch => ch.subchapters?.some(sub => sub.id === subchapterId))
    if (chapter && chapter.subchapters) {
      const currentIndex = chapter.subchapters.findIndex(sub => sub.id === subchapterId)
      if (currentIndex > 0) {
        const newOrder = [...chapter.subchapters]
        const temp = newOrder[currentIndex]
        newOrder[currentIndex] = newOrder[currentIndex - 1]
        newOrder[currentIndex - 1] = temp
        
        // Update order in backend - pass chapterId and new order array
        reorderSubchapters(chapter.id, newOrder)
      }
    }
  }

  const handleMoveSubchapterDown = (subchapterId) => {
    if (!chapters) return
    const chapter = chapters.find(ch => ch.subchapters?.some(sub => sub.id === subchapterId))
    if (chapter && chapter.subchapters) {
      const currentIndex = chapter.subchapters.findIndex(sub => sub.id === subchapterId)
      if (currentIndex < chapter.subchapters.length - 1) {
        const newOrder = [...chapter.subchapters]
        const temp = newOrder[currentIndex]
        newOrder[currentIndex] = newOrder[currentIndex + 1]
        newOrder[currentIndex + 1] = temp
        
        // Update order in backend - pass chapterId and new order array
        reorderSubchapters(chapter.id, newOrder)
      }
    }
  }


  // Reordering handlers




  // Resource deletion handler
  const handleDeleteResource = async (resourceId) => {
    // Validate resource ID
    if (!resourceId || resourceId === 'undefined' || resourceId === undefined) {
      console.error('❌ Invalid resource ID:', resourceId)
      await Swal.fire({
        title: 'Gagal!',
        text: 'ID resource tidak valid',
        icon: 'error',
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' }
      })
      return
    }
    
    // Check if it's a temporary ID
    if (resourceId.startsWith('temp_')) {
      console.log('⚠️ Cannot delete temporary resource:', resourceId)
      await Swal.fire({
        title: 'Gagal!',
        text: 'Resource sedang disinkronkan, coba lagi nanti',
        icon: 'error',
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' }
      })
      return
    }

    const result = await Swal.fire({
      title: 'Hapus Resource?',
      text: 'Apakah Anda yakin ingin menghapus resource ini?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#e11d48',
      cancelButtonColor: '#6b7280',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-md' }
    })

    if (result.isConfirmed) {
      try {
        console.log('🗑️ Deleting resource with ID:', resourceId)
        await deleteResourceFromSubchapter(resourceId)
        await Swal.fire({
          title: 'Berhasil!',
          text: 'Resource berhasil dihapus.',
          icon: 'success',
          confirmButtonColor: '#e11d48',
          customClass: { popup: 'rounded-md' },
          timer: 1500,
          showConfirmButton: false
        })
      } catch (err) {
        console.error('Error deleting resource:', err)
        await Swal.fire({
          title: 'Gagal!',
          text: 'Gagal menghapus resource. Silakan coba lagi.',
          icon: 'error',
          confirmButtonColor: '#e11d48',
          customClass: { popup: 'rounded-md' }
        })
      }
    }
  }

  if (loading) {
    return (
      <div className="flex bg-white min-h-screen">
        <TabResponsive />
        <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {/* Page Title Skeleton */}
            <div className="mb-6">
              <div className="h-6 bg-gray-200 rounded w-48 mb-2 animate-pulse"></div>
              <div className="h-4 bg-gray-200 rounded w-80 animate-pulse"></div>
            </div>

            {/* Curriculum Content Skeleton */}
            <div className="space-y-4">
              {/* Chapter Skeleton */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-5 bg-gray-200 rounded w-48 animate-pulse"></div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </div>
                
                {/* Subchapter Skeleton */}
                <div className="ml-6 space-y-3">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-32 animate-pulse"></div>
                        <div className="h-5 bg-gray-200 rounded w-16 animate-pulse"></div>
                        <div className="h-5 bg-gray-200 rounded w-20 animate-pulse"></div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-3/4 mt-2 animate-pulse"></div>
                  </div>
                  
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-4 bg-gray-200 rounded w-28 animate-pulse"></div>
                        <div className="h-5 bg-gray-200 rounded w-16 animate-pulse"></div>
                        <div className="h-5 bg-gray-200 rounded w-20 animate-pulse"></div>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                        <div className="h-6 w-6 bg-gray-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="h-3 bg-gray-200 rounded w-full animate-pulse"></div>
                    <div className="h-3 bg-gray-200 rounded w-2/3 mt-2 animate-pulse"></div>
                  </div>
                </div>
              </div>

              {/* Second Chapter Skeleton */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="h-4 w-4 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-5 bg-gray-200 rounded w-40 animate-pulse"></div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                    <div className="h-8 w-8 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Add Chapter Button Skeleton */}
            <div className="fixed bottom-6 right-6">
              <div className="h-12 w-32 bg-gray-200 rounded-lg animate-pulse"></div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <h3 className="text-red-800 font-medium">Error loading curriculum</h3>
        <p className="text-red-600 text-sm mt-1">{error}</p>
        <button
          onClick={() => setError(null)}
          className="mt-2 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Try Again
        </button>
      </div>
    )
  }

  return (
    <div className="flex bg-white min-h-screen">
      <TabResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader title="Curriculum Management" />
        <main className="flex-1 p-3 sm:p-6 pb-32">
          <ErrorBoundary>
        {/* Header */}
        <div className="mb-4 sm:mb-6">
          <div>
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900">Course Curriculum</h1>
            <p className="text-sm sm:text-base text-gray-600 mt-1">
              Organize your course content into chapters and subchapters
            </p>
          </div>
        </div>

        {/* Chapters List */}
        {!chapters || chapters.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-lg">
            <h3 className="text-base font-semibold text-gray-900 mb-2">No chapters yet</h3>
            <p className="text-gray-600 mb-4">Create your first chapter to start building your curriculum</p>
              <button
                onClick={() => setShowChapterForm(true)}
                className="flex items-center space-x-2 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors mx-auto"
              >
              <FaPlus className="w-4 h-4" />
              <span>Create First Chapter</span>
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {chapters?.map((chapter) => (
              <ChapterCard
                key={chapter.id}
                chapter={chapter}
                isExpanded={isChapterExpanded(chapter.id)}
                onToggleExpand={() => {
                  console.log('CurriculumNew - Toggling chapter:', chapter.id, 'Current expanded:', isChapterExpanded(chapter.id))
                  toggleChapterExpansion(chapter.id)
                }}
                onEdit={handleEditChapter}
                onDelete={handleDeleteChapter}
                onAddSubchapter={handleAddSubchapter}
                onMoveUp={handleMoveChapterUp}
                onMoveDown={handleMoveChapterDown}
                isFirst={chapters.indexOf(chapter) === 0}
                isLast={chapters.indexOf(chapter) === chapters.length - 1}
              >
                {!chapter.subchapters || chapter.subchapters.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <p>No subchapters yet</p>
                    <button
                      onClick={() => handleAddSubchapter(chapter.id)}
                      className="mt-2 text-pink-600 hover:text-pink-700 font-medium"
                    >
                      Add first subchapter
                    </button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {chapter.subchapters?.map((subchapter, subIndex) => (
                      <SubchapterCard
                        key={subchapter.id}
                        subchapter={subchapter}
                        onEdit={handleEditSubchapterClick}
                        onInlineEdit={handleInlineEdit}
                        onDelete={handleDeleteSubchapter}
                        onTogglePreview={handleTogglePreview}
                        onAddResource={handleAddResource}
                        onDeleteResource={handleDeleteResource}
                        onMoveUp={handleMoveSubchapterUp}
                        onMoveDown={handleMoveSubchapterDown}
                        isFirst={subIndex === 0}
                        isLast={subIndex === (chapter.subchapters?.length || 0) - 1}
                      />
                    ))}
                  </div>
                )}
              </ChapterCard>
            ))}
          </div>
        )}

        {/* Subchapter Form Modal */}
        <SubchapterForm
          isOpen={showSubchapterForm}
          onClose={() => {
            setShowSubchapterForm(false)
            setEditingSubchapter(null)
            setSelectedChapterId(null)
          }}
          onSubmit={editingSubchapter ? handleEditSubchapter : handleCreateSubchapter}
          initialData={editingSubchapter}
          chapterId={selectedChapterId}
          showError={showError}
        />

        {/* Resource Modal */}
        <ResourceModal
          isOpen={showResourceModal}
          onClose={() => {
            setShowResourceModal(false)
            setSelectedSubchapterId(null)
          }}
          onSelectResource={handleSelectResource}
          onUploadFile={handleUploadResource}
          subchapterId={selectedSubchapterId}
        />

        {/* Floating Add Chapter Button */}
        <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
          <button
            onClick={() => setShowChapterForm(!showChapterForm)}
            className="flex items-center space-x-2 px-3 py-2 sm:px-4 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-all duration-200 font-medium shadow-lg hover:shadow-xl text-sm sm:text-base"
          >
            <FaPlus className="w-3 h-3 sm:w-4 sm:h-4" />
            <span className="hidden sm:inline">{showChapterForm ? 'Hide Form' : 'Add Chapter'}</span>
            <span className="sm:hidden">{showChapterForm ? 'Hide' : 'Add'}</span>
          </button>
        </div>

        {/* Floating Add Chapter Form */}
        {showChapterForm && (
          <div className="fixed bottom-0 left-0 sm:left-64 right-0 bg-white border-t border-gray-200 shadow-lg z-50">
            <div className="px-3 sm:px-6 py-4 sm:py-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <h3 className="text-sm sm:text-base font-semibold text-gray-900 mb-3">Create New Chapter</h3>
                  <form onSubmit={handleCreateChapter} className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-4">
                    <input
                      type="text"
                      value={newChapterTitle}
                      onChange={(e) => setNewChapterTitle(e.target.value)}
                      placeholder="Enter chapter title"
                      className="flex-1 px-3 sm:px-4 py-2 sm:py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-pink-500 text-sm"
                      autoFocus
                    />
                    <div className="flex space-x-2 sm:space-x-4">
                      <button
                        type="submit"
                        disabled={!newChapterTitle.trim() || isSubmitting}
                        className="flex-1 sm:flex-none px-4 sm:px-6 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium text-sm"
                      >
                        {isSubmitting ? 'Creating...' : 'Create Chapter'}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setShowChapterForm(false)
                          setNewChapterTitle('')
                        }}
                        className="flex-1 sm:flex-none px-4 sm:px-6 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors font-medium text-sm"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        )}
          </ErrorBoundary>
        </main>
      </div>
    </div>
  )
}

export default CurriculumNew
