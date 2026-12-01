//Courses.jsx
import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllCourses } from '../../../utils/api/courses/courseApi'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { getCourseCategories } from '../../../utils/api/courses/categoryCourseApi'
import { getCoursesByCategory } from '../../../utils/api/courses/filterByCategoryApi'
import { FiBookOpen } from 'react-icons/fi'
import { getCourseReviews } from '../../../utils/api/content/reviewApi'
import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa'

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
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 w-full max-w-[360px] sm:max-w-[380px] lg:max-w-none min-h-[320px] sm:min-h-[340px] flex flex-col animate-pulse">
      <div className="h-[140px] w-full rounded-lg bg-gray-200 mb-3" />
      <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
      <div className="h-4 bg-gray-100 rounded w-1/2 mb-1" />
      <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
      <div className="h-4 bg-gray-100 rounded w-1/4 mb-2" />
      <div className="flex-1" />
      <div className="h-6 w-24 bg-gray-200 rounded mt-2" />
    </div>
  )
}

// Empty state when no courses are available for current selection
const EmptyState = () => (
  <div className="w-full flex flex-col items-center justify-center py-12 sm:py-14 lg:py-16">
    <div className="w-20 h-20 rounded-full bg-gradient-to-b from-pink-100 to-white flex items-center justify-center mb-4 shadow-[0_0_0_6px_rgba(236,72,153,0.08)]">
      <FiBookOpen className="w-9 h-9 text-pink-600" />
    </div>
    <p className="text-base sm:text-lg font-semibold text-gray-800">Belum ada course saat ini</p>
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

  return (
    <div
      className="bg-white rounded-xl border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-200 p-0 w-full max-w-[360px] sm:max-w-[380px] lg:max-w-none min-h-[320px] sm:min-h-[340px] flex flex-col cursor-pointer h-full mx-auto relative"
      onClick={() => navigate(`/courses/${course.id}`)}
      style={{ cursor: 'pointer' }}
    >
      <div className="relative aspect-[16/9] w-full rounded-t-xl overflow-hidden bg-gray-100">
        <img
          src={imgSrc}
          alt={course.title}
          className="absolute inset-0 block object-cover w-full h-full transform-gpu transition-transform duration-200 ease-out hover:scale-105 active:scale-[1.02]"
          onError={() => {
            if (imgSrc !== fallbackSvg) setImgSrc(fallbackSvg)
          }}
        />
      </div>
      <div className="flex-1 flex flex-col px-3 sm:px-4 pt-3 sm:pt-4 pb-3 sm:pb-3">
        <h3 className="font-bold text-base sm:text-lg text-gray-900 mb-2 leading-tight line-clamp-2 hover:text-pink-600 transition-colors">
          {course.title}
        </h3>
        {/* Deskripsi dan Kategori disembunyikan pada kartu kursus homepage */}
        <div className="text-xs sm:text-sm text-gray-500 mb-2 line-clamp-1">
          {course.created_by || 'Penulis tidak tersedia'}
        </div>
        <div className="flex items-center gap-2 text-sm sm:text-base mb-2">
          <span className="font-semibold text-yellow-500">
            {Number(avgRating).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </span>
          <span className="flex items-center gap-0.5 text-yellow-400 text-xs sm:text-sm leading-none">
            {(() => {
              const r = Math.max(0, Math.min(5, Number(avgRating) || 0))
              const full = Math.floor(r)
              const fraction = r - full
              const hasHalf = fraction >= 0.25 && fraction < 0.75
              const plusFull = fraction >= 0.75 ? 1 : 0
              const totalFull = Math.min(5, full + plusFull)
              const empty = 5 - totalFull - (hasHalf ? 1 : 0)
              const stars = []
              for (let i = 0; i < totalFull; i++) stars.push(<FaStar key={`f-${i}`} />)
              if (hasHalf) stars.push(<FaStarHalfAlt key="h" />)
              for (let i = 0; i < empty; i++) stars.push(<FaRegStar key={`e-${i}`} />)
              return stars
            })()}
          </span>
          <span className="text-gray-400 text-xs font-normal">
            ({Number(reviewCount || 0).toLocaleString('id-ID')})
          </span>
        </div>
        {/* Spacer removed to bring price closer to content */}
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
            <div className="flex items-end justify-between mt-2 gap-1">
              <div className="flex flex-col">
                <div className="flex items-baseline gap-2">
                  <span className="text-pink-600 font-bold text-base sm:text-lg">
                    {formatRupiah(discountedPriceNum)}
                  </span>
                  {hasDiscount && (
                    <span className="text-gray-400 line-through text-xs sm:text-sm">
                      {formatRupiah(originalPriceNum)}
                    </span>
                  )}
                </div>
              </div>
              {/* Label/Tag custom jika ada */}
              {course.label && (
                <span className="inline-block bg-green-100 text-green-700 text-xs font-semibold px-2 py-1 rounded-full whitespace-nowrap">
                  {course.label}
                </span>
              )}
            </div>
          )
        })()}
      </div>
    </div>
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
      <section className="w-full pt-0 pb-8 sm:pb-12 lg:pb-16 bg-transparent overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-3 sm:mb-4">
            Jelajahi Kursus Populer Kami
          </h2>
          <p className="text-center text-gray-500 mb-2 sm:mb-3 lg:mb-4 mx-auto text-sm sm:text-base whitespace-nowrap">
            Mulai dari skill dasar hingga materi teknis, Jagoan Academy membantu Anda berkembang.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mb-9 sm:mb-11 px-4 sm:px-0">
            <button disabled className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold border border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed transition-all duration-200 text-sm sm:text-base">
              Semua
            </button>
            <button disabled className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full font-semibold border border-gray-300 bg-gray-100 text-gray-500 cursor-not-allowed transition-all duration-200 text-sm sm:text-base">
              Memuat...
            </button>
          </div>
          <div className="max-w-screen-xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 justify-items-center lg:justify-items-stretch">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 w-full max-w-[280px] min-h-[320px] sm:min-h-[340px] flex flex-col animate-pulse"
              >
                <div className="h-[140px] w-full rounded-lg bg-gray-200 mb-3" />
                <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/2 mb-1" />
                <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/4 mb-2" />
                <div className="flex-1" />
                <div className="h-6 w-24 bg-gray-200 rounded mt-2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  // Error state
  if (error) {
    return (
      <section className="w-full pt-0 pb-8 sm:pb-12 lg:pb-16 bg-transparent overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-3 sm:mb-4">
            Jelajahi Kursus Populer Kami
          </h2>
          <p className="text-center text-gray-500 mb-2 sm:mb-3 lg:mb-4 mx-auto text-sm sm:text-base whitespace-nowrap">
            Mulai dari skill dasar hingga materi teknis, Jagoan Academy membantu Anda berkembang.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4 mb-8 sm:mb-10 px-4 sm:px-0">
            <button className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-pink-600 text-white font-semibold shadow-md hover:bg-pink-700 hover:shadow-lg transition-all duration-200 text-sm sm:text-base">
              Semua
            </button>
            <button className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full bg-gray-100 text-gray-700 font-semibold border border-gray-300 hover:bg-gray-200 hover:border-gray-400 transition-all duration-200 text-sm sm:text-base">
              Memuat...
            </button>
          </div>
          <div className="max-w-screen-xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 justify-items-center">
            {[...Array(4)].map((_, i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-gray-200 shadow-sm p-4 w-full max-w-[280px] min-h-[320px] sm:min-h-[340px] flex flex-col animate-pulse"
              >
                <div className="h-[140px] w-full rounded-lg bg-gray-200 mb-3" />
                <div className="h-5 bg-gray-200 rounded w-2/3 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/2 mb-1" />
                <div className="h-4 bg-gray-100 rounded w-1/3 mb-2" />
                <div className="h-4 bg-gray-100 rounded w-1/4 mb-2" />
                <div className="flex-1" />
                <div className="h-6 w-24 bg-gray-200 rounded mt-2" />
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  // No early return; show empty-state within the section to keep header/buttons visible

  return (
    <section className="w-full pt-0 pb-8 sm:pb-12 lg:pb-16 bg-transparent overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-3 sm:mb-4">
          Jelajahi Kursus Populer Kami
        </h2>
        <p className="text-center text-gray-500 mb-2 sm:mb-3 lg:mb-4 mx-auto text-sm sm:text-base whitespace-nowrap">
          Mulai dari skill dasar hingga materi teknis, Jagoan Academy membantu Anda berkembang.
        </p>
        {/* Busy flag untuk style tombol konsisten saat loading/filtering */}
        {(() => { /* scope-only */ })()}
        <div className="relative mb-3 sm:mb-4 px-4 sm:px-0 mt-3 sm:mt-4 lg:mt-5 pl-8 pr-8 lg:px-0">
          {/* category scroll buttons (mobile/tablet) */}
          <button
            type="button"
            className={`absolute left-1 top-1/2 -translate-y-1/2 z-10 flex lg:hidden w-8 h-8 md:w-9 md:h-9 items-center justify-center rounded-full bg-white border border-gray-200 shadow text-gray-500 hover:text-pink-600 transition-opacity ${!catCanLeft ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            onClick={() => scrollCats(-1)}
            aria-label="Scroll kategori sebelumnya"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 19l-7-7 7-7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <button
            type="button"
            className={`absolute right-1 top-1/2 -translate-y-1/2 z-10 flex lg:hidden w-8 h-8 md:w-9 md:h-9 items-center justify-center rounded-full bg-white border border-gray-200 shadow text-gray-500 hover:text-pink-600 transition-opacity ${!catCanRight ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
            onClick={() => scrollCats(1)}
            aria-label="Scroll kategori berikutnya"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round"/></svg>
          </button>
          <div
            ref={catRowRef}
            className="flex flex-row flex-nowrap overflow-x-auto whitespace-nowrap justify-start sm:justify-center gap-2 sm:gap-4 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden touch-pan-x snap-x snap-mandatory"
          >
          <button
            onClick={handleSelectAll}
            disabled={isFiltering || loading}
            className={`shrink-0 snap-start px-4 sm:px-6 py-2 sm:py-3 rounded-full font-semibold shadow-md transition-all duration-200 text-xs sm:text-sm ${
              (isFiltering || loading)
                ? 'bg-gray-100 text-gray-500 border border-gray-300 cursor-not-allowed'
                : !selectedCategory
                ? 'bg-pink-600 text-white hover:bg-pink-700 hover:shadow-lg'
                : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200 hover:border-gray-400'
            }`}
          >
            Semua
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleSelectCategory(cat.id)}
              disabled={isFiltering || loading}
              className={`shrink-0 snap-start px-4 sm:px-6 py-2 sm:py-3 rounded-full font-semibold transition-all duration-200 text-xs sm:text-sm ${
                (isFiltering || loading)
                  ? 'bg-gray-100 text-gray-500 border border-gray-300 cursor-not-allowed'
                  : selectedCategory === cat.id
                  ? 'bg-pink-600 text-white shadow-md hover:bg-pink-700'
                  : 'bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200 hover:border-gray-400'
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
        <div className="relative mt-5 sm:mt-8">
          {/* Slider arrows - Hidden on mobile */}
          {!showAll && (
            <>
              <button
                className={`flex md:flex absolute left-2 md:left-[-22px] lg:left-[-30px] top-1/2 -translate-y-1/2 bg-white border border-gray-200 shadow rounded-full w-11 h-11 md:w-12 md:h-12 items-center justify-center text-gray-500 hover:text-pink-500 z-10 ${!canSlideLeft ? 'opacity-0 pointer-events-none' : ''}`}
                onClick={() => handleSlide(-1)}
                disabled={!canSlideLeft || animating}
                aria-label="Sebelumnya"
              >
                <svg
                  width="28"
                  height="28"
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
                className={`flex md:flex absolute right-2 md:right-[-22px] lg:right-[-30px] top-1/2 -translate-y-1/2 bg-white border border-gray-200 shadow rounded-full w-11 h-11 md:w-12 md:h-12 items-center justify-center text-gray-500 hover:text-pink-500 z-10 ${!canSlideRight ? 'opacity-0 pointer-events-none' : ''}`}
                onClick={() => handleSlide(1)}
                disabled={!canSlideRight || animating}
                aria-label="Selanjutnya"
              >
                <svg
                  width="28"
                  height="28"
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
              className="overflow-hidden max-w-screen-xl mx-auto"
              style={{ margin: '0 auto' }}
              onTouchStart={onTouchStart}
              onTouchEnd={onTouchEnd}
            >
              {isFiltering ? (
                <div className="max-w-screen-xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 justify-items-center lg:justify-items-stretch">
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
                    `grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 justify-items-center lg:justify-items-stretch transition-all duration-500 ease-in-out ` +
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
              <div className="max-w-screen-xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 justify-items-center lg:justify-items-stretch">
                {[...Array(8)].map((_, i) => (
                  <SkeletonCard key={`sv-${i}`} />
                ))}
              </div>
            ) : courses.length === 0 ? (
              <EmptyState />
            ) : (
              <div key={gridKey} className="max-w-screen-xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8 justify-items-center lg:justify-items-stretch opacity-0 animate-fade-in">
                {courses.map((course, idx) => (
                  <CourseCard key={course.id || idx} course={course} />
                ))}
              </div>
            )
          )}
        </div>
        {/* View Button (navigate to all courses with current category context) */}
        <div className="flex justify-center mt-4 sm:mt-6">
          <div className="relative">
            <button
              className={`px-4 sm:px-5 py-2 sm:py-2.5 rounded-full font-semibold shadow-md hover:shadow-lg transition-all duration-300 text-xs sm:text-sm transform hover:scale-105 bg-pink-600 text-white hover:bg-pink-700 opacity-100`}
              onClick={handleViewAll}
            >
              Tampilkan Semua
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Courses
