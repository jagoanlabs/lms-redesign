import { useCallback } from 'react'
import {
  addChapter,
  updateChapter,
  deleteChapter,
  addSubChapter,
  updateSubChapter,
  deleteSubChapter,
  updateSubChapterPreview,
  updateChapterOrder,
  updateSubChapterOrder,
  getChaptersByCourseId,
} from '../../../../../utils/api/courses/chapterApi'
import { deleteResource, addResource, linkResourceToSubChapter } from '../../../../../utils/api/content/resourceApi'
// import { getHeaders } from '../../../../../utils/api/config'
import { sortItemsByOrder } from '../utils/curriculumHelpers.jsx'
// import { getAssetUrl } from '../../../../../utils/url/getAssetUrl'

// Helper function untuk reorder array
const reorder = (list, startIndex, endIndex) => {
  if (!Array.isArray(list)) {
    return list
  }
  
  if (startIndex < 0 || startIndex >= list.length) {
    return list
  }
  
  if (endIndex < 0 || endIndex >= list.length) {
    return list
  }
  
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)
  
  return result
}

export const useCurriculumActions = ({
  sections,
  setSections,
  newSection,
  setNewSection,
  setEditingSectionIdx,
  editSectionTitle,
  setEditSectionTitle,
  setEditingItem,
  editItemTitle,
  setEditItemTitle,
  descEdit,
  setDescEdit,
  contentEdit,
  setContentEdit,
  setLoadingStates,
  setUploadingFiles,
  setNewlyAddedItems,
  setShowResourceModal,
  selectedResource,
  setSelectedResource,
  currentResourceContext,
  setCurrentResourceContext,
  setError,
  // Modal functions
  showConfirm,
  showSuccess,
  showError,
  showInfo,
  showInput,
}) => {

  // Helper function untuk memastikan item tersimpan di backend
  const ensureItemSaved = useCallback(async (sectionIdx, itemIdx) => {
    const item = sections[sectionIdx].items[itemIdx]
    const subChapterId = Array.isArray(item.id) ? item.id[0] : item.id
    
    // Cek apakah item memiliki temporary ID
    const isTemporaryId = subChapterId && subChapterId.toString().startsWith('temp-')
    
    if (!isTemporaryId) {
      return subChapterId // Item sudah tersimpan
    }
    
    // Untuk item dengan temporary ID, buat item baru di backend
    try {
      const course = JSON.parse(localStorage.getItem('lastCourse'))
      if (!course?.id) {
        throw new Error('Course ID tidak ditemukan')
      }
      
      // Buat sub-chapter baru di backend
      const formData = new FormData()
      formData.append('chapter_id', sections[sectionIdx].id) // PERBAIKAN: Tambahkan chapter_id
      formData.append('title', item.title || 'Untitled')
      formData.append('content_type', item.contentType || 'video')
      formData.append('order', itemIdx + 1)
      formData.append('is_paid', item.is_paid ? '1' : '0')
      formData.append('is_preview', item.isPreview ? '1' : '0')
      
      const response = await addSubChapter(formData) // PERBAIKAN: Hanya kirim formData
      const newSubChapter = response.data
      
      if (newSubChapter && newSubChapter.id) {
        // Update local state dengan ID yang baru
        setSections(prevSections =>
          prevSections.map((s, idx) => {
            if (idx !== sectionIdx) return s
            return {
              ...s,
              items: s.items.map((it, i) => {
                if (i !== itemIdx) return it
                return { ...it, id: newSubChapter.id }
              })
            }
          })
        )
        
        return newSubChapter.id
      }
      
      throw new Error('Gagal membuat sub-chapter baru')
    } catch (error) {
      throw new Error(`Gagal menyimpan item: ${error.message}`)
    }
  }, [sections, setSections])
  // Get course from localStorage
  let course = null
  const saved = localStorage.getItem('lastCourse')
  if (saved) course = JSON.parse(saved)

  // Add Section (chapter)
  const handleAddSection = useCallback(async (e) => {
    e.preventDefault()
    if (!newSection.trim()) {
      setError('Judul section (title) wajib diisi.')
      return
    }
    if (!course?.id) {
      setError('Course ID tidak ditemukan.')
      return
    }

    setLoadingStates(prev => ({
      ...prev,
      sections: new Set([...prev.sections, 'adding'])
    }))
    setError(null)
    
    try {
      const response = await addChapter({
        course_id: course.id,
        title: newSection,
        order: sections.length,
      })
      
      // Update local state tanpa refresh untuk menghindari collapse
      const newSectionData = {
        id: response?.data?.id || response?.id,
        title: newSection,
        order: sections.length,
        expanded: true, // Langsung expanded
        items: [],
      }
      
      setSections(prev => [...prev, newSectionData])
      setNewSection('')
      
      await showSuccess('Chapter Created!', `"${newSection}" berhasil ditambahkan`)
      
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingStates(prev => ({
        ...prev,
        sections: new Set([...prev.sections].filter(id => id !== 'adding'))
      }))
    }
  }, [newSection, course?.id, sections.length, setError, setNewSection, setSections, setLoadingStates, showSuccess])

  // Delete Section
  const handleDeleteSection = useCallback(async (idx) => {
    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Apakah Anda yakin ingin menghapus section ini? Data yang terkait akan ikut terhapus.',
      type: 'danger',
      confirmText: 'Ya',
      cancelText: 'Batal'
    })
    if (!confirmed) return
    
    setLoadingStates(prev => ({
      ...prev,
      deletingSection: idx
    }))
    setError(null)
    
    try {
      const section = sections[idx]
      await deleteChapter(section.id)
      
      // Update local state tanpa refresh untuk menghindari collapse
      setSections(prev => prev.filter((_, i) => i !== idx))
      
      await showSuccess('Section deleted!', 'Section berhasil dihapus')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingStates(prev => ({
        ...prev,
        deletingSection: null
      }))
    }
  }, [sections, setError, setLoadingStates, setSections, showConfirm, showSuccess])

  // Toggle expand section
  const handleToggleExpand = useCallback((idx) => {
    setSections(sections.map((s, i) => (i === idx ? { ...s, expanded: !s.expanded } : s)))
  }, [sections, setSections])

  // Edit section handlers
  const handleEditSection = useCallback((idx) => {
    setEditingSectionIdx(idx)
    setEditSectionTitle(sections[idx].title)
  }, [sections, setEditingSectionIdx, setEditSectionTitle])

  const handleEditSectionSave = useCallback(async (idx) => {
    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Simpan perubahan judul section ini?',
      type: 'warning',
      confirmText: 'Ya, Simpan',
      cancelText: 'Batal'
    })
    if (!confirmed) {
      setEditingSectionIdx(null)
      return
    }
    
    setError(null)
    try {
      const section = sections[idx]
      await updateChapter(section.id, { title: editSectionTitle })
      
      // Update local state tanpa refresh untuk menghindari collapse
      setSections(prev => prev.map((s, i) => 
        i === idx ? { ...s, title: editSectionTitle } : s
      ))
      
      await showSuccess('Title Updated!', 'Judul section berhasil diperbarui')
    } catch (err) {
      setError(err.message)
    } finally {
      setEditingSectionIdx(null)
    }
  }, [editSectionTitle, sections, setError, setEditingSectionIdx, setSections, showConfirm, showSuccess])

  // Add new item to section
  const handleAddItem = useCallback(async (sectionIdx, type) => {
    if (type === 'quiz' || type === 'assignment') {
      await showInfo('🚧 Segera Hadir!', `Fitur ${type === 'quiz' ? 'Quiz' : 'Tugas'} sedang dalam pengembangan dan akan segera tersedia.`)
      return
    }

    if (type === 'lecture') {
      // Use custom modal for lecture title input with visibility option
      const titleResult = await showInput({
        title: 'Tambah Sub Bab Baru',
        message: 'Masukkan judul sub bab yang akan ditambahkan:',
        inputLabel: 'Judul sub bab',
        inputPlaceholder: 'Contoh: Pengenalan React',
        confirmText: 'Simpan',
        cancelText: 'Batal',
        showVisibilityOption: true,
        defaultVisibility: 'tertutup'
      })

      if (!titleResult.confirmed || !titleResult.value) {
        return
      }

      // Additional validation for title
      let titleToValidate = ''
      if (typeof titleResult.value === 'object' && titleResult.value.title) {
        titleToValidate = titleResult.value.title
      } else if (typeof titleResult.value === 'string') {
        titleToValidate = titleResult.value
      }

      if (!titleToValidate || !titleToValidate.trim()) {
        await showError('Error', 'Judul materi tidak boleh kosong')
        return
      }

      // Handle both string and object response from modal
      let lectureTitle
      
      if (typeof titleResult.value === 'object' && titleResult.value.title) {
        // Object response with title and visibility
        lectureTitle = titleResult.value.title
      } else {
        // String response (fallback)
        lectureTitle = titleResult.value
      }
      
      // PERBAIKAN: Hilangkan modal Tipe Materi, set default ke Tertutup (Not Preview)
      // Default semua sub chapter baru ke "Tertutup" (berbayar)
      const isPaid = true

      setLoadingStates(prev => ({
        ...prev,
        addingItem: { sectionIdx, type }
      }))

      setError(null)
      
      try {
        const section = sections[sectionIdx]
        if (!section.id) throw new Error('Section belum tersimpan di backend')
        
        const existingOrders = section.items?.map(item => item.order || 0) || []
        const maxOrder = existingOrders.length > 0 ? Math.max(...existingOrders) : 0
        const newOrder = maxOrder + 1
        
                 // PERBAIKAN: Sesuai Postman: Gunakan FormData untuk add sub-chapter
         const formData = new FormData()
         formData.append('chapter_id', section.id)
         formData.append('title', lectureTitle)
         formData.append('order', newOrder.toString())
         formData.append('content_type', 'video') // Set default content type
         formData.append('is_paid', isPaid ? '1' : '0')
         formData.append('is_preview', isPaid ? '0' : '1') // PERBAIKAN: is_preview adalah kebalikan dari is_paid
         formData.append('description', '') // Empty description
        
         const resp = await addSubChapter(formData)
        
        // Coba berbagai cara untuk mendapatkan ID
        let newId = resp?.data?.id || resp?.data?.sub_chapter?.id || resp?.id || resp?.sub_chapter_id

        // Jika backend tidak mengembalikan ID, buat temporary ID yang robust
        if (!newId) {
          newId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          
          // Simpan ke localStorage dengan mapping ke chapter_id untuk recovery
          const tempMapping = {
            tempId: newId,
            chapterId: section.id,
            title: lectureTitle,
            type: type,
            order: newOrder,
            isPaid: isPaid,
            createdAt: new Date().toISOString()
          }
          
          const existingMappings = JSON.parse(localStorage.getItem('temp_sub_chapters') || '[]')
          existingMappings.push(tempMapping)
          localStorage.setItem('temp_sub_chapters', JSON.stringify(existingMappings))
        }

        if (!newId) {
          // Jika tidak ada ID, coba lagi dengan parameter yang benar
          const retryFormData = new FormData()
          retryFormData.append('chapter_id', section.id)
          retryFormData.append('title', lectureTitle)
          retryFormData.append('content_type', 'video')
          retryFormData.append('order', newOrder.toString())
          retryFormData.append('is_paid', isPaid ? '1' : '0')
          retryFormData.append('is_preview', isPaid ? '0' : '1') // PERBAIKAN: is_preview adalah kebalikan dari is_paid
          retryFormData.append('description', '')
          
          try {
            const retryResp = await addSubChapter(retryFormData)
            const retryId = retryResp?.data?.id || retryResp?.data?.sub_chapter?.id || retryResp?.id || retryResp?.sub_chapter_id
            
            if (retryId) {
              // Berhasil dengan retry
              setSections((prevSections) =>
                prevSections.map((s, idx) => {
                  if (idx !== sectionIdx) return s
                  
                  const newItem = {
                    id: retryId,
                    type,
                    contentType: null,
                    title: lectureTitle,
                    preview: '',
                    description: '',
                resources: [],
                expanded: false, // Tidak otomatis expand
                editing: false,
                content_text: '',
                content_link: '',
                content_file: '',
          is_paid: isPaid,
                isPreview: !isPaid,
                order: newOrder,
              }
              
              const updatedItems = [...s.items, newItem]
              const sortedItems = sortItemsByOrder(updatedItems)
              
              return { ...s, items: sortedItems, expanded: s.expanded } // Tetap expanded state yang sama
            }),
          )

          // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
          localStorage.removeItem('temp_sub_chapters')
          
          // Clear loading state untuk temp ID juga
          setLoadingStates(prev => {
            return { ...prev, addingItem: null }
          })
          
          await showSuccess('Lecture Created!', `"${lectureTitle}" berhasil ditambahkan`)
          return
            } else {
              // Retry juga gagal, gunakan temporary ID sebagai fallback
              const tempId = `temp-${Date.now()}`
              setSections((prevSections) =>
                prevSections.map((s, idx) => {
                  if (idx !== sectionIdx) return s
                  
                  const newItem = {
                    id: tempId,
                    type,
                    contentType: null,
                    title: lectureTitle,
                    preview: '',
                    description: '',
                    resources: [],
                    expanded: false,
                    editing: false,
                    content_text: '',
                    content_link: '',
                    content_file: '',
                    is_paid: isPaid,
                    isPreview: !isPaid,
                    order: newOrder,
                  }
                  
                  const updatedItems = [...s.items, newItem]
                  const sortedItems = sortItemsByOrder(updatedItems)
                  
                  return { ...s, items: sortedItems, expanded: s.expanded }
                }),
              )
              
              setLoadingStates(prev => ({ ...prev, addingItem: null }))
              await showSuccess('Lecture Created!', `"${lectureTitle}" berhasil ditambahkan (akan tersimpan ke database saat course disimpan)`)
              return
            }
          } catch {
            // Retry gagal, gunakan temporary ID sebagai fallback
            const tempId = `temp-${Date.now()}`
            setSections((prevSections) =>
              prevSections.map((s, idx) => {
                if (idx !== sectionIdx) return s
                
                const newItem = {
                  id: tempId,
                  type,
                  contentType: null,
                  title: lectureTitle,
                  preview: '',
                  description: '',
                  resources: [],
                  expanded: false,
                  editing: false,
                  content_text: '',
                  content_link: '',
                  content_file: '',
                  is_paid: isPaid,
                  isPreview: !isPaid,
                  order: newOrder,
                }
                
                const updatedItems = [...s.items, newItem]
                const sortedItems = sortItemsByOrder(updatedItems)
                
                return { ...s, items: sortedItems, expanded: s.expanded }
              }),
            )
            
            setLoadingStates(prev => ({ ...prev, addingItem: null }))
            await showSuccess('Lecture Created!', `"${lectureTitle}" berhasil ditambahkan (akan tersimpan ke database saat course disimpan)`)
            return
          }
        }

        // Update state with new item
        setSections((prevSections) =>
          prevSections.map((s, idx) => {
            if (idx !== sectionIdx) return s
            
            const newItem = {
              id: newId,
              type,
              contentType: null, // Tidak ada content type default untuk item baru
              title: resp.data?.title || resp.title || lectureTitle,
              preview: '',
              description: '',
              resources: [],
              expanded: false, // Tidak otomatis expand
              editing: false,
              content_text: '',
              content_link: '',
              content_file: '',
              is_paid: isPaid,
              isPreview: !isPaid,
              order: newOrder,
            }
            
            const updatedItems = [...s.items, newItem]
            const sortedItems = sortItemsByOrder(updatedItems)
            
            return { ...s, items: sortedItems, expanded: s.expanded } // Tetap expanded state yang sama
          }),
        )

        // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
        localStorage.removeItem('temp_sub_chapters')

        // Set newly added item untuk loading state dan clear loading state
            if (newId) {
              setNewlyAddedItems(prev => new Set(prev).add(newId))
          // Clear loading state segera setelah item ditambahkan
          setLoadingStates(prev => {
            return { ...prev, addingItem: null }
          })
          // Clear newly added items setelah delay untuk animasi
              setTimeout(() => {
                setNewlyAddedItems(prev => {
                  const newSet = new Set(prev)
                  newSet.delete(newId)
                  return newSet
                })
          }, 500) // Delay hanya untuk animasi, bukan untuk loading state
            }

        await showSuccess('Lecture Created!', `"${lectureTitle}" berhasil ditambahkan`)

      } catch (err) {
        setError(err.message)
        
        // Clear loading state on error
        setLoadingStates(prev => ({ ...prev, addingItem: null }))
        
        // Tampilkan error yang lebih detail untuk 422
        if (err.message.includes('422') || err.message.includes('Validation errors')) {
          await showError('Validation Error!', 'Data yang dikirim tidak valid. Periksa kembali input Anda.')
        } else {
          await showError('Failed to Create!', err.message)
        }
      }
    }
  }, [sections, setSections, setError, setLoadingStates, setNewlyAddedItems, showSuccess, showError, showInfo, showInput])

  // Delete item
  const handleDeleteItem = useCallback(async (sectionIdx, itemIdx) => {
    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Apakah Anda yakin ingin menghapus item ini? Materi dan konten yang terkait akan ikut terhapus.',
      type: 'danger',
      confirmText: 'Ya',
      cancelText: 'Batal'
    })
    if (!confirmed) return
    
    setLoadingStates(prev => ({
      ...prev,
      deletingItem: { sectionIdx, itemIdx }
    }))
    setError(null)
    
    try {
      const item = sections[sectionIdx].items[itemIdx]
      
      // Check if item has a valid UUID (not temporary ID)
      const isTemporaryId = item.id && item.id.startsWith('temp-')
      
      if (item.id && !isTemporaryId) {
        // Only call API if item has a real UUID
        await deleteSubChapter(item.id)
      }
      
      // Always remove from local state
      setSections((prevSections) =>
        prevSections.map((section, idx) => {
          if (idx !== sectionIdx) return section
          return {
            ...section,
            items: section.items.filter((_, i) => i !== itemIdx),
          }
        }),
      )
      
      await showSuccess('Item deleted!', 'Item berhasil dihapus')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoadingStates(prev => ({ ...prev, deletingItem: null }))
    }
  }, [sections, setSections, setError, setLoadingStates, showConfirm, showSuccess])

  // Edit item
  const handleEditItem = useCallback((sectionIdx, itemIdx) => {
    setEditingItem({ sectionIdx, itemIdx })
    setEditItemTitle(sections[sectionIdx].items[itemIdx].title)
  }, [sections, setEditingItem, setEditItemTitle])

  const handleEditItemSave = useCallback(async (sectionIdx, itemIdx) => {
    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Simpan perubahan judul item ini?',
      type: 'warning',
      confirmText: 'Ya',
      cancelText: 'Batal'
    })
    if (!confirmed) {
      setEditingItem({ sectionIdx: null, itemIdx: null })
      return
    }

    setError(null)
    try {
      const item = sections[sectionIdx].items[itemIdx]
      
      // PERBAIKAN: Cek apakah item memiliki temporary ID
      const isTemporaryId = item?.id && item.id.toString().startsWith('temp-')
      
      if (isTemporaryId) {
        // Update local state saja untuk item baru
        setSections(prevSections => {
          const updatedSections = prevSections.map((section, idx) => {
            if (idx !== sectionIdx) return section
            return {
              ...section,
              items: section.items.map((it, i) => {
                if (i !== itemIdx) return it
                
                const updatedItem = {
                  ...it,
                  title: editItemTitle
                }
                
                // Simpan data judul ke local storage sebagai backup
                const titleBackup = {
                  title: updatedItem.title
                }
                localStorage.setItem(`curriculum_title_${item.id}`, JSON.stringify(titleBackup))
                
                return updatedItem
              })
            }
          })
          return updatedSections
        })
        
        setEditingItem({ sectionIdx: null, itemIdx: null })
        
        await showSuccess('Title saved!', 'Judul berhasil disimpan ke local storage')
        
        return
      }
      
      if (!item?.id) throw new Error('Item belum tersimpan di backend')

      // PERBAIKAN: Gunakan FormData tanpa _method: PUT
      const formData = new FormData()
      formData.append('title', editItemTitle)

      await updateSubChapter(item.id, formData)
      
      // Update local state tanpa refresh untuk menghindari collapse
      setSections(prev => prev.map((section, idx) => {
        if (idx !== sectionIdx) return section
        return {
          ...section,
          items: section.items.map((item, i) =>
            i === itemIdx ? { ...item, title: editItemTitle } : item,
          ),
        }
      }))

      await showSuccess('Title updated!', 'Judul item berhasil diperbarui')
    } catch (err) {
      setError(err.message)
      await showError('Update failed!', err.message || 'Gagal mengubah judul sub-chapter')
    } finally {
      setEditingItem({ sectionIdx: null, itemIdx: null })
    }
  }, [editItemTitle, sections, setError, setEditingItem, setSections, showConfirm, showSuccess, showError])

  // Toggle item expand
  const handleToggleItemExpand = useCallback((sectionIdx, itemIdx) => {
    setSections(sections.map((section, idx) => {
      if (idx !== sectionIdx) return section
      return {
        ...section,
        items: section.items.map((item, i) =>
          i === itemIdx ? { ...item, expanded: !item.expanded } : item,
        ),
      }
    }))
  }, [sections, setSections])

    // Handler simpan konten video/slide ke BE
  const handleSaveContent = useCallback(async (sectionIdx, itemIdx) => {
    console.log('🚀 HANDLE SAVE CONTENT DIPANGGIL:', {
      sectionIdx,
      itemIdx,
      item: sections[sectionIdx]?.items[itemIdx]
    })
    
    setError(null)
    
    // Set loading state
    setLoadingStates(prev => ({
      ...prev,
      savingContent: { sectionIdx, itemIdx }
    }))
    
    try {
      const item = sections[sectionIdx].items[itemIdx]
      
      // PERBAIKAN: Izinkan penyimpanan konten untuk item baru (temp ID)
      // Item baru bisa menyimpan konten secara lokal tanpa perlu ID permanen
      if (!item?.id) {
        throw new Error('Item tidak memiliki ID yang valid. Silakan refresh halaman.')
      }
      
      // Log untuk debugging
      
      // Pisahkan logika untuk file upload dan data update
      let hasContent = false
      let contentData = {}
      let embedUrl = null // Declare embedUrl in wider scope
      
      if (!item.contentType) {
        throw new Error('Pilih tipe konten terlebih dahulu')
      }
      
      if (item.contentType === 'video') {
        // Video: hanya support link (YouTube, dll)
        if (contentEdit.value && contentEdit.value.trim()) {
          // PERBAIKAN: Konversi YouTube link ke embed format di frontend
          // karena backend hanya handle konversi di update(), bukan di create()
          let videoUrl = contentEdit.value.trim()
          
          // Helper function untuk konversi YouTube link ke format yang diharapkan backend
          const convertToBackendFormat = (url) => {
            if (!url) return url
            
            // Jika sudah berupa embed URL, konversi ke format watch untuk backend
            if (url.includes('youtube.com/embed/')) {
              const videoId = url.match(/youtube\.com\/embed\/([\w-]+)/)?.[1]
              if (videoId) {
                return `https://www.youtube.com/watch?v=${videoId}`
              }
            }
            
            // Jika sudah format watch, return langsung
            if (url.includes('youtube.com/watch?v=')) {
              return url
            }
            
            // Jika format youtu.be, konversi ke watch
            if (url.includes('youtu.be/')) {
              const videoId = url.match(/youtu\.be\/([\w-]+)/)?.[1]
              if (videoId) {
                return `https://www.youtube.com/watch?v=${videoId}`
              }
            }
            
            return url
          }

          // Helper function untuk konversi ke embed format untuk UI
          const convertToEmbedFormat = (url) => {
            if (!url) return url
            
            // Jika sudah berupa embed URL, return langsung
            if (url.includes('youtube.com/embed/')) {
              return url
            }
            
            // Jika format watch, konversi ke embed
            if (url.includes('youtube.com/watch?v=')) {
              const videoId = url.match(/youtube\.com\/watch\?v=([\w-]+)/)?.[1]
              if (videoId) {
                return `https://www.youtube.com/embed/${videoId}`
              }
            }
            
            // Jika format youtu.be, konversi ke embed
            if (url.includes('youtu.be/')) {
              const videoId = url.match(/youtu\.be\/([\w-]+)/)?.[1]
              if (videoId) {
                return `https://www.youtube.com/embed/${videoId}`
              }
            }
            
            return url
          }
          
          // Konversi untuk backend (watch format)
          const backendUrl = convertToBackendFormat(videoUrl)
          // Konversi untuk UI (embed format)
          embedUrl = convertToEmbedFormat(videoUrl)
          
          contentData.content_link = backendUrl
          hasContent = true
        }
      } else if (item.contentType === 'slide') {
        // Slide: bisa link (Google Slides) ATAU file upload, tapi tidak keduanya
        if (contentEdit.file) {
          // Optimasi: Validasi file dengan lebih cepat
          const file = contentEdit.file
          
          // Validasi ukuran file (lebih cepat)
          const maxSize = 50 * 1024 * 1024 // 50MB
          if (file.size > maxSize) {
            throw new Error(`File terlalu besar. Maksimal 50MB. File Anda: ${(file.size / 1024 / 1024).toFixed(2)}MB`)
          }
          
          // Validasi tipe file (lebih cepat)
          const allowedTypes = ['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
          if (!allowedTypes.includes(file.type)) {
            throw new Error(`Tipe file tidak didukung untuk slide. Gunakan: PDF, PPT, atau PPTX`)
          }
          
          contentData.content_file = file
          hasContent = true
        } else if (contentEdit.value && contentEdit.value.trim()) {
          // Jika tidak ada file, gunakan link
          contentData.content_link = contentEdit.value.trim()
          hasContent = true
        }
      } else if (item.contentType === 'text') {
        // Text: hanya support text content
        if (contentEdit.value && contentEdit.value.trim()) {
          contentData.content_text = contentEdit.value.trim()
          hasContent = true
        }
      } else if (item.contentType === 'audio') {
        // Audio: hanya support file upload, bukan link
        if (contentEdit.file) {
          
          // Validasi file audio
          const file = contentEdit.file
          const maxSize = 50 * 1024 * 1024 // 50MB
          if (file.size > maxSize) {
            throw new Error(`File audio terlalu besar. Maksimal 50MB. File Anda: ${(file.size / 1024 / 1024).toFixed(2)}MB`)
          }
          
          // Validasi tipe file audio
          const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac']
          if (!allowedTypes.includes(file.type)) {
            throw new Error(`Tipe file tidak didukung untuk audio. Gunakan: MP3, WAV, OGG, AAC, atau FLAC`)
          }
          
          contentData.content_file = file
          hasContent = true
        } else {
          throw new Error('Audio content hanya mendukung file upload, bukan link')
        }
      }
      
      // Validasi: minimal harus ada satu field content yang diisi
      if (!hasContent) {
        let errorMessage = ''
        switch (item.contentType) {
          case 'video':
            errorMessage = 'Video content memerlukan link (YouTube, dll)'
            break
          case 'slide':
            errorMessage = 'Slide content memerlukan link (Google Slides) atau file upload (PDF)'
            break
          case 'text':
            errorMessage = 'Text content memerlukan teks'
            break
          case 'audio':
            errorMessage = 'Audio content memerlukan file upload'
            break
          default:
            errorMessage = 'Minimal harus mengisi satu field konten'
        }
        throw new Error(errorMessage)
      }
      
      // Update sub-chapter dengan data content (termasuk file)
      if (Object.keys(contentData).length > 0) {
        // Check if item has a valid UUID (not temporary ID)
        const isTemporaryId = item.id && item.id.toString().startsWith('temp-')
        
        if (isTemporaryId) {
          // PERBAIKAN: Jangan tambahkan item baru ke database jika sudah ada temp ID
          // Item dengan temp ID seharusnya sudah ditambahkan di handleAddItem
          // Hanya simpan konten ke local storage untuk sementara
          try {
            // Simpan konten ke local storage sebagai backup
            const contentBackup = {
              content_link: contentData.content_link || '',
              content_file: contentData.content_file ? contentData.content_file.name : '',
              content_text: contentData.content_text || '',
              contentType: item.contentType
            }
            localStorage.setItem(`curriculum_content_${item.id}`, JSON.stringify(contentBackup))
            
            // Update local state dengan konten
            setSections(prevSections => {
              const updatedSections = prevSections.map((s, idx) => {
                if (idx !== sectionIdx) return s
                return {
                  ...s,
                  items: s.items.map((it, i) => {
                    if (i !== itemIdx) return it
                    
                    return {
                      ...it,
                      content_link: contentData.content_link || it.content_link,
                      content_file: contentData.content_file ? contentData.content_file.name : it.content_file,
                      content_text: contentData.content_text || it.content_text,
                    }
                  })
                }
              })
              
              return updatedSections
            })

            // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
            localStorage.removeItem('temp_sub_chapters')
            
            // Clear content edit state
            setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })
            
            await showSuccess('Content saved!', 'Konten berhasil disimpan (akan tersimpan ke database saat course disimpan)')
            
            return
          } catch {
            // Jika gagal menyimpan ke database, simpan ke localStorage sebagai fallback
            setSections(prevSections => {
              const updatedSections = prevSections.map((section, idx) => {
                if (idx !== sectionIdx) return section
                return {
                  ...section,
                  items: section.items.map((it, i) => {
                    if (i !== itemIdx) return it
                    
                    const updatedItem = {
                      ...it,
                      content_link: contentData.content_link || it.content_link,
                      content_file: contentData.content_file ? `temp-${item.id}/${contentData.content_file.name}` : it.content_file,
                      content_text: contentData.content_text || it.content_text,
                    }
                    
                    // Simpan data konten ke local storage sebagai backup
                    const contentBackup = {
                      content_link: updatedItem.content_link,
                      content_file: updatedItem.content_file,
                      content_text: updatedItem.content_text,
                      contentType: updatedItem.contentType
                    }
                    localStorage.setItem(`curriculum_content_${item.id}`, JSON.stringify(contentBackup))
                    
                    return updatedItem
                  })
                }
              })
              
              // Simpan curriculum data utama setelah state diupdate
              const course = JSON.parse(localStorage.getItem('lastCourse') || '{}')
              if (course.id) {
                const curriculumData = {
                  sections: updatedSections,
                  timestamp: Date.now()
                }
                localStorage.setItem(`curriculum_${course.id}`, JSON.stringify(curriculumData))
              }
              
            // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
            localStorage.removeItem('temp_sub_chapters')
              
              return updatedSections
            })
            
            // Clear content edit state
            setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })
            
            await showSuccess('Content saved!', 'Konten berhasil disimpan ke local storage (database error)')
            
            return
          }
          } else {
          // Untuk item yang sudah ada, simpan ke backend
          
          // PERBAIKAN: Tentukan description terlebih dahulu
          console.log('Debug description:', {
            contentType: item.contentType,
            itemDescription: item.description,
            descEditValue: descEdit.value,
            hasItemDescription: !!(item.description && item.description.trim() !== ''),
            hasDescEditValue: !!(descEdit.value && descEdit.value.trim() !== ''),
            contentText: contentData.content_text
          })
          
          let descriptionToSend = ''
          if (descEdit.value && descEdit.value.trim() !== '') {
            descriptionToSend = descEdit.value
            console.log('✅ Menggunakan descEdit.value:', descriptionToSend)
          } else if (item.description && item.description.trim() !== '') {
            descriptionToSend = item.description
            console.log('✅ Menggunakan item.description:', descriptionToSend)
          } else if (contentData.content_text && contentData.content_text.trim() !== '') {
            descriptionToSend = contentData.content_text
            console.log('✅ Menggunakan contentData.content_text:', descriptionToSend)
          }
          
          // PERBAIKAN: Coba kirim sebagai JSON untuk video content
          let requestData
          let formData // Declare formData in outer scope
          const contentTypeToSave = item.contentType || 'video'
          
          if (item.contentType === 'video') {
            // Untuk video, kirim sebagai JSON
            requestData = {
              content_type: contentTypeToSave,
              content_link: contentData.content_link?.trim() || null
            }
            
            // PERBAIKAN: Hanya kirim description jika ada nilai
            if (descriptionToSend && descriptionToSend.trim() !== '') {
              requestData.description = descriptionToSend
            }
            
            console.log('✅ MENGIRIM JSON UNTUK VIDEO:', requestData)
          } else {
            // Untuk slide/audio, gunakan FormData
            formData = new FormData()
            formData.append('content_type', contentTypeToSave)
            
            if (contentData.content_link && contentData.content_link.trim() !== '') {
              const linkToSend = contentData.content_link.trim()
              formData.append('content_link', linkToSend)
              console.log('✅ MENGIRIM CONTENT_LINK:', linkToSend)
            }
            
            if (descriptionToSend && descriptionToSend.trim() !== '') {
              formData.append('description', descriptionToSend)
              console.log('✅ MENGIRIM DESCRIPTION:', descriptionToSend)
            }
            
            requestData = formData
          }
          
          // PERBAIKAN: Hanya kirim content_file jika content_type memerlukan file
          // Jangan kirim content_file untuk video karena akan meng-override content_type menjadi slide
          if (contentData.content_file && (item.contentType === 'slide' || item.contentType === 'audio')) {
            // Validasi file sebelum upload
            const file = contentData.content_file
            
            // Validasi ukuran file
            const maxSize = 50 * 1024 * 1024 // 50MB
            if (file.size > maxSize) {
              throw new Error(`File terlalu besar. Maksimal 50MB. File Anda: ${(file.size / 1024 / 1024).toFixed(2)}MB`)
            }
            
            // Validasi tipe file berdasarkan content_type
            let allowedTypes = []
            if (item.contentType === 'slide') {
              allowedTypes = ['application/pdf', 'application/vnd.ms-powerpoint', 'application/vnd.openxmlformats-officedocument.presentationml.presentation']
            } else if (item.contentType === 'audio') {
              allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/aac', 'audio/flac']
            }
            
            if (allowedTypes.length > 0 && !allowedTypes.includes(file.type)) {
              throw new Error(`Tipe file tidak didukung untuk ${item.contentType}. Gunakan format yang sesuai.`)
            }
            
            formData.append('content_file', file)
          }
          
          // Log FormData untuk debugging
          console.log('FormData yang dikirim:', {
            content_type: contentTypeToSave,
            content_link: contentData.content_link,
            content_text: contentData.content_text,
            has_content_file: !!contentData.content_file,
            content_file_type: contentData.content_file?.type
          })
          
          // Log request data
          if (item.contentType === 'video') {
            console.log('=== JSON REQUEST DATA ===')
            console.log('JSON Data:', requestData)
            console.log('=== END JSON DATA ===')
          } else {
            console.log('=== FORM DATA ENTRIES ===')
            for (let [key, value] of requestData.entries()) {
              console.log(`FormData[${key}]:`, value)
            }
            console.log('=== END FORM DATA ===')
          }
          
          const resp = await updateSubChapter(item.id, requestData)
          
          // Log response dari backend
          console.log('Response dari backend:', resp)
          console.log('Response data:', resp.data)
          console.log('Response description:', resp.data?.description)
          console.log('Response data keys:', Object.keys(resp.data || {}))
          
          // Update local state dengan data dari response backend atau fallback ke data yang dikirim
          setSections(prevSections => {
            const updatedSections = prevSections.map((section, idx) => {
            if (idx !== sectionIdx) return section
            return {
              ...section,
              items: section.items.map((it, i) => {
                if (i !== itemIdx) return it
                
                // Gunakan data dari response backend jika ada, atau fallback ke data yang dikirim
                const responseData = resp.data || resp
                const updatedItem = {
                  ...it,
                  content_link: responseData.content_link || embedUrl || contentData.content_link || it.content_link,
                  content_file: responseData.content_file || (contentData.content_file ? `content-sub-chapters/${item.id}/${contentData.content_file.name}` : it.content_file),
                  content_text: responseData.content_text || contentData.content_text || it.content_text,
                  // PERBAIKAN: Gunakan description dari response backend
                  description: responseData.description || descriptionToSend || it.description,
                }
                  // Updated item
                  
                  // PERBAIKAN: Simpan data konten ke local storage sebagai backup
                  const contentBackup = {
                    content_link: updatedItem.content_link,
                    content_file: updatedItem.content_file,
                    content_text: updatedItem.content_text,
                    contentType: updatedItem.contentType,
                    description: updatedItem.description
                  }
                  localStorage.setItem(`curriculum_content_${item.id}`, JSON.stringify(contentBackup))
                  
                  
                  // PERBAIKAN: Juga simpan ke local storage dengan key yang berbeda untuk memastikan persistensi
                  localStorage.setItem(`curriculum_audio_${item.id}`, JSON.stringify({
                    content_type: updatedItem.contentType,
                    content_file: updatedItem.content_file,
                    saved_at: new Date().toISOString()
                  }))
                  
                  return updatedItem
              })
            }
          })
            
            // PERBAIKAN: Simpan curriculum data utama setelah state diupdate
            const course = JSON.parse(localStorage.getItem('lastCourse') || '{}')
            if (course.id) {
              // Simpan curriculum data dengan data yang sudah diupdate
              const curriculumData = {
                sections: updatedSections,
                timestamp: Date.now()
              }
              localStorage.setItem(`curriculum_${course.id}`, JSON.stringify(curriculumData))
            }

            // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
            localStorage.removeItem('temp_sub_chapters')
            
            return updatedSections
          })
        }
      }
      
      // PERBAIKAN: Clear edit state setelah konten berhasil disimpan
      setContentEdit({ sectionIdx: null, itemIdx: null, value: '', file: null })
      
      // Clear loading state
      setLoadingStates(prev => ({
        ...prev,
        savingContent: null
      }))
      
      // Show success notification tanpa refresh
      await showSuccess('Tersimpan!', 'Konten berhasil disimpan')
      
    } catch (err) {
      setError(err.message)
      
      // Clear loading state on error
      setLoadingStates(prev => ({
        ...prev,
        savingContent: null
      }))
      
      await showError('Gagal menyimpan!', err.message)
    }
  }, [sections, setSections, contentEdit, setContentEdit, descEdit, setError, setLoadingStates, showSuccess, showError])

  // Save description
  const handleSaveDescription = useCallback(async (sectionIdx, itemIdx) => {
    console.log('🚀 HANDLE SAVE DESCRIPTION DIPANGGIL:', {
      sectionIdx,
      itemIdx,
      item: sections[sectionIdx]?.items[itemIdx],
      descEditValue: descEdit.value
    })
    
      // Set loading state
    setLoadingStates(prev => ({
      ...prev,
      savingDescription: { sectionIdx, itemIdx }
    }))


    setError(null)
    try {
      const item = sections[sectionIdx].items[itemIdx]
      
      // Check if item has a valid UUID (not temporary ID)
      const isTemporaryId = item.id && item.id.toString().startsWith('temp-')
      
      if (isTemporaryId) {
        // Untuk item baru, simpan dulu ke backend, lalu update deskripsi
        try {
          // Simpan item ke backend terlebih dahulu
          const savedItem = await ensureItemSaved(sectionIdx, itemIdx)
          
          if (savedItem && savedItem.id) {
            // Update deskripsi via API setelah item tersimpan
            const formData = new FormData()
            formData.append('description', descEdit.value)
            
            await updateSubChapter(savedItem.id, formData)
            
            // Simpan deskripsi ke localStorage sebagai backup
            const descriptionBackup = {
              description: descEdit.value
            }
            localStorage.setItem(`curriculum_description_${savedItem.id}`, JSON.stringify(descriptionBackup))
            
            // Update local state dengan ID yang baru
            setSections(prevSections => {
              const updatedSections = prevSections.map((section, idx) => {
                if (idx !== sectionIdx) return section
                return {
                  ...section,
                  items: section.items.map((it, i) => {
                    if (i !== itemIdx) return it
                    return {
                      ...it,
                      id: savedItem.id,
                      description: descEdit.value
                    }
                  })
                }
              })
              return updatedSections
            })

            // PERBAIKAN: Bersihkan temporary sub chapters dari localStorage setelah berhasil disimpan
            if (savedItem.id && !savedItem.id.toString().startsWith('temp-')) {
              const tempSubChapters = JSON.parse(localStorage.getItem('temp_sub_chapters') || '[]')
              const updatedTempSubChapters = tempSubChapters.filter(temp => 
                temp.tempId !== item.id && temp.chapterId !== sections[sectionIdx].id
              )
            localStorage.setItem('temp_sub_chapters', JSON.stringify(updatedTempSubChapters))
            }
            
            setDescEdit({ sectionIdx: null, itemIdx: null, value: '' })
            
            // Clear loading state
            setLoadingStates(prev => ({
              ...prev,
              savingDescription: null
            }))
            
            await showSuccess('Description saved!', 'Deskripsi berhasil disimpan')
            return
          }
        } catch {
          // Jika gagal simpan ke backend, simpan ke local storage sebagai fallback
          setSections(prevSections => {
            const updatedSections = prevSections.map((section, idx) => {
              if (idx !== sectionIdx) return section
              return {
                ...section,
                items: section.items.map((it, i) => {
                  if (i !== itemIdx) return it
                  
                  const updatedItem = {
                    ...it,
                    description: descEdit.value
                  }
                  
                  // Simpan data deskripsi ke local storage sebagai backup
                  const descriptionBackup = {
                    description: updatedItem.description
                  }
                  localStorage.setItem(`curriculum_description_${item.id}`, JSON.stringify(descriptionBackup))
                  
                  return updatedItem
                })
              }
            })
            return updatedSections
          })
          
          setDescEdit({ sectionIdx: null, itemIdx: null, value: '' })
          
          // Clear loading state
          setLoadingStates(prev => ({
            ...prev,
            savingDescription: null
          }))
          
          await showSuccess('Description saved!', 'Deskripsi berhasil disimpan ke local storage')
          return
        }
      }
      
      if (!item.id) throw new Error('Item belum tersimpan di backend')

      // PERBAIKAN: Coba kirim sebagai JSON instead of FormData
      const jsonData = {
        description: descEdit.value
      }
      
      console.log('✅ MENGIRIM DESCRIPTION KE BACKEND:', {
        itemId: item.id,
        description: descEdit.value,
        jsonData: jsonData
      })

      const response = await updateSubChapter(item.id, jsonData)
      
      // DEBUG: Log response dari backend
      console.log('📤 RESPONSE DARI BACKEND:', response)
      console.log('📤 DESCRIPTION DARI RESPONSE:', response?.data?.description)
      
      // Simpan deskripsi ke localStorage sebagai backup
      const descriptionBackup = {
        description: descEdit.value
      }
      localStorage.setItem(`curriculum_description_${item.id}`, JSON.stringify(descriptionBackup))

      setSections(sections.map((section, idx) => {
        if (idx !== sectionIdx) return section
        return {
          ...section,
          items: section.items.map((item, i) =>
            i === itemIdx ? { ...item, description: descEdit.value, content_text: descEdit.value } : item,
          ),
        }
      }))

      setDescEdit({ sectionIdx: null, itemIdx: null, value: '' })

      // Clear loading state
      setLoadingStates(prev => ({
        ...prev,
        savingDescription: null
      }))

      await showSuccess('Description saved!', 'Deskripsi berhasil disimpan')
    } catch (err) {
      setError(err.message)
      
      // Clear loading state on error
      setLoadingStates(prev => ({
        ...prev,
        savingDescription: null
      }))
      
      await showError('Save failed!', err.message || 'Gagal menyimpan deskripsi')
    }
  }, [descEdit, sections, setSections, setError, setDescEdit, setLoadingStates, showSuccess, showError, ensureItemSaved])

  // Toggle preview
  const handleTogglePreviewClick = useCallback(async (e) => {
    const target = e.currentTarget
    let itemId = target?.dataset?.id
    const currentIsPreview = target?.dataset?.preview === 'true'

    if (!itemId) return

    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Apakah Anda yakin ingin mengubah status preview item ini?',
      type: 'warning',
      confirmText: 'Ya',
      cancelText: 'Batal'
    })

    if (!confirmed) return

    setError(null)

    try {
      const newPreview = !currentIsPreview

      // Check if item has a valid UUID (not temporary ID)
      const isTemporaryId = itemId && itemId.toString().startsWith('temp-')

      // Always update local state first
      setSections((prev) =>
        prev.map((section) => ({
          ...section,
          items: section.items.map((it) =>
            it.id === itemId
              ? { ...it, isPreview: newPreview, is_paid: !newPreview }
              : it,
          ),
        })),
      )

      if (isTemporaryId) {
        // PERBAIKAN: Simpan item ke database terlebih dahulu sebelum mengubah preview status
        try {
          const section = sections.find(s => s.items.some(item => item.id === itemId))
          if (!section?.id) {
            throw new Error('Section tidak ditemukan')
          }
          
          const item = section.items.find(item => item.id === itemId)
          if (!item) {
            throw new Error('Item tidak ditemukan')
          }
          
          // Buat FormData untuk menyimpan item ke database
          const formData = new FormData()
          formData.append('chapter_id', section.id)
          formData.append('title', item.title || 'Untitled')
          formData.append('order', section.items.indexOf(item) + 1)
          formData.append('content_type', item.contentType || 'text')
          formData.append('is_paid', newPreview ? '0' : '1')
          formData.append('is_preview', newPreview ? '1' : '0')
          
          // Tambahkan konten yang ada
          if (item.content_link) {
            formData.append('content_link', item.content_link)
          }
          if (item.content_text) {
            formData.append('content_text', item.content_text)
          }
          if (item.content_file) {
            formData.append('content_file', item.content_file)
          }
          
          // Simpan item ke database
          const response = await addSubChapter(formData)
          const newId = response?.data?.id || response?.id
          
          if (!newId) {
            throw new Error('Gagal mendapatkan ID dari database')
          }
          
          // Update local state dengan ID yang baru dan preview status
          setSections(prevSections => {
            return prevSections.map(s => {
              if (s.id !== section.id) return s
              return {
                ...s,
                items: s.items.map(it => {
                  if (it.id === itemId) {
                    return {
                      ...it,
                      id: newId,
                      isPreview: newPreview,
                      is_paid: !newPreview
                    }
                  }
                  return it
                })
              }
            })
          })

          // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
          localStorage.removeItem('temp_sub_chapters')
          
          // Simpan preview status ke localStorage sebagai backup
          const previewBackup = {
            isPreview: newPreview,
            is_paid: !newPreview
          }
          localStorage.setItem(`curriculum_preview_${newId}`, JSON.stringify(previewBackup))
          
          await showSuccess('Status updated!', `Item sekarang ${newPreview ? 'Pratinjau' : 'Tertutup'}`)
          return
        } catch {
          // Jika gagal menyimpan ke database, simpan ke localStorage sebagai fallback
          const previewBackup = {
            isPreview: newPreview,
            is_paid: !newPreview
          }
          localStorage.setItem(`curriculum_preview_${itemId}`, JSON.stringify(previewBackup))
          
          await showSuccess('Status updated!', `Item sekarang ${newPreview ? 'Pratinjau' : 'Tertutup'} (disimpan lokal)`)
          return
        }
      }

      // Untuk item dengan ID real, update ke backend
      await updateSubChapterPreview(itemId, newPreview)
      
      // PERBAIKAN: Juga simpan ke localStorage untuk backup
      const previewBackup = {
        isPreview: newPreview,
        is_paid: !newPreview
      }
      localStorage.setItem(`curriculum_preview_${itemId}`, JSON.stringify(previewBackup))

      await showSuccess('Status updated!', `Item sekarang ${newPreview ? 'Pratinjau' : 'Tertutup'}`)
    } catch (err) {
      setError(err.message)
      
      // Revert local state on error
      setSections((prev) =>
        prev.map((section) => ({
          ...section,
          items: section.items.map((it) =>
            it.id === itemId
              ? { ...it, isPreview: currentIsPreview, is_paid: !currentIsPreview }
              : it,
          ),
        })),
      )

      await showError('Update failed!', err.message || 'Gagal mengubah status preview')
    }
  }, [sections, setSections, setError, showConfirm, showSuccess, showError])

  // Add resource
  const handleAddResource = useCallback(async (file, sectionIdx, itemIdx) => {
    const item = sections[sectionIdx].items[itemIdx]
    const uploadKey = `${sectionIdx}-${itemIdx}-${file.name}`

    setUploadingFiles((prev) => new Set(prev).add(uploadKey))

    try {
      // PERBAIKAN: Pastikan item tersimpan di backend terlebih dahulu
      const subChapterId = await ensureItemSaved(sectionIdx, itemIdx)
      
      // PERBAIKAN: Pastikan subChapterId adalah string, bukan array
      let validSubChapterId = Array.isArray(subChapterId) ? subChapterId[0] : subChapterId
      
      // PERBAIKAN: Cek apakah ID masih temporary
      const isStillTemporary = validSubChapterId && validSubChapterId.toString().startsWith('temp-')
      
      if (isStillTemporary) {
        // PERBAIKAN: Jangan tambahkan item baru ke database jika sudah ada temp ID
        // Item dengan temp ID seharusnya sudah ditambahkan di handleAddItem
        // Coba refresh data dari backend untuk mendapatkan ID yang valid
        try {
          const course = JSON.parse(localStorage.getItem('lastCourse'))
          if (course?.id) {
            const refreshResponse = await getChaptersByCourseId(course.id)
            const chapters = refreshResponse.data || []
            const currentChapter = chapters.find(ch => ch.id === sections[sectionIdx].id)
            
            if (currentChapter && currentChapter.sub_chapters) {
              // Cari sub-chapter yang baru dibuat berdasarkan title dan order
              const newSubChapter = currentChapter.sub_chapters.find(sc => 
                sc.title === item.title && sc.order === (itemIdx + 1)
              )
              
              if (newSubChapter && newSubChapter.id && !newSubChapter.id.toString().startsWith('temp-')) {
                // Update local state dengan ID yang baru
                setSections(prevSections =>
                  prevSections.map((s, idx) => {
                    if (idx !== sectionIdx) return s
                    return {
                      ...s,
                      items: s.items.map((it, i) => {
                        if (i !== itemIdx) return it
                        return { ...it, id: newSubChapter.id }
                      })
                    }
                  })
                )

                // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
                localStorage.removeItem('temp_sub_chapters')
                
                validSubChapterId = newSubChapter.id
              } else {
                throw new Error('No valid ID found in refresh data')
              }
            } else {
              throw new Error('No chapter data found in refresh')
            }
          } else {
            throw new Error('No course ID found for refresh')
          }
        } catch {
          await showError('Cannot add resource', 'Item belum tersimpan di backend. Silakan simpan item terlebih dahulu.')
          return
        }
      }
      
      // LANGKAH 1: Upload file ke /api/lecture-resources (dengan sub_chapter_id)
      const formData = new FormData()
      formData.append('sub_chapter_id', validSubChapterId)
      formData.append('title', file.name || 'Resource')
      formData.append('file_type', 'file')
      formData.append('file_path', file)

      const uploadResponse = await addResource(formData)

      // Coba berbagai kemungkinan struktur response
      const fileId = uploadResponse?.data?.id || 
                    uploadResponse?.id || 
                    uploadResponse?.data?.data?.id ||
                    uploadResponse?.data?.data?.id
      
      // Jika tidak ada ID tapi ada message success, generate temporary ID
      if (!fileId) {
        if (uploadResponse?.data?.message?.includes('berhasil') || 
            uploadResponse?.message?.includes('berhasil') ||
            uploadResponse?.data?.message?.includes('success') ||
            uploadResponse?.message?.includes('success')) {
          const tempFileId = `temp-file-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
          
          // Optimistic update dengan temporary ID
          const newResource = {
            id: tempFileId,
            title: file.name || 'Resource',
            file_path: file.name,
            type: 'File'
          }
          
          // Update local state
          const updatedSections = [...sections]
          if (updatedSections[sectionIdx]?.items?.[itemIdx]) {
            if (!updatedSections[sectionIdx].items[itemIdx].resources) {
              updatedSections[sectionIdx].items[itemIdx].resources = []
            }
            updatedSections[sectionIdx].items[itemIdx].resources.push(newResource)
            setSections(updatedSections)
          }
          
          await showSuccess('Resource added!', `File "${file.name}" berhasil ditambahkan`)
          return
        } else {
          throw new Error(`Failed to get file ID from upload response. Response: ${JSON.stringify(uploadResponse)}`)
        }
      }

      // Optimistic update: tambahkan resource ke local state tanpa refresh
      const newResource = {
        id: fileId,
        title: file.name || 'Resource',
        file_path: uploadResponse?.data?.file_path || uploadResponse?.data?.path || file.name,
        type: 'File'
      }

      setSections(prevSections =>
        prevSections.map((section, idx) => {
          if (idx !== sectionIdx) return section
          return {
            ...section,
            items: section.items.map((item, i) => {
              if (i !== itemIdx) return item
              return {
                ...item,
                resources: [...(item.resources || []), newResource]
              }
            })
          }
        })
      )

      await showSuccess('Resource added!', `File "${file.name}" berhasil ditambahkan`)
    } catch (err) {
      setError(err.message)
      await showError('Upload failed!', err.message)
    } finally {
      setUploadingFiles((prev) => {
        const newSet = new Set(prev)
        newSet.delete(uploadKey)
        return newSet
      })
    }
  }, [sections, setSections, setError, setUploadingFiles, showSuccess, showError, ensureItemSaved])

  // Delete resource
  const handleDeleteResource = useCallback(async (resourceId) => {
    console.log('🗑️ HANDLE DELETE RESOURCE:', resourceId)
    
    if (!resourceId) {
      await showError('Invalid Resource ID', 'ID resource tidak valid atau tidak ditemukan')
      return
    }

    const confirmed = await showConfirm({
      title: 'Konfirmasi Tindakan',
      message: 'Apakah Anda yakin ingin menghapus resource ini? File yang terkait akan ikut terhapus.',
      type: 'danger',
      confirmText: 'Ya',
      cancelText: 'Batal'
    })

    if (!confirmed) return

    try {
      console.log('🗑️ CALLING DELETE RESOURCE API:', resourceId)
      await deleteResource(resourceId)
      
      // Optimistic update: hapus resource dari local state tanpa refresh
      setSections(prevSections =>
        prevSections.map(section => ({
          ...section,
          items: section.items.map(item => ({
            ...item,
            resources: (item.resources || []).filter(resource => resource.id !== resourceId)
          }))
        }))
      )

      await showSuccess('Resource deleted!', 'Resource berhasil dihapus')
    } catch (err) {
      setError(err.message)
      await showError('Delete failed!', err.message)
    }
  }, [setSections, setError, showConfirm, showSuccess, showError])

  // Resource selection
  const handleResourceSelection = useCallback((resource) => {
    setSelectedResource(resource)
  }, [setSelectedResource])

  const handleAddSelectedResource = useCallback(async () => {
    if (!selectedResource) {
      alert('Pilih resource terlebih dahulu!')
      return
    }

    const { sectionIdx, itemIdx } = currentResourceContext
    setLoadingStates(prev => ({
      ...prev,
      addingResource: { sectionIdx, itemIdx }
    }))

    try {
      // Get the current item
      const item = sections[sectionIdx].items[itemIdx]

      if (!item || !item.id) {
        throw new Error('Item tidak valid atau tidak memiliki ID')
      }

      // Validasi resource yang dipilih

      if (!selectedResource.id) {
        throw new Error('Resource tidak memiliki ID yang valid')
      }

      // PERBAIKAN: Pastikan item tersimpan di backend terlebih dahulu
      const subChapterId = await ensureItemSaved(sectionIdx, itemIdx)
      const fileId = Array.isArray(selectedResource.id) ? selectedResource.id[0] : selectedResource.id

      // PERBAIKAN: Pastikan subChapterId adalah string, bukan array
      let validSubChapterId = Array.isArray(subChapterId) ? subChapterId[0] : subChapterId
      
      // PERBAIKAN: Cek apakah ID masih temporary
      const isStillTemporary = validSubChapterId && validSubChapterId.toString().startsWith('temp-')
      
      if (isStillTemporary) {
        await showError('Cannot add resource', 'Item belum tersimpan di backend. Silakan simpan item terlebih dahulu.')
        return
      }

      // PERBAIKAN: Sesuai dengan Postman - hanya kirim sub_chapter_id dan file_id sebagai JSON

      // Call API to link resource - menggunakan fungsi baru dari resourceApi.js
      await linkResourceToSubChapter(validSubChapterId, fileId)

      // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
      localStorage.removeItem('temp_sub_chapters')

      // Optimistic update: tambahkan resource ke local state tanpa refresh
      const newResource = {
        id: selectedResource.id,
        title: selectedResource.name || selectedResource.originalName || 'Resource',
        file_path: selectedResource.path || selectedResource.downloadUrl || selectedResource.name,
        type: selectedResource.type || 'File'
      }

      setSections(prevSections =>
        prevSections.map((section, idx) => {
          if (idx !== sectionIdx) return section
          return {
            ...section,
            items: section.items.map((item, i) => {
              if (i !== itemIdx) return item
              return {
                ...item,
                resources: [...(item.resources || []), newResource]
              }
            })
          }
        })
      )

      setShowResourceModal(false)
      setSelectedResource(null)
      setCurrentResourceContext({ sectionIdx: null, itemIdx: null })

      // Show success message
      await showSuccess('Resource added!', 'Resource berhasil ditambahkan ke sub-chapter')
    } catch (err) {

      let errorMessage = 'Gagal menambahkan resource'
      if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }

      await showError('Add failed!', errorMessage)
    } finally {
      setLoadingStates(prev => ({
        ...prev,
        addingResource: null
      }))
    }
  }, [selectedResource, currentResourceContext, sections, setSections, setLoadingStates, setShowResourceModal, setSelectedResource, setCurrentResourceContext, showSuccess, showError, ensureItemSaved])

  // Handle moving chapter up or down
  const handleMoveChapter = useCallback(async (sectionIdx, direction) => {
    try {
      
      if (!Array.isArray(sections) || sections.length === 0) {
        throw new Error('Data sections tidak valid')
      }
      
      // Calculate new position
      let newIndex
      if (direction === 'up') {
        if (sectionIdx === 0) {
          // Already at top
          await showInfo('Sudah di posisi teratas', 'Chapter ini sudah berada di posisi pertama')
          return
        }
        newIndex = sectionIdx - 1
      } else if (direction === 'down') {
        if (sectionIdx === sections.length - 1) {
          // Already at bottom
          await showInfo('Sudah di posisi terbawah', 'Chapter ini sudah berada di posisi terakhir')
          return
        }
        newIndex = sectionIdx + 1
      } else {
        throw new Error('Direction tidak valid')
      }
      
      // Reorder sections
      const reorderedSections = reorder(sections, sectionIdx, newIndex)
      
      // Update UI state immediately for smooth transition
      setSections(reorderedSections)
      
      // Prepare payload for API
      const orderPayload = reorderedSections.map((section, idx) => ({
        id: section.id,
        order: idx + 1
      }))
      
      // Call API to update order in background
      updateChapterOrder(orderPayload)
        .then(() => {
          // Move chapter response
        })
        .catch(err => {
          // Revert changes if API fails
          setSections(sections)
          setError(err.message)
          
          showError('Gagal mengubah urutan!', err.message)
        })
      
      // Add smooth visual feedback
      const movedSection = document.querySelector(`[data-section-id="${reorderedSections[newIndex]?.id}"]`)
      if (movedSection) {
        movedSection.classList.add('highlight-success')
        setTimeout(() => {
          movedSection.classList.remove('highlight-success')
        }, 1000)
      }
      
    } catch (err) {
      setError(err.message)
      
      await showError('Gagal mengubah urutan!', err.message)
    }
  }, [sections, setSections, setError, showInfo, showError])

  // Handle moving sub-chapter up or down
  const handleMoveSubChapter = useCallback(async (sectionIdx, itemIdx, direction) => {
    try {
      
      const currentItems = sections[sectionIdx]?.items
      if (!Array.isArray(currentItems) || currentItems.length === 0) {
        throw new Error('Data items tidak valid')
      }
      
      // Calculate new position
      let newIndex
      if (direction === 'up') {
        if (itemIdx === 0) {
          // Already at top
          await showInfo('Sudah di posisi teratas', 'Item ini sudah berada di posisi pertama')
          return
        }
        newIndex = itemIdx - 1
      } else if (direction === 'down') {
        if (itemIdx === currentItems.length - 1) {
          // Already at bottom
          await showInfo('Sudah di posisi terbawah', 'Item ini sudah berada di posisi terakhir')
          return
        }
        newIndex = itemIdx + 1
      } else {
        throw new Error('Direction tidak valid')
      }
      
      // Reorder items
      const reorderedItems = reorder(currentItems, itemIdx, newIndex)
      
      // Update UI state immediately for smooth transition
      setSections(prevSections =>
        prevSections.map((section, idx) =>
          idx === sectionIdx ? { ...section, items: reorderedItems } : section
        )
      )
      
      // Prepare payload for API
      const orderPayload = reorderedItems.map((item, idx) => ({
        id: item.id,
        order: idx + 1
      }))
      
      // Call API to update order in background
      updateSubChapterOrder(orderPayload)
        .then(() => {
          // Move sub-chapter response
        })
        .catch(err => {
          // Revert changes if API fails
          setSections(prevSections =>
            prevSections.map((section, idx) =>
              idx === sectionIdx ? { ...section, items: currentItems } : section
            )
          )
          setError(err.message)
          
          showError('Gagal mengubah urutan!', err.message)
        })
      
      // Show smooth visual feedback
      const movedItem = document.querySelector(`[data-item-id="${reorderedItems[newIndex]?.id}"]`)
      if (movedItem) {
        movedItem.classList.add('highlight-success')
        setTimeout(() => {
          movedItem.classList.remove('highlight-success')
        }, 1000)
      }
      
    } catch (err) {
      setError(err.message)
      
      await showError('Gagal mengubah urutan!', err.message)
    }
  }, [sections, setSections, setError, showInfo, showError])

  // Ganti tipe konten (video/slide/text/audio) + simpan ke backend tanpa refresh layar
  const handleChangeContentType = useCallback(async (sectionIdx, itemIdx, contentType) => {
    const previousType = sections[sectionIdx]?.items[itemIdx]?.contentType
    const item = sections[sectionIdx].items[itemIdx]

    // PERBAIKAN: Izinkan perubahan tipe konten untuk item baru (temp ID)
    // Perubahan tipe konten bisa dilakukan secara lokal tanpa perlu menyimpan ke backend terlebih dahulu
    if (!item?.id) {
      // Tampilkan pesan ke user
      await showError('Item tidak valid', 'Item tidak memiliki ID yang valid. Silakan refresh halaman.')
      return
    }

    // PERBAIKAN: Update local state untuk perubahan tipe konten dengan mengosongkan konten yang tidak sesuai
    setSections((prev) =>
      prev.map((section, idx) => {
        if (idx !== sectionIdx) return section
        return {
          ...section,
          items: section.items.map((item, i) =>
            i === itemIdx
              ? {
                  ...item,
                  contentType,
                  // PERBAIKAN: Kosongkan konten yang tidak sesuai dengan tipe konten baru
                  // Ini mencegah konten video muncul di slide dan sebaliknya
                  content_link: (contentType === 'video' || contentType === 'slide') ? item.content_link : '',
                  content_file: (contentType === 'slide' || contentType === 'audio') ? item.content_file : '',
                  content_text: contentType === 'text' ? item.content_text : '',
                }
              : item,
          ),
        }
      }),
    )
    
    // Jika item baru (temp ID), tidak perlu menyimpan ke backend
    if (item.id.toString().startsWith('temp-')) {
      return
    }

    // Persist ke backend; jika gagal, rollback perubahan lokal
    try {
      const formData = new FormData()
      formData.append('content_type', contentType)
      
      // FormData prepared for content type update
      
      // PERBAIKAN: Hanya kirim konten yang sesuai dengan tipe konten baru
      // Jangan kirim field yang kosong untuk menghindari error validasi backend
      if (contentType === 'text' && item.content_text) {
        formData.append('content_text', item.content_text)
      }
      
      if ((contentType === 'video' || contentType === 'slide') && item.content_link) {
        formData.append('content_link', item.content_link)
      }
      
      // PERBAIKAN: Hanya kirim content_file jika ada file yang valid
      // Jangan kirim string kosong karena backend akan error validasi
      if ((contentType === 'slide' || contentType === 'audio') && item.content_file && item.content_file !== '') {
        formData.append('content_file', item.content_file)
      }
      
      await updateSubChapter(item.id, formData)
    } catch (err) {
      setSections((prev) =>
        prev.map((section, idx) => {
          if (idx !== sectionIdx) return section
          return {
            ...section,
            items: section.items.map((item, i) =>
              i === itemIdx ? { ...item, contentType: previousType } : item,
            ),
          }
        }),
      )
      await showError('Gagal mengubah tipe konten', err.message)
    }
  }, [sections, setSections, showError])

  // PERBAIKAN: Fungsi restoreContentForType tidak lagi diperlukan karena konten sudah tetap tersimpan di state
  // Konten akan ditampilkan sesuai dengan tipe konten yang dipilih di UI tanpa perlu restore dari backend

  return {
    handleAddSection,
    handleDeleteSection,
    handleToggleExpand,
    handleEditSection,
    handleEditSectionSave,
    handleAddItem,
    handleDeleteItem,
    handleEditItem,
    handleEditItemSave,
    handleToggleItemExpand,
    handleChangeContentType,
    handleSaveContent,
    handleSaveDescription,
    handleMoveChapter,
    handleMoveSubChapter,
    handleTogglePreviewClick,
    handleAddResource,
    handleDeleteResource,
    handleResourceSelection,
    handleAddSelectedResource,
  }
}
