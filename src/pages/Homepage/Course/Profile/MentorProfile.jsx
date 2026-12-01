import React, { useState, useEffect, useRef } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { getMentorById, getCourseById } from '../../../../utils/api/courses/courseApi'
import { getCourseReviews } from '../../../../utils/api/content/reviewApi'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { getCoursesByMentorName, getPublicCoursesByMentorName } from '../../../../utils/api/courses/CoursebyMentorApi'

const montserratFont = document.createElement('link')
montserratFont.href =
  'https://fonts.googleapis.com/css2?family=Montserrat:wght@300;400;500;600;700;800&display=swap'
montserratFont.rel = 'stylesheet'
document.head.appendChild(montserratFont)

import { FiArrowLeft, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import AvatarCard from './AvatarCard'

// Skeleton UI (bar shimmer seperti contoh)
const MentorProfileSkeleton = () => {
  const Bar = ({ className }) => (
    <div className={`bg-slate-200/70 animate-pulse ${className}`} />
  )

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-slate-50">
        <div className="mx-auto max-w-6xl px-4 py-8">
          <Bar className="h-6 w-28 rounded-full mb-4" />
          <Bar className="h-10 w-64 rounded-lg mb-3" />
          <Bar className="h-5 w-52 rounded-md" />
        </div>
      </div>

      {/* Avatar + icons (desktop) */}
      <div className="hidden lg:block mx-auto max-w-6xl px-4">
        <div className="float-right mt-[-80px] w-[340px] p-6 rounded-3xl bg-white shadow-xl">
          <Bar className="h-44 w-44 rounded-full mx-auto mb-4" />
          <div className="flex justify-center gap-4">
            {[0,1,2,3].map((i) => (
              <Bar key={i} className="h-12 w-12 rounded-xl" />
            ))}
          </div>
        </div>
      </div>

      {/* Stats + Sections container sejajar kiri dengan header */}
      <div className="relative z-10 w-full max-w-3xl px-4 sm:px-6 lg:px-8 pt-6 mt-3 sm:mt-4 md:mt-6 lg:mt-8 mx-auto lg:mx-0 lg:ml-3 xl:ml-8 2xl:ml-12">
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl bg-slate-50 p-4">
            <Bar className="h-6 w-24 rounded-md mb-2" />
            <Bar className="h-4 w-36 rounded-md" />
          </div>
          <div className="rounded-2xl bg-slate-50 p-4">
            <Bar className="h-6 w-24 rounded-md mb-2" />
            <Bar className="h-4 w-36 rounded-md" />
          </div>
        </div>

        {/* Sections */}
        <div className="space-y-5">
          <div className="rounded-2xl bg-slate-50 p-5">
            <Bar className="h-5 w-32 rounded-md mb-4" />
            <Bar className="h-4 w-full rounded-md mb-2" />
            <Bar className="h-4 w-11/12 rounded-md mb-2" />
            <Bar className="h-4 w-2/3 rounded-md" />
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <Bar className="h-5 w-28 rounded-md mb-4 mx-auto" />
            <div className="flex flex-wrap justify-center gap-4">
              {[...Array(7)].map((_, i) => (
                <Bar key={i} className="h-10 w-28 rounded-xl" />
              ))}
            </div>
          </div>
          <div className="rounded-2xl bg-slate-50 p-5">
            <Bar className="h-5 w-40 rounded-md mb-4" />
            <Bar className="h-4 w-10/12 rounded-md mb-2" />
            <Bar className="h-4 w-9/12 rounded-md mb-2" />
            <Bar className="h-4 w-8/12 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  )
}

const MentorProfile = () => {
  const { mentorId } = useParams()
  const location = useLocation()
  const navigate = useNavigate()
  const [currentSlide, setCurrentSlide] = useState(0)
  const carouselRef = useRef(null)
  
  
  const [mentor, setMentor] = useState(
    location.state?.mentor?.data || location.state?.mentor || null,
  )
  
  
  
  const [loading, setLoading] = useState(!mentor && !!mentorId)
  const [error, setError] = useState(null)
  const [mentorCourses, setMentorCourses] = useState(() => {
    const c = location.state?.course
    const mId = location.state?.mentor?.id || location.state?.course?.mentor?.id || null
    if (c && (mId || mentorId)) {
      const courseMentorId = c?.mentor?.id || c?.mentor_id || c?.created_by || c?.user_id
      if (courseMentorId && String(courseMentorId) === String(mId || mentorId)) {
        return [c]
      }
    }
    return []
  })
  // Cache total lessons per course.id fetched from course detail
  const [lessonsMap, setLessonsMap] = useState({})
  const [coursesLoading, setCoursesLoading] = useState(false)
  const [coursesError, setCoursesError] = useState(null)
  const [reviewCount, setReviewCount] = useState(() => {
    const fromCourse = location.state?.course?.mentor?.total_reviews
    if (typeof fromCourse === 'number') return fromCourse
    const fromMentorState = location.state?.mentor?.data?.total_reviews ?? location.state?.mentor?.total_reviews
    if (typeof fromMentorState === 'number') return fromMentorState
    return 0
  })
  // Removed activeSection state as sections are now plain (no interactive selection)

  // Helper: format rupiah
  const formatRupiah = (value) => {
    if (value === null || value === undefined) return ''
    const num = Number(value)
    if (Number.isNaN(num)) return ''
    if (num === 0) return 'GRATIS'
    return `Rp${num.toLocaleString('id-ID')}`
  }

  // Helper: ambil deskripsi singkat dari course
  const getSubtitle = (c) => {
    const raw = c?.subtitle || c?.short_description || c?.tagline || c?.description || ''
    if (typeof raw !== 'string') return ''
    const text = raw.replace(/<[^>]*>/g, '')
    return text.length > 90 ? text.slice(0, 87) + '…' : text
  }

  // Helper: hitung jumlah pelajaran dari chapters->sub_chapters jika tersedia
  const getLessonsCount = (c) => {
    if (!Array.isArray(c?.chapters)) return null
    try {
      return c.chapters.reduce((acc, ch) => acc + (Array.isArray(ch?.sub_chapters) ? ch.sub_chapters.length : 0), 0)
    } catch {
      return null
    }
  }

  // Stabilize derived mentor name from location.state for useEffect deps
  const nameFromStateKey = location.state?.course?.mentor?.name || null

  useEffect(() => {
    // Scroll ke atas saat komponen mount dengan animasi smooth
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })

    const fetchMentorData = async () => {
      if (!mentor && mentorId) {
        setLoading(true)
        setError(null)
        try {
          const mentorData = await getMentorById(mentorId);
          setMentor(mentorData);
          // Jika API mengembalikan daftar courses langsung, gunakan itu
          if (Array.isArray(mentorData?.courses) && mentorData.courses.length > 0) {
            setMentorCourses(mentorData.courses)
          }
        } catch (err) {
          setError(err.message || 'Gagal memuat data mentor')

          // Jika unauthorized, redirect ke login
          if (
            err.message.includes('401') ||
            err.message.includes('Sesi telah berakhir')
          ) {
            navigate('/login', { state: { from: location.pathname } })
          }
        } finally {
          setLoading(false)
        }
      }
    }

    fetchMentorData()
  }, [mentor, mentorId, navigate, location])

  // Fetch mentor courses once mentor data is available
  useEffect(() => {
    const fetchCourses = async () => {
      if (!mentor) return

      // Jika mentor sudah punya courses dari API detail, seed dulu tapi tetap lanjut fetch agar lengkap
      if (Array.isArray(mentor?.courses) && mentor.courses.length > 0) {
        setMentorCourses(mentor.courses)
      }
      setCoursesLoading(true)
      setCoursesError(null)
      try {
        // Utama: ambil kursus publik berdasarkan nama (created_by) agar mentor lain juga tampil
        const name = mentor?.name || mentor?.user?.name || nameFromStateKey
        if (name) {
          const publicList = await getPublicCoursesByMentorName(name)
          if (Array.isArray(publicList) && publicList.length > 0) {
            setMentorCourses(publicList)
            return
          }

          // Fallback: gunakan endpoint khusus mentor (bisa scoped ke yang login)
          const byName = await getCoursesByMentorName(name)
          setMentorCourses(Array.isArray(byName) ? byName : [])
          return
        }
        // Jika tidak ada nama, kosongkan list agar UI menampilkan pesan default
        setMentorCourses([])
      } catch (e) {
        setCoursesError(e?.message || 'Gagal memuat kursus mentor')
        // Jangan kosongkan seeded courses jika ada
      } finally {
        setCoursesLoading(false)
      }
    }

    fetchCourses()
  }, [mentor, mentorId, nameFromStateKey])

  // Pastikan index slide tetap valid saat jumlah kursus berubah
  useEffect(() => {
    if (!Array.isArray(mentorCourses)) return
    setCurrentSlide((prev) => {
      const lastIndex = Math.max(0, mentorCourses.length - 1)
      return Math.min(prev, lastIndex)
    })
  }, [mentorCourses])

  // After mentorCourses are available, lazily fetch course details to compute total lessons
  useEffect(() => {
    const loadMissingLessons = async () => {
      if (!Array.isArray(mentorCourses) || mentorCourses.length === 0) return

      // Find course IDs that don't have lessons cached yet
      const missingIds = mentorCourses
        .map((c) => c?.id)
        .filter((id) => id != null && lessonsMap[id] == null)

      if (missingIds.length === 0) return

      // Limit parallel fetches to avoid excessive requests on large lists
      const idsToFetch = missingIds.slice(0, 12)

      try {
        const results = await Promise.all(
          idsToFetch.map((id) =>
            getCourseById(id)
              .then((detail) => ({ id, detail }))
              .catch(() => null),
          ),
        )

        const next = {}
        results.forEach((res) => {
          if (!res) return
          const { id, detail } = res
          let total = 0
          const chapters = Array.isArray(detail?.chapters)
            ? detail.chapters
            : Array.isArray(detail?.data?.chapters)
            ? detail.data.chapters
            : null
          if (Array.isArray(chapters)) {
            try {
              total = chapters.reduce(
                (acc, ch) => acc + (Array.isArray(ch?.sub_chapters) ? ch.sub_chapters.length : 0),
                0,
              )
            } catch {
              // Ignore reduce errors
            }
          } else if (Array.isArray(detail?.sections)) {
            try {
              total = detail.sections.reduce(
                (acc, s) => acc + (Array.isArray(s?.lessons) ? s.lessons.length : 0),
                0,
              )
            } catch {
              // Ignore reduce errors
            }
          }
          if (total > 0) {
            next[id] = total
          }
        })
        if (Object.keys(next).length > 0) {
          setLessonsMap((prev) => ({ ...prev, ...next }))
        }
      } catch {
        // Ignore fetch errors silently
      }
    }

    loadMissingLessons()
    // We intentionally do NOT include lessonsMap in deps to avoid refetching; updates merge into state
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mentorCourses])

  // Compute total review count
  useEffect(() => {
    // Highest priority: value passed from Course Detail page
    const fromCourse = location.state?.course?.mentor?.total_reviews
    if (typeof fromCourse === 'number') {
      setReviewCount(fromCourse)
      return
    }

    // Next priority: value from mentor API if present
    if (typeof mentor?.total_reviews === 'number') {
      setReviewCount(mentor.total_reviews)
      return
    }

    // Fallback: sum reviews across mentor courses
    const calc = async () => {
      if (!mentorCourses || mentorCourses.length === 0) return
      try {
        const lists = await Promise.all(
          mentorCourses.map((c) =>
            getCourseReviews(c.id).then((res) => (Array.isArray(res) ? res.length : 0)).catch(() => 0),
          ),
        )
        const total = lists.reduce((a, b) => a + b, 0)
        setReviewCount(total)
      } catch {
        // keep silent; don't block page rendering
      }
    }
    calc()
  }, [mentor, mentorCourses, location.state])

  // Loading state: use skeleton matching final layout
  if (loading) {
    return (
      <MentorProfileSkeleton />
    )
  }

  // Error state yang lebih informatif dan menarik
  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-white flex items-center justify-center px-4">
        <div className="text-center max-w-md bg-white rounded-2xl shadow-lg p-8 border border-red-100">
          {/* Error icon */}
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg
              className="w-8 h-8 text-red-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
          </div>

          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Oops! Terjadi Kesalahan
          </h3>
          <p className="text-red-500 text-sm mb-6">{error}</p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-all duration-200 transform hover:scale-105 font-medium"
            >
              Coba Lagi
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all duration-200 transform hover:scale-105 font-medium flex items-center justify-center gap-2"
            >
              <FiArrowLeft size={16} />
              Kembali ke Beranda
            </button>
          </div>
        </div>
      </div>
    )
  }

  if (!mentor) {
    return null
  }

  return (
    <div className="md:min-h-screen bg-gradient-to-br from-pink-50 via-white to-pink-50 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-pink-200 rounded-full opacity-20 blur-3xl"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full opacity-20 blur-3xl"></div>
      </div>


      {/* Header Section dengan gradient yang lebih menarik */}
      <div className="relative z-10">
        {/* Mobile/tablet header - Centered */}
        <div className="block md:hidden bg-gradient-to-br from-pink-100 to-pink-200 pt-3 pb-2 mb-2 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-400/10 to-purple-400/10"></div>
          <div className="relative flex flex-col items-center w-full max-w-md mx-auto px-2 sm:px-4 text-center">
            <div className="mb-3 mt-1">
              <span className="text-sm font-bold text-gray-900 tracking-normal">
                INSTRUKTUR
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-0 leading-tight font-inter tracking-tight">
              {mentor?.name || '-'}
            </h1>
            <div className="mb-1">
              <span className="text-base sm:text-lg font-semibold text-gray-900 font-inter">
                {mentor?.job_role || 'Mentor'}
              </span>
            </div>
          </div>
        </div>

        {/* Desktop header - Centered container with safe padding for avatar */}
        <div className="hidden md:block bg-gradient-to-br from-pink-50 to-pink-100 min-h-[162px] relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-pink-400/10 to-purple-400/10"></div>
          <div className="relative max-w-6xl mx-auto px-5 lg:px-6 xl:px-12 2xl:px-8 pt-6 pb-4 lg:pr-[400px] xl:pr-[420px] 2xl:pr-[440px]">
            <div className="text-center lg:text-left">
              <div className="mb-3 mt-1">
                <span className="text-base font-bold text-gray-900 tracking-normal">
                  INSTRUKTUR
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-1.5 font-inter tracking-tight">
                {mentor?.name || 'Nama Mentor'}
              </h1>
              <div>
                <span className="text-base md:text-lg font-semibold text-gray-900 font-inter">
                  {mentor?.job_role || 'Mentor'}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Avatar Card Component */}
      <AvatarCard mentor={mentor} />

      {/* Content Section */}
      <div className="relative z-10 w-full max-w-6xl px-4 sm:px-6 lg:px-8 xl:px-12 2xl:px-8 py-6 sm:py-8 lg:py-10 mx-auto lg:pr-[400px] xl:pr-[420px] 2xl:pr-[440px]">
        {/* Stats - simple text (no card, no icon) */}
        <div
          className="flex flex-wrap items-center justify-center lg:justify-start gap-8 sm:gap-10 md:gap-12 mb-6 sm:mb-8 animate-fade-in-up text-center lg:text-left ml-0"
          style={{ animationDelay: '0.2s' }}
        >
          <div className="flex flex-col w-fit">
            <span className="text-xl md:text-xl lg:text-xl font-extrabold text-gray-900">
              {typeof mentor?.total_enrollments === 'number' ? mentor.total_enrollments.toLocaleString('id-ID') : '0'}
            </span>
            <span className="text-sm md:text-base lg:text-base text-gray-900">
              Total pembelajar
            </span>
          </div>

          <div className="flex flex-col ml-0 lg:ml-6">
            <span className="text-xl md:text-xl lg:text-xl font-extrabold text-gray-900">
              {typeof reviewCount === 'number' ? reviewCount.toLocaleString('id-ID') : '0'}
            </span>
            <span className="text-sm md:text-base lg:text-base text-gray-900">
              Ulasan
            </span>
          </div>
        </div>

        {/* Content sections dengan animasi bertahap */}
        <div
          className="space-y-4 sm:space-y-5 md:space-y-6 animate-fade-in-up ml-0"
          style={{ animationDelay: '0.4s' }}
        >
          {/* About Section - plain */}
          <div className="pt-0">
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-2 sm:mb-3">
              Tentang saya
            </h3>
            <div className="text-gray-800 leading-relaxed text-xs sm:text-sm md:text-base">
              {mentor?.bio || 'Belum ada informasi tentang mentor ini.'}
            </div>
          </div>

          {/* Kursus saya */}
          <div className="pt-2">
            <h4 className="text-lg sm:text-xl md:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
              Kursus saya {mentorCourses?.length ? `(${mentorCourses.length})` : ''}
            </h4>

            {coursesLoading ? (
              <>
                {/* Mobile carousel skeleton */}
                <div className="sm:hidden -mx-4 px-4">
                  <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="min-w-[85%] snap-center bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm p-4 animate-pulse">
                        <div className="h-40 w-full bg-gray-200 rounded-lg mb-3"></div>
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                      </div>
                    ))}
                  </div>
                </div>
                {/* Tablet/desktop grid skeleton */}
                <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm p-4 animate-pulse">
                      <div className="h-40 w-full bg-gray-200 rounded-lg mb-3"></div>
                      <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                      <div className="h-4 bg-gray-100 rounded w-1/3"></div>
                    </div>
                  ))}
                </div>
              </>
            ) : coursesError ? (
              <div className="text-red-600 text-sm">{coursesError}</div>
            ) : mentorCourses && mentorCourses.length > 0 ? (
              <>
                {/* Mobile slider (button only, no swipe) */}
                <div className="sm:hidden -mx-4 px-4 relative">
                  {currentSlide > 0 && (
                    <button
                      onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
                      className="absolute left-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white shadow-md ring-1 ring-pink-200 flex items-center justify-center text-gray-700"
                      aria-label="Sebelumnya"
                    >
                      <FiChevronLeft size={24} />
                    </button>
                  )}

                  <div
                    ref={carouselRef}
                    className="overflow-hidden pb-2"
                  >
                    <div
                      className="flex transition-transform duration-300 ease-out"
                      style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                    >
                      {mentorCourses.map((course, idx) => {
                      const thumb = course.thumbnail || course.image || course.cover || course.banner
                      const imgUrl = thumb ? getAssetUrl(thumb) : '/images/course-placeholder.jpg'
                      const rawPrice = course.price
                      const isFree = !!course.is_free || Number(rawPrice) === 0 || String(rawPrice).toLowerCase() === 'free'
                      const priceText = formatRupiah(rawPrice)
                      const originalPrice = Number(course.original_price || course.base_price || 0)
                      const hasDiscount = !isFree && originalPrice > Number(course.price || 0)
                      const rating = typeof course.rating === 'number' ? course.rating : null
                      const totalReviews = typeof course.total_reviews === 'number' ? course.total_reviews : null
                      const lessons = lessonsMap[course.id] ?? getLessonsCount(course)

                      return (
                        <div
                          key={course.id || idx}
                          className="w-full flex-shrink-0 flex justify-center"
                        >
                          <div
                            className="w-[85%] bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer"
                            onClick={() => navigate(`/courses/${course.id}`)}
                          >
                            <div className="bg-gray-100">
                              <img src={imgUrl} alt={course.title || `Course ${idx + 1}`} className="w-full h-28 object-cover" />
                            </div>
                            <div className="p-2.5">
                              <h5 className="font-bold text-gray-900 text-base line-clamp-2 mb-1">
                                {course.title || 'Tanpa judul'}
                              </h5>
                              {getSubtitle(course) && (
                                <div className="text-gray-600 text-[13px] line-clamp-2 mb-1">{getSubtitle(course)}</div>
                              )}
                              <div className="text-[11px] text-gray-700 font-medium mb-3">{mentor?.name || course.mentor?.name || 'Instruktur'}</div>

                            {/* Badges row */}
                            <div className="flex flex-wrap items-center gap-1 mb-3">
                              {typeof rating === 'number' && (
                                <span className="px-1.5 py-0.5 rounded-md border text-[11px] text-gray-800 flex items-center gap-0">
                                  <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-amber-600" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                                  {String(rating.toFixed(1)).replace('.', ',')}
                                </span>
                              )}
                              {typeof totalReviews === 'number' && (
                                <span className="px-1.5 py-0.5 rounded-md border text-[11px] text-gray-800">{totalReviews} ulasan</span>
                              )}
                              {typeof lessons === 'number' && lessons > 0 && (
                                <span className="px-1.5 py-0.5 rounded-md border text-[11px] text-gray-800">{lessons} pelajaran</span>
                              )}
                            </div>

                            {/* Price */}
                            <div className="flex items-baseline gap-2 mt-3">
                              <div className={`text-sm font-extrabold ${isFree ? 'text-emerald-600' : 'text-gray-900'}`}>
                                {isFree || !rawPrice ? 'Free' : priceText}
                              </div>
                              {hasDiscount && (
                                <div className="text-xs text-gray-500 line-through">{`Rp${originalPrice.toLocaleString('id-ID')}`}</div>
                              )}
                            </div>
                            </div>
                          </div>
                        </div>
                      )
                      })}
                    </div>
                  </div>

                  {currentSlide < mentorCourses.length - 1 && (
                    <button
                      onClick={() => setCurrentSlide((prev) => Math.min(mentorCourses.length - 1, prev + 1))}
                      className="absolute right-2 top-1/2 -translate-y-1/2 z-10 w-12 h-12 rounded-full bg-white shadow-md ring-1 ring-pink-200 flex items-center justify-center text-gray-700"
                      aria-label="Berikutnya"
                    >
                      <FiChevronRight size={24} />
                    </button>
                  )}
                </div>
                {/* Tablet/desktop grid */}
                <div className="hidden sm:grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {mentorCourses.map((course, idx) => {
                    const thumb = course.thumbnail || course.image || course.cover || course.banner
                    const imgUrl = thumb ? getAssetUrl(thumb) : '/images/course-placeholder.jpg'
                    const rawPrice = course.price
                    const isFree = !!course.is_free || Number(rawPrice) === 0 || String(rawPrice).toLowerCase() === 'free'
                    const priceText = formatRupiah(rawPrice)
                    const originalPrice = Number(course.original_price || course.base_price || 0)
                    const hasDiscount = !isFree && originalPrice > Number(course.price || 0)
                    const rating = typeof course.rating === 'number' ? course.rating : null
                    const totalReviews = typeof course.total_reviews === 'number' ? course.total_reviews : null
                    const lessons = lessonsMap[course.id] ?? getLessonsCount(course)

                    return (
                      <div
                        key={course.id || idx}
                        className="bg-white rounded-2xl border border-gray-100 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-200 cursor-pointer"
                        onClick={() => navigate(`/courses/${course.id}`)}
                      >
                        <div className="bg-gray-100">
                          <img src={imgUrl} alt={course.title || `Course ${idx + 1}`} className="w-full h-40 object-cover" />
                        </div>
                        <div className="p-4">
                          <h5 className="font-bold text-gray-900 text-base line-clamp-2 mb-1">
                            {course.title || 'Tanpa judul'}
                          </h5>
                          {getSubtitle(course) && (
                            <div className="text-gray-600 text-sm line-clamp-2 mb-1">{getSubtitle(course)}</div>
                          )}
                          <div className="text-xs text-gray-700 font-medium mb-3">{mentor?.name || course.mentor?.name || 'Instruktur'}</div>

                          {/* Badges row */}
                          <div className="flex flex-wrap items-center gap-1 mb-3">
                            {typeof rating === 'number' && (
                              <span className="px-1.5 py-0.5 rounded-md border text-[11px] text-gray-800 flex items-center gap-0">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 text-amber-600" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
                                {String(rating.toFixed(1)).replace('.', ',')}
                              </span>
                            )}
                            {typeof totalReviews === 'number' && (
                              <span className="px-1.5 py-0.5 rounded-md border text-[11px] text-gray-800">{totalReviews} ulasan</span>
                            )}
                            {typeof lessons === 'number' && lessons > 0 && (
                              <span className="px-1.5 py-0.5 rounded-md border text-[11px] text-gray-800">{lessons} pelajaran</span>
                            )}
                          </div>

                          {/* Price */}
                          <div className="flex items-baseline gap-2 mt-4">
                            <div className={`text-sm font-extrabold ${isFree ? 'text-emerald-600' : 'text-gray-900'}`}>
                              {isFree || !rawPrice ? 'Free' : priceText}
                            </div>
                            {hasDiscount && (
                              <div className="text-xs text-gray-500 line-through">{`Rp${originalPrice.toLocaleString('id-ID')}`}</div>
                            )}
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <div className="text-gray-500 text-sm -mt-1">Belum ada kursus dari mentor ini.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default MentorProfile

