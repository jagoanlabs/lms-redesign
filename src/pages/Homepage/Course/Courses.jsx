//Courses.jsx
import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllCourses } from '../../../utils/api/courses/courseApi'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { getCourseCategories } from '../../../utils/api/courses/categoryCourseApi'
import { getCoursesByCategory } from '../../../utils/api/courses/filterByCategoryApi'
import { BookOpen, ArrowRight, ChevronLeft, ChevronRight, User, Star } from 'lucide-react'
import { getCourseReviews } from '../../../utils/api/content/reviewApi'
import { Button } from '../../../components/ui/button'
import { Card } from '../../../components/ui/card'
import { Badge } from '../../../components/ui/badge'

const fallbackSvg =
  'data:image/svg+xml;utf8,<svg width="400" height="200" xmlns="http://www.w3.org/2000/svg"><rect fill="%23f3f4f6" width="400" height="200"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="20">No Image</text></svg>'

// Helper untuk konversi harga (string/number) ke number murni
const parsePriceToNumber = (value) => {
  if (value === null || value === undefined) return NaN
  if (typeof value === 'number') return value
  const digits = String(value).replace(/[^\d]/g, '')
  if (!digits) return NaN
  return parseInt(digits, 10)
}

// Simple skeleton card for loading/filtering states
const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-[20px] border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.06)] p-4 w-full max-w-[360px] sm:max-w-[380px] lg:max-w-none min-h-[320px] sm:min-h-[340px] flex flex-col animate-pulse">
      <div className="h-[140px] w-full rounded-xl bg-[#F0F7E0] mb-3" />
      <div className="h-5 bg-[#F0F7E0] rounded w-2/3 mb-2" />
      <div className="h-4 bg-[#F7FAF7] rounded w-1/2 mb-1" />
      <div className="h-4 bg-[#F7FAF7] rounded w-1/3 mb-2" />
      <div className="h-4 bg-[#F7FAF7] rounded w-1/4 mb-2" />
      <div className="flex-1" />
      <div className="h-6 w-24 bg-[#F0F7E0] rounded mt-2" />
    </div>
  )
}

// Empty state when no courses are available for current selection
const EmptyState = () => (
  <div className="w-full flex flex-col items-center justify-center py-12 sm:py-14 lg:py-16">
    <div className="w-20 h-20 rounded-full bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center mb-4">
      <BookOpen className="w-9 h-9 text-[#587B18] stroke-[1.5]" />
    </div>
    <p className="text-base sm:text-lg font-semibold text-[#1A1F1A]">Belum ada course saat ini</p>
  </div>
)

