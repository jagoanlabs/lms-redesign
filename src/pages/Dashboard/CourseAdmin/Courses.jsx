import React, { useEffect, useState } from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import {
  getAllCoursesMentor,
  deleteCourse,
  setCoursePublished,
  getAllCourses,
  bulkPublishCourses,
  bulkUnpublishCourses,
  deleteCoursesBulk,
} from '../../../utils/api/courses'
// import { toast, ToastContainer } from 'react-toastify'
// import 'react-toastify/dist/ReactToastify.css'
import { getChaptersByCourseId } from '../../../utils/api/courses'
import {
  FaEye,
  FaEdit,
  FaCheck,
  FaTimes,
  FaTrash,
  FaClock,
  FaRegCopy,
  FaStar,
  FaSearch,
  FaEllipsisV,
  FaBookOpen,
  FaCheckCircle,
  FaRegClock,
  FaUserFriends,
} from 'react-icons/fa'
import { FiUser, FiAlertCircle, FiArrowRight } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { getMe } from '../../../utils/api/auth'
import { BASE_URL } from '../../../utils/api/config/baseApi'

// Import Professional Modals
import CoursesConfirmationModal from './CoursesConfirmationModal'
import CoursesNotificationModal from './CoursesNotificationModal'

// CSS untuk styling HTML content
const htmlContentStyles = `
  .prose {
    color: inherit;
  }
  .prose h1, .prose h2, .prose h3, .prose h4, .prose h5, .prose h6 {
    font-weight: 600;
    margin-top: 0.5rem;
    margin-bottom: 0.25rem;
  }
  .prose p {
    margin: 0.25rem 0;
  }
  .prose ul, .prose ol {
    margin: 0.25rem 0;
    padding-left: 1rem;
  }
  .prose li {
    margin: 0.125rem 0;
    list-style-type: disc;
  }
  .prose ul li {
    list-style-type: disc;
  }
  .prose ol li {
    list-style-type: decimal;
  }
  .prose strong {
    font-weight: 600;
  }
  .prose em {
    font-style: italic;
  }
  .prose a {
    color: #e11d48;
    text-decoration: underline;
  }
  .prose a:hover {
    color: #be185d;
  }
  .prose table {
    border-collapse: collapse;
    width: 100%;
    margin: 0.5rem 0;
  }
  .prose th, .prose td {
    border: 1px solid #d1d5db;
    padding: 0.25rem 0.5rem;
    text-align: left;
  }
  .prose th {
    background-color: #f9fafb;
    font-weight: 600;
  }
  .prose br {
    display: block;
    margin: 0.25rem 0;
    content: "";
  }
`

