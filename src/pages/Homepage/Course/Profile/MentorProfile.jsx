import React, { useState, useEffect, useRef } from 'react'
import { useParams, useLocation, useNavigate, Link } from 'react-router-dom'
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Users,
  MessageSquare,
  Star,
  BookOpen,
  AlertTriangle,
} from 'lucide-react'
import { getMentorById, getCourseById } from '../../../../utils/api/courses/courseApi'
import { getCourseReviews } from '../../../../utils/api/content/reviewApi'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { getCoursesByMentorName, getPublicCoursesByMentorName } from '../../../../utils/api/courses/CoursebyMentorApi'
import { Badge } from '../../../../components/ui/badge'
import AvatarCard from './AvatarCard'

// Skeleton UI matching final layout
const MentorProfileSkeleton = () => {
  const Bar = ({ className }) => (
    <div className={`bg-[#F0F7E0] animate-pulse ${className}`} />
  )

  return (
    <div className="min-h-screen bg-white">
      {/* Banner skeleton */}
      <div className="w-full bg-[#587B18] py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-[1360px] mx-auto animate-pulse space-y-4">
          <div className="h-4 w-48 bg-white/25 rounded" />
          <div className="h-6 w-28 bg-white/20 rounded-full" />
          <div className="h-10 sm:h-12 w-72 max-w-full bg-white/25 rounded-lg" />
          <div className="h-5 w-48 bg-white/20 rounded" />
        </div>
      </div>

      {/* Main 2-column skeleton */}
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
        <div className="lg:col-span-8 order-2 lg:order-1 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {[0, 1].map((i) => (
              <div key={i} className="rounded-[20px] bg-[#F7FAF7] border border-[#DDEADD] p-5 flex items-center gap-4">
                <Bar className="h-12 w-12 rounded-xl shrink-0" />
                <div className="space-y-2 flex-1">
                  <Bar className="h-6 w-20 rounded" />
                  <Bar className="h-4 w-28 rounded" />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-[20px] bg-white border border-[#DDEADD] p-6 space-y-3">
            <Bar className="h-6 w-36 rounded" />
            <Bar className="h-4 w-full rounded" />
            <Bar className="h-4 w-11/12 rounded" />
            <Bar className="h-4 w-2/3 rounded" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="rounded-[20px] bg-white border border-[#DDEADD] overflow-hidden">
                <Bar className="aspect-[16/9] w-full" />
                <div className="p-4 space-y-3">
                  <Bar className="h-5 w-4/5 rounded" />
                  <Bar className="h-4 w-full rounded" />
                  <Bar className="h-4 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 order-1 lg:order-2">
          <div className="rounded-[20px] bg-white border border-[#DDEADD] p-6 sm:p-8 flex flex-col items-center">
            <Bar className="h-36 w-36 rounded-full mb-5" />
            <Bar className="h-5 w-40 rounded mb-2" />
            <Bar className="h-4 w-28 rounded mb-6" />
            <div className="flex gap-3">
              {[0, 1, 2, 3].map((i) => (
                <Bar key={i} className="h-11 w-11 rounded-xl" />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const formatRupiah = (value) => {
  if (value === null || value === undefined) return ''
  const num = Number(value)
  if (Number.isNaN(num)) return ''
  if (num === 0) return 'GRATIS'
  return `Rp${num.toLocaleString('id-ID')}`
}

const getSubtitle = (c) => {
  const raw = c?.subtitle || c?.short_description || c?.tagline || c?.description || ''
  if (typeof raw !== 'string') return ''
  const text = raw.replace(/<[^>]*>/g, '')
  return text.length > 90 ? text.slice(0, 87) + '…' : text
}

const getLessonsCount = (c) => {
  if (!Array.isArray(c?.chapters)) return null
  try {
    return c.chapters.reduce((acc, ch) => acc + (Array.isArray(ch?.sub_chapters) ? ch.sub_chapters.length : 0), 0)
  } catch {
    return null
  }
}

const MentorCourseCard = ({ course, idx, mentorName, lessons, onSelect }) => {
  const thumb = course.thumbnail || course.image || course.cover || course.banner
  const imgUrl = thumb ? getAssetUrl(thumb) : '/images/course-placeholder.jpg'
  const rawPrice = course.price
  const isFree = !!course.is_free || Number(rawPrice) === 0 || String(rawPrice).toLowerCase() === 'free'
  const priceText = formatRupiah(rawPrice)
  const originalPrice = Number(course.original_price || course.base_price || 0)
  const hasDiscount = !isFree && originalPrice > Number(course.price || 0)
  const rating = typeof course.rating === 'number' ? course.rating : null
  const totalReviews = typeof course.total_reviews === 'number' ? course.total_reviews : null

  return (
    <div
      onClick={onSelect}
      className="bg-white rounded-[20px] border border-[#DDEADD] overflow-hidden shadow-[0_1px_3px_0_rgba(8,21,1,0.06)] hover:shadow-[0_10px_25px_-5px_rgba(8,21,1,0.08)] hover:border-[#587B18]/40 transition-all duration-200 cursor-pointer flex flex-col h-full group"
    >
      <div className="bg-[#F0F7E0] aspect-[16/9] w-full overflow-hidden">
        <img
          src={imgUrl}
          alt={course.title || `Course ${idx + 1}`}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <div className="p-4 sm:p-5 flex flex-col flex-1">
        <h3 className="font-bold text-[#1A1F1A] text-base leading-snug line-clamp-2 mb-1.5 group-hover:text-[#587B18] transition-colors">
          {course.title || 'Tanpa judul'}
        </h3>

        {getSubtitle(course) && (
          <p className="text-[#4A5A4A] text-xs sm:text-sm line-clamp-2 mb-2">
            {getSubtitle(course)}
          </p>
        )}

        <p className="text-xs text-[#4A5A4A] font-medium mb-3">
          {mentorName || course.mentor?.name || 'Instruktur'}
        </p>

        {/* Badges row */}
        <div className="flex flex-wrap items-center gap-1.5 mb-4">
          {typeof rating === 'number' && (
            <Badge
              variant="outline"
              className="bg-[#F4F7EA] border-[#D6DFBD] text-[#1A4602] rounded-full px-2 py-0.5 text-[11px] font-semibold flex items-center gap-1"
            >
              <Star className="w-3 h-3 fill-[#C9D829] text-[#C9D829]" />
              {String(rating.toFixed(1)).replace('.', ',')}
            </Badge>
          )}
          {typeof totalReviews === 'number' && (
            <Badge
              variant="outline"
              className="bg-[#F7FAF7] border-[#DDEADD] text-[#4A5A4A] rounded-full px-2 py-0.5 text-[11px] font-medium"
            >
              {totalReviews} ulasan
            </Badge>
          )}
          {typeof lessons === 'number' && lessons > 0 && (
            <Badge
              variant="outline"
              className="bg-[#F7FAF7] border-[#DDEADD] text-[#4A5A4A] rounded-full px-2 py-0.5 text-[11px] font-medium flex items-center gap-1"
            >
              <BookOpen className="w-3 h-3 text-[#587B18]" />
              {lessons} pelajaran
            </Badge>
          )}
        </div>

        {/* Price */}
        <div className="flex items-baseline gap-2 pt-3 mt-auto border-t border-[#F0F7E0]">
          <span className={`text-sm sm:text-base font-extrabold ${isFree ? 'text-[#587B18]' : 'text-[#1A4602]'}`}>
            {isFree || !rawPrice ? 'Free' : priceText}
          </span>
          {hasDiscount && (
            <span className="text-xs text-[#8E9B8E] line-through">
              {`Rp${originalPrice.toLocaleString('id-ID')}`}
            </span>
          )}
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

  const nameFromStateKey = location.state?.course?.mentor?.name || null

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })

    const fetchMentorData = async () => {
      if (!mentor && mentorId) {
        setLoading(true)
        setError(null)
        try {
          const mentorData = await getMentorById(mentorId)
          setMentor(mentorData)
          if (Array.isArray(mentorData?.courses) && mentorData.courses.length > 0) {
            setMentorCourses(mentorData.courses)
          }
        } catch (err) {
          setError(err.message || 'Gagal memuat data mentor')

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

  useEffect(() => {
    const fetchCourses = async () => {
      if (!mentor) return

      if (Array.isArray(mentor?.courses) && mentor.courses.length > 0) {
        setMentorCourses(mentor.courses)
      }
      setCoursesLoading(true)
      setCoursesError(null)
      try {
        const name = mentor?.name || mentor?.user?.name || nameFromStateKey
        if (name) {
          const publicList = await getPublicCoursesByMentorName(name)
          if (Array.isArray(publicList) && publicList.length > 0) {
            setMentorCourses(publicList)
            return
          }

          const byName = await getCoursesByMentorName(name)
          setMentorCourses(Array.isArray(byName) ? byName : [])
          return
        }
        setMentorCourses([])
      } catch (e) {
        setCoursesError(e?.message || 'Gagal memuat kursus mentor')
      } finally {
        setCoursesLoading(false)
      }
    }

    fetchCourses()
  }, [mentor, mentorId, nameFromStateKey])

  useEffect(() => {
    if (!Array.isArray(mentorCourses)) return
    setCurrentSlide((prev) => {
      const lastIndex = Math.max(0, mentorCourses.length - 1)
      return Math.min(prev, lastIndex)
    })
  }, [mentorCourses])

  useEffect(() => {
    const loadMissingLessons = async () => {
      if (!Array.isArray(mentorCourses) || mentorCourses.length === 0) return

      const missingIds = mentorCourses
        .map((c) => c?.id)
        .filter((id) => id != null && lessonsMap[id] == null)

      if (missingIds.length === 0) return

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
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mentorCourses])

  useEffect(() => {
    const fromCourse = location.state?.course?.mentor?.total_reviews
    if (typeof fromCourse === 'number') {
      setReviewCount(fromCourse)
      return
    }

    if (typeof mentor?.total_reviews === 'number') {
      setReviewCount(mentor.total_reviews)
      return
    }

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

  if (loading) {
    return <MentorProfileSkeleton />
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#F7FAF7] flex items-center justify-center px-4 py-12">
        <div className="text-center max-w-md w-full bg-white rounded-[20px] shadow-[0_10px_25px_-5px_rgba(8,21,1,0.08)] p-8 border border-[#DDEADD]">
          <div className="w-16 h-16 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>

          <h3 className="text-xl font-bold text-[#1A1F1A] mb-2">
            Oops! Terjadi Kesalahan
          </h3>
          <p className="text-red-600 text-sm mb-6">{error}</p>

          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#587B18] text-white rounded-full hover:bg-[#1A4602] transition-colors font-semibold text-sm cursor-pointer"
            >
              Coba Lagi
            </button>
            <button
              onClick={() => navigate('/')}
              className="px-6 py-2.5 bg-white border border-[#DDEADD] text-[#1A1F1A] rounded-full hover:bg-[#F7FAF7] transition-colors font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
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
    <div className="min-h-screen bg-white text-[#1A1F1A] flex flex-col">
      {/* Top Page Banner (full-bleed olive green, flush with Navbar) */}
      <section className="w-full bg-[#587B18] text-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/75 mb-4"
          >
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <Link to="/courses" className="hover:text-white transition-colors">
              Kursus
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <span className="text-white font-medium">Profil Instruktur</span>
          </nav>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
            {mentor?.name || 'Nama Mentor'}
          </h1>
          <p className="text-white/85 text-base sm:text-lg font-medium mt-2">
            {mentor?.job_role || 'Mentor'}
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Right Sidebar: Avatar & Social Card (appears first on mobile, sticky right on desktop) */}
          <aside className="lg:col-span-4 order-1 lg:order-2 lg:sticky lg:top-24">
            <AvatarCard mentor={mentor} />
          </aside>

          {/* Left Column: Stats, Bio, Courses */}
          <div className="lg:col-span-8 order-2 lg:order-1 space-y-8">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6 text-[#587B18]" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#1A4602] leading-tight">
                    {typeof mentor?.total_enrollments === 'number'
                      ? mentor.total_enrollments.toLocaleString('id-ID')
                      : '0'}
                  </div>
                  <div className="text-sm text-[#4A5A4A] font-medium">
                    Total pembelajar
                  </div>
                </div>
              </div>

              <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-5 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center shrink-0">
                  <MessageSquare className="w-6 h-6 text-[#587B18]" />
                </div>
                <div>
                  <div className="text-2xl font-extrabold text-[#1A4602] leading-tight">
                    {typeof reviewCount === 'number'
                      ? reviewCount.toLocaleString('id-ID')
                      : '0'}
                  </div>
                  <div className="text-sm text-[#4A5A4A] font-medium">
                    Ulasan
                  </div>
                </div>
              </div>
            </div>

            {/* Tentang Saya */}
            <section className="bg-white border border-[#DDEADD] rounded-[20px] p-6 sm:p-7 shadow-[0_1px_3px_0_rgba(8,21,1,0.06)]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1F1A] mb-3">
                Tentang saya
              </h2>
              <div className="text-[#4A5A4A] leading-relaxed text-sm sm:text-base whitespace-pre-line">
                {mentor?.bio || 'Belum ada informasi tentang mentor ini.'}
              </div>
            </section>

            {/* Kursus Saya */}
            <section>
              <div className="flex items-center justify-between gap-4 mb-5">
                <h2 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
                  Kursus saya {mentorCourses?.length ? `(${mentorCourses.length})` : ''}
                </h2>
              </div>

              {coursesLoading ? (
                <>
                  {/* Mobile carousel skeleton */}
                  <div className="sm:hidden">
                    <div className="flex overflow-x-auto snap-x snap-mandatory gap-4 pb-2">
                      {[...Array(3)].map((_, i) => (
                        <div
                          key={i}
                          className="min-w-[85%] snap-center bg-white rounded-[20px] border border-[#DDEADD] overflow-hidden animate-pulse"
                        >
                          <div className="aspect-[16/9] w-full bg-[#F0F7E0]" />
                          <div className="p-4 space-y-3">
                            <div className="h-4 bg-[#F0F7E0] rounded w-3/4" />
                            <div className="h-4 bg-[#F7FAF7] rounded w-1/3" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Tablet/desktop grid skeleton */}
                  <div className="hidden sm:grid grid-cols-2 xl:grid-cols-3 gap-5">
                    {[...Array(3)].map((_, i) => (
                      <div
                        key={i}
                        className="bg-white rounded-[20px] border border-[#DDEADD] overflow-hidden animate-pulse"
                      >
                        <div className="aspect-[16/9] w-full bg-[#F0F7E0]" />
                        <div className="p-4 space-y-3">
                          <div className="h-4 bg-[#F0F7E0] rounded w-3/4" />
                          <div className="h-4 bg-[#F7FAF7] rounded w-1/3" />
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              ) : coursesError ? (
                <div className="bg-red-50 border border-red-200 text-red-700 rounded-[20px] p-4 text-sm">
                  {coursesError}
                </div>
              ) : mentorCourses && mentorCourses.length > 0 ? (
                <>
                  {/* Mobile slider */}
                  <div className="sm:hidden relative">
                    {currentSlide > 0 && (
                      <button
                        onClick={() => setCurrentSlide((prev) => Math.max(0, prev - 1))}
                        className="absolute left-1 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md border border-[#DDEADD] flex items-center justify-center text-[#587B18] hover:bg-[#F7FAF7]"
                        aria-label="Sebelumnya"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                    )}

                    <div ref={carouselRef} className="overflow-hidden pb-2">
                      <div
                        className="flex transition-transform duration-300 ease-out"
                        style={{ transform: `translateX(-${currentSlide * 100}%)` }}
                      >
                        {mentorCourses.map((course, idx) => (
                          <div
                            key={course.id || idx}
                            className="w-full flex-shrink-0 px-1"
                          >
                            <MentorCourseCard
                              course={course}
                              idx={idx}
                              mentorName={mentor?.name}
                              lessons={lessonsMap[course.id] ?? getLessonsCount(course)}
                              onSelect={() => navigate(`/courses/${course.id}`)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {currentSlide < mentorCourses.length - 1 && (
                      <button
                        onClick={() => setCurrentSlide((prev) => Math.min(mentorCourses.length - 1, prev + 1))}
                        className="absolute right-1 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full bg-white shadow-md border border-[#DDEADD] flex items-center justify-center text-[#587B18] hover:bg-[#F7FAF7]"
                        aria-label="Berikutnya"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    )}
                  </div>

                  {/* Tablet/desktop grid */}
                  <div className="hidden sm:grid grid-cols-2 xl:grid-cols-3 gap-5">
                    {mentorCourses.map((course, idx) => (
                      <MentorCourseCard
                        key={course.id || idx}
                        course={course}
                        idx={idx}
                        mentorName={mentor?.name}
                        lessons={lessonsMap[course.id] ?? getLessonsCount(course)}
                        onSelect={() => navigate(`/courses/${course.id}`)}
                      />
                    ))}
                  </div>
                </>
              ) : (
                <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-6 text-[#4A5A4A] text-sm">
                  Belum ada kursus dari mentor ini.
                </div>
              )}
            </section>
          </div>
        </div>
      </main>
    </div>
  )
}

export default MentorProfile