const CourseCard = ({ course }) => {
  const navigate = useNavigate()
  // Helper for image URL (from BE: course.thumbnail)
  const getImageUrl = (url) => {
    if (
      !url ||
      typeof url !== 'string' ||
      url.trim() === '' ||
      url === 'null' ||
      url === 'undefined'
    )
      return fallbackSvg
    if (url.startsWith('http')) return url
    return getAssetUrl(url)
  }

  // Format price to Rupiah or Free
  const formatRupiah = (value) => {
    // tangkap semua variasi 0 (0, "0", "Rp0", "0.000", dll)
    const n = parsePriceToNumber(value)
    if (!isNaN(n) && n === 0) return 'Free'
    if (isNaN(n)) {
      // kalau tidak bisa diparse, fallback lama
      if (!value) return 'Rp0'
      const number = Number(value)
      if (!isNaN(number)) return 'Rp' + number.toLocaleString('id-ID')
      return String(value)
    }
    return 'Rp' + n.toLocaleString('id-ID')
  }

  // Rating & review count fetched from API
  const [reviewCount, setReviewCount] = React.useState(0)
  const [avgRating, setAvgRating] = React.useState('0.0')

  React.useEffect(() => {
    let isMounted = true
    const loadReviews = async () => {
      try {
        // Coba ambil dari API terlebih dahulu (hanya jika user login)
        const list = await getCourseReviews(course.id)
        if (!isMounted) return
        const count = Array.isArray(list) ? list.length : 0
        const sum = Array.isArray(list)
          ? list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
          : 0
        const avg = count > 0 ? sum / count : Number(course.rating) || 0
        
        // Jika API berhasil dan ada data, gunakan data dari API
        if (count > 0) {
          setReviewCount(count)
          setAvgRating((isFinite(avg) ? avg : 0).toFixed(1))
          return
        }
        
        // Jika API tidak mengembalikan data, gunakan fallback dari course data
        if (!isMounted) return
        const fallbackCount = course.total_reviews || course.reviews_count || 
                            (Array.isArray(course.reviews) ? course.reviews.length : 0) || 0
        const fallbackAvg = course.rating || course.average_rating || 
                          (fallbackCount > 0 && Array.isArray(course.reviews)
                            ? (course.reviews.reduce((a, c) => a + (c.rating || 0), 0) / fallbackCount).toFixed(1)
                            : '0.0')
        setReviewCount(fallbackCount)
        setAvgRating(Number(fallbackAvg).toFixed(1))
      } catch {
        // Fallback to course props if API fails completely
        if (!isMounted) return
        const fallbackCount = course.total_reviews || course.reviews_count || 
                            (Array.isArray(course.reviews) ? course.reviews.length : 0) || 0
        const fallbackAvg = course.rating || course.average_rating || 
                          (fallbackCount > 0 && Array.isArray(course.reviews)
                            ? (course.reviews.reduce((a, c) => a + (c.rating || 0), 0) / fallbackCount).toFixed(1)
                            : '0.0')
        setReviewCount(fallbackCount)
        setAvgRating(Number(fallbackAvg).toFixed(1))
      }
    }
    loadReviews()
    return () => {
      isMounted = false
    }
  }, [course.id, course.rating, course.reviews, course.total_reviews, course.reviews_count, course.average_rating])

  // State for handling image error
  const [imgSrc, setImgSrc] = React.useState(getImageUrl(course.thumbnail))
  React.useEffect(() => {
    setImgSrc(getImageUrl(course.thumbnail))
  }, [course.thumbnail])

  const categoryName =
    course?.category?.name && course.category.name !== '-'
      ? course.category.name
      : null

  return (
    <Card
      className="hover:shadow-[0_12px_40px_rgba(26,70,2,0.10)] hover:-translate-y-1 transition-all duration-200 p-0 w-full max-w-[360px] sm:max-w-[380px] lg:max-w-none min-h-[360px] flex flex-col cursor-pointer h-full mx-auto relative overflow-hidden group"
      onClick={() => navigate(`/courses/${course.id}`)}
      style={{ cursor: 'pointer' }}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F7FAF7]">
        <img
          src={imgSrc}
          alt={course.title}
          className="absolute inset-0 block object-cover w-full h-full transform-gpu transition-transform duration-300 ease-out group-hover:scale-105"
          onError={() => {
            if (imgSrc !== fallbackSvg) setImgSrc(fallbackSvg)
          }}
        />
      </div>
      <div className="flex-1 flex flex-col px-5 pt-4 pb-5">
        {(categoryName || course.label) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            {categoryName && (
              <span className="inline-block bg-[#F4F7EA] text-[#1A4602] border border-[#D6DFBD] text-[11px] font-bold tracking-[0.06em] uppercase px-2.5 py-0.5 rounded-full">
                {categoryName}
              </span>
            )}
            {course.label && (
              <span className="inline-block bg-[#F0F7E0] text-[#587B18] border border-[#D6DFBD] text-[11px] font-bold tracking-[0.06em] uppercase px-2.5 py-0.5 rounded-full">
                {course.label}
              </span>
            )}
          </div>
        )}

        <h3 className="font-bold text-base sm:text-lg text-[#1A1F1A] mb-3 leading-snug line-clamp-2 group-hover:text-[#587B18] transition-colors">
          {course.title}
        </h3>

        <div className="space-y-1.5 text-xs sm:text-sm text-[#4A5A4A] mb-4">
          <div className="flex items-center gap-2 line-clamp-1">
            <User className="w-4 h-4 text-[#587B18] stroke-[1.5] shrink-0" />
            <span className="truncate">{course.created_by || 'Penulis tidak tersedia'}</span>
          </div>
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-[#587B18] fill-[#C9D829] stroke-[1.5] shrink-0" />
            <span className="font-semibold text-[#1A4602]">
              {Number(avgRating).toLocaleString('id-ID', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span className="text-[#4A5A4A]/75 text-xs">
              ({Number(reviewCount || 0).toLocaleString('id-ID')} ulasan)
            </span>
          </div>
        </div>

        {(() => {
          // Hitung harga sebelum & sesudah diskon
          const originalPriceNum = parsePriceToNumber(
            course?.original_price ?? course?.price
          )
          const discountPct = Number(course?.discount) || 0
          const hasDiscount = discountPct > 0 && !isNaN(originalPriceNum) && originalPriceNum > 0
          const discountedPriceNum = hasDiscount
            ? Math.max(0, Math.round(originalPriceNum - (originalPriceNum * discountPct) / 100))
            : originalPriceNum

          return (
            <div className="mt-auto pt-3 border-t border-[#DDEADD]/70 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="text-[#1A4602] font-bold text-base sm:text-lg">
                    {formatRupiah(discountedPriceNum)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[#4A5A4A]/60 line-through text-xs sm:text-sm">
                      {formatRupiah(originalPriceNum)}
                    </span>
                  )}
                </div>
                {hasDiscount && (
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C9D829] text-[#1A4602]">
                    -{discountPct}%
                  </span>
                )}
              </div>

              <Button
                variant="primary"
                size="sm"
                className="w-full rounded-xl h-10"
                onClick={(e) => {
                  e.stopPropagation()
                  navigate(`/courses/${course.id}`)
                }}
              >
                Lihat Detail
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          )
        })()}
      </div>
    </Card>
  )
}

const Courses = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showAll] = useState(false)
  const [slide, setSlide] = useState(0) // 0: first 4, 1: next 4
  const [animating, setAnimating] = useState(false)
  const [slideDir, setSlideDir] = useState(0) // -1: left, 1: right, 0: idle
  // Removed viewAllState (no longer needed as we now navigate to /courses)
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState(null)
  const [isFiltering, setIsFiltering] = useState(false)
  const [filterError, setFilterError] = useState(null)
  const [gridKey, setGridKey] = useState(0)
  const [itemsPerSlide, setItemsPerSlide] = useState(4)
  const catRowRef = React.useRef(null)
  const [catCanLeft, setCatCanLeft] = useState(false)
  const [catCanRight, setCatCanRight] = useState(false)

  const navigate = useNavigate()

  // Helper: normalize/mapping structure from backend to frontend expectation
  const mapCourses = (data) => {
    return data.map((item) => ({
      ...item,
      category:
        item.category && typeof item.category === 'object'
          ? item.category
          : { name: item.category || '-' },
      sub_category:
        item.sub_category && typeof item.sub_category === 'object'
          ? item.sub_category
          : null,
    }))
  }

  // Newest-first sorting helper (memoized) with robust date parsing + UUID-safe tie-breaker
  const sortCoursesNewest = React.useCallback((arr) => {
    if (!Array.isArray(arr)) return []

    const toTime = (v) => {
      if (v === null || v === undefined) return NaN
      if (typeof v === 'number') {
        return v > 1e12 ? v : v > 1e9 ? v * 1000 : v
      }
      const n = Number(v)
      if (!isNaN(n)) {
        return n > 1e12 ? n : n > 1e9 ? n * 1000 : n
      }
      if (typeof v === 'string') {
        const trimmed = v.trim()
        const mysqlDt = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/
        const mysqlDateOnly = /^\d{4}-\d{2}-\d{2}$/
        if (mysqlDt.test(trimmed)) {
          const localIso = trimmed.replace(' ', 'T')
          const tLocal = new Date(localIso).getTime()
          if (!isNaN(tLocal)) return tLocal
        }
        if (mysqlDateOnly.test(trimmed)) {
          const tLocal = new Date(trimmed + 'T00:00:00').getTime()
          if (!isNaN(tLocal)) return tLocal
        }
      }
      const t = new Date(v).getTime()
      return isNaN(t) ? NaN : t
    }

    const pickDate = (obj) => (
      obj?.created_at ?? obj?.createdAt ?? obj?.created_date ?? obj?.date_created ??
      obj?.updated_at ?? obj?.updatedAt ??
      obj?.published_at ?? obj?.publishedAt ?? null
    )

    return [...arr].sort((a, b) => {
      try {
        const aRaw = pickDate(a)
        const bRaw = pickDate(b)
        const aTime = toTime(aRaw)
        const bTime = toTime(bRaw)
        const aValid = !isNaN(aTime) && aTime > 0
        const bValid = !isNaN(bTime) && bTime > 0
        if (aValid && bValid) {
          if (bTime !== aTime) return bTime - aTime
          // tie-breaker 1: updated_at
          const aUpd = toTime(a?.updated_at ?? a?.updatedAt ?? null)
          const bUpd = toTime(b?.updated_at ?? b?.updatedAt ?? null)
          const aUpdValid = !isNaN(aUpd) && aUpd > 0
          const bUpdValid = !isNaN(bUpd) && bUpd > 0
          if (aUpdValid && bUpdValid && bUpd !== aUpd) return bUpd - aUpd
          if (aUpdValid && !bUpdValid) return -1
          if (!aUpdValid && bUpdValid) return 1
          // tie-breaker 2: id string desc (supports UUID)
          const aIdStr = (a?.id ?? '').toString()
          const bIdStr = (b?.id ?? '').toString()
          if (aIdStr && bIdStr) return bIdStr.localeCompare(aIdStr)
          if (aIdStr && !bIdStr) return -1
          if (!aIdStr && bIdStr) return 1
          return 0
        }
        if (aValid && !bValid) return -1
        if (!aValid && bValid) return 1
        // both invalid -> fallback to id string desc to be deterministic
        const aId = (a?.id ?? '').toString()
        const bId = (b?.id ?? '').toString()
        if (aId && bId) return bId.localeCompare(aId)
        if (aId && !bId) return -1
        if (!aId && bId) return 1
        return 0
      } catch {
        // last resort fallback
        return (Number(b?.id) || 0) - (Number(a?.id) || 0)
      }
    })
  }, [])

  // Fetch courses from API
  const fetchCourses = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getAllCourses()
      // If response is { message, data: [...] }
      const data =
        response && Array.isArray(response.data) ? response.data : response
      const mapped = mapCourses(data)
      const next = mapped.length > 0 ? sortCoursesNewest(mapped) : []
      setCourses(next)
      setGridKey((k) => k + 1) // trigger fade-in
    } catch {
      setError('Gagal memuat data kursus.')
      setCourses([])
    } finally {
      setLoading(false)
    }
  }, [sortCoursesNewest])

  // Fetch categories for filter buttons
  const fetchCategories = useCallback(async () => {
    try {
      const cats = await getCourseCategories()
      // Expect each category has id and name; fallback to generic keys
      const normalized = (cats || []).map((c) => ({
        id: c.id || c._id || c.value || c.slug || c.key || c.uuid || c.code,
        name: c.name || c.title || c.label || c.slug || 'Kategori',
        raw: c,
      })).filter((c) => c.id)
      const isItProgramming = (name) => {
        if (!name) return false
        const n = String(name).toLowerCase().replace(/\s*&\s*/g, '&').trim()
        return n === 'it&programming' || n === 'it & programming'
      }
      const prioritized = [
        ...normalized.filter((c) => isItProgramming(c.name)),
        ...normalized.filter((c) => !isItProgramming(c.name)),
      ]
      setCategories(prioritized)
    } catch {
      // silently fail; buttons will show only "Semua"
      setCategories([])
    }
  }, [])

  // Handle view all click -> navigate ke halaman semua kursus
  const handleViewAll = () => {
    if (selectedCategory) {
      // Kirim NAMA kategori agar halaman /courses bisa memfilter berdasarkan nama (string),
      // karena data kursus pada list umumnya tidak memiliki category.id yang konsisten.
      const catObj = categories.find((c) => c.id === selectedCategory)
      const categoryQuery = catObj?.name || String(selectedCategory)
      navigate(`/courses?category=${encodeURIComponent(categoryQuery)}`)
    } else {
      navigate('/courses')
    }
  }


  // Load courses and categories on component mount
  useEffect(() => {
    fetchCourses()
    fetchCategories()
  }, [fetchCourses, fetchCategories])

  // Clamp slide when itemsPerSlide changes to avoid going out of range
  useEffect(() => {
    const updateItemsPerSlide = () => {
      const w = window.innerWidth
      if (w < 640) {
        setItemsPerSlide(1) // mobile
      } else if (w < 1024) {
        setItemsPerSlide(2) // tablet
      } else {
        setItemsPerSlide(4) // desktop
      }
    }
    updateItemsPerSlide()
    window.addEventListener('resize', updateItemsPerSlide)
    return () => window.removeEventListener('resize', updateItemsPerSlide)
  }, [])

  useEffect(() => {
    const updateSlide = () => {
      if (slide * itemsPerSlide >= courses.length) {
        setSlide(Math.floor(courses.length / itemsPerSlide))
      }
    }
    updateSlide()
  }, [itemsPerSlide, courses.length, slide])

  // Programmatic scroll for category row
  const scrollCats = (dir) => {
    const el = catRowRef.current
    if (!el) return
    const delta = Math.max(140, Math.floor(el.clientWidth * 0.6))
    el.scrollBy({ left: dir * delta, behavior: 'smooth' })
    // update arrows after scroll animation
    setTimeout(() => {
      // If scrolling left and we're near the start, snap to 0 to ensure proper hide
      if (dir < 0 && el.scrollLeft <= 16) {
        el.scrollTo({ left: 0, behavior: 'auto' })
      }
      updateCatArrows()
    }, 280)
  }

  const updateCatArrows = () => {
    const el = catRowRef.current
    if (!el) return
    const nearStart = el.scrollLeft <= 2
    const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
    setCatCanLeft(!nearStart)
    setCatCanRight(!nearEnd)
  }

  useEffect(() => {
    updateCatArrows()
    const el = catRowRef.current
    if (!el) return
    const onScroll = () => {
      // If very close to start, normalize to 0 so state hides reliably
      if (el.scrollLeft <= 1) {
        setCatCanLeft(false)
      }
      updateCatArrows()
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', updateCatArrows)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', updateCatArrows)
    }
  }, [categories])

  // Ensure category row starts at the very left so left arrow is hidden initially
  useEffect(() => {
    const el = catRowRef.current
    if (!el) return
    el.scrollTo({ left: 0, behavior: 'auto' })
    // measure after layout
    requestAnimationFrame(() => {
      setCatCanLeft(false)
      updateCatArrows()
    })
  }, [categories])

  // Handle click: All
  const handleSelectAll = async () => {
    setSelectedCategory(null)
    setFilterError(null)
    setSlide(0)
    // Tampilkan skeleton + nonaktifkan semua tombol selama loading
    setIsFiltering(true)
    try {
      await fetchCourses()
    } finally {
      setIsFiltering(false)
    }
  }

  // Handle click: Category
  const handleSelectCategory = async (categoryId) => {
    if (!categoryId) return handleSelectAll()
    setSelectedCategory(categoryId)
    setFilterError(null)
    setIsFiltering(true)
    setSlide(0)
    try {
      const list = await getCoursesByCategory(categoryId)
      const mapped = mapCourses(list)
      setCourses(sortCoursesNewest(mapped))
      setGridKey((k) => k + 1) // trigger fade-in
    } catch {
      setFilterError('Gagal memuat kursus untuk kategori ini.')
    } finally {
      setIsFiltering(false)
    }
  }

  const visibleCourses = showAll
    ? courses
    : courses.slice(slide * itemsPerSlide, slide * itemsPerSlide + itemsPerSlide)

  const canSlideLeft = slide > 0
  const canSlideRight = !showAll && (slide + 1) * itemsPerSlide < courses.length

  // Animasi slide horizontal yang smooth dengan grid wrapper
  const handleSlide = (dir) => {
    if (animating) return
    setSlideDir(dir)
    setAnimating(true)
    setTimeout(() => {
      setSlide((s) => s + dir)
      setAnimating(false)
      setSlideDir(0)
    }, 250)
  }

  // Swipe gesture handlers (mobile)
  const touchStartRef = React.useRef(null)
  const onTouchStart = (e) => {
    if (showAll) return
    const t = e.touches && e.touches[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }
  const onTouchEnd = (e) => {
    if (showAll) return
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const t = (e.changedTouches && e.changedTouches[0]) || null
    if (!t) return
    const dx = t.clientX - start.x
    const dy = Math.abs(t.clientY - start.y)
    // ignore mostly vertical gestures or small moves
    if (Math.abs(dx) < 40 || dy > Math.abs(dx)) return
    if (dx > 0) {
      if (canSlideLeft && !animating) handleSlide(-1)
    } else {
      if (canSlideRight && !animating) handleSlide(1)
    }
  }

  // Transition end handler removed (unused)

  // Loading state
  if (loading) {
    return (
      <section className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
        <div className="max-w-[1360px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <Badge variant="eyebrow" className="mb-2">
              KATALOG KURSUS
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#1A1F1A] leading-tight tracking-[-0.02em]">
              Jelajahi Kursus Populer Kami
            </h2>
          </div>
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-1 rounded-full bg-[#F7FAF7] border border-[#DDEADD] p-1.5">
              <button disabled className="px-5 py-2 rounded-full font-semibold bg-[#587B18]/70 text-white cursor-not-allowed text-xs sm:text-sm">
                Semua
              </button>
              <button disabled className="px-5 py-2 rounded-full font-semibold text-[#9FB57C] cursor-not-allowed text-xs sm:text-sm">
                Memuat...
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  // Error state
  if (error) {
    return (
      <section className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
        <div className="max-w-[1360px] mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <Badge variant="eyebrow" className="mb-2">
              KATALOG KURSUS
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#1A1F1A] leading-tight tracking-[-0.02em]">
              Jelajahi Kursus Populer Kami
            </h2>
          </div>
          <div className="flex justify-center mb-10">
            <div className="inline-flex items-center gap-1 rounded-full bg-[#F7FAF7] border border-[#DDEADD] p-1.5">
              <button className="px-5 py-2 rounded-full bg-[#587B18] text-white font-semibold text-xs sm:text-sm">
                Semua
              </button>
              <button className="px-5 py-2 rounded-full text-[#4A5A4A] font-semibold text-xs sm:text-sm">
                Memuat...
              </button>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch">
            {[...Array(4)].map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  // No early return; show empty-state within the section to keep header/buttons visible

  return (
    <section className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white overflow-hidden">
      <div className="max-w-[1360px] mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <Badge variant="eyebrow" className="mb-2">
            KATALOG KURSUS
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#1A1F1A] leading-tight tracking-[-0.02em]">
            Jelajahi Kursus Populer Kami
          </h2>
        </div>

        <div className="relative mb-8 sm:mb-10 flex justify-center px-8 lg:px-0">
          {/* category scroll buttons (mobile/tablet) */}
          <button
            type="button"
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 flex lg:hidden w-8 h-8 items-center justify-center rounded-full bg-white border border-[#DDEADD] shadow text-[#4A5A4A] hover:text-[#587B18] transition-opacity ${!catCanLeft ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            onClick={() => scrollCats(-1)}
            aria-label="Scroll kategori sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 flex lg:hidden w-8 h-8 items-center justify-center rounded-full bg-white border border-[#DDEADD] shadow text-[#4A5A4A] hover:text-[#587B18] transition-opacity ${!catCanRight ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            onClick={() => scrollCats(1)}
            aria-label="Scroll kategori berikutnya"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <div
            ref={catRowRef}
            className="inline-flex max-w-full flex-row flex-nowrap items-center gap-1 rounded-full bg-[#F7FAF7] border border-[#DDEADD] p-1.5 overflow-x-auto whitespace-nowrap [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x snap-x snap-mandatory"
          >
            <button
              onClick={handleSelectAll}
              disabled={isFiltering || loading}
              className={`shrink-0 snap-start px-5 py-2 rounded-full font-semibold transition-all duration-200 text-xs sm:text-sm cursor-pointer ${
                (isFiltering || loading)
                  ? 'text-[#9FB57C] cursor-not-allowed'
                  : !selectedCategory
                  ? 'bg-[#587B18] text-white shadow-sm'
                  : 'text-[#4A5A4A] hover:text-[#1A4602] hover:bg-[#F0F7E0]/70'
              }`}
            >
              Semua
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => handleSelectCategory(cat.id)}
                disabled={isFiltering || loading}
                className={`shrink-0 snap-start px-5 py-2 rounded-full font-semibold transition-all duration-200 text-xs sm:text-sm cursor-pointer ${
                  (isFiltering || loading)
                    ? 'text-[#9FB57C] cursor-not-allowed'
                    : selectedCategory === cat.id
                    ? 'bg-[#587B18] text-white shadow-sm'
                    : 'text-[#4A5A4A] hover:text-[#1A4602] hover:bg-[#F0F7E0]/70'
                }`}
                title={cat.name}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
        {filterError && (
          <p className="text-center text-red-600 text-sm mb-4">{filterError}</p>
        )}
        <div className="relative mt-6">
          {/* Slider arrows */}
          {!showAll && (
            <>
              <button
                className={`flex absolute left-1 lg:-left-5 top-1/2 -translate-y-1/2 bg-white border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.08)] rounded-full w-10 h-10 md:w-11 md:h-11 items-center justify-center text-[#4A5A4A] hover:text-[#587B18] hover:border-[#587B18] transition z-10 cursor-pointer ${!canSlideLeft ? 'opacity-0 pointer-events-none' : ''}`}
                onClick={() => handleSlide(-1)}
                disabled={!canSlideLeft || animating}
                aria-label="Sebelumnya"
              >
                <svg
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M15 19l-7-7 7-7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
              <button
                className={`flex absolute right-1 lg:-right-5 top-1/2 -translate-y-1/2 bg-white border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.08)] rounded-full w-10 h-10 md:w-11 md:h-11 items-center justify-center text-[#4A5A4A] hover:text-[#587B18] hover:border-[#587B18] transition z-10 cursor-pointer ${!canSlideRight ? 'opacity-0 pointer-events-none' : ''}`}
                onClick={() => handleSlide(1)}
                disabled={!canSlideRight || animating}
                aria-label="Selanjutnya"
              >
                <svg
                  width="22"
                  height="22"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  viewBox="0 0 24 24"
                >
                  <path
                    d="M9 5l7 7-7 7"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </button>
            </>
          )}
          {/* Card grid/slider */}
          {!showAll ? (
            <div
              className="overflow-hidden mx-auto py-1"
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {isFiltering ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch">
                  {[...Array(itemsPerSlide)].map((_, i) => (
                    <SkeletonCard key={`s-${i}`} />
                  ))}
                </div>
              ) : visibleCourses.length === 0 ? (
                <EmptyState />
              ) : (
                <div
                  key={gridKey}
                  className={
                    `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch transition-all duration-500 ease-in-out ` +
                    (slideDir === -1 ? 'opacity-0 -translate-x-8' : '') +
                    (slideDir === 1 ? 'opacity-0 translate-x-8' : '') +
                    (slideDir === 0 ? 'opacity-100 translate-x-0' : '')
                  }
                  onTransitionEnd={() => setSlideDir(0)}
                >
                  {visibleCourses.map((course, idx) => (
                    <CourseCard key={course.id || idx} course={course} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            isFiltering ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch">
                {[...Array(8)].map((_, i) => (
                  <SkeletonCard key={`sv-${i}`} />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <EmptyState />
            ) : (
              <div key={gridKey} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch opacity-0 animate-fade-in">
                {courses.map((course, idx) => (
                  <CourseCard key={course.id || idx} course={course} />
                ))}
              </div>
            )
          )}
        </div>
        {/* View Button (navigate to all courses with current category context) */}
        <div className="flex justify-center mt-8 sm:mt-10">
          <Button variant="primary" onClick={handleViewAll}>
            Tampilkan Semua
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </section>
  )
}

export default Courses
