import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  FiAlertCircle,
  FiBookOpen,
  FiCheckCircle,
  FiClock,
  FiGrid,
  FiList,
  FiPlay,
  FiSearch,
  FiTrendingUp,
  FiUser,
  FiX,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import CardCourseStudent, { StudentCourseItem } from '../../../components/CardCourseStudent'
import DashboardLayout from '../../../components/DashboardLayout'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import {
  createEnrollment,
  getAllCourses,
  getAllEnrollments,
  getCourseById,
  getCourseRecommendations,
} from '../../../utils/api/courses'
import { getCourseCategories } from '../../../utils/api/courses/categoryCourseApi'
import { formatRupiah, stripHtml } from '../../../utils/formatters'

interface EnrollmentItem {
  id: number | string
  course_id: number | string
  status: 'approved' | 'pending' | 'rejected' | string
}

interface CategoryItem {
  id: number | string
  name: string
}

const fallbackImg =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="220" viewBox="0 0 400 220"><rect width="400" height="220" fill="%23F7FAF7"/><rect x="1" y="1" width="398" height="218" rx="8" fill="%23F0F7E0" stroke="%23DDEADD" stroke-width="1.5"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="13" font-weight="600" fill="%234A5A4A">Tidak Ada Gambar</text></svg>'

function getImageUrl(url?: string | null): string {
  if (!url || url === 'null' || url === 'undefined' || url.trim() === '') {
    return fallbackImg
  }
  if (url.startsWith('http') || url.startsWith('data:')) return url
  return `${BASE_URL}/storage/${url}`
}

function getDifficultyColor(level?: string): string {
  switch ((level || '').toLowerCase()) {
    case 'beginner':
      return 'bg-[#F0F7E0] text-[#1A4602]'
    case 'intermediate':
      return 'bg-amber-50 text-amber-800'
    case 'advanced':
      return 'bg-red-50 text-red-700'
    default:
      return 'bg-white/90 text-[#1A1F1A]'
  }
}

function isFreeCourse(course: StudentCourseItem): boolean {
  const numericPrice = Number(course?.price)
  return (
    Number.isNaN(numericPrice) ||
    numericPrice === 0 ||
    course?.price === null ||
    course?.price === undefined ||
    course?.price === ''
  )
}

