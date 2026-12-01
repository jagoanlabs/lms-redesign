import React, { useEffect, useState, useCallback, useMemo } from 'react'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import CardCourseStudent from '../../../components/CardCourseStudent'
import { useSidebar } from '../../../hooks/useSidebar'
import { getAllCourses, getCourseById, getCourseRecommendations } from '../../../utils/api/courses'
import { getCourseCategories } from '../../../utils/api/courses/categoryCourseApi'
import { getAllEnrollments, createEnrollment } from '../../../utils/api/courses'
import { useNavigate, useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import {
  FiPlay,
  FiClock,
  FiStar,
  FiUsers,
  FiBook,
  FiCheckCircle,
  FiUpload,
  FiX,
  FiSearch,
  FiFilter,
  FiTrendingUp,
  FiAward,
  FiChevronRight,
  FiChevronLeft,
  FiChevronDown,
  FiGrid,
  FiList,
  FiRefreshCw,
  FiBookOpen,
} from 'react-icons/fi'
import { BASE_URL } from '../../../utils/api/config/baseApi'

// Simple Custom CSS
const customStyles = `
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
  .line-clamp-3 {
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
`

const fallbackImg = `data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220"><rect width="400" height="220" fill="%23f8fafc"/><rect x="1" y="1" width="398" height="218" rx="8" fill="%23f1f5f9" stroke="%23cbd5e1" stroke-width="1.5"/><g transform="translate(180, 65)"><rect x="0" y="0" width="40" height="40" rx="10" fill="%23e2e8f0"/><path d="M12 14 H28 M12 20 H28 M12 26 H22" stroke="%2364748b" stroke-width="2.5" stroke-linecap="round"/></g><text x="50%" y="138" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="%2364748b">Tidak Ada Gambar</text></svg>`

const getImageUrl = (url) => {
  if (!url || url === 'null' || url === 'undefined' || typeof url !== 'string' || url.trim() === '') {
    return fallbackImg
  }
  if (url.startsWith('http') || url.startsWith('data:')) return url
  return `${BASE_URL}/storage/${url}`
}

const CourseStudent = () => {
  const { isCollapsed } = useSidebar()
  const [courses, setCourses] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [previewCourse, setPreviewCourse] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [activeTab, setActiveTab] = useState('approved')
  const [viewMode, setViewMode] = useState('grid') // grid or list
  const [showThankYouModal, setShowThankYouModal] = useState(false)
  const [enrolledCourse, setEnrolledCourse] = useState(null)
  const [priceFilter, setPriceFilter] = useState('all') // all, free, paid
  const [recommendations, setRecommendations] = useState([])
  const [recoLoading, setRecoLoading] = useState(false)
  const [recoError, setRecoError] = useState(null)
  const welcomeTimerRef = React.useRef(null)
  const enrollmentsHashRef = React.useRef('')
  const navigate = useNavigate()
  const location = useLocation()

  // Read search query from URL on component mount
  useEffect(() => {
    const urlParams = new URLSearchParams(location.search)
    const searchQuery = urlParams.get('search')
    if (searchQuery) {
      setSearchTerm(decodeURIComponent(searchQuery))
    }
  }, [location.search])

  // Fetch courses & enrollments
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true)
      try {
        const [courseList, enrollList, categoryList] = await Promise.all([
          getAllCourses(),
          getAllEnrollments(),
          getCourseCategories(),
        ])

        setCourses(courseList || [])
        const enrollmentsArray = Array.isArray(enrollList) ? enrollList : []
        setEnrollments(enrollmentsArray)
        setCategories(Array.isArray(categoryList) ? categoryList : [])

        // Sync hash so the first interval poll doesn't duplicate state update
        enrollmentsHashRef.current = enrollmentsArray
          .map(e => `${e.id}:${e.status}`)
          .sort()
          .join(',')
      } catch (err) {
        setError(err.message)
        setCourses([])
        setEnrollments([])
        enrollmentsHashRef.current = ''
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [])

  // Function to fetch enrollments (with dedup to prevent unnecessary re-renders)
  const fetchEnrollments = useCallback(async () => {
    try {
      const enrollList = await getAllEnrollments()
      const enrollmentsArray = Array.isArray(enrollList) ? enrollList : []
      // Build a lightweight hash to compare — only update state when data actually changes
      const newHash = enrollmentsArray.map(e => `${e.id}:${e.status}`).sort().join(',')
      if (newHash !== enrollmentsHashRef.current) {
        enrollmentsHashRef.current = newHash
        setEnrollments(enrollmentsArray)
      }
    } catch {
      // Only update state if we actually had data before (avoid no-op re-renders on repeated errors)
      if (enrollmentsHashRef.current !== '') {
        enrollmentsHashRef.current = ''
        setEnrollments([])
      }
    }
  }, [])

  // Auto-refresh enrollments (30s interval — also listens for payment events)
  useEffect(() => {
    const interval = setInterval(() => {
      fetchEnrollments()
    }, 30000)

    const handlePaymentVerified = () => {
      fetchEnrollments()
    }

    window.addEventListener('paymentVerified', handlePaymentVerified)

    return () => {
      clearInterval(interval)
      window.removeEventListener('paymentVerified', handlePaymentVerified)
    }
  }, [fetchEnrollments])


  // Helper: cek apakah student sudah enroll course
  const getEnrollment = useCallback((courseId) => {
    if (!Array.isArray(enrollments)) return null

    const courseEnrollments = enrollments.filter(
      (e) => e.course_id === courseId,
    )
    if (courseEnrollments.length === 0) return null

    if (courseEnrollments.length > 1) {
      const approved = courseEnrollments.find((e) => e.status === 'approved')
      if (approved) return approved

      const pending = courseEnrollments.find((e) => e.status === 'pending')
      if (pending) return pending

      const rejected = courseEnrollments.find((e) => e.status === 'rejected')
      if (rejected) return rejected
    }

    return courseEnrollments[0]
  }, [enrollments])

  // Ensure enrollment exists only if user belum enroll
  const ensureEnrollmentIfNeeded = React.useCallback(async (courseId) => {
    try {
      const enrollment = getEnrollment(courseId)
      if (!enrollment) {
        const fd = new FormData()
        fd.append('course_id', courseId)
        await createEnrollment(courseId, fd)
        // Optional: refresh enrollments supaya status lokal update
        try { 
          await fetchEnrollments() 
        } catch {
          // Refresh enrollments failed
        }
      }
    } catch {
      // Jika server balas 500 tapi sebenarnya sudah enroll, tetap lanjut
    }
  }, [fetchEnrollments, getEnrollment])

  // If navigated with welcome flag from Detail Course, open the welcome modal
  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const shouldWelcome = params.get('welcome') === '1'
    const targetId = params.get('courseId')
    if (!shouldWelcome || !targetId || !Array.isArray(courses) || courses.length === 0) return

    const selected = courses.find((c) => String(c.id) === String(targetId))
    if (selected) {
      setEnrolledCourse(selected)
      setShowThankYouModal(true)

      // Auto redirect after a short delay, mirroring free enrollment flow
      // Simpan timer agar bisa dibatalkan jika user klik "Mulai Sekarang"
      const t = setTimeout(async () => {
        setShowThankYouModal(false)
        await ensureEnrollmentIfNeeded(selected.id)
        navigate(`/student/course/${selected.id}`)
      }, 3000)
      welcomeTimerRef.current = t

      return () => {
        if (welcomeTimerRef.current) {
          clearTimeout(welcomeTimerRef.current)
          welcomeTimerRef.current = null
        }
      }
    }
  }, [courses, location.search, navigate, ensureEnrollmentIfNeeded])

  // Helper: dapatkan status enrollment
  const getEnrollmentStatus = (courseId) => {
    const enrollment = getEnrollment(courseId)
    return enrollment?.status || 'not_enrolled'
  }

  // Helper: cek apakah course FREE
  const isFreeCourse = (course) => {
    const numericPrice = Number(course?.price)
    return (
      isNaN(numericPrice) ||
      numericPrice === 0 ||
      course?.price === null ||
      course?.price === undefined ||
      course?.price === '' ||
      course?.price === '0'
    )
  }

  // Helper function untuk menampilkan harga course
  const displayCoursePrice = (price) => {
    if (isFreeCourse({ price })) {
      return <span className="text-green-600 font-bold">GRATIS</span>
    }
    return `Rp ${Number(price).toLocaleString('id-ID')}`
  }

  // Helper: dapatkan button style berdasarkan status
  const getButtonStyle = (courseId) => {
    const status = getEnrollmentStatus(courseId)
    const course = courses.find((c) => c.id === courseId)

    switch (status) {
      case 'approved':
        return 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700'
      case 'pending':
        return 'bg-gradient-to-r from-yellow-500 to-amber-600 hover:from-yellow-600 hover:to-amber-700'
      case 'not_enrolled':
        if (course && isFreeCourse(course)) {
          return 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
        }
        return 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700'
      default:
        if (course && isFreeCourse(course)) {
          return 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700'
        }
        return 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700'
    }
  }

  // Search suggestions
  const searchSuggestions = courses
    .filter(
      (course) =>
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase()),
    )
    .slice(0, 5)
    .map((course) => course.title)

  // Filter and sort courses - simplified without category and level filters
  const getFilteredAndSortedCourses = () => {
    let filtered = courses.filter((course) => {
      const matchesSearch =
        course.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        course.description.toLowerCase().includes(searchTerm.toLowerCase())
      
      // Apply price filter
      if (priceFilter === 'free') {
        return matchesSearch && isFreeCourse(course)
      } else if (priceFilter === 'paid') {
        return matchesSearch && !isFreeCourse(course)
      }
      
      return matchesSearch
    })

    return filtered
  }

  const filteredCourses = getFilteredAndSortedCourses()

  // Get tab counts
  const getTabCounts = () => {
    const availableCount = filteredCourses.filter((course) => {
      const enrollment = getEnrollment(course.id)
      return !enrollment || (enrollment && enrollment.status === 'rejected')
    }).length
    const pendingCount = filteredCourses.filter((course) => {
      const enrollment = getEnrollment(course.id)
      return enrollment && enrollment.status === 'pending'
    }).length
    const approvedCount = filteredCourses.filter((course) => {
      const enrollment = getEnrollment(course.id)
      return enrollment && enrollment.status === 'approved'
    }).length

    return { availableCount, pendingCount, approvedCount }
  }

  const { availableCount, pendingCount, approvedCount } = getTabCounts()

  // Check if user has at least 1 approved enrollment (needed for recommendation tab)
  const hasApprovedEnrollment = approvedCount > 0

  // Fetch recommendations when user has approved enrollments
  useEffect(() => {
    if (!hasApprovedEnrollment) {
      setRecommendations([])
      return
    }

    const fetchRecommendations = async () => {
      setRecoLoading(true)
      setRecoError(null)
      try {
        const data = await getCourseRecommendations(5)
        setRecommendations(Array.isArray(data) ? data : [])
      } catch (err) {
        console.error('Failed to fetch recommendations:', err)
        setRecoError('Gagal memuat rekomendasi kursus.')
        setRecommendations([])
      } finally {
        setRecoLoading(false)
      }
    }

    fetchRecommendations()
  }, [hasApprovedEnrollment])

  // Get courses for active tab
  const getActiveTabCourses = () => {
    switch (activeTab) {
      case 'approved':
        return filteredCourses.filter((course) => {
          const enrollment = getEnrollment(course.id)
          return enrollment && enrollment.status === 'approved'
        })
      case 'pending':
        return filteredCourses.filter((course) => {
          const enrollment = getEnrollment(course.id)
          return enrollment && enrollment.status === 'pending'
        })
      case 'available':
        return filteredCourses.filter((course) => {
          const enrollment = getEnrollment(course.id)
          return !enrollment || (enrollment && enrollment.status === 'rejected')
        })
      default:
        return filteredCourses.filter((course) => {
          const enrollment = getEnrollment(course.id)
          return enrollment && enrollment.status === 'approved'
        })
    }
  }

  const activeTabCourses = getActiveTabCourses()

  // Memoize recommendation section to prevent re-renders on unrelated state changes
  const recommendationSection = useMemo(() => {
    if (!hasApprovedEnrollment || recoLoading || recoError || recommendations.length === 0) return null

    const getLevelBadgeColor = (lvl) => {
      switch (lvl?.toLowerCase()) {
        case 'beginner': return 'bg-green-500 text-white'
        case 'intermediate': return 'bg-yellow-500 text-white'
        case 'advanced': return 'bg-red-500 text-white'
        default: return 'bg-blue-500 text-white'
      }
    }

    return (
      <div className="rounded-xl overflow-hidden border border-pink-100" style={{ background: 'linear-gradient(135deg, #fff0f6 0%, #fce4ec 50%, #f8e8ff 100%)' }}>
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 pt-4 sm:pt-5 pb-2 sm:pb-3">
          <div className="flex items-center gap-2 sm:gap-3">
            <span className="text-lg sm:text-xl">⭐</span>
            <div className="flex items-center gap-2 sm:gap-3 flex-wrap">
              <h3 className="text-sm sm:text-base font-bold text-gray-900">
                Rekomendasi Untuk Anda
              </h3>
              <span className="text-[10px] sm:text-xs text-pink-500 font-medium">
                Berdasarkan riwayat pembelajaran Anda
              </span>
            </div>
          </div>
          <button
            onClick={() => setActiveTab('available')}
            className="flex items-center gap-1 text-xs sm:text-sm text-pink-600 hover:text-pink-700 font-semibold whitespace-nowrap transition-colors"
          >
            Lihat Semua
            <FiChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          </button>
        </div>

        {/* Scrollable Cards */}
        <div className="px-4 sm:px-6 pb-4 sm:pb-5">
          <div className="flex gap-3 sm:gap-4 overflow-x-auto scrollbar-hide pb-1">
            {recommendations.map((course) => {
              const thumbnail = getImageUrl(course.thumbnail)
              const level = course.level || 'beginner'
              const categoryName = typeof course.category === 'string'
                ? course.category
                : course.category?.name || 'Umum'
              const language = course.language || 'Indonesia'

              return (
                <div
                  key={course.id}
                  className="flex-shrink-0 w-[160px] sm:w-[190px] bg-white rounded-lg border border-gray-100 overflow-hidden cursor-pointer hover:shadow-md hover:border-pink-200 transition-all group"
                  onClick={() => openPreviewModal(course)}
                >
                  {/* Thumbnail */}
                  <div className="relative h-24 sm:h-28 overflow-hidden bg-gray-100">
                    <img
                      src={thumbnail}
                      alt={course.title}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null
                        e.currentTarget.src = fallbackImg
                      }}
                    />
                    {/* Level Badge */}
                    <div className="absolute top-2 right-2">
                      <span className={`px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-semibold capitalize ${getLevelBadgeColor(level)}`}>
                        {level}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-2.5 sm:p-3 space-y-1.5">
                    {/* Category */}
                    <span className="text-[10px] sm:text-xs font-semibold text-pink-600">
                      {categoryName}
                    </span>
                    {/* Title */}
                    <h4 className="text-xs sm:text-sm font-bold text-gray-900 leading-tight line-clamp-2">
                      {course.title}
                    </h4>
                    {/* Level & Language */}
                    <div className="flex items-center gap-2 text-[10px] sm:text-xs text-gray-500">
                      <span className="flex items-center gap-0.5">
                        📊 <span className="capitalize">{level}</span>
                      </span>
                      <span className="flex items-center gap-0.5">
                        🌐 {language}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [recommendations, recoLoading, recoError, hasApprovedEnrollment])

  // Handle course enrollment
  const handleCourseEnrollment = async (course) => {

    const numericPrice = Number(course?.price)
    const isFree =
      isNaN(numericPrice) ||
      numericPrice === 0 ||
      course?.price === null ||
      course?.price === undefined ||
      course?.price === '' ||
      course?.price === '0'

    if (isFree) {
      try {
        const formData = new FormData()
        formData.append('course_id', course.id)

        await createEnrollment(course.id, formData)

        try {
          await fetchEnrollments()
        } catch {
          // Refresh enrollments gagal
        }

        // Show thank you modal for free courses
        setEnrolledCourse(course)
        setShowThankYouModal(true)

        // Auto redirect after 3 seconds
        setTimeout(() => {
          setShowThankYouModal(false)
          navigate(`/student/course/${course.id}`)
        }, 3000)
      } catch (err) {
        const msg = err?.message || ''
        if (msg.includes('sudah terdaftar') || msg.toLowerCase().includes('already')) {
          // Jika sudah terdaftar, treat as success: refresh dan arahkan ke course
          try {
            await fetchEnrollments()
          } catch {
            // Refresh enrollments gagal
          }
          toast.info('Anda sudah terdaftar di course ini. Mengarahkan ke course...', {
            position: 'top-right',
            autoClose: 2500,
          })
          navigate(`/student/course/${course.id}`)
        } else {
          toast.error('Gagal mendaftar ke course. Silakan coba lagi.', {
            position: 'top-right',
            autoClose: 3000,
          })
        }
      }
      return
    }

    try {
      navigate(`/student/payment/${course.id}`, {
        state: { course },
      })
    } catch {
      toast.error('Gagal membuka halaman pembayaran. Coba lagi.', {
        position: 'top-right',
        autoClose: 3500,
      })
    }
  }

  // Modal handlers
  const openPreviewModal = async (course) => {
    setPreviewCourse(course)
    setDetailLoading(true)
    try {
      const detail = await getCourseById(course.id)
      setPreviewCourse(detail)
    } catch (error) {
      // Keep showing basic info if details fail
      console.error('Failed to fetch detail', error)
    } finally {
      setDetailLoading(false)
    }
  }
  const closePreviewModal = () => {
    setPreviewCourse(null)
    setDetailLoading(false)
  }
  const closeThankYouModal = async () => {
    setShowThankYouModal(false)
    if (enrolledCourse) {
      // Batalkan auto-redirect timer agar tidak terjadi double-call
      if (welcomeTimerRef.current) {
        clearTimeout(welcomeTimerRef.current)
        welcomeTimerRef.current = null
      }
      await ensureEnrollmentIfNeeded(enrolledCourse.id)
      navigate(`/student/course/${enrolledCourse.id}`)
    }
  }

  // Get difficulty color
  const getDifficultyColor = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return 'bg-green-100 text-green-800'
      case 'intermediate':
        return 'bg-yellow-100 text-yellow-800'
      case 'advanced':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  // Get difficulty icon
  const getDifficultyIcon = (level) => {
    switch (level?.toLowerCase()) {
      case 'beginner':
        return '🌱'
      case 'intermediate':
        return '🚀'
      case 'advanced':
        return '🔥'
      default:
        return '📚'
    }
  }

  // Handle course sharing
  const handleShareCourse = (course) => {
    const shareUrl = `${window.location.origin}/student/course/${course.id}`
    if (navigator.share) {
      navigator
        .share({
          title: course.title,
          text: course.description,
          url: shareUrl,
        })
        .then(() => {
          toast.success('Course berhasil dibagikan!', {
            position: 'top-right',
            autoClose: 3000,
          })
        })
        .catch(() => {
          // Error sharing course
        })
    } else {
      navigator.clipboard
        .writeText(shareUrl)
        .then(() => {
          toast.success('Link course berhasil disalin!', {
            position: 'top-right',
            autoClose: 3000,
          })
        })
        .catch(() => {
          toast.info(`Course link: ${shareUrl}`, {
            position: 'top-right',
            autoClose: 5000,
          })
        })
    }
  }

  // Simple Loading Component
  const LoadingSkeleton = () => (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {/* Header Skeleton */}
            <div className="animate-pulse mb-8">
              <div className="h-32 bg-gray-200 rounded-md mb-6"></div>
            </div>

            {/* Search & Filter Skeleton */}
            <div className="bg-white rounded-md border p-6 mb-8 animate-pulse">
              <div className="h-10 bg-gray-200 rounded-md mb-4"></div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="h-10 bg-gray-200 rounded-md"></div>
                <div className="h-10 bg-gray-200 rounded-md"></div>
                <div className="h-10 bg-gray-200 rounded-md"></div>
              </div>
            </div>

            {/* Course Cards Skeleton */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[...Array(8)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-md border overflow-hidden animate-pulse"
                >
                  <div className="h-48 bg-gray-200"></div>
                  <div className="p-6">
                    <div className="h-6 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 rounded w-3/4 mb-4"></div>
                    <div className="h-10 bg-gray-200 rounded"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  )

  if (loading) return <LoadingSkeleton />

  if (error) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="w-full text-center py-20">
              <div className="bg-red-50 border border-red-200 rounded-md p-8 max-w-md mx-auto">
                <div className="text-red-500 text-4xl mb-4">⚠️</div>
                <h2 className="text-lg font-semibold text-red-800 mb-3">
                  Terjadi Kesalahan
                </h2>
                <p className="text-red-600 mb-6">{error}</p>
                <button
                  onClick={() => window.location.reload()}
                  className="bg-red-600 hover:bg-red-700 text-white font-medium px-6 py-3 rounded-md transition-colors"
                >
                  Muat Ulang
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <style>{customStyles}</style>
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full space-y-6">
            {/* Simple Header Section */}
            <div className="bg-white rounded-md p-6 border border-gray-200">
              <div className="mb-6">
                <h1 className="text-xl font-semibold text-gray-900">
                  Jelajahi Course Terbaik
                </h1>
                <p className="text-sm text-gray-600">
                  Tingkatkan skill dengan course berkualitas dari instruktur berpengalaman
                </p>
              </div>

              {/* Simple Stats Section */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
                <div className="bg-gray-50 rounded-md p-3 sm:p-4 text-center border border-gray-200">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">
                    {courses.length}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600">Total Course</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3 sm:p-4 text-center border border-gray-200">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">
                    {availableCount}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600">Tersedia</div>
                </div>
                <div className="bg-gray-50 rounded-md p-3 sm:p-4 text-center border border-gray-200 sm:col-span-1 col-span-2">
                  <div className="text-xl sm:text-2xl font-bold text-gray-900">
                    {approvedCount}
                  </div>
                  <div className="text-xs sm:text-sm text-gray-600">Dipelajari</div>
                </div>
              </div>
            </div>

            {/* Simple Search and Filter Section */}
            <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-6">
              <div className="space-y-4">
                {/* Simple Search with View Mode Toggle */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                  {/* Search Bar */}
                  <div className="relative flex-1">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <FiSearch className="text-gray-400 w-5 h-5" />
                    </div>
                    <input
                      type="text"
                      placeholder="Cari course berdasarkan judul, deskripsi, atau kategori..."
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value)
                        setShowSuggestions(e.target.value.length > 0)
                      }}
                      onFocus={() => setShowSuggestions(searchTerm.length > 0)}
                      onBlur={() =>
                        setTimeout(() => setShowSuggestions(false), 200)
                      }
                      className="w-full pl-10 pr-4 py-2.5 sm:py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-xs sm:text-sm bg-white"
                    />

                    {/* Simple Search Suggestions */}
                    {showSuggestions && searchSuggestions.length > 0 && (
                      <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-md shadow-lg z-20 mt-2">
                        <div className="p-2">
                          {searchSuggestions.map((suggestion, index) => (
                            <button
                              key={index}
                              onClick={() => {
                                setSearchTerm(suggestion)
                                setShowSuggestions(false)
                              }}
                              className="w-full text-left px-3 py-2 hover:bg-gray-50 text-gray-700 flex items-center gap-2 transition-colors rounded text-sm"
                            >
                              <FiSearch className="w-4 h-4 text-gray-400" />
                              <span className="font-medium">{suggestion}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* View Mode Toggle */}
                  <div className="flex items-center gap-1 bg-gray-50 rounded-md p-1">
                    <button
                      onClick={() => setViewMode('grid')}
                      className={`flex items-center justify-center gap-1 sm:gap-2 py-2 px-2 sm:px-4 rounded-md transition-colors text-xs sm:text-sm ${
                        viewMode === 'grid'
                          ? 'bg-pink-500 text-white'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                      }`}
                    >
                      <FiGrid className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">Grid</span>
                    </button>
                    <button
                      onClick={() => setViewMode('list')}
                      className={`flex items-center justify-center gap-1 sm:gap-2 py-2 px-2 sm:px-4 rounded-md transition-colors text-xs sm:text-sm ${
                        viewMode === 'list'
                          ? 'bg-pink-500 text-white'
                          : 'text-gray-600 hover:text-gray-800 hover:bg-gray-100'
                      }`}
                    >
                      <FiList className="w-3 h-3 sm:w-4 sm:h-4" />
                      <span className="hidden sm:inline">List</span>
                    </button>
                  </div>

                  {/* Price Filter Dropdown */}
                  <div className="relative w-full sm:w-auto">
                    <select
                      value={priceFilter}
                      onChange={(e) => setPriceFilter(e.target.value)}
                      className="w-full sm:w-auto appearance-none bg-white border border-gray-300 rounded-md px-3 py-2.5 sm:py-3 pr-8 text-xs sm:text-sm text-gray-700 focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors cursor-pointer"
                    >
                      <option value="all">Semua Harga</option>
                      <option value="free">Gratis</option>
                      <option value="paid">Berbayar</option>
                    </select>
                    <div className="absolute inset-y-0 right-0 flex items-center pr-2 pointer-events-none">
                      <FiChevronDown className="w-3 h-3 sm:w-4 sm:h-4 text-gray-400" />
                    </div>
                  </div>
                </div>

                {/* Results Summary */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-4 border-t border-gray-200">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 sm:w-8 sm:h-8 bg-pink-100 rounded-md flex items-center justify-center">
                      <FiBook className="w-3 h-3 sm:w-4 sm:h-4 text-pink-600" />
                    </div>
                    <div className="text-gray-600 text-xs sm:text-sm">
                      Menampilkan{' '}
                      <span className="font-semibold text-pink-600">
                        {activeTabCourses.length}
                      </span>{' '}
                      dari <span className="font-semibold">{courses.length}</span>{' '}
                      course
                    </div>
                  </div>

                  <div className="flex items-center gap-2 sm:gap-3">
                    {(searchTerm || priceFilter !== 'all') && (
                      <button
                        onClick={() => {
                          setSearchTerm('')
                          setPriceFilter('all')
                        }}
                        className="flex items-center gap-1 sm:gap-2 px-2 sm:px-3 py-1.5 sm:py-2 bg-gray-100 hover:bg-gray-200 text-gray-600 rounded-md transition-colors font-medium text-xs sm:text-sm"
                      >
                        <FiRefreshCw className="w-3 h-3 sm:w-4 sm:h-4" />
                        <span className="hidden sm:inline">Reset Filter</span>
                        <span className="sm:hidden">Reset</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Recommendation Section - Above Tabs (memoized) */}
            {recommendationSection}

            {/* Recommendation Loading State */}
            {hasApprovedEnrollment && recoLoading && (
              <div className="rounded-xl overflow-hidden border border-pink-100 p-4 sm:p-6" style={{ background: 'linear-gradient(135deg, #fff0f6 0%, #fce4ec 50%, #f8e8ff 100%)' }}>
                <div className="flex items-center gap-2 sm:gap-3 mb-4">
                  <span className="text-lg sm:text-xl">⭐</span>
                  <div className="h-5 w-48 bg-pink-200/50 rounded animate-pulse" />
                </div>
                <div className="flex gap-3 sm:gap-4 overflow-hidden">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="flex-shrink-0 w-[160px] sm:w-[190px] bg-white rounded-lg border border-gray-100 overflow-hidden animate-pulse">
                      <div className="h-24 sm:h-28 bg-gray-200" />
                      <div className="p-2.5 sm:p-3 space-y-2">
                        <div className="h-3 w-16 bg-gray-200 rounded" />
                        <div className="h-4 w-full bg-gray-200 rounded" />
                        <div className="h-3 w-24 bg-gray-200 rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Simple Tab Navigation */}
            <div className="bg-white rounded-md border border-gray-200 p-1 sm:p-2">
              <div className="flex overflow-x-auto scrollbar-hide">
                <button
                  onClick={() => setActiveTab('approved')}
                  className={`relative flex-1 py-2 sm:py-3 px-2 sm:px-4 font-medium transition-colors whitespace-nowrap rounded-md mx-0.5 sm:mx-1 text-xs sm:text-sm border-b-2 ${
                    activeTab === 'approved'
                      ? 'text-green-600 border-green-600 bg-green-50'
                      : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1 sm:gap-2">
                    <FiCheckCircle className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Sedang Dipelajari</span>
                    <span className="sm:hidden">Dipelajari</span>
                    <span
                      className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
                        activeTab === 'approved'
                          ? 'bg-green-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {approvedCount}
                    </span>
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('pending')}
                  className={`relative flex-1 py-2 sm:py-3 px-2 sm:px-4 font-medium transition-colors whitespace-nowrap rounded-md mx-0.5 sm:mx-1 text-xs sm:text-sm border-b-2 ${
                    activeTab === 'pending'
                      ? 'text-yellow-600 border-yellow-600 bg-yellow-50'
                      : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1 sm:gap-2">
                    <FiClock className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Menunggu Approval</span>
                    <span className="sm:hidden">Pending</span>
                    <span
                      className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
                        activeTab === 'pending'
                          ? 'bg-yellow-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {pendingCount}
                    </span>
                  </span>
                </button>

                <button
                  onClick={() => setActiveTab('available')}
                  className={`relative flex-1 py-2 sm:py-3 px-2 sm:px-4 font-medium transition-colors whitespace-nowrap rounded-md mx-0.5 sm:mx-1 text-xs sm:text-sm border-b-2 ${
                    activeTab === 'available'
                      ? 'text-pink-600 border-pink-600 bg-pink-50'
                      : 'text-gray-600 border-transparent hover:text-gray-800 hover:border-gray-300'
                  }`}
                >
                  <span className="flex items-center justify-center gap-1 sm:gap-2">
                    <FiBookOpen className="w-3 h-3 sm:w-4 sm:h-4" />
                    <span className="hidden sm:inline">Course Tersedia</span>
                    <span className="sm:hidden">Tersedia</span>
                    <span
                      className={`px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-medium ${
                        activeTab === 'available'
                          ? 'bg-pink-600 text-white'
                          : 'bg-gray-200 text-gray-600'
                      }`}
                    >
                      {availableCount}
                    </span>
                  </span>
                </button>
              </div>
            </div>

            {/* Courses Content */}
            {activeTabCourses.length > 0 ? (
                  <div
                    className={`${
                      viewMode === 'grid'
                        ? 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 lg:gap-6'
                        : 'space-y-3 sm:space-y-4 lg:space-y-6'
                    }`}
                  >
                    {activeTabCourses.map((course) => {
                      const enrollment = getEnrollment(course.id)
                      return (
                        <CardCourseStudent
                          key={course.id}
                          course={course}
                          activeTab={activeTab}
                          enrollment={enrollment}
                          enrollLoading={null}
                          viewMode={viewMode}
                          onPreview={openPreviewModal}
                          onShare={handleShareCourse}
                          onEnroll={handleCourseEnrollment}
                          onNavigate={(courseId) =>
                            navigate(`/student/course/${courseId}`)
                          }
                          getImageUrl={getImageUrl}
                          fallbackImg={fallbackImg}
                          getDifficultyColor={getDifficultyColor}
                          getDifficultyIcon={getDifficultyIcon}
                          displayCoursePrice={displayCoursePrice}
                          isFreeCourse={isFreeCourse}
                          getButtonStyle={getButtonStyle}
                        />
                      )
                    })}
                  </div>
                ) : (
                  <div className="text-center py-8 sm:py-12">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                      <FiBook className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2 sm:mb-3">
                      {activeTab === 'approved' &&
                        'Belum ada course yang disetujui'}
                      {activeTab === 'pending' && 'Tidak ada course yang menunggu'}
                      {activeTab === 'available' && 'Tidak ada course tersedia'}
                    </h3>
                    <p className="text-gray-500 mb-4 sm:mb-6 text-xs sm:text-sm max-w-md mx-auto px-4">
                      {activeTab === 'approved' &&
                        'Mulai enroll course untuk melihatnya di sini'}
                      {activeTab === 'pending' &&
                        'Semua enrollment course Anda telah diproses'}
                      {activeTab === 'available' &&
                        'Coba sesuaikan pencarian atau filter untuk menemukan course yang cocok'}
                    </p>
                    {(activeTab === 'available' || activeTab === 'approved') && (
                      <button
                        onClick={() => {
                          setSearchTerm('')
                          setPriceFilter('all')
                        }}
                        className="bg-pink-600 hover:bg-pink-700 text-white font-medium px-4 sm:px-6 py-2 sm:py-3 rounded-md transition-colors text-xs sm:text-sm"
                      >
                        <FiRefreshCw className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 inline" />
                        Reset Filter
                      </button>
                    )}
                  </div>
                )}

            {/* Rich Detail Course Modal */}
            {previewCourse && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4 animate-fade-in">
                <div
                  className="bg-white rounded-xl shadow-2xl w-full max-w-4xl mx-auto max-h-[90vh] overflow-hidden flex flex-col"
                  role="dialog"
                  aria-modal="true"
                >
                  {/* Modal Header Title */}
                  <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 bg-white sticky top-0 z-10">
                    <h3 className="text-lg font-bold text-pink-600">
                      Detail Course
                    </h3>
                    <button
                      onClick={closePreviewModal}
                      className="text-gray-400 hover:text-gray-600 p-1 rounded-full hover:bg-gray-100 transition-colors"
                    >
                      <FiX className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Modal Content */}
                  <div className="overflow-y-auto flex-1 p-6 scrollbar-hide">
                    {/* Top Section: Image & Info */}
                    <div className="flex flex-col md:flex-row gap-6 mb-8">
                      {/* Left: Thumbnail */}
                      <div className="w-full md:w-1/3">
                        <div className="aspect-video bg-gray-100 rounded-lg overflow-hidden border border-gray-200 shadow-sm">
                          <img
                            src={getImageUrl(previewCourse.thumbnail)}
                            alt={previewCourse.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      </div>

                      {/* Right: Info Grid */}
                      <div className="w-full md:w-2/3">
                        <h2 className="text-2xl font-bold text-gray-900 mb-4 leading-tight">
                          {previewCourse.title}
                        </h2>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-3 gap-x-8 text-sm">
                          {/* Kategori */}
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs mb-0.5">
                              Kategori
                            </span>
                            <span className="font-medium text-gray-900">
                              {(() => {
                                // Priority 1: Direct object
                                if (previewCourse.category?.name) return previewCourse.category.name;
                                // Priority 2: From course list
                                const listCourse = courses.find(c => c.id === previewCourse.id);
                                if (listCourse?.category?.name) return listCourse.category.name;
                                // Priority 3: Find by ID in categories list
                                const catId = previewCourse.category_id || listCourse?.category_id;
                                if (catId) {
                                  const foundCat = categories.find(c => String(c.id) === String(catId));
                                  if (foundCat) return foundCat.name;
                                }
                                return 'Uncategorized';
                              })()}
                            </span>
                          </div>

                          {/* Bahasa */}
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs mb-0.5">
                              Bahasa
                            </span>
                            <span className="font-medium text-gray-900">
                              {previewCourse.language || 'Indonesia'}
                            </span>
                          </div>

                          {/* Sub Kategori */}
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs mb-0.5">
                              Sub Kategori
                            </span>
                            <div>
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-purple-100 text-purple-800">
                                {(() => {
                                   // Priority 1: Direct object
                                   if (previewCourse.sub_category?.name) return previewCourse.sub_category.name;
                                   if (previewCourse.subcategory?.name) return previewCourse.subcategory.name;
                                   // Priority 2: From course list
                                   const listCourse = courses.find(c => c.id === previewCourse.id);
                                   if (listCourse?.sub_category?.name) return listCourse.sub_category.name;
                                   // Priority 3: Find by ID in categories list (nested subcategories)
                                   const subCatId = previewCourse.sub_category_id || 
                                                    previewCourse.subcategory_id || 
                                                    previewCourse.subCategoryId ||
                                                    listCourse?.sub_category_id ||
                                                    listCourse?.subcategory_id ||
                                                    listCourse?.subCategoryId;
                                                    
                                   if (subCatId && categories.length > 0) {
                                      // Flatten all subcategories from all categories
                                      // Check strict hierarchy: category -> sub_categories/children
                                      const allSubs = categories.flatMap(c => {
                                          return c.sub_categories || c.subcategories || c.subcategory || c.children || [];
                                      });
                                      
                                      const foundSub = allSubs.find(s => String(s.id) === String(subCatId));
                                      if (foundSub) return foundSub.name;
                                   }
                                   
                                   // Priority 4: Check if sub_category is a string
                                   if (typeof previewCourse.sub_category === 'string') return previewCourse.sub_category;
                                   
                                   return 'General';
                                })()}
                              </span>
                            </div>
                          </div>

                          {/* Level */}
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs mb-0.5">
                              Level
                            </span>
                            <span className="font-medium text-gray-900 capitalize">
                              {previewCourse.level || 'Beginner'}
                            </span>
                          </div>

                          {/* Instruktur */}
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs mb-0.5">
                              Instruktur
                            </span>
                            <span className="font-medium text-gray-900">
                              {previewCourse.mentor?.name ||
                                previewCourse.created_by?.name ||
                                'Reiki Mentor'}
                            </span>
                          </div>

                          {/* Siswa */}
                          <div className="flex flex-col">
                            <span className="text-gray-500 text-xs mb-0.5">
                              Siswa
                            </span>
                            <span className="font-medium text-gray-900">
                              {previewCourse.students_count ||
                                previewCourse.total_enrollments ||
                                0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Middle Bar: Price, Rating */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-gray-50 rounded-lg p-4 mb-8 text-center border border-gray-100">
                      {/* Harga */}
                      <div className="flex flex-col items-center justify-center border-b sm:border-b-0 sm:border-r border-gray-200 pb-3 sm:pb-0 sm:pr-4">
                        <span className="text-gray-500 text-xs mb-1">
                          Harga
                        </span>
                        <div className="text-xl font-bold text-green-600">
                          {(() => {
                            const course = previewCourse
                            const originalPrice =
                              Number(course?.original_price) || 0
                            const currentPrice = Number(course?.price) || 0
                            const discount = Number(course?.discount) || 0

                            if (originalPrice === 0 && currentPrice === 0) {
                              return 'GRATIS'
                            }
                            if (discount > 0 && currentPrice > 0) {
                              return `Rp ${currentPrice.toLocaleString(
                                'id-ID',
                              )}`
                            }
                            if (currentPrice > 0) {
                              return `Rp ${currentPrice.toLocaleString(
                                'id-ID',
                              )}`
                            }
                            return 'GRATIS'
                          })()}
                        </div>
                      </div>

                      {/* Rating */}
                      <div className="flex flex-col items-center justify-center">
                        <span className="text-gray-500 text-xs mb-1">
                          Rating
                        </span>
                        <div className="flex items-center gap-1">
                          <FiStar className="w-5 h-5 text-yellow-400 fill-current" />
                          <span className="text-xl font-bold text-gray-900">
                            5
                          </span>
                        </div>
                        <span className="text-xs text-gray-400">1 ulasan</span>
                      </div>
                    </div>

                    {/* Description Section */}
                    <div className="space-y-6">
                      {/* Deskripsi */}
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-2">
                          Deskripsi
                        </h3>
                        {detailLoading ? (
                          <div className="space-y-2 animate-pulse">
                            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                            <div className="h-4 bg-gray-200 rounded w-full"></div>
                            <div className="h-4 bg-gray-200 rounded w-5/6"></div>
                          </div>
                        ) : (
                          <div
                            className="text-gray-600 text-sm leading-relaxed whitespace-pre-line"
                            dangerouslySetInnerHTML={{
                              __html: previewCourse.description || '-',
                            }}
                          />
                        )}
                      </div>

                      {/* Persyaratan */}
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-2">
                          Persyaratan
                        </h3>
                        {detailLoading ? (
                          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                        ) : (
                          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                            {/* Parse requirements if available, else standard fallback or from backend */}
                            {(Array.isArray(previewCourse.requirements)
                              ? previewCourse.requirements
                              : typeof previewCourse.requirements === 'string'
                                ? previewCourse.requirements.split('\n')
                                : ['Tidak ada persyaratan khusus']
                            ).map((req, idx) => (
                              <li key={idx}>{req.replace(/^- /, '')}</li>
                            ))}
                          </ul>
                        )}
                      </div>

                      {/* Tujuan Course */}
                      <div>
                        <h3 className="text-base font-semibold text-gray-900 mb-2">
                          Tujuan Course
                        </h3>
                        {detailLoading ? (
                          <div className="h-4 bg-gray-200 rounded w-1/2 animate-pulse"></div>
                        ) : (
                          <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                            {/* Parse goals if available */}
                            {/* Parse goals if available */}
                            {(() => {
                              const rawGoals = previewCourse.course_objectives || previewCourse.goals || previewCourse.goal || previewCourse.objectives || previewCourse.objective || '';
                              let goalList = [];
                              
                              if (Array.isArray(rawGoals)) {
                                goalList = rawGoals;
                              } else if (typeof rawGoals === 'string' && rawGoals.trim().length > 0) {
                                // Split by newlines or comma if no newlines
                                if (rawGoals.includes('\n')) {
                                  goalList = rawGoals.split(/\r?\n/).filter(line => line.trim());
                                } else if (rawGoals.includes(',')) {
                                   goalList = rawGoals.split(',').filter(item => item.trim());
                                } else {
                                  goalList = [rawGoals];
                                }
                              } else {
                                goalList = ['Menguasai materi course dengan baik'];
                              }
                              
                              return goalList.map((goal, idx) => (
                                <li key={idx}>{goal.replace(/^- /, '')}</li>
                              ));
                            })()}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Modal Footer */}
                  <div className="border-t border-gray-100 p-4 bg-gray-50 flex justify-end">
                    <button
                      onClick={() => {
                        const enrollment = getEnrollment(previewCourse.id)
                        if (
                          enrollment &&
                          enrollment.status === 'approved'
                        ) {
                          closePreviewModal()
                          navigate(`/student/course/${previewCourse.id}`)
                        } else {
                          closePreviewModal()
                          handleCourseEnrollment(previewCourse)
                        }
                      }}
                      className={`font-medium py-2.5 px-6 rounded-md transition-shadow shadow-sm flex items-center gap-2 text-sm ${
                        (() => {
                          const enrollment = getEnrollment(previewCourse.id)
                          if (
                            enrollment &&
                            enrollment.status === 'approved'
                          ) {
                            return 'bg-green-600 hover:bg-green-700 text-white hover:shadow-md'
                          } else if (!isFreeCourse(previewCourse)) {
                            return 'bg-pink-600 hover:bg-pink-700 text-white hover:shadow-md'
                          } else {
                            return 'bg-green-600 hover:bg-green-700 text-white hover:shadow-md'
                          }
                        })()
                      }`}
                    >
                      {(() => {
                        const enrollment = getEnrollment(previewCourse.id)
                        if (
                          enrollment &&
                          enrollment.status === 'approved'
                        ) {
                          return (
                            <>
                              <FiPlay className="w-4 h-4" />
                              Lanjutkan Belajar
                            </>
                          )
                        } else if (
                          enrollment &&
                          enrollment.status === 'pending'
                        ) {
                          return (
                            <>
                              <FiClock className="w-4 h-4" />
                              Menunggu Persetujuan
                            </>
                          )
                        } else if (!isFreeCourse(previewCourse)) {
                          return (
                            <>
                              <FiCheckCircle className="w-4 h-4" />
                              Daftar Sekarang
                            </>
                          )
                        } else {
                          return (
                            <>
                              <FiPlay className="w-4 h-4" />
                              Mulai Belajar Gratis
                            </>
                          )
                        }
                      })()}
                    </button>
                    {/* Optional Edit Button if user is owner/mentor - hidden for student view as requested but kept in code for reference if needed
                    <button className="ml-3 bg-pink-600 text-white px-4 py-2 text-sm font-medium rounded hover:bg-pink-700">
                      <FiEdit className="w-4 h-4 mr-2 inline" /> Edit
                    </button>
                    */}
                  </div>
                </div>
              </div>
            )}

            {/* Simple Thank You Modal */}
            {showThankYouModal && enrolledCourse && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-2 sm:p-4">
                <div className="bg-white rounded-md shadow-xl w-full max-w-md mx-auto max-h-[95vh] overflow-y-auto">
                  <div className="relative">
                    <button
                      className="absolute top-2 sm:top-4 right-2 sm:right-4 text-gray-400 hover:text-gray-600 p-1 rounded z-10"
                      onClick={closeThankYouModal}
                    >
                      <FiX className="w-5 h-5 sm:w-6 sm:h-6" />
                    </button>

                    <div className="p-4 sm:p-6 text-center">
                      {/* Success Icon */}
                      <div className="w-12 h-12 sm:w-16 sm:h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                        <FiCheckCircle className="w-6 h-6 sm:w-8 sm:h-8 text-green-600" />
                      </div>

                      {/* Title */}
                      <h3 className="text-lg sm:text-xl font-bold text-gray-900 mb-2 sm:mb-3">
                        🎉 Selamat Bergabung!
                      </h3>

                      {/* Message */}
                      <div className="space-y-1.5 sm:space-y-2 mb-3 sm:mb-4">
                        <p className="text-gray-600 text-xs sm:text-sm">
                          Anda telah berhasil mendaftar ke course{' '}
                          <span className="font-semibold text-pink-600">
                            "{enrolledCourse.title}"
                          </span>
                        </p>
                        <p className="text-gray-500 text-xs sm:text-sm">
                          Mulai perjalanan belajar Anda sekarang!
                        </p>
                      </div>

                      {/* Course Info */}
                      <div className="bg-gray-50 rounded-md p-2.5 sm:p-3 mb-3 sm:mb-4 border border-gray-200">
                        <div className="flex items-center justify-center gap-1.5 sm:gap-2">
                          <FiBook className="w-3 h-3 sm:w-4 sm:h-4 text-pink-600" />
                          <span className="text-xs text-gray-600">
                            Course akan dimulai dalam beberapa detik...
                          </span>
                        </div>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2 mb-3 sm:mb-4">
                        <div className="bg-pink-600 h-1.5 sm:h-2 rounded-full transition-all duration-1000 ease-out"></div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex flex-col gap-1.5 sm:gap-2">
                        <button
                          onClick={closeThankYouModal}
                          className="w-full bg-pink-600 hover:bg-pink-700 text-white font-medium py-2.5 sm:py-3 px-4 sm:px-6 rounded-md transition-colors text-sm"
                        >
                          <FiPlay className="w-3 h-3 sm:w-4 sm:h-4 mr-1 sm:mr-2 inline" />
                          Mulai Sekarang
                        </button>
                        <button
                          onClick={() => setShowThankYouModal(false)}
                          className="px-4 sm:px-6 py-2 border border-gray-300 text-gray-600 hover:bg-gray-50 hover:border-gray-400 rounded-md transition-colors font-medium text-xs sm:text-sm"
                        >
                          Tunggu Otomatis
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}

export default CourseStudent