const CoursesDashboard = () => {
  const { isCollapsed } = useSidebar()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [search, setSearch] = useState('')

  // State untuk profile validation
  const [profileData, setProfileData] = React.useState(null)
  
  // Professional Modal States
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [confirmModalData, setConfirmModalData] = useState({
    type: '',
    course: null
  })
  const [notificationModalData, setNotificationModalData] = useState({
    title: '',
    message: '',
    type: 'success',
    course: null
  })
  const [deleteLoading, setDeleteLoading] = useState(null)
  const [publishLoading, setPublishLoading] = useState(null)
  
  // Tambahkan state untuk sorting dan filtering
  const [sortBy, setSortBy] = useState('title')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  
  // State for view detail modal
  const [selectedCourse, setSelectedCourse] = useState(null)
  const [showDetailModal, setShowDetailModal] = useState(false)
  
  // State for bulk actions
  const [selectedCourses, setSelectedCourses] = useState(new Set())
  const [bulkActionLoading, setBulkActionLoading] = useState(false)
  
  // State untuk force re-render thumbnail
  const [thumbnailRefreshKey, setThumbnailRefreshKey] = useState(0)



  // Helper functions for modals
  const showNotification = (title, message, type = 'success', course = null) => {
    setNotificationModalData({ title, message, type, course })
    setShowNotificationModal(true)
  }

  const showConfirmation = (type, course) => {
    setConfirmModalData({ type, course })
    setShowConfirmModal(true)
  }

  const closeConfirmModal = () => {
    setShowConfirmModal(false)
    setConfirmModalData({ type: '', course: null })
  }

  const closeNotificationModal = () => {
    setShowNotificationModal(false)
    setNotificationModalData({ title: '', message: '', type: 'success', course: null })
  }

  useEffect(() => {
    fetchCourses()
    fetchProfile()
    
    // Force refresh thumbnail data from localStorage on mount
    const refreshThumbnailsFromLocalStorage = () => {
      setCourses(prevCourses => {
        return prevCourses.map(course => {
          try {
            const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
            if (savedData) {
              const parsedData = JSON.parse(savedData)
              if (parsedData.thumbnailPreview) {
                return {
                  ...course,
                  thumbnail: parsedData.thumbnailPreview
                }
              }
            }
          } catch {
            // Error refreshing thumbnail from localStorage
          }
          return course
        })
      })
    }
    
    // Delay refresh to ensure courses are loaded first
    setTimeout(refreshThumbnailsFromLocalStorage, 1000)
    
    // Additional refresh after 3 seconds to catch any missed updates
    setTimeout(refreshThumbnailsFromLocalStorage, 3000)

    // Check localStorage untuk flag courseUpdated
    const checkCourseUpdated = () => {
      const updateFlag = localStorage.getItem('courseUpdated')
      if (updateFlag) {
        try {
          const { courseId: _courseId, timestamp: _timestamp } = JSON.parse(updateFlag)
          // Course update detected
          localStorage.removeItem('courseUpdated')

          // Force clear state dan reload data berdasarkan role
          setCourses([])
          setLoading(true)
          setTimeout(async () => {
            try {
              const role =
                localStorage.getItem('role') ||
                sessionStorage.getItem('role') ||
                ''
              const userId = localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || ''
              
              // Fetch data berdasarkan role

              let data = []
              if (role === 'admin') {
                data = await getAllCourses()
              } else {
                data = await getAllCoursesMentor()
              }

              // PERBAIKAN: Filter data berdasarkan user ID untuk mentor
              if (role === 'mentor' && userId) {
                
        data = data.filter(course => {
                  const courseUserId = course.created_by || course.mentor_id || course.user_id || course.instructor_id
                  const isOwner = courseUserId == userId
                  
                  // Checking course ownership
                  
                  if (!isOwner) {
                    // Filtering out course not owned by current user
                  }
                  
                  return isOwner
                })
                
                // Filtered courses for mentor
              }

              // Data setelah update dari endpoint role-based
              
              // PERBAIKAN: Jangan gunakan fallback data untuk mentor
              if (role === 'mentor' && userId) {
                
                // Double-check filtering di useEffect juga
                const finalFilteredData = data.filter(course => {
                  const courseUserId = course.created_by || course.mentor_id || course.user_id || course.instructor_id
                  const isOwner = courseUserId == userId
                  
                  // FINAL VERIFICATION - Course ownership
                  
                  return isOwner
                })
                
                // FINAL VERIFICATION - Final filtered data
                
                setCourses(finalFilteredData)
              } else {
                setCourses(data)
              }
            } catch {
              // Fallback ke fetchCourses normal
              fetchCourses()
            }
            setLoading(false)
          }, 100)
        } catch {
          localStorage.removeItem('courseUpdated')
        }
      }
    }

    // Check setiap 500ms untuk deteksi lebih cepat
    const interval = setInterval(checkCourseUpdated, 500)

    // Listen for course data refresh events (for student_count update)
    const handleCourseDataRefresh = () => {
      // Course data refresh triggered

      // Force clear cache dan reload data
      setCourses([])
      setLoading(true)

      // Delay sedikit untuk memastikan state ter-clear
      setTimeout(() => {
        fetchCourses()
      }, 100)
    }

    // PERBAIKAN: Listen for course landing page updates
    const handleCourseLandingUpdate = (event) => {
      // Course landing page update detected
      
      // Update courses state dengan data yang sudah di-update
      if (event.detail && event.detail.courseId) {
        setCourses(prevCourses => {
          return prevCourses.map(course => {
            if (course.id === event.detail.courseId) {
              // Cek localStorage untuk data yang sudah di-update
              try {
                const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
                if (savedData) {
                  const parsedData = JSON.parse(savedData)
                  // Updating course with localStorage data
                  
                  return {
                    ...course,
                    title: parsedData.title || course.title,
                    description: parsedData.description || course.description,
                    language: parsedData.language || course.language,
                    level: parsedData.level || course.level,
                    category: parsedData.category || course.category,
                    sub_category: parsedData.subcategory || course.sub_category,
                    topic: parsedData.topic || course.topic
                  }
                }
          } catch {
            // Error reading localStorage for course update
          }
            }
            return course
          })
        })
      }
    }

    // Listen for description updates specifically
    const handleDescriptionUpdate = (event) => {
      // Description update detected
      
      if (event.detail && event.detail.courseId) {
        setCourses(prevCourses => {
          return prevCourses.map(course => {
            if (course.id === event.detail.courseId) {
              return {
                ...course,
                description: event.detail.description || course.description
              }
            }
            return course
          })
        })
      }
    }

    // Listen for thumbnail updates specifically
    const handleThumbnailUpdate = (event) => {
      // Thumbnail update detected
      
      if (event.detail && event.detail.courseId) {
        
        setCourses(prevCourses => {
          return prevCourses.map(course => {
            if (course.id === event.detail.courseId) {
              
              // Cek localStorage untuk thumbnail yang sudah di-update
              try {
                const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
                if (savedData) {
                  const parsedData = JSON.parse(savedData)
                  // Found saved data
                  
                  const updatedCourse = {
                    ...course,
                    thumbnail: parsedData.thumbnailPreview || course.thumbnail
                  }
                  
                  // Updated course thumbnail
                  
                  return updatedCourse
                } else {
                  // No saved data found for course
                }
              } catch {
                // Error reading thumbnail from localStorage
              }
              
              return course
            }
            return course
          })
        })
      } else {
        // No courseId in event detail
      }
    }

    window.addEventListener('courseDataRefresh', handleCourseDataRefresh)
    window.addEventListener('courseLandingUpdate', handleCourseLandingUpdate)
    window.addEventListener('descriptionUpdate', handleDescriptionUpdate)
    window.addEventListener('landingPageDataSaved', handleThumbnailUpdate)
    
    // Additional listener for thumbnail updates from CourseLandingPage
    const handleLandingPageDataSaved = (event) => {
      // Landing page data saved event
      if (event.detail && event.detail.courseId) {
        // Force immediate thumbnail update
        
        setCourses(prevCourses => {
          return prevCourses.map(course => {
            if (course.id === event.detail.courseId) {
              
              try {
                const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
                if (savedData) {
                  const parsedData = JSON.parse(savedData)
                  // Immediate update - Found saved data
                  
                  if (parsedData.thumbnailPreview) {
                    return {
                      ...course,
                      thumbnail: parsedData.thumbnailPreview
                    }
                  }
                }
              } catch {
                // Error in immediate thumbnail update
              }
            }
            return course
          })
        })
        
        // Force re-render untuk memastikan thumbnail ter-update
        setThumbnailRefreshKey(prev => prev + 1)
      }
    }
    
    window.addEventListener('landingPageDataSaved', handleLandingPageDataSaved)

    return () => {
      clearInterval(interval)
      window.removeEventListener('courseDataRefresh', handleCourseDataRefresh)
      window.removeEventListener('courseLandingUpdate', handleCourseLandingUpdate)
      window.removeEventListener('descriptionUpdate', handleDescriptionUpdate)
      window.removeEventListener('landingPageDataSaved', handleThumbnailUpdate)
      window.removeEventListener('landingPageDataSaved', handleLandingPageDataSaved)
    }
  }, [])

  const fetchCourses = async () => {
    setLoading(true)
    setError(null)
    

    // Ambil role dan user ID dari localStorage/sessionStorage
    const role =
      localStorage.getItem('role') || sessionStorage.getItem('role') || ''
    const userId = localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || ''
    
    // Role user dan User ID

    try {
      let data = []
      // Paksa admin juga pakai endpoint /courses-mentor agar bisa lihat semua course
      data = await getAllCoursesMentor()

      // PERBAIKAN: Tambahan filter di frontend untuk memastikan mentor hanya lihat course miliknya
      if (role === 'mentor' && userId) {
        
        data = data.filter(course => {
          const courseUserId = course.created_by || course.mentor_id || course.user_id || course.instructor_id
          const isOwner = courseUserId == userId
          
          // Checking course ownership
          
          if (!isOwner) {
            // Frontend filtering out course not owned by current user
          }
          
          return isOwner
        })
        
        // Frontend filtered courses for mentor
      }

      // Ensure every course object has required properties to prevent null errors
      const processedData = (data || []).map((course) => {
        const processedCourse = {
          ...course,
          thumbnail: course.thumbnail || null,
          title: course.title || 'Untitled Course',
          description: course.description || '',
          category: course.category || 'Uncategorized',
          sub_category: course.sub_category || '',
          language: course.language || 'Indonesia',
          level: course.level || '',
          price: course.price || 0,
          is_published: course.is_published || false,
          created_by: course.created_by || 'Unknown',
          students_count: course.students_count || 0,
          rating: course.rating || 0,
          total_reviews: course.total_reviews || 0,
        }
        
        // Processing course

        // Course with 0 students

        // Course language/level data

        return processedCourse
      })

      // Processed data

      // Student count comparison

      // PERBAIKAN: Jangan gunakan fallback data untuk mentor baru
      
      // VERIFIKASI FINAL: Pastikan mentor hanya lihat course miliknya
      if (role === 'mentor' && userId) {
        
        // Double-check filtering
        const finalFilteredData = processedData.filter(course => {
          const courseUserId = course.created_by || course.mentor_id || course.user_id || course.instructor_id
          const isOwner = courseUserId == userId
          
          // FINAL VERIFICATION - Course ownership
          
          return isOwner
        })
        
        // FINAL VERIFICATION - Final filtered data
        
        if (finalFilteredData.length === 0) {
          setCourses([])
        } else {
          setCourses(finalFilteredData)
        }
      } else {
        setCourses(processedData.length > 0 ? processedData : [])
      }
    } catch {
      
      // PERBAIKAN: Jangan gunakan fallback data untuk mentor
      if (role === 'mentor' && userId) {
        setError('Gagal memuat data courses.')
        setCourses([])
      } else {
        setError('Gagal memuat data courses. Menampilkan data contoh...')
        setCourses([])
      }
    } finally {
      setLoading(false)
    }
  }

  const navigate = useNavigate()

  const handleEdit = async (course) => {
    // Add safety check
    if (!course || !course.id) {
      return
    }

    // Pastikan course.id adalah numerik
    if (typeof course.id === 'string' && course.id === course.title) {
      return
    }
    try {
      const chapters = await getChaptersByCourseId(course.id)

      // Hapus data course lama dari localStorage sebelum menyimpan yang baru
      localStorage.removeItem('lastCourse')
      localStorage.setItem('lastCourse', JSON.stringify(course)) // Simpan course ke localStorage

      navigate('/plan-course/intended-learners', { state: { course, chapters } })
    } catch {
      showNotification('Gagal!', 'Gagal mengambil data chapter!', 'error')
    }
  }

  const handleDelete = async (course) => {
    if (!course || !course.id) {
      return
    }
    
    setDeleteLoading(course.id)
    
    try {
      await deleteCourse(course.id)

      showNotification('Berhasil!', `Course "${course.title}" berhasil dihapus!`, 'success', course)
      fetchCourses()
    } catch {
      showNotification('Gagal!', 'Gagal menghapus course', 'error', course)
    } finally {
      setDeleteLoading(null)
    }
  }

  // Fungsi publish/unpublish
  const handlePublish = async (course, isPublished = true) => {
    if (!course || !course.id) {
      return
    }

    setPublishLoading(course.id)
    try {
      await setCoursePublished(course.id, isPublished)

      const action = isPublished ? 'dipublish' : 'di-unpublish'
      showNotification(
        'Berhasil!', 
        `Course "${course.title}" berhasil ${action}!`, 
        'success', 
        course
      )
      fetchCourses()
    } catch {
      const action = isPublished ? 'publish' : 'unpublish'
      showNotification('Gagal!', `Gagal ${action} course`, 'error', course)
    } finally {
      setPublishLoading(null)
    }
  }

  const handleConfirmAction = async () => {
    const { type, course } = confirmModalData
    
    closeConfirmModal()

    if (type === 'delete') {
      if (!course || !course.id) {
        return
      }
      await handleDelete(course)
    } else if (type === 'publish') {
      if (!course || !course.id) {
        return
      }
      await handlePublish(course, true)
    } else if (type === 'unpublish') {
      if (!course || !course.id) {
        return
      }
      await handlePublish(course, false)
    } else if (type === 'bulk-delete') {
      await handleBulkDelete()
    } else if (type === 'bulk-publish') {
      await handleBulkPublish(true)
    } else if (type === 'bulk-unpublish') {
      await handleBulkPublish(false)
    }
  }

  // Sorting & filtering logic
  const sortedFilteredCourses = courses
    .filter((c) => {
      if (filterCategory && c.category !== filterCategory) return false
      if (filterStatus) {
        if (filterStatus === 'published' && !c.is_published) return false
        if (filterStatus === 'draft' && c.is_published) return false
      }
      return true
    })
    .sort((a, b) => {
      let valA = a[sortBy] || ''
      let valB = b[sortBy] || ''
      
      if (sortBy === 'status') {
        valA = a.is_published ? 1 : 0
        valB = b.is_published ? 1 : 0
      } else if (sortBy === 'price') {
        // Sort by price (handle free courses and discounted prices)
        const priceA = a.price && Number(a.price) > 0 ? Number(a.price) : 0
        const priceB = b.price && Number(b.price) > 0 ? Number(b.price) : 0
        valA = priceA
        valB = priceB
      }
      
      if (typeof valA === 'string') valA = valA.toLowerCase()
      if (typeof valB === 'string') valB = valB.toLowerCase()
      
      if (valA < valB) return -1
      if (valA > valB) return 1
      return 0
    })

  // Improved search: search by title, description, category, instructor, status
  const filteredBySearch = sortedFilteredCourses.filter((c) => {
    const q = search.toLowerCase()
    return (
      c.title.toLowerCase().includes(q) ||
      c.description.toLowerCase().includes(q) ||
      (c.category || '').toLowerCase().includes(q) ||
      (c.created_by || '').toLowerCase().includes(q) ||
      (c.is_published ? 'published' : 'draft').includes(q)
    )
  })


  // Tambahkan state untuk pagination
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(6) // Number of items per page

  // Ganti filteredCourses dengan sortedFilteredCourses di pagination
  const totalPages = Math.ceil(filteredBySearch.length / pageSize)
  const paginatedCourses = filteredBySearch.slice(
    (page - 1) * pageSize,
    page * pageSize,
  )

  const handleView = (course) => {
    // Add safety check
    if (!course || !course.id) {
      return
    }
    
    // PERBAIKAN: Cek apakah ada data yang sudah di-update di localStorage
    let updatedCourseData = { ...course }
    
    try {
      // Cek localStorage dengan key baru terlebih dahulu
      const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
      if (savedData) {
        const parsedData = JSON.parse(savedData)
        // Found updated data in localStorage
        
        // Update course data dengan data yang sudah di-update user
        updatedCourseData = {
          ...course,
          title: parsedData.title || course.title,
          description: parsedData.description || course.description,
          language: parsedData.language || course.language,
          level: parsedData.level || course.level,
          category: parsedData.category || course.category,
          sub_category: parsedData.subcategory || course.sub_category,
          topic: parsedData.topic || course.topic,
          thumbnail: parsedData.thumbnailPreview || course.thumbnail
        }
        
        // Course data updated with localStorage data
      } else {
        // Fallback ke key lama
        const oldSavedData = localStorage.getItem(`landingPageForm_${course.id}`)
        if (oldSavedData) {
          const parsedData = JSON.parse(oldSavedData)
          // Found old updated data in localStorage
          
          updatedCourseData = {
            ...course,
            title: parsedData.title || course.title,
            description: parsedData.description || course.description,
            language: parsedData.language || course.language,
            level: parsedData.level || course.level,
            category: parsedData.category || course.category,
            subcategory: parsedData.subcategory || course.sub_category,
            topic: parsedData.topic || course.topic,
            thumbnail: parsedData.thumbnailPreview || course.thumbnail
          }
          
          // Course data updated with old localStorage data
        }
      }
    } catch {
      // Gunakan data original jika ada error
      updatedCourseData = course
    }
    
    setSelectedCourse(updatedCourseData)
    setShowDetailModal(true)
    
    // Force refresh thumbnail untuk memastikan data terbaru
    setThumbnailRefreshKey(prev => prev + 1)
  }
  
  const closeDetailModal = () => {
    setShowDetailModal(false)
    setSelectedCourse(null)
  }

  // Bulk action functions
  const getSelectedSummary = () => {
    const ids = Array.from(selectedCourses)
    const titles = filteredBySearch
      .filter((c) => ids.includes(c.id))
      .map((c) => c.title)
    return { count: ids.length, titles }
  }
  const handleSelectAll = () => {
    if (selectedCourses.size === filteredBySearch.length) {
      setSelectedCourses(new Set())
    } else {
      setSelectedCourses(new Set(filteredBySearch.map(course => course.id)))
    }
  }

  const handleSelectCourse = (courseId) => {
    const newSelected = new Set(selectedCourses)
    if (newSelected.has(courseId)) {
      newSelected.delete(courseId)
    } else {
      newSelected.add(courseId)
    }
    setSelectedCourses(newSelected)
  }

  const handleBulkDelete = async () => {
    if (selectedCourses.size === 0) return
    
    setBulkActionLoading(true)
    
    try {
      // Single request to bulk delete
      await deleteCoursesBulk(Array.from(selectedCourses))
      
      showNotification(
        'Berhasil!', 
        `${selectedCourses.size} course berhasil dihapus!`, 
        'success'
      )
      
      setSelectedCourses(new Set())
      fetchCourses()
    } catch (err) {
      showNotification('Gagal!', `Gagal menghapus ${selectedCourses.size} course: ${err.message}`, 'error')
    } finally {
      setBulkActionLoading(false)
    }
  }

  const handleBulkPublish = async (isPublished = true) => {
    if (selectedCourses.size === 0) return
    
    setBulkActionLoading(true)
    
    try {
      const ids = Array.from(selectedCourses)
      if (isPublished) {
        await bulkPublishCourses(ids)
      } else {
        await bulkUnpublishCourses(ids)
      }
      
      const action = isPublished ? 'dipublish' : 'di-unpublish'
      showNotification(
        'Berhasil!', 
        `${selectedCourses.size} course berhasil ${action}!`, 
        'success'
      )
      
      setSelectedCourses(new Set())
      fetchCourses()
    } catch (err) {
      const action = isPublished ? 'publish' : 'unpublish'
      showNotification('Gagal!', `Gagal ${action} ${selectedCourses.size} course: ${err.message}`, 'error')
    } finally {
      setBulkActionLoading(false)
    }
  }

  const clearSelection = () => {
    setSelectedCourses(new Set())
  }

  // Clear selection when page or filters change
  useEffect(() => {
    setSelectedCourses(new Set())
  }, [page, filterCategory, filterStatus, search])

  // Create fallback images as data URIs to avoid network errors
  const defaultImagePlaceholder =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(`
    <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" fill="#f3f4f6"/>
      <text x="20" y="25" text-anchor="middle" fill="#9ca3af" font-family="Arial" font-size="12">IMG</text>
    </svg>
  `)

  const errorImagePlaceholder =
    'data:image/svg+xml;charset=UTF-8,' +
    encodeURIComponent(`
    <svg width="40" height="40" xmlns="http://www.w3.org/2000/svg">
      <rect width="40" height="40" fill="#fecaca"/>
      <text x="20" y="25" text-anchor="middle" fill="#dc2626" font-family="Arial" font-size="12">ERR</text>
    </svg>
  `)

  // Helper for calculating discounted price
  const calculateDiscountedPrice = (price, discount) => {
    if (!price || !discount || Number(discount) <= 0) return null
    const numericPrice = Number(price)
    const numericDiscount = Number(discount)
    return numericPrice - (numericPrice * numericDiscount) / 100
  }

  // Helper for image URL (from BE: course.thumbnail)
  const getImageUrl = (url) => {
    // Handle all possible null/undefined/empty cases
    if (
      !url ||
      url === null ||
      url === undefined ||
      typeof url !== 'string' ||
      url.trim() === '' ||
      url === 'null' ||
      url === 'undefined'
    ) {
      return defaultImagePlaceholder
    }

    // If it's already a full URL, return as is
    if (url.startsWith('http')) {
      return url
    }

    // If it's a data URL (base64), return as is
    if (url.startsWith('data:')) {
      return url
    }

    // Otherwise, construct the full URL with storage path
    const fullUrl = `${BASE_URL}/storage/${url}`
    return fullUrl
  }

  // Helper to get thumbnail with localStorage fallback
  const getCourseThumbnail = (course) => {
    if (!course?.id) return course?.thumbnail || null
    
    try {
      // Check localStorage for updated thumbnail
      const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
      if (savedData) {
        const parsedData = JSON.parse(savedData)
        if (parsedData.thumbnailPreview) {
          return parsedData.thumbnailPreview
        }
      }
    } catch {
      // Error reading thumbnail from localStorage
    }
    
    // Fallback to course.thumbnail
    return course?.thumbnail || null
  }

  // Helper to get course data with localStorage fallback
  const getCourseData = (course) => {
    if (!course?.id) return course
    
    try {
      // Check localStorage for updated data
      const savedData = localStorage.getItem(`landingPageForm_${course.id}_saved`)
      if (savedData) {
        const parsedData = JSON.parse(savedData)
        // Using updated data from localStorage for course
        
        return {
          ...course,
          title: parsedData.title || course.title,
          description: parsedData.description || course.description,
          language: parsedData.language || course.language,
          level: parsedData.level || course.level,
          category: parsedData.category || course.category,
          sub_category: parsedData.subcategory || course.sub_category,
          topic: parsedData.topic || course.topic,
          thumbnail: parsedData.thumbnailPreview || course.thumbnail
        }
      }
    } catch {
      // Error reading course data from localStorage
    }
    
    // Fallback to original course data
    return course
  }

  // State untuk mobile search dan action dropdown
  const [actionDropdown, setActionDropdown] = useState(null)

  // Fetch profile data
  const fetchProfile = async () => {
    try {
      const data = await getMe()
      // Ambil data dari response sesuai struktur API
      const userData = data.data || data
      setProfileData(userData)
    } catch {
      // Error fetching user data
    }
  }

  // Helper function untuk mengecek kelengkapan profile mentor
  const isProfileComplete = () => {
    if (!profileData) return false

    const userRole = localStorage.getItem('role') || 'participant'

    // Admin tidak perlu validasi profile
    if (userRole === 'admin') return true

    // Mentor perlu validasi profile
    if (userRole === 'mentor') {
      const requiredFields = [
        'name',
        'email',
        'phone_number',
        'address',
        'affiliate', // Menggunakan affiliate sebagai pengganti organization
      ]

      // Checking profile completion for mentor

      const result = requiredFields.every((field) => {
        const value = profileData[field]
        const isValid =
          value && value.trim() !== '' && value !== null && value !== undefined
        return isValid
      })

      return result
    }

    return true // Default untuk role lain
  }

  // Helper function untuk menghitung persentase kelengkapan profile
  const getProfileCompletionPercentage = () => {
    if (!profileData) return 0

    const userRole = localStorage.getItem('role') || 'participant'

    // Admin tidak perlu validasi profile
    if (userRole === 'admin') return 100

    // Mentor perlu validasi profile
    if (userRole === 'mentor') {
      const requiredFields = [
        'name',
        'email',
        'phone_number',
        'address',
        'affiliate', // Menggunakan affiliate sebagai pengganti organization
      ]

      const completedFields = requiredFields.filter((field) => {
        const value = profileData[field]
        return (
          value && value.trim() !== '' && value !== null && value !== undefined
        )
      }).length

      return Math.round((completedFields / requiredFields.length) * 100)
    }

    return 100 // Default untuk role lain
  }

  // Close action dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (actionDropdown && !event.target.closest('[data-action-dropdown="true"]')) {
  setActionDropdown(null)
}

    }

    document.addEventListener('click', handleClickOutside)

    return () => {
      document.removeEventListener('click', handleClickOutside)

    }
  }, [actionDropdown])

  if (error && courses.length === 0) {
    return (
      <React.Fragment>
  {/* ToastContainer removed: not imported */}
        <div className="flex flex-col items-center justify-center h-96">
          <p className="text-red-600 text-lg font-bold mb-4">
            Gagal memuat data courses.
          </p>
          <button
            onClick={fetchCourses}
            className="bg-pink-600 text-white px-4 py-2 rounded hover:bg-pink-700 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </React.Fragment>
    )
  }

  return (
    <>
      <style>{htmlContentStyles}</style>
  {/* ToastContainer removed: not imported */}
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="flex-1 p-4 sm:p-6 lg:p-8">
            {/* Header Section with Stats Cards - Mobile Optimized */}
            <div className="mb-6 sm:mb-8">
              <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                {/* Header - Mobile Responsive */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 gap-4">
                  <div className="flex-1 min-w-0">
                    <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                      Kursus
                    </h1>
                    <p className="text-xs sm:text-sm text-gray-600 mt-1">
                      Kelola course Anda dengan mudah dan efisien
                    </p>
                  </div>

                  {/* Action Button - Mobile Responsive */}
                  <div className="flex-shrink-0">
                    {!(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                      <button
                        className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 sm:py-2 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium cursor-pointer"
                        onClick={() => {
                          if (isProfileComplete()) {
                            navigate('/dashboard/courses/add')
                          } else {
                            // Tampilkan notification modal untuk melengkapi profile
                            showNotification(
                              'Profile Belum Lengkap',
                              `Untuk dapat menambahkan course, mohon lengkapi data profile Anda terlebih dahulu. Progress: ${getProfileCompletionPercentage()}%`,
                              'warning'
                            )
                            // Redirect ke halaman profile setelah 3 detik
                            setTimeout(() => {
                              navigate('/profile')
                            }, 3000)
                          }
                        }}
                      >
                        <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                        </svg>
                        <span className="hidden xs:inline">Tambah Kursus</span>
                        <span className="xs:hidden">Tambah</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Search Bar - Mobile Optimized */}
                <div className="mb-4 sm:mb-6">
                  <div className="relative">
                    <input
                      type="text"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search courses..."
                      className="w-full pl-8 sm:pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm bg-white"
                    />
                    <FaSearch className="absolute left-2.5 sm:left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </div>
                </div>

                {/* Stats Cards - Mobile Grid Layout */}
                {loading ? (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 animate-pulse">
                    {[...Array(4)].map((_, idx) => (
                      <div
                        key={idx}
                        className="bg-gray-50 rounded-md p-3 sm:p-6 border border-gray-200 text-center"
                      >
                        <div className="h-6 sm:h-8 w-8 sm:w-12 bg-gray-300 rounded mx-auto mb-1 sm:mb-2"></div>
                        <div className="h-3 sm:h-4 w-16 sm:w-24 bg-gray-200 rounded mx-auto"></div>
                      </div>
                    ))}
                  </div>
                ) : !error && courses.length > 0 && (
                  <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                    {/* Total Kursus */}
                    <div className="bg-gray-50 rounded-md p-3 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-lg sm:text-2xl font-bold text-gray-900">
                          {courses.length}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          Total Kursus
                        </div>
                      </div>
                    </div>

                    {/* Published */}
                    <div className="bg-gray-50 rounded-md p-3 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-lg sm:text-2xl font-bold text-gray-900">
                          {courses.filter((c) => c.is_published).length}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          Published
                        </div>
                      </div>
                    </div>

                    {/* Drafts */}
                    <div className="bg-gray-50 rounded-md p-3 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-lg sm:text-2xl font-bold text-gray-900">
                          {courses.filter((c) => !c.is_published).length}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          Drafts
                        </div>
                      </div>
                    </div>

                    {/* Total Students */}
                    <div className="bg-gray-50 rounded-md p-3 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-lg sm:text-2xl font-bold text-gray-900">
                          {courses.reduce(
                            (sum, c) => sum + (c.students_count && c.students_count > 0 ? c.students_count : 0),
                            0,
                          )}
                        </div>
                        <div className="text-xs sm:text-sm text-gray-600">
                          Total Students
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Success/Error Messages - Remove these since we use modals now */}


            {/* Empty State */}
            {!loading && !error && filteredBySearch.length === 0 && (
              <div className="flex flex-col items-center justify-center py-16 px-4">
                {/* Empty State Illustration */}
                <div className="mb-8">
                  <div className="w-32 h-32 mx-auto bg-gradient-to-br from-pink-100 to-purple-100 rounded-md flex items-center justify-center">
                    <svg 
                      className="w-16 h-16 text-pink-500" 
                      fill="none" 
                      stroke="currentColor" 
                      viewBox="0 0 24 24"
                    >
                      <path 
                        strokeLinecap="round" 
                        strokeLinejoin="round" 
                        strokeWidth={2} 
                        d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" 
                      />
                    </svg>
                  </div>
                </div>

                {/* Empty State Content */}
                <div className="text-center max-w-md">
                  <h3 className="text-2xl font-bold text-gray-900 mb-3">
                    {search || filterCategory || filterStatus
                      ? 'Tidak ada course yang ditemukan'
                      : 'Belum ada course'}
                  </h3>
                  
                  <p className="text-gray-600 mb-8 leading-relaxed">
                    {search || filterCategory || filterStatus
                      ? 'Coba sesuaikan kriteria pencarian atau filter Anda. Atau buat course baru yang sesuai dengan kebutuhan.'
                      : 'Mulai perjalanan mengajar Anda dengan membuat course pertama. Buat konten berkualitas dan bagikan pengetahuan Anda dengan siswa.'}
                  </p>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-3 justify-center">
                    {(search || filterCategory || filterStatus) && (
                      <button
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-md font-semibold transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer"
                        onClick={() => {
                          setSearch('')
                          setFilterCategory('')
                          setFilterStatus('')
                        }}
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        Reset Filter
                      </button>
                    )}
                    
                    <button
                      className="bg-pink-500 hover:bg-pink-600 text-white px-8 py-3 rounded-md font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 flex items-center justify-center gap-2 cursor-pointer"
                      onClick={() => {
                        if (isProfileComplete()) {
                          navigate('/dashboard/courses/add')
                        } else {
                          showNotification(
                            'Profile Belum Lengkap',
                            `Untuk dapat menambahkan course, mohon lengkapi data profile Anda terlebih dahulu. Progress: ${getProfileCompletionPercentage()}%`,
                            'warning'
                          )
                            setTimeout(() => {
                            navigate('/profile')
                          }, 3000)
                        }
                      }}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                      </svg>
                      Buat Course Pertama
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Main Content */}
            {loading ? (
              <div className="space-y-6">
                {/* Loading Table */}
                <div className="overflow-x-auto">
                  <table className="min-w-full border border-pink-100 rounded-md bg-white shadow-sm">
                    <thead>
                      <tr className="bg-white text-gray-900 border-b border-gray-200">
                        <th className="py-4 px-2 sm:px-4 text-center w-12">
                          <div className="h-4 w-4 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center min-w-[200px]">
                          <div className="h-4 w-16 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center hidden sm:table-cell w-32">
                          <div className="h-4 w-20 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center hidden lg:table-cell w-20">
                          <div className="h-4 w-16 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center hidden xl:table-cell w-24">
                          <div className="h-4 w-16 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center hidden xl:table-cell w-20">
                          <div className="h-4 w-12 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center w-20">
                          <div className="h-4 w-16 bg-gray-300 rounded mx-auto"></div>
                        </th>
                        <th className="py-4 px-2 sm:px-4 text-center w-24">
                          <div className="h-4 w-12 bg-gray-300 rounded mx-auto"></div>
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...Array(5)].map((_, idx) => (
                        <tr key={idx} className="border-b border-gray-100">
                          <td className="py-6 px-2 sm:px-4 text-center">
                            <div className="h-4 w-4 bg-gray-200 rounded mx-auto"></div>
                          </td>
                          <td className="py-6 px-2 sm:px-4">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div className="w-8 h-8 sm:w-12 sm:h-12 bg-gray-200 rounded-md flex-shrink-0"></div>
                              <div className="min-w-0 flex-1">
                                <div className="h-4 w-24 sm:w-32 bg-gray-300 rounded mb-1"></div>
                                <div className="h-3 w-16 sm:w-24 bg-gray-200 rounded"></div>
                              </div>
                            </div>
                          </td>
                          <td className="py-6 px-2 sm:px-4 hidden sm:table-cell">
                            <div className="h-4 w-20 bg-gray-200 rounded"></div>
                          </td>
                          <td className="py-6 px-2 sm:px-4 hidden lg:table-cell text-center">
                            <div className="h-4 w-8 bg-gray-200 rounded mx-auto"></div>
                          </td>
                          <td className="py-6 px-2 sm:px-4 hidden xl:table-cell text-center">
                            <div className="h-4 w-16 bg-gray-200 rounded mx-auto"></div>
                          </td>
                          <td className="py-6 px-2 sm:px-4 hidden xl:table-cell text-center">
                            <div className="h-4 w-12 bg-gray-200 rounded mx-auto"></div>
                          </td>
                          <td className="py-6 px-2 sm:px-4 text-center">
                            <div className="h-6 w-16 bg-gray-200 rounded mx-auto"></div>
                          </td>
                          <td className="py-6 px-2 sm:px-4">
                            <div className="flex items-center gap-1 justify-center">
                              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-gray-200 rounded"></div>
                              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-gray-200 rounded"></div>
                              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-gray-200 rounded"></div>
                              <div className="h-6 w-6 sm:h-8 sm:w-8 bg-gray-200 rounded"></div>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : !error && filteredBySearch.length > 0 ? (
              <>

                {/* Bulk Actions Bar - Mobile Optimized */}
                {selectedCourses.size > 0 && (
                  <div className="bg-pink-50 border border-pink-200 rounded-md p-3 sm:p-4 mb-4 sm:mb-6 shadow-sm">
                    <div className="flex flex-col gap-3 sm:gap-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={selectedCourses.size === filteredBySearch.length}
                            onChange={handleSelectAll}
                            className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500 focus:ring-2"
                          />
                          <span className="text-xs sm:text-sm font-medium text-gray-700">
                            {selectedCourses.size} course dipilih
                          </span>
                        </div>
                        <button
                          onClick={clearSelection}
                          className="text-xs text-gray-500 hover:text-gray-700 underline cursor-pointer"
                        >
                          Batal pilih
                        </button>
                      </div>
                      
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        <button
                          onClick={() => showConfirmation('bulk-publish', getSelectedSummary())}
                          disabled={bulkActionLoading}
                          className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 bg-green-600 text-white text-xs sm:text-sm font-medium rounded-md hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <FaCheck className="w-3 h-3" />
                          <span className="hidden sm:inline">Publish</span>
                          <span className="sm:hidden">Publish</span>
                          <span className="text-xs">({selectedCourses.size})</span>
                        </button>
                        
                        <button
                          onClick={() => showConfirmation('bulk-unpublish', getSelectedSummary())}
                          disabled={bulkActionLoading}
                          className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 bg-orange-600 text-white text-xs sm:text-sm font-medium rounded-md hover:bg-orange-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <FaTimes className="w-3 h-3" />
                          <span className="hidden sm:inline">Unpublish</span>
                          <span className="sm:hidden">Unpublish</span>
                          <span className="text-xs">({selectedCourses.size})</span>
                        </button>
                        
                        <button
                          onClick={() => showConfirmation('bulk-delete', getSelectedSummary())}
                          disabled={bulkActionLoading}
                          className="flex items-center justify-center gap-1 sm:gap-2 px-2 sm:px-3 py-2 bg-red-600 text-white text-xs sm:text-sm font-medium rounded-md hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                        >
                          <FaTrash className="w-3 h-3" />
                          <span className="hidden sm:inline">Delete</span>
                          <span className="sm:hidden">Delete</span>
                          <span className="text-xs">({selectedCourses.size})</span>
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* Mobile Card View / Desktop Table View */}
                <div className="w-full">
                  {/* Mobile Card View */}
                  <div className="block lg:hidden space-y-3">
                    {paginatedCourses.map((course) => {
                      if (!course || !course.id) return null

                      // Get updated course data from localStorage
                      const updatedCourse = getCourseData(course)

                      return (
                        <div
                          key={course.id}
                          className="bg-white border border-gray-200 rounded-md p-4 shadow-sm hover:shadow-md transition-shadow"
                        >
                          {/* Card Header */}
                          <div className="flex items-start gap-3 mb-3">
                            <input
                              type="checkbox"
                              checked={selectedCourses.has(course.id)}
                              onChange={() => handleSelectCourse(course.id)}
                              className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500 focus:ring-2 mt-1"
                            />
                            <img
                              key={`${course.id}-${thumbnailRefreshKey}`}
                              src={getImageUrl(getCourseThumbnail(course))}
                              alt={updatedCourse.title || 'Course thumbnail'}
                              className="w-12 h-12 object-cover rounded-md border-2 border-gray-200 shadow-sm flex-shrink-0"
                              onError={(e) => {
                                e.target.src = errorImagePlaceholder
                              }}
                            />
                            <div className="flex-1 min-w-0">
                              <h3 className="font-semibold text-gray-900 text-sm leading-tight mb-1 line-clamp-2">
                                {updatedCourse.title || 'Untitled Course'}
                              </h3>
                              <div className="flex items-center gap-2 text-xs text-gray-500">
                                <span className="bg-gray-100 px-2 py-0.5 rounded-md">
                                  {updatedCourse.category || '-'}
                                </span>
                                {course.is_published ? (
                                  <span className="inline-flex items-center text-green-700 bg-green-100 px-2 py-0.5 rounded-md">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    Published
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center text-yellow-700 bg-yellow-100 px-2 py-0.5 rounded-md">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                    </svg>
                                    Draft
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          {/* Card Content */}
                          <div className="grid grid-cols-2 gap-3 mb-3 text-xs">
                            <div>
                              <span className="text-gray-500">Siswa:</span>
                              <span className="ml-1 font-medium text-gray-900">
                                {course.students_count && course.students_count > 0 ? course.students_count : '0'}
                              </span>
                            </div>
                            <div>
                              <span className="text-gray-500">Harga:</span>
                              <span className="ml-1 font-medium text-gray-900">
                                {course.price && Number(course.price) > 0 && !isNaN(Number(course.price)) ? (
                                  (() => {
                                    const originalPrice = course.original_price || course.price
                                    const discountedPrice = calculateDiscountedPrice(originalPrice, course.discount)
                                    if (discountedPrice && Number(course.discount) > 0) {
                                      return `Rp ${discountedPrice.toLocaleString('id-ID')}`
                                    } else {
                                      return `Rp ${Number(originalPrice).toLocaleString('id-ID')}`
                                    }
                                  })()
                                ) : (
                                  'FREE'
                                )}
                              </span>
                            </div>
                            {(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                              <div className="col-span-2">
                                <span className="text-gray-500">Instruktur:</span>
                                <span className="ml-1 font-medium text-gray-900">
                                  {course.created_by || '-'}
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Card Actions */}
                          <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleView(course)}
                                disabled={publishLoading === course.id || deleteLoading === course.id}
                                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                title="Lihat Detail"
                              >
                                <FaEye className="w-4 h-4" />
                              </button>

                              {!(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                                <button
                                  onClick={() => handleEdit(course)}
                                  disabled={publishLoading === course.id || deleteLoading === course.id}
                                  className="p-2 text-pink-500 hover:text-pink-700 hover:bg-pink-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                  title="Edit Course"
                                >
                                  <FaEdit className="w-4 h-4" />
                                </button>
                              )}

                              {course.is_published ? (
                                <button
                                  onClick={() => showConfirmation('unpublish', course)}
                                  disabled={publishLoading === course.id || deleteLoading === course.id}
                                  className="p-2 text-orange-500 hover:text-orange-700 hover:bg-orange-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                  title="Unpublish Course"
                                >
                                  <FaTimes className="w-4 h-4" />
                                </button>
                              ) : (
                                <button
                                  onClick={() => showConfirmation('publish', course)}
                                  disabled={publishLoading === course.id || deleteLoading === course.id}
                                  className="p-2 text-green-500 hover:text-green-700 hover:bg-green-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                  title="Publish Course"
                                >
                                  <FaCheck className="w-4 h-4" />
                                </button>
                              )}

                              <button
                                onClick={() => showConfirmation('delete', course)}
                                disabled={deleteLoading === course.id || publishLoading === course.id}
                                className="p-2 text-red-500 hover:text-red-700 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50 cursor-pointer"
                                title="Hapus Course"
                              >
                                <FaTrash className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      )
                    })}
                  </div>

                  {/* Desktop Table View */}
                  <div className="hidden lg:block">
                    <table className="w-full border border-pink-100 rounded-md bg-white shadow-sm">
                      <thead>
                        <tr className="bg-white text-gray-900 border-b border-gray-200">
                          <th className="py-4 px-4 text-center">
                            <input
                              type="checkbox"
                              checked={selectedCourses.size === filteredBySearch.length && filteredBySearch.length > 0}
                              onChange={handleSelectAll}
                              className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500 focus:ring-2"
                            />
                          </th>
                          <th
                            className="py-4 px-8 text-center cursor-pointer text-xs sm:text-sm font-semibold hover:bg-gray-50 transition-colors"
                            onClick={() => {
                              setSortBy('title')
                            }}
                          >
                            <div className="flex items-center justify-center gap-2">
                              <span>KURSUS</span>
                              {sortBy === 'title' ? (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                          </th>
                          <th className="py-4 px-8 text-center text-xs sm:text-sm font-semibold">
                            KATEGORI
                          </th>
                          {(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                            <th className="py-4 px-8 text-center text-xs sm:text-sm font-semibold">
                              INSTRUKTUR
                            </th>
                          )}
                          <th className="py-4 px-8 text-center text-xs sm:text-sm font-semibold">
                            SISWA
                          </th>
                          <th 
                            className="py-4 px-8 text-center cursor-pointer text-xs sm:text-sm font-semibold hover:bg-gray-50 transition-colors"
                            onClick={() => {
                              setSortBy('price')
                            }}
                          >
                            <div className="flex items-center justify-center gap-2">
                              <span>HARGA</span>
                              {sortBy === 'price' ? (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                          </th>
                          <th className="py-4 px-8 text-center text-xs sm:text-sm font-semibold">
                            DISKON
                          </th>
                          <th
                            className="py-4 px-8 text-center cursor-pointer text-xs sm:text-sm font-semibold hover:bg-gray-50 transition-colors"
                            onClick={() => {
                              setSortBy('status')
                            }}
                          >
                            <div className="flex items-center justify-center gap-2">
                              <span>STATUS</span>
                              {sortBy === 'status' ? (
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M14.707 12.707a1 1 0 01-1.414 0L10 9.414l-3.293 3.293a1 1 0 01-1.414-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 010 1.414z" clipRule="evenodd" />
                                </svg>
                              ) : (
                                <svg className="w-4 h-4 opacity-50" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                </svg>
                              )}
                            </div>
                          </th>
                          <th className="py-4 px-8 text-center text-xs sm:text-sm font-semibold">
                            AKSI
                          </th>
                        </tr>
                      </thead>
                      <tbody>
                        {paginatedCourses.map((course) => {
                          if (!course || !course.id) return null

                          // Get updated course data from localStorage
                          const updatedCourse = getCourseData(course)

                          return (
                            <tr
                              key={course.id}
                              className="border-b border-gray-100 hover:bg-pink-50 transition-colors duration-200"
                            >
                              <td className="py-6 px-4 text-center">
                                <input
                                  type="checkbox"
                                  checked={selectedCourses.has(course.id)}
                                  onChange={() => handleSelectCourse(course.id)}
                                  className="w-4 h-4 text-pink-600 bg-gray-100 border-gray-300 rounded focus:ring-pink-500 focus:ring-2"
                                />
                              </td>
                              <td className="py-6 px-8">
                                <div className="flex items-center gap-3">
                                  <div className="relative">
                                    <img
                                      key={`${course.id}-${thumbnailRefreshKey}`}
                                      src={getImageUrl(getCourseThumbnail(course))}
                                      alt={updatedCourse.title || 'Course thumbnail'}
                                      className="w-10 h-10 sm:w-12 sm:h-12 object-cover rounded-md border-2 border-gray-200 shadow-sm"
                                      onError={(e) => {
                                        e.target.src = errorImagePlaceholder
                                      }}
                                    />
                                  </div>
                                  <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-gray-900 leading-tight text-sm line-clamp-1 mb-1">
                                      {updatedCourse.title || 'Untitled Course'}
                                    </div>
                                    <div className="text-xs text-gray-500 hidden sm:block line-clamp-1 min-h-[16px] leading-4">
                                      <div 
                                        className="line-clamp-1 block overflow-hidden text-ellipsis" 
                                        style={{display:'-webkit-box',WebkitLineClamp:1,WebkitBoxOrient:'vertical'}}
                                        dangerouslySetInnerHTML={{ 
                                          __html: updatedCourse.description ? updatedCourse.description.substring(0, 100) + '...' : '-'
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              </td>
                              <td className="py-6 px-8 text-gray-700 text-xs sm:text-sm">
                                <span className="text-xs font-medium text-gray-800">
                                  {updatedCourse.category || '-'}
                                </span>
                              </td>
                              {(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                                <td className="py-6 px-8 text-gray-700 text-xs sm:text-sm">
                                  <span className="line-clamp-1 text-xs font-medium text-gray-600">
                                    {course.created_by || '-'}
                                  </span>
                                </td>
                              )}
                              <td className="py-6 px-8 text-gray-700 text-xs sm:text-sm text-center">
                                <div className="flex items-center justify-center">
                                  <span className="text-xs font-medium text-gray-800">
                                    {course.students_count && course.students_count > 0 ? course.students_count : '0'}
                                  </span>
                                </div>
                              </td>
                              <td className="py-6 px-8 text-gray-700 text-xs sm:text-sm text-center">
                                {course.price && Number(course.price) > 0 && !isNaN(Number(course.price)) ? (
                                  <div className="text-center">
                                    {(() => {
                                      const originalPrice = course.original_price || course.price
                                      const discountedPrice = calculateDiscountedPrice(originalPrice, course.discount)
                                      if (discountedPrice && Number(course.discount) > 0) {
                                        return (
                                          <div className="space-y-1">
                                            <div className="font-bold text-green-600 text-sm whitespace-nowrap">
                                              Rp {discountedPrice.toLocaleString('id-ID')}
                                            </div>
                                            <div className="text-xs text-gray-500 line-through decoration-1 whitespace-nowrap">
                                              Rp {Number(originalPrice).toLocaleString('id-ID')}
                                            </div>
                                          </div>
                                        )
                                      } else {
                                        return (
                                          <div className="font-bold text-green-600 text-sm whitespace-nowrap">
                                            Rp {Number(originalPrice).toLocaleString('id-ID')}
                                          </div>
                                        )
                                      }
                                    })()}
                                  </div>
                                ) : (
                                  <span className="text-xs font-bold text-green-700">
                                    FREE
                                  </span>
                                )}
                              </td>
                              <td className="py-6 px-8 text-gray-700 text-xs sm:text-sm text-center">
                                {Number(course.discount) > 0 ? (
                                  <span className="text-xs font-bold text-orange-700">
                                    {course.discount}% OFF
                                  </span>
                                ) : (
                                  <span className="text-gray-400 text-xs">-</span>
                                )}
                              </td>
                              <td className="py-6 px-8 text-center">
                                {course.is_published ? (
                                  <span className="inline-flex items-center text-xs font-bold text-green-700">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                                    </svg>
                                    PUBLISHED
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center text-xs font-bold text-yellow-700">
                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clipRule="evenodd" />
                                    </svg>
                                    DRAFT
                                  </span>
                                )}
                              </td>
                              <td className="py-6 px-8">
                                <div className="flex items-center gap-1 justify-center">
                                  <button
                                    onClick={() => handleView(course)}
                                    disabled={publishLoading === course.id || deleteLoading === course.id}
                                    className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-50 rounded transition-colors disabled:opacity-50"
                                    title="Lihat Detail"
                                  >
                                    <FaEye className="w-3.5 h-3.5" />
                                  </button>

                                  {!(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                                    <button
                                      onClick={() => handleEdit(course)}
                                      disabled={publishLoading === course.id || deleteLoading === course.id}
                                      className="p-1.5 text-pink-500 hover:text-pink-700 hover:bg-pink-50 rounded transition-colors disabled:opacity-50"
                                      title="Edit Course"
                                    >
                                      <FaEdit className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  {course.is_published ? (
                                    <button
                                      onClick={() => showConfirmation('unpublish', course)}
                                      disabled={publishLoading === course.id || deleteLoading === course.id}
                                      className="p-1.5 text-orange-500 hover:text-orange-700 hover:bg-orange-50 rounded transition-colors disabled:opacity-50"
                                      title="Unpublish Course"
                                    >
                                      <FaTimes className="w-3.5 h-3.5" />
                                    </button>
                                  ) : (
                                    <button
                                      onClick={() => showConfirmation('publish', course)}
                                      disabled={publishLoading === course.id || deleteLoading === course.id}
                                      className="p-1.5 text-green-500 hover:text-green-700 hover:bg-green-50 rounded transition-colors disabled:opacity-50"
                                      title="Publish Course"
                                    >
                                      <FaCheck className="w-3.5 h-3.5" />
                                    </button>
                                  )}

                                  <button
                                    onClick={() => showConfirmation('delete', course)}
                                    disabled={deleteLoading === course.id || publishLoading === course.id}
                                    className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded transition-colors disabled:opacity-50"
                                    title="Hapus Course"
                                  >
                                    <FaTrash className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          )
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>


                {/* Pagination Controls */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6 px-2">
                  {/* Page Info */}
                  <div className="text-sm text-gray-600">
                    Showing <span className="font-semibold">{(page - 1) * pageSize + 1}</span> to{' '}
                    <span className="font-semibold">{Math.min(page * pageSize, filteredBySearch.length)}</span> of{' '}
                    <span className="font-semibold">{filteredBySearch.length}</span> courses
                  </div>

                  {/* Pagination Navigation */}
                  <div className="flex items-center gap-1">
                    {/* First Page Button */}
                    <button
                      className="p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-500"
                      onClick={() => setPage(1)}
                      disabled={page === 1}
                      title="First Page"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 19l-7-7 7-7m8 14l-7-7 7-7" />
                      </svg>
                    </button>

                    {/* Previous Button */}
                    <button
                      className="p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-500"
                      onClick={() => setPage((p) => Math.max(1, p - 1))}
                      disabled={page === 1}
                      title="Previous Page"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                      </svg>
                    </button>

                    {/* Page Numbers */}
                    <div className="flex items-center gap-1">
                      {(() => {
                        const pages = [];
                        const maxVisiblePages = 5;
                        
                        if (totalPages <= maxVisiblePages) {
                          // Show all pages if total is small
                          for (let i = 1; i <= totalPages; i++) {
                            pages.push(i);
                          }
                        } else {
                          // Show smart pagination with ellipsis
                          if (page <= 3) {
                            // Near start: show 1, 2, 3, ..., last
                            for (let i = 1; i <= 3; i++) {
                              pages.push(i);
                            }
                            pages.push('...');
                            pages.push(totalPages);
                          } else if (page >= totalPages - 2) {
                            // Near end: show 1, ..., last-2, last-1, last
                            pages.push(1);
                            pages.push('...');
                            for (let i = totalPages - 2; i <= totalPages; i++) {
                              pages.push(i);
                            }
                          } else {
                            // Middle: show 1, ..., current-1, current, current+1, ..., last
                            pages.push(1);
                            pages.push('...');
                            for (let i = page - 1; i <= page + 1; i++) {
                              pages.push(i);
                            }
                            pages.push('...');
                            pages.push(totalPages);
                          }
                        }

                        return pages.map((pageNum, index) => (
                          <React.Fragment key={index}>
                            {pageNum === '...' ? (
                              <span className="px-3 py-2 text-gray-400">...</span>
                            ) : (
                              <button
                                className={`px-3 py-2 text-sm font-medium rounded-md transition-all duration-200 ${
                                  page === pageNum
                                    ? 'bg-pink-600 text-white shadow-lg'
                                    : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
                                }`}
                                onClick={() => setPage(pageNum)}
                              >
                                {pageNum}
                              </button>
                            )}
                          </React.Fragment>
                        ));
                      })()}
                    </div>

                    {/* Next Button */}
                    <button
                      className="p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-500"
                      onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      disabled={page === totalPages}
                      title="Next Page"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </button>

                    {/* Last Page Button */}
                    <button
                      className="p-2 text-gray-500 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:text-gray-500"
                      onClick={() => setPage(totalPages)}
                      disabled={page === totalPages}
                      title="Last Page"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 5l7 7-7 7" />
                      </svg>
                    </button>
                  </div>

                  {/* Page Size Selector */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <span>Show:</span>
                    <select
                      value={pageSize}
                      onChange={(e) => {
                        setPageSize(Number(e.target.value));
                        setPage(1);
                      }}
                      className="px-2 py-1 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
                    >
                      <option value={6}>6</option>
                      <option value={10}>10</option>
                      <option value={25}>25</option>
                      <option value={50}>50</option>
                    </select>
                    <span>per page</span>
                  </div>
                </div>
              </>
            ) : null}

            {/* View Detail Modal - Mobile Optimized */}
            {showDetailModal && selectedCourse && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 backdrop-blur-sm p-2 sm:p-4">
                <div className="bg-white rounded-md shadow-lg p-3 sm:p-6 w-full max-w-5xl relative max-h-[95vh] overflow-y-auto">
                  <button
                    className="absolute top-2 sm:top-3 right-2 sm:right-4 text-gray-400 hover:text-pink-600 text-xl sm:text-2xl font-bold z-10"
                    onClick={closeDetailModal}
                    title="Close"
                  >
                    ×
                  </button>
                  <h2 className="text-base sm:text-xl font-bold mb-3 sm:mb-4 text-pink-700 pr-8">
                    Detail Course
                  </h2>
                  
                  {/* Course Detail Content - Mobile Optimized */}
                  <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 mb-4 sm:mb-6">
                    <div className="w-20 h-20 sm:w-32 sm:h-32 flex items-center justify-center bg-gray-100 rounded-md overflow-hidden border flex-shrink-0 mx-auto sm:mx-0">
                      <img
                        key={`${selectedCourse?.id}-${thumbnailRefreshKey}`}
                        src={getImageUrl(getCourseThumbnail(selectedCourse))}
                        alt={selectedCourse.title}
                        className="w-full h-full object-cover"
                        onError={e => {
                          e.currentTarget.src =
                            'data:image/svg+xml;charset=UTF-8,%3Csvg width="64" height="64" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="64" height="64" fill="%23f3f4f6"/%3E%3Ctext x="32" y="38" text-anchor="middle" fill="%239ca3af" font-family="Arial" font-size="12"%3EIMG%3C/text%3E%3C/svg%3E'
                        }}
                      />
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="font-semibold text-base sm:text-xl text-gray-900 mb-2 flex flex-col sm:flex-row sm:items-center gap-2 text-center sm:text-left">
                        <span className="break-words">{selectedCourse.title}</span>
                        {selectedCourse.label && (
                          <span className="inline-block bg-blue-100 text-blue-700 px-2 py-0.5 rounded-md text-xs font-bold w-fit mx-auto sm:mx-0">
                            {selectedCourse.label}
                          </span>
                        )}
                      </div>
                      
                      {/* Course Details Grid - Mobile Optimized */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-2 text-xs sm:text-sm">
                        <div className="text-gray-700">
                          <span className="font-semibold">Kategori:</span>{' '}
                          <span className="break-words">{selectedCourse.category}</span>
                        </div>
                        <div className="text-gray-700">
                          <span className="font-semibold">Bahasa:</span>{' '}
                          {selectedCourse.language ? (
                            selectedCourse.language.charAt(0).toUpperCase() + selectedCourse.language.slice(1)
                          ) : '-'}
                        </div>
                        <div className="text-gray-700 flex flex-col sm:flex-row sm:items-center gap-2">
                          <span className="font-semibold">Sub Kategori:</span>
                          {selectedCourse.sub_category && (
                            <span className="inline-block bg-purple-100 text-purple-700 px-2 py-0.5 rounded-md text-xs font-bold w-fit">
                              {selectedCourse.sub_category}
                            </span>
                          )}
                        </div>
                        <div className="text-gray-700">
                          <span className="font-semibold">Level:</span>{' '}
                          {selectedCourse.level ? (
                            selectedCourse.level.charAt(0).toUpperCase() + selectedCourse.level.slice(1)
                          ) : '-'}
                        </div>
                        <div className="text-gray-700">
                          <span className="font-semibold">Instruktur:</span>{' '}
                          <span className="break-words">{selectedCourse.created_by}</span>
                        </div>
                        <div className="text-gray-700">
                          <span className="font-semibold">Siswa:</span>{' '}
                          {selectedCourse.students_count && selectedCourse.students_count > 0 ? selectedCourse.students_count : 'Belum ada siswa'}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Pricing, Rating, Status Section - Mobile Optimized */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-6 mb-4 sm:mb-6 p-3 sm:p-4 bg-gray-50 rounded-md">
                    <div className="text-center">
                      <div className="text-xs sm:text-sm font-semibold text-gray-600 mb-1">Harga</div>
                      <div className="text-sm sm:text-lg">
                        {selectedCourse.price && Number(selectedCourse.price) > 0 && !isNaN(Number(selectedCourse.price)) ? (
                          (() => {
                            const originalPrice = selectedCourse.original_price || selectedCourse.price
                            const discountedPrice = calculateDiscountedPrice(originalPrice, selectedCourse.discount)
                            if (discountedPrice && Number(selectedCourse.discount) > 0) {
                              return (
                                <div>
                                  <div className="text-green-600 font-bold whitespace-nowrap">
                                   Rp {discountedPrice.toLocaleString('id-ID')}
                                 </div>
                                 <div className="text-gray-400 line-through decoration-1 text-xs whitespace-nowrap">
                                   Rp {Number(originalPrice).toLocaleString('id-ID')}
                                 </div>
                                </div>
                              )
                            } else {
                              return <span className="text-green-600 whitespace-nowrap">Rp {Number(originalPrice).toLocaleString('id-ID')}</span>
                            }
                          })()
                        ) : (
                          <span className="text-green-600 font-bold">FREE</span>
                        )}
                     </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs sm:text-sm font-semibold text-gray-600 mb-1">Rating</div>
                      <div className="flex items-center justify-center gap-1 text-sm sm:text-lg">
                        <FaStar className="text-yellow-400 w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="font-semibold">{selectedCourse.rating || '-'}</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        {selectedCourse.total_reviews || 0} ulasan
                      </div>
                    </div>
                    <div className="text-center">
                      <div className="text-xs sm:text-sm font-semibold text-gray-600 mb-1">Status</div>
                      <div className="mb-1">
                        {selectedCourse.is_published ? (
                          <span className="inline-flex items-center gap-1 bg-green-100 text-green-800 px-2 sm:px-3 py-1 rounded-md text-xs font-bold shadow-sm">
                            <FaCheck className="inline-block w-3 h-3" /> PUBLISHED
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 px-2 sm:px-3 py-1 rounded-md text-xs font-bold shadow-sm">
                            <FaClock className="inline-block w-3 h-3" /> DRAFT
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        {Number(selectedCourse.discount) > 0 && (
                          <span className="text-orange-600 font-bold">{selectedCourse.discount}% diskon</span>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description Section - Mobile Optimized */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                    <div>
                      <div className="font-semibold text-gray-700 mb-2 text-sm sm:text-base">Deskripsi</div>
                      <div className="text-gray-600 text-xs sm:text-sm bg-gray-50 p-3 rounded-md max-h-32 overflow-y-auto">
                        <div 
                          className="break-words prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ 
                            __html: selectedCourse.description || 'Tidak ada deskripsi tersedia'
                          }}
                        />
                      </div>
                    </div>
                    <div>
                      {(selectedCourse.requirements?.length > 0 ||
                        selectedCourse.course_objectives?.length > 0) && (
                        <div>
                          {selectedCourse.requirements?.length > 0 && (
                            <div className="mb-3">
                              <div className="font-semibold text-gray-700 mb-1 text-sm sm:text-base">Persyaratan</div>
                              <ul className="list-disc list-inside text-gray-600 text-xs sm:text-sm space-y-1">
                                {selectedCourse.requirements.map((req, idx) => (
                                  <li key={idx} className="break-words">{req}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {selectedCourse.course_objectives?.length > 0 && (
                            <div>
                              <div className="font-semibold text-gray-700 mb-1 text-sm sm:text-base">Tujuan Course</div>
                              <ul className="list-disc list-inside text-gray-600 text-xs sm:text-sm space-y-1">
                                {selectedCourse.course_objectives.map((obj, idx) => (
                                  <li key={idx} className="break-words">{obj}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Edit Button - Mobile Optimized */}
                  {!(localStorage.getItem('role') === 'admin' || sessionStorage.getItem('role') === 'admin') && (
                    <div className="flex justify-center sm:justify-end mt-4 sm:mt-6 pt-4 border-t">
                      <button
                        className="bg-pink-600 hover:bg-pink-700 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-md font-semibold flex items-center gap-2 shadow-sm hover:shadow-md transition-all duration-200 w-full sm:w-auto justify-center text-sm sm:text-base"
                        onClick={() => {
                          closeDetailModal()
                          navigate('/plan-course/intended-learners', {
                            state: { course: selectedCourse },
                          })
                        }}
                      >
                        <FaEdit className="w-3 h-3 sm:w-4 sm:h-4" /> Edit
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Professional Confirmation Modal */}
      <CoursesConfirmationModal
        isOpen={showConfirmModal}
        onClose={closeConfirmModal}
        onConfirm={handleConfirmAction}
        type={confirmModalData.type}
        course={confirmModalData.course}
        loading={publishLoading === confirmModalData.course?.id || deleteLoading === confirmModalData.course?.id || bulkActionLoading}
      />

      {/* Professional Notification Modal */}
      <CoursesNotificationModal
        isOpen={showNotificationModal}
        onClose={closeNotificationModal}
        title={notificationModalData.title}
        message={notificationModalData.message}
        type={notificationModalData.type}
        course={notificationModalData.course}
        autoClose={true}
        duration={1500}
      />
    </>
  )
}

export default CoursesDashboard