const CourseStudent: React.FC = () => {
  const navigate = useNavigate()
  const location = useLocation()

  const [courses, setCourses] = useState<StudentCourseItem[]>([])
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([])
  const [categories, setCategories] = useState<CategoryItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [priceFilter, setPriceFilter] = useState<'all' | 'free' | 'paid'>('all')
  const [activeTab, setActiveTab] = useState<'approved' | 'pending' | 'available'>('approved')
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')

  const [previewCourse, setPreviewCourse] = useState<StudentCourseItem | null>(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const [enrollLoading, setEnrollLoading] = useState<number | string | null>(null)
  const [showThankYouModal, setShowThankYouModal] = useState(false)
  const [enrolledCourse, setEnrolledCourse] = useState<StudentCourseItem | null>(null)

  const [recommendations, setRecommendations] = useState<StudentCourseItem[]>([])
  const [recoLoading, setRecoLoading] = useState(false)

  const welcomeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const enrollmentsHashRef = useRef('')

  useEffect(() => {
    const searchQuery = new URLSearchParams(location.search).get('search')
    if (searchQuery) {
      setSearchTerm(decodeURIComponent(searchQuery))
    }
  }, [location.search])

  const fetchAll = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const [courseList, enrollList, categoryList] = await Promise.all([
        getAllCourses(),
        getAllEnrollments(),
        getCourseCategories(),
      ])
      setCourses(Array.isArray(courseList) ? courseList : [])
      const enrollmentsArray: EnrollmentItem[] = Array.isArray(enrollList) ? enrollList : []
      setEnrollments(enrollmentsArray)
      setCategories(Array.isArray(categoryList) ? categoryList : [])
      enrollmentsHashRef.current = enrollmentsArray
        .map((e) => `${e.id}:${e.status}`)
        .sort()
        .join(',')
    } catch (err: unknown) {
      setError((err as { message?: string })?.message || 'Gagal memuat daftar kursus')
      setCourses([])
      setEnrollments([])
      enrollmentsHashRef.current = ''
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAll()
  }, [fetchAll])

  const fetchEnrollments = useCallback(async () => {
    try {
      const enrollList = await getAllEnrollments()
      const enrollmentsArray: EnrollmentItem[] = Array.isArray(enrollList) ? enrollList : []
      const newHash = enrollmentsArray
        .map((e) => `${e.id}:${e.status}`)
        .sort()
        .join(',')
      if (newHash !== enrollmentsHashRef.current) {
        enrollmentsHashRef.current = newHash
        setEnrollments(enrollmentsArray)
      }
    } catch {
      if (enrollmentsHashRef.current !== '') {
        enrollmentsHashRef.current = ''
        setEnrollments([])
      }
    }
  }, [])

  useEffect(() => {
    const interval = setInterval(fetchEnrollments, 30000)
    const onPaymentVerified = () => fetchEnrollments()
    window.addEventListener('paymentVerified', onPaymentVerified)
    return () => {
      clearInterval(interval)
      window.removeEventListener('paymentVerified', onPaymentVerified)
    }
  }, [fetchEnrollments])

  const getEnrollment = useCallback(
    (courseId: number | string): EnrollmentItem | null => {
      const matches = enrollments.filter((e) => String(e.course_id) === String(courseId))
      if (matches.length === 0) return null
      return (
        matches.find((e) => e.status === 'approved') ||
        matches.find((e) => e.status === 'pending') ||
        matches.find((e) => e.status === 'rejected') ||
        matches[0]
      )
    },
    [enrollments],
  )

  const ensureEnrollmentIfNeeded = useCallback(
    async (courseId: number | string) => {
      try {
        if (!getEnrollment(courseId)) {
          const fd = new FormData()
          fd.append('course_id', String(courseId))
          await createEnrollment(courseId, fd)
          await fetchEnrollments()
        }
      } catch {
        // ignore if already enrolled on server
      }
    },
    [fetchEnrollments, getEnrollment],
  )

  useEffect(() => {
    const params = new URLSearchParams(location.search)
    const shouldWelcome = params.get('welcome') === '1'
    const targetId = params.get('courseId')
    if (!shouldWelcome || !targetId || courses.length === 0) return

    const selected = courses.find((c) => String(c.id) === String(targetId))
    if (!selected) return

    setEnrolledCourse(selected)
    setShowThankYouModal(true)
    welcomeTimerRef.current = setTimeout(async () => {
      setShowThankYouModal(false)
      await ensureEnrollmentIfNeeded(selected.id)
      navigate(`/student/course/${selected.id}`)
    }, 3000)

    return () => {
      if (welcomeTimerRef.current) {
        clearTimeout(welcomeTimerRef.current)
        welcomeTimerRef.current = null
      }
    }
  }, [courses, location.search, navigate, ensureEnrollmentIfNeeded])

  const filteredCourses = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return courses.filter((course) => {
      const matchesSearch =
        !q ||
        course.title?.toLowerCase().includes(q) ||
        stripHtml(course.description).toLowerCase().includes(q) ||
        (course.instructor || course.created_by || '').toLowerCase().includes(q)

      const matchesCategory =
        selectedCategory === 'all' ||
        String(course.category?.id || '') === selectedCategory

      const free = isFreeCourse(course)
      const matchesPrice =
        priceFilter === 'all' ||
        (priceFilter === 'free' && free) ||
        (priceFilter === 'paid' && !free)

      return matchesSearch && matchesCategory && matchesPrice
    })
  }, [courses, searchTerm, selectedCategory, priceFilter])

  const { approvedCourses, pendingCourses, availableCourses } = useMemo(() => {
    const approved: StudentCourseItem[] = []
    const pending: StudentCourseItem[] = []
    const available: StudentCourseItem[] = []

    for (const course of filteredCourses) {
      const enr = getEnrollment(course.id)
      if (enr?.status === 'approved') approved.push(course)
      else if (enr?.status === 'pending') pending.push(course)
      else available.push(course)
    }
    return {
      approvedCourses: approved,
      pendingCourses: pending,
      availableCourses: available,
    }
  }, [filteredCourses, getEnrollment])

  const hasApprovedEnrollment = approvedCourses.length > 0

  useEffect(() => {
    if (!hasApprovedEnrollment) {
      setRecommendations([])
      return
    }
    const fetchRecos = async () => {
      setRecoLoading(true)
      try {
        const data = await getCourseRecommendations(5)
        setRecommendations(Array.isArray(data) ? data : [])
      } catch {
        setRecommendations([])
      } finally {
        setRecoLoading(false)
      }
    }
    fetchRecos()
  }, [hasApprovedEnrollment])

  const activeTabCourses =
    activeTab === 'approved'
      ? approvedCourses
      : activeTab === 'pending'
        ? pendingCourses
        : availableCourses

  const handleEnroll = async (course: StudentCourseItem) => {
    if (isFreeCourse(course)) {
      setEnrollLoading(course.id)
      try {
        const fd = new FormData()
        fd.append('course_id', String(course.id))
        await createEnrollment(course.id, fd)
        await fetchEnrollments()
        setEnrolledCourse(course)
        setShowThankYouModal(true)
        welcomeTimerRef.current = setTimeout(() => {
          setShowThankYouModal(false)
          navigate(`/student/course/${course.id}`)
        }, 3000)
      } catch (err: unknown) {
        const msg = (err as { message?: string })?.message || ''
        if (msg.includes('sudah terdaftar') || msg.toLowerCase().includes('already')) {
          await fetchEnrollments()
          toast.info('Anda sudah terdaftar di kursus ini.')
          navigate(`/student/course/${course.id}`)
        } else {
          toast.error('Gagal mendaftar ke kursus. Silakan coba lagi.')
        }
      } finally {
        setEnrollLoading(null)
      }
      return
    }

    navigate(`/student/payment/${course.id}`, { state: { course } })
  }

  const openPreviewModal = async (course: StudentCourseItem) => {
    setPreviewCourse(course)
    setDetailLoading(true)
    try {
      const detail = await getCourseById(course.id)
      if (detail) setPreviewCourse(detail)
    } catch {
      // keep existing basic course info
    } finally {
      setDetailLoading(false)
    }
  }

  const closeThankYouModal = async () => {
    setShowThankYouModal(false)
    if (welcomeTimerRef.current) {
      clearTimeout(welcomeTimerRef.current)
      welcomeTimerRef.current = null
    }
    if (enrolledCourse) {
      await ensureEnrollmentIfNeeded(enrolledCourse.id)
      navigate(`/student/course/${enrolledCourse.id}`)
    }
  }

  const handleShareCourse = async (course: StudentCourseItem) => {
    const shareUrl = `${window.location.origin}/student/course/${course.id}`
    try {
      if (navigator.share) {
        await navigator.share({
          title: course.title,
          text: stripHtml(course.description),
          url: shareUrl,
        })
      } else {
        await navigator.clipboard.writeText(shareUrl)
      }
      toast.success('Link kursus disalin!')
    } catch {
      toast.info(`Link kursus: ${shareUrl}`)
    }
  }

  return (
    <DashboardLayout title="Kursus Saya">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
              Kursus Saya
            </h1>
            <p className="text-sm text-[#4A5A4A]">
              Kelola kursus yang sedang diikuti dan temukan materi baru.
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg border transition-colors ${
                viewMode === 'grid'
                  ? 'bg-[#587B18] text-white border-[#587B18]'
                  : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F0F7E0]'
              }`}
              aria-label="Tampilan grid"
            >
              <FiGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-lg border transition-colors ${
                viewMode === 'list'
                  ? 'bg-[#587B18] text-white border-[#587B18]'
                  : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F0F7E0]'
              }`}
              aria-label="Tampilan daftar"
            >
              <FiList className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="bg-white rounded-xl border border-[#DDEADD] p-4 grid grid-cols-1 md:grid-cols-4 gap-3">
          <div className="md:col-span-2 relative">
            <FiSearch className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari judul kursus atau instruktur..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-lg border border-[#DDEADD] text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
            />
          </div>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="px-3 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
          >
            <option value="all">Semua Kategori</option>
            {categories.map((cat) => (
              <option key={cat.id} value={String(cat.id)}>
                {cat.name}
              </option>
            ))}
          </select>
          <select
            value={priceFilter}
            onChange={(e) => setPriceFilter(e.target.value as 'all' | 'free' | 'paid')}
            className="px-3 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
          >
            <option value="all">Semua Harga</option>
            <option value="free">Gratis</option>
            <option value="paid">Berbayar</option>
          </select>
        </div>

        {/* Status Tabs */}
        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'approved', label: 'Sedang Dipelajari', count: approvedCourses.length, Icon: FiCheckCircle },
              { key: 'pending', label: 'Menunggu Persetujuan', count: pendingCourses.length, Icon: FiClock },
              { key: 'available', label: 'Katalog Kursus', count: availableCourses.length, Icon: FiBookOpen },
            ] as const
          ).map(({ key, label, count, Icon }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  active
                    ? 'bg-[#587B18] text-white border-[#587B18]'
                    : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F0F7E0] hover:text-[#1A4602]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                <span
                  className={`px-2 py-0.5 rounded-full text-xs ${
                    active ? 'bg-white/20 text-white' : 'bg-[#F0F7E0] text-[#1A4602]'
                  }`}
                >
                  {count}
                </span>
              </button>
            )
          })}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-[#DDEADD] overflow-hidden animate-pulse"
              >
                <div className="h-44 bg-[#F0F7E0]" />
                <div className="p-4 space-y-3">
                  <div className="h-4 bg-[#F0F7E0] rounded w-3/4" />
                  <div className="h-3 bg-[#F7FAF7] rounded w-1/2" />
                  <div className="h-9 bg-[#F0F7E0] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-8 text-center space-y-3">
            <FiAlertCircle className="w-8 h-8 text-red-600 mx-auto" />
            <p className="text-sm font-semibold text-[#1A1F1A]">{error}</p>
            <button
              type="button"
              onClick={fetchAll}
              className="px-4 py-2 rounded-lg bg-[#587B18] text-white text-sm font-semibold"
            >
              Coba Lagi
            </button>
          </div>
        ) : activeTabCourses.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
              <FiBookOpen className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1A1F1A]">
              Tidak ada kursus ditemukan
            </h3>
            <p className="text-sm text-[#4A5A4A]">
              {activeTab === 'approved'
                ? 'Anda belum memiliki kursus aktif. Jelajahi katalog kursus untuk mulai belajar.'
                : 'Coba ubah kata kunci pencarian atau filter kategori Anda.'}
            </p>
            {activeTab !== 'available' && (
              <button
                type="button"
                onClick={() => setActiveTab('available')}
                className="px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold transition-colors"
              >
                Lihat Katalog Kursus
              </button>
            )}
          </div>
        ) : (
          <div
            className={
              viewMode === 'list'
                ? 'space-y-4'
                : 'grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5'
            }
          >
            {activeTabCourses.map((course) => (
              <CardCourseStudent
                key={course.id}
                course={course}
                activeTab={activeTab}
                enrollLoading={enrollLoading}
                viewMode={viewMode}
                onPreview={openPreviewModal}
                onShare={handleShareCourse}
                onEnroll={handleEnroll}
                onNavigate={(id) => navigate(`/student/course/${id}`)}
                getImageUrl={getImageUrl}
                fallbackImg={fallbackImg}
                getDifficultyColor={getDifficultyColor}
                isFreeCourse={isFreeCourse}
              />
            ))}
          </div>
        )}

        {/* Recommendations */}
        {hasApprovedEnrollment && !recoLoading && recommendations.length > 0 && (
          <section className="bg-[#F0F7E0]/60 rounded-xl border border-[#DDEADD] p-5 space-y-4">
            <div className="flex items-center gap-2">
              <FiTrendingUp className="w-5 h-5 text-[#587B18]" />
              <h2 className="text-base font-bold text-[#1A1F1A]">
                Rekomendasi Untuk Anda
              </h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => openPreviewModal(rec)}
                  className="bg-white rounded-xl border border-[#DDEADD] hover:border-[#587B18]/50 cursor-pointer overflow-hidden transition-colors"
                >
                  <img
                    src={getImageUrl(rec.thumbnail)}
                    alt={rec.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null
                      e.currentTarget.src = fallbackImg
                    }}
                    className="w-full h-28 object-cover bg-[#F7FAF7]"
                  />
                  <div className="p-3 space-y-1">
                    {rec.category?.name && (
                      <span className="text-[11px] font-semibold text-[#587B18]">
                        {rec.category.name}
                      </span>
                    )}
                    <h3 className="text-xs font-bold text-[#1A1F1A] line-clamp-2">
                      {rec.title}
                    </h3>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Preview Modal */}
      {previewCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-lg font-bold text-[#1A1F1A]">
                {previewCourse.title}
              </h3>
              <button
                type="button"
                onClick={() => setPreviewCourse(null)}
                className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            <img
              src={getImageUrl(previewCourse.thumbnail)}
              alt={previewCourse.title}
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = fallbackImg
              }}
              className="w-full h-52 object-cover rounded-lg border border-[#DDEADD]"
            />

            <div className="flex flex-wrap items-center gap-3 text-xs text-[#4A5A4A]">
              <span className="inline-flex items-center gap-1.5">
                <FiUser className="w-3.5 h-3.5 text-[#587B18]" />
                {previewCourse.instructor || previewCourse.created_by || 'Instruktur'}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full font-semibold ${getDifficultyColor(previewCourse.level)}`}
              >
                {previewCourse.level || 'Beginner'}
              </span>
              <span className="font-bold text-[#1A4602]">
                {isFreeCourse(previewCourse)
                  ? 'Gratis'
                  : formatRupiah(previewCourse.price)}
              </span>
            </div>

            {detailLoading ? (
              <p className="text-xs text-[#4A5A4A]">Memuat detail kursus...</p>
            ) : (
              previewCourse.description && (
                <p className="text-sm text-[#4A5A4A] leading-relaxed">
                  {stripHtml(previewCourse.description)}
                </p>
              )
            )}

            <div className="flex justify-end gap-2 pt-3 border-t border-[#DDEADD]">
              <button
                type="button"
                onClick={() => setPreviewCourse(null)}
                className="px-4 py-2 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A]"
              >
                Tutup
              </button>
              <button
                type="button"
                onClick={() => {
                  const target = previewCourse
                  setPreviewCourse(null)
                  if (getEnrollment(target.id)?.status === 'approved') {
                    navigate(`/student/course/${target.id}`)
                  } else {
                    handleEnroll(target)
                  }
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
              >
                <FiPlay className="w-4 h-4" />
                <span>
                  {getEnrollment(previewCourse.id)?.status === 'approved'
                    ? 'Lanjutkan Belajar'
                    : isFreeCourse(previewCourse)
                      ? 'Mulai Belajar Gratis'
                      : 'Daftar Sekarang'}
                </span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Welcome Modal */}
      {showThankYouModal && enrolledCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-md w-full p-6 text-center space-y-4">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
              <FiCheckCircle className="w-7 h-7" />
            </div>
            <h3 className="text-lg font-bold text-[#1A1F1A]">
              Selamat Datang di Kursus!
            </h3>
            <p className="text-sm text-[#4A5A4A]">
              Anda telah terdaftar di{' '}
              <span className="font-semibold text-[#1A1F1A]">
                {enrolledCourse.title}
              </span>
              . Mengalihkan ke ruang belajar...
            </p>
            <button
              type="button"
              onClick={closeThankYouModal}
              className="w-full py-2.5 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
            >
              Mulai Belajar Sekarang
            </button>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default CourseStudent
