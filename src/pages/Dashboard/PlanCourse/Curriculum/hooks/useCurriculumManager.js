import { useState, useCallback, useEffect } from 'react'
import { 
  addChapter, 
  updateChapter, 
  deleteChapter, 
  addSubChapter, 
  updateSubChapter, 
  deleteSubChapter, 
  updateSubChapterPreview,
  getChaptersByCourseId,
  updateChapterOrder,
  updateSubChapterOrder
} from '../../../../../utils/api/courses/chapterApi'
import { addResource, deleteResource } from '../../../../../utils/api/content/resourceApi'

export const useCurriculumManager = () => {
  const [chapters, setChapters] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [expandedChapters, setExpandedChapters] = useState(new Set())

  // Get course from localStorage
  const course = JSON.parse(localStorage.getItem('lastCourse') || 'null')
  
  console.log('📋 Course from localStorage:', course)

  // Fetch chapters from API
  const fetchChapters = useCallback(async () => {
    if (!course?.id) return

    console.log('🔄 Fetching chapters from server...')
    setLoading(true)
    setError(null)
    try {
      const response = await getChaptersByCourseId(course.id)
      // Simplified logging for better performance
      console.log('📥 Fetched chapters from server')
      
      // Try different ways to access the data
      let chaptersData = []
      if (response.data && Array.isArray(response.data)) {
        chaptersData = response.data
      } else if (response.data && response.data.data && Array.isArray(response.data.data)) {
        chaptersData = response.data.data
      } else if (Array.isArray(response)) {
        chaptersData = response
      } else {
        console.log('⚠️ Unexpected response structure:', response)
        chaptersData = []
      }
      
      // Since API should return chapters for the specific course, use all chapters
      // (API endpoint /courses/{courseId}/chapters should already filter by course)
      const filteredChapters = chaptersData
      
      // Transform data to match our structure
      const transformedChapters = filteredChapters.map(chapter => ({
        id: chapter.id,
        title: chapter.title,
        description: chapter.description,
        order: chapter.order,
        subchapters: (chapter.sub_chapters || []).map(subchapter => {
          if (!subchapter.id) {
            console.error('Subchapter without ID found:', subchapter)
          }
          return {
            id: subchapter.id,
            title: subchapter.title,
            description: subchapter.description,
            content_type: subchapter.content_type === 'slide' && subchapter.content_link ? 'google_slide' : subchapter.content_type, // Convert slide back to google_slide if it has content_link
            content_link: subchapter.content_link,
            content_text: subchapter.content_text,
            content_file: subchapter.content_file,
            is_preview: subchapter.is_preview || false,
            order: subchapter.order,
            resources: subchapter.resources || []
          }
        })
      }))

      setChapters(transformedChapters)
    } catch (err) {
      setError(err.message)
      console.error('Error fetching chapters:', err)
    } finally {
      setLoading(false)
    }
  }, [course?.id])

  // Load chapters on mount
  useEffect(() => {
    fetchChapters()
  }, [fetchChapters])

  // Chapter Management
  const createChapter = useCallback(async (title, description = '') => {
    if (!course?.id) throw new Error('Course ID not found')

    try {
      const response = await addChapter({
        course_id: course.id,
        title: title.trim(),
        order: chapters.length,
        description: description.trim()
      })

      const newChapter = {
        id: response.data?.id || response.id,
        title: title.trim(),
        description: description.trim(),
        order: chapters.length,
        subchapters: []
      }

      setChapters(prev => [...prev, newChapter])
      return newChapter
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [course?.id, chapters.length])

  const updateChapterData = useCallback(async (chapterId, data) => {
    try {
      await updateChapter(chapterId, data)
      
      setChapters(prev => prev.map(chapter => 
        chapter.id === chapterId 
          ? { ...chapter, ...data }
          : chapter
      ))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [])

  const removeChapter = useCallback(async (chapterId) => {
    try {
      await deleteChapter(chapterId)
      setChapters(prev => prev.filter(chapter => chapter.id !== chapterId))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [])

  // Subchapter Management
  const createSubchapter = useCallback(async (chapterId, data) => {
    try {
      console.log('📝 Creating subchapter with data:', data)
      console.log('📝 Description value:', data.description)
      
      const formData = new FormData()
      formData.append('chapter_id', chapterId)
      formData.append('title', data.title)
      formData.append('description', data.description || '')
      formData.append('content_type', data.content_type)
      formData.append('is_preview', data.is_preview ? '1' : '0')
      formData.append('order', data.order || 0)
      
      // Debug FormData (simplified logging)
      console.log('📝 Submitting subchapter with content_type:', data.content_type)

      // Add content based on type
      if (data.content_type === 'video' && data.content_link) {
        formData.append('content_link', data.content_link)
      } else if (data.content_type === 'text' && data.content_text) {
        formData.append('content_text', data.content_text)
      } else if (data.content_type === 'google_slide' && data.content_link) {
        // Convert google_slide to slide for backend compatibility
        formData.set('content_type', 'slide')
        formData.append('content_link', data.content_link)
        console.log('🔄 Converted google_slide to slide for backend')
      } else if (data.content_type === 'slide' && data.content_file) {
        // Debug PDF file upload
        console.log('📄 PDF File Upload Debug:')
        console.log('  - File name:', data.content_file.name)
        console.log('  - File size:', (data.content_file.size / 1024).toFixed(2) + ' KB')
        console.log('  - File type:', data.content_file.type)
        console.log('  - File lastModified:', new Date(data.content_file.lastModified))
        
        // Validate file size (max 5MB for PDF - lebih konservatif)
        const maxSize = 5 * 1024 * 1024 // 5MB
        if (data.content_file.size > maxSize) {
          throw new Error('File terlalu besar. Maksimal 5MB untuk PDF.')
        }
        
        // Additional check for very small files (might be corrupted)
        if (data.content_file.size < 1024) { // Less than 1KB
          throw new Error('File terlalu kecil. Pastikan file PDF valid.')
        }
        
        // Validate file type
        const allowedTypes = ['application/pdf']
        if (!allowedTypes.includes(data.content_file.type)) {
          throw new Error('Tipe file tidak didukung. Hanya PDF yang diperbolehkan.')
        }
        
        formData.append('content_file', data.content_file, data.content_file.name)
        console.log('✅ PDF file added to FormData')
      } else if (data.content_type === 'audio' && data.content_file) {
        // Debug Audio file upload
        console.log('🎵 Audio File Upload Debug:')
        console.log('  - File name:', data.content_file.name)
        console.log('  - File size:', (data.content_file.size / 1024).toFixed(2) + ' KB')
        console.log('  - File type:', data.content_file.type)
        console.log('  - File lastModified:', new Date(data.content_file.lastModified))
        
        // Validate file size (max 50MB for Audio)
        const maxSize = 50 * 1024 * 1024 // 50MB
        if (data.content_file.size > maxSize) {
          throw new Error('File terlalu besar. Maksimal 50MB untuk Audio.')
        }
        
        // Validate file type
        const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/aac']
        if (!allowedTypes.includes(data.content_file.type)) {
          throw new Error('Tipe file tidak didukung. Hanya MP3, WAV, OGG, M4A, AAC yang diperbolehkan.')
        }
        
        formData.append('content_file', data.content_file, data.content_file.name)
        console.log('✅ Audio file added to FormData')
      }

      // Add retry mechanism for server errors
      let response
      let retryCount = 0
      const maxRetries = data.content_type === 'slide' ? 2 : 3 // Kurangi retry untuk PDF
      
      while (retryCount <= maxRetries) {
        try {
          console.log(`🔄 Attempt ${retryCount + 1}/${maxRetries + 1} - Creating subchapter...`)
          response = await addSubChapter(formData)
          console.log('✅ Subchapter created successfully')
          break
        } catch (error) {
          console.error(`❌ Attempt ${retryCount + 1} failed:`, error.message)
          console.error('❌ Error details:', {
            code: error.code,
            name: error.name,
            message: error.message
          })
          
          // Check if it's a retryable error
          const isRetryableError = 
            error.message.includes('Server mengalami masalah') ||
            error.message.includes('timeout') ||
            error.message.includes('Network error') ||
            error.message.includes('Upload gagal') ||
            error.code === 'ECONNABORTED' ||
            error.code === 'ERR_NETWORK' ||
            error.code === 'ERR_FAILED'
          
          if (isRetryableError && retryCount < maxRetries) {
            retryCount++
            const waitTime = 3000 * retryCount // 3s, 6s, 9s
            console.log(`⏳ Waiting ${waitTime}ms before retry...`)
            await new Promise(resolve => setTimeout(resolve, waitTime))
            continue
          }
          
          // If it's a file upload error, try without file first
          if ((error.message.includes('file') || error.message.includes('Upload gagal') || error.code === 'ERR_FAILED') && data.content_file && retryCount < maxRetries) {
            console.log('🔄 File upload failed, trying without file...')
            retryCount++
            
            // Create new FormData without file
            const fallbackFormData = new FormData()
            fallbackFormData.append('chapter_id', chapterId)
            fallbackFormData.append('title', data.title)
            fallbackFormData.append('description', data.description)
            fallbackFormData.append('content_type', data.content_type)
            fallbackFormData.append('is_preview', data.is_preview ? 1 : 0)
            fallbackFormData.append('order', data.order || 0)
            fallbackFormData.append('_method', 'POST')
            
            try {
              response = await addSubChapter(fallbackFormData)
              console.log('✅ Subchapter created without file, file can be added later')
              break
            } catch (fallbackError) {
              console.error('❌ Fallback also failed:', fallbackError.message)
              throw error // Throw original error
            }
          }
          
          throw error
        }
      }
      
      // Extract ID from response - handle different response structures
      let subchapterId = null
      if (response?.data?.id) {
        subchapterId = response.data.id
      } else if (response?.id) {
        subchapterId = response.id
      } else if (response?.data?.subchapter?.id) {
        subchapterId = response.data.subchapter.id
      } else if (response?.subchapter?.id) {
        subchapterId = response.subchapter.id
      } else if (response?.data?.sub_chapter?.id) {
        subchapterId = response.data.sub_chapter.id
      } else if (response?.sub_chapter?.id) {
        subchapterId = response.sub_chapter.id
      }
      
      // If no ID found, create a temporary ID for immediate UI update
      if (!subchapterId) {
        console.warn('No ID found in response, creating temporary ID for immediate UI update')
        subchapterId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
      }
      
      const newSubchapter = {
        id: subchapterId,
        title: data.title,
        description: data.description || '',
        content_type: data.content_type,
        content_link: data.content_link || '',
        content_text: data.content_text || '',
        content_file: data.content_file instanceof File ? data.content_file.name : (data.content_file || null),
        is_preview: data.is_preview || false,
        order: data.order || 0,
        resources: []
      }
      
      console.log('Created new subchapter:', newSubchapter)

      // Only add to state if we have a valid ID
      if (newSubchapter.id) {
        setChapters(prev => prev.map(chapter => 
          chapter.id === chapterId 
            ? { ...chapter, subchapters: [...chapter.subchapters, newSubchapter] }
            : chapter
        ))
      } else {
        console.error('Cannot add subchapter without valid ID:', newSubchapter)
        throw new Error('Failed to create subchapter: Invalid ID')
      }

      return newSubchapter
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [])

  const updateSubchapterData = useCallback(async (subchapterId, data) => {
    try {
      console.log('🔄 Starting updateSubchapterData:', {
        subchapterId,
        data
      })
      
      if (!subchapterId) {
        throw new Error('Subchapter ID is required for update')
      }
      
      if (!data) {
        throw new Error('No data provided for subchapter update')
      }
      
      // Try using JSON instead of FormData for better compatibility
      const updateData = {
        title: data.title,
        description: data.description,
        content_type: data.content_type === 'google_slide' ? 'slide' : data.content_type, // Convert google_slide to slide
        is_preview: data.is_preview,
        content_link: data.content_link,
        content_text: data.content_text,
        content_file: data.content_file instanceof File ? data.content_file.name : data.content_file,
        // Add additional fields that might be required
        sub_chapter_id: subchapterId,
        id: subchapterId
      }
      
      // Log conversion if needed
      if (data.content_type === 'google_slide') {
        console.log('🔄 Converted google_slide to slide for update')
      }

      console.log('📤 JSON data to send:', updateData)
      console.log('📤 Title:', updateData.title)
      console.log('📤 Description:', updateData.description)
      
      const response = await updateSubChapter(subchapterId, updateData)
      console.log('✅ Update API response:', response)
      console.log('✅ Update API response message:', response?.message)
      console.log('✅ Update API response data:', response?.data)

      setChapters(prev => prev.map(chapter => ({
        ...chapter,
        subchapters: chapter.subchapters.map(subchapter =>
          subchapter.id === subchapterId
            ? { ...subchapter, ...data }
            : subchapter
        )
      })))
    } catch (err) {
      const errorMessage = err.message || 'Failed to update subchapter'
      setError(errorMessage)
      console.error('Error updating subchapter:', err)
      throw new Error(errorMessage)
    }
  }, [])

  const removeSubchapter = useCallback(async (subchapterId) => {
    try {
      await deleteSubChapter(subchapterId)
      
      setChapters(prev => prev.map(chapter => ({
        ...chapter,
        subchapters: chapter.subchapters.filter(subchapter => subchapter.id !== subchapterId)
      })))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [])

  const toggleSubchapterPreview = useCallback(async (subchapterId, isPreview) => {
    try {
      if (!subchapterId) {
        throw new Error('Subchapter ID is required for preview toggle')
      }
      
      await updateSubChapterPreview(subchapterId, isPreview)
      
      setChapters(prev => prev.map(chapter => ({
        ...chapter,
        subchapters: chapter.subchapters.map(subchapter =>
          subchapter.id === subchapterId
            ? { ...subchapter, is_preview: isPreview }
            : subchapter
        )
      })))
    } catch (err) {
      const errorMessage = err.message || 'Failed to toggle subchapter preview'
      setError(errorMessage)
      console.error('Error toggling subchapter preview:', err)
      throw new Error(errorMessage)
    }
  }, [])

  // Resource Management
  const addResourceToSubchapter = useCallback(async (subchapterId, resourceData) => {
    try {
      const formData = new FormData()
      formData.append('sub_chapter_id', subchapterId)
      formData.append('title', resourceData.title)
      
      // Handle different resource types
      if (resourceData.file_type === 'link') {
        formData.append('file_type', 'link')
        formData.append('link', resourceData.link)
      } else {
        formData.append('file_type', 'file')
        formData.append('file_path', resourceData.file)
      }

      const response = await addResource(formData)
      
      console.log('🔍 ADD RESOURCE RESPONSE:', response)
      console.log('🔍 RESPONSE DATA:', response.data)
      console.log('🔍 RESPONSE STATUS:', response.status)
      
      let resourceId = response.data?.id || response.id
      
      // If no ID in response, try to get it from the response headers or data structure
      if (!resourceId) {
        console.log('🔍 No ID in response, checking alternative locations...')
        
        // Check if ID is in response.data.data
        if (response.data?.data?.id) {
          resourceId = response.data.data.id
          console.log('🔍 Found ID in response.data.data:', resourceId)
        }
        // Check if ID is in response.data.resource
        else if (response.data?.resource?.id) {
          resourceId = response.data.resource.id
          console.log('🔍 Found ID in response.data.resource:', resourceId)
        }
        // Check if ID is in response.data.resource_id
        else if (response.data?.resource_id) {
          resourceId = response.data.resource_id
          console.log('🔍 Found ID in response.data.resource_id:', resourceId)
        }
        // Check if ID is in response headers
        else if (response.headers?.location) {
          const locationHeader = response.headers.location
          const idFromLocation = locationHeader.split('/').pop()
          if (idFromLocation && idFromLocation !== 'undefined') {
            resourceId = idFromLocation
            console.log('🔍 Found ID in location header:', resourceId)
          }
        }
      }
      
      // If still no ID, generate a temporary one and fetch chapters to get real ID
      if (!resourceId) {
        console.log('🔍 No ID found, generating temporary ID and refreshing data...')
        resourceId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        
        // Refresh chapters to get the real resource ID
        setTimeout(async () => {
          try {
            await fetchChapters()
            console.log('🔄 Refreshed chapters after resource creation')
          } catch (err) {
            console.error('Error refreshing chapters:', err)
          }
        }, 1000)
      }
      
      // Update the subchapter with the new resource
      setChapters(prev => prev.map(chapter => ({
        ...chapter,
        subchapters: chapter.subchapters.map(subchapter =>
          subchapter.id === subchapterId
            ? { 
                ...subchapter, 
                resources: [...(subchapter.resources || []), {
                  id: resourceId,
                  title: resourceData.title,
                  file_type: resourceData.file_type || 'file',
                  ...(resourceData.file_type === 'link' && { link: resourceData.link })
                }]
              }
            : subchapter
        )
      })))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [])

  const removeResourceFromSubchapter = useCallback(async (resourceId) => {
    try {
      await deleteResource(resourceId)
      
      setChapters(prev => prev.map(chapter => ({
        ...chapter,
        subchapters: chapter.subchapters.map(subchapter => ({
          ...subchapter,
          resources: subchapter.resources.filter(resource => resource.id !== resourceId)
        }))
      })))
    } catch (err) {
      setError(err.message)
      throw err
    }
  }, [])

  // UI State Management
  const toggleChapterExpansion = useCallback((chapterId) => {
    setExpandedChapters(prev => {
      const newSet = new Set(prev)
      if (newSet.has(chapterId)) {
        newSet.delete(chapterId)
      } else {
        newSet.add(chapterId)
      }
      return newSet
    })
  }, [])

  const isChapterExpanded = useCallback((chapterId) => {
    return expandedChapters.has(chapterId)
  }, [expandedChapters])

  // Delete resource from subchapter
  const deleteResourceFromSubchapter = useCallback(async (resourceId) => {
    try {
      console.log('🗑️ Deleting resource:', resourceId)
      await deleteResource(resourceId)
      
      // Update local state
      setChapters(prev => prev.map(chapter => ({
        ...chapter,
        subchapters: chapter.subchapters.map(subchapter => ({
          ...subchapter,
          resources: subchapter.resources.filter(resource => resource.id !== resourceId)
        }))
      })))
      
      console.log('✅ Resource deleted successfully')
    } catch (err) {
      console.error('❌ Error deleting resource:', err)
      setError(err.message)
      throw err
    }
  }, [])

  // Reorder chapters
  const reorderChapters = useCallback(async (newOrder) => {
    try {
      console.log('🔄 Reordering chapters:', newOrder)
      
      // Prepare order payload
      const orderPayload = newOrder.map((chapter, index) => ({
        id: chapter.id,
        order: index + 1
      }))
      
      await updateChapterOrder(orderPayload)
      
      // Update local state
      setChapters(newOrder)
      
      console.log('✅ Chapters reordered successfully')
    } catch (err) {
      console.error('❌ Error reordering chapters:', err)
      setError(err.message)
      throw err
    }
  }, [])

  // Reorder subchapters within a chapter
  const reorderSubchapters = useCallback(async (chapterId, newOrder) => {
    try {
      console.log('🔄 Reordering subchapters for chapter:', chapterId, newOrder)
      
      // Prepare order payload
      const orderPayload = newOrder.map((subchapter, index) => ({
        id: subchapter.id,
        order: index + 1
      }))
      
      await updateSubChapterOrder(orderPayload)
      
      // Update local state
      setChapters(prev => prev.map(chapter => 
        chapter.id === chapterId 
          ? { ...chapter, subchapters: newOrder }
          : chapter
      ))
      
      console.log('✅ Subchapters reordered successfully')
    } catch (err) {
      console.error('❌ Error reordering subchapters:', err)
      setError(err.message)
      throw err
    }
  }, [])

  return {
    // State
    chapters,
    loading,
    error,
    
    // Chapter actions
    createChapter,
    updateChapterData,
    removeChapter,
    
    // Subchapter actions
    createSubchapter,
    updateSubchapterData,
    removeSubchapter,
    toggleSubchapterPreview,
    
    // Resource actions
    addResourceToSubchapter,
    removeResourceFromSubchapter,
    deleteResourceFromSubchapter,
    
    // Reordering actions
    reorderChapters,
    reorderSubchapters,
    
    // UI actions
    toggleChapterExpansion,
    isChapterExpanded,
    
    // Utility
    fetchChapters,
    setError
  }
}
