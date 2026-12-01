import React, { useState, useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import KategoriViewAll from './KategoriViewAll'
import HeroViewAll from './HeroViewAll'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../../../utils/api/courses/categoryCourseApi'
import { BASE_URL } from '../../../../utils/api/config/baseApi'
import { getCourseReviews } from '../../../../utils/api/content/reviewApi'
import { FaStar, FaRegStar, FaStarHalfAlt } from 'react-icons/fa'


const fallbackSvg =
  'data:image/svg+xml;utf8,<svg width="400" height="200" xmlns="http://www.w3.org/2000/svg"><rect fill="%23f3f4f6" width="400" height="200"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="20">No Image</text></svg>'

// Fallback data when API response is missing or in unexpected shape
const fallbackCourseData = [
  {
    id: 1,
    title: 'Pengantar Pemrograman',
    author: 'Tim Jagoan Academy',
    price: 0,
    image_url: '',
    reviews: [],
    rating: 5.0,
    label: 'Gratis',
    category: 'IT & Programming',
  },
  {
    id: 2,
    title: 'Dasar Mobile App',
    author: 'Tim Jagoan Academy',
    price: 150000,
    image_url: '',
    reviews: [1, 2, 3],
    rating: 4.8,
    category: 'Mobile',
  },
  {
    id: 3,
    title: 'Manajemen Bisnis',
    author: 'Tim Jagoan Academy',
    price: 250000,
    image_url: '',
    reviews: [1, 2],
    rating: 4.9,
    category: 'Business',
  },
]


// Helper untuk konversi harga (string/number) ke number murni
const parsePriceToNumber = (value) => {
  if (value === null || value === undefined) return NaN
  if (typeof value === 'number') return value
  const digits = String(value).replace(/[^\d]/g, '')
  if (!digits) return NaN
  return parseInt(digits, 10)
}

const CourseCard = ({ course }) => {
  const navigate = useNavigate()
  
  // Helper for image URL (from BE: course.thumbnail) - use env/config instead of hard-coded domain
  const STORAGE_BASE = (import.meta.env.VITE_STORAGE_URL || BASE_URL).replace(/\/+$/, '')
  const ASSET_PREFIX = (import.meta.env.VITE_ASSET_PREFIX || 'storage').replace(/^\/+|\/+$/g, '')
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

    // Normalize leading slashes and ensure we don't duplicate prefix
    const clean = String(url).replace(/^\/+/, '')
    if (
      (ASSET_PREFIX && clean.startsWith(ASSET_PREFIX + '/')) ||
      clean.startsWith('public/')
    ) {
      return `${STORAGE_BASE}/${clean}`
    }
    if (ASSET_PREFIX) {
      return `${STORAGE_BASE}/${ASSET_PREFIX}/${clean}`
    }
    return `${STORAGE_BASE}/${clean}`
  }

  // Format price to Rupiah or Free
  const formatRupiah = (value) => {
    const n = parsePriceToNumber(value)
    if (!isNaN(n) && n === 0) return 'Free'
    if (isNaN(n)) {
      if (!value) return 'Rp0'
      const number = Number(value)
      if (!isNaN(number)) return 'Rp' + number.toLocaleString('id-ID')
      return String(value)
    }
    return 'Rp' + n.toLocaleString('id-ID')
  }

  // Rating & review count fetched from API (fallback to course fields)
  const [reviewCount, setReviewCount] = React.useState(0)
  const [avgRating, setAvgRating] = React.useState('0.0')

  React.useEffect(() => {
    let isMounted = true
    const loadReviews = async () => {
      try {
        const list = await getCourseReviews(course.id)
        if (!isMounted) return
        const count = Array.isArray(list) ? list.length : 0
        const sum = Array.isArray(list)
          ? list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
          : 0
        const avg = count > 0 ? sum / count : Number(course.rating) || 0
        setReviewCount(count)
        setAvgRating((isFinite(avg) ? avg : 0).toFixed(1))
      } catch {
        if (!isMounted) return
        const fallbackCount = Array.isArray(course.reviews)
          ? course.reviews.length
          : Number(course.reviews) || 0
        const fallbackAvg = fallbackCount > 0 && Array.isArray(course.reviews)
          ? (
              course.reviews.reduce((a, c) => a + (c.rating || 0), 0) /
              fallbackCount
            ).toFixed(1)
          : course.rating
            ? Number(course.rating).toFixed(1)
            : '0.0'
        setReviewCount(fallbackCount)
        setAvgRating(fallbackAvg)
      }
    }
    loadReviews()
    return () => { isMounted = false }
  }, [course.id, course.rating, course.reviews])

  return (
    <div 
      className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer transform hover:scale-105"
      onClick={() => navigate(`/course/${course.id}`)}
    >
      {/* Image Container */}
      <div className="relative overflow-hidden">
        <img
          src={getImageUrl(course.image_url || course.thumbnail)}
          alt={course.title}
          className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
          onError={(e) => {
            e.target.src = fallbackSvg
          }}
        />
        {course.label && (
          <div className="absolute top-3 left-3 bg-pink-600 text-white px-2 py-1 rounded-full text-xs font-semibold">
            {course.label}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 text-gray-900 leading-tight line-clamp-2 group-hover:text-pink-600 transition-colors">
          {course.title}
        </h3>
        
        <div className="text-sm text-gray-600 mb-2">
          {course.author || course.created_by || 'Penulis tidak tersedia'}
        </div>
        
        <div className="flex items-center gap-2 text-sm font-semibold mb-3">
          <span className="text-yellow-500">
            {Number(avgRating).toLocaleString('id-ID', { minimumFractionDigits: 1, maximumFractionDigits: 1 })}
          </span>
          <span className="flex items-center gap-0.5 text-yellow-400 text-xs leading-none">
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
          <span className="text-gray-400 text-xs font-normal">({Number(reviewCount || 0).toLocaleString('id-ID')})</span>
        </div>
        
        {(() => {
          const originalPriceNum = parsePriceToNumber(
            course?.original_price ?? course?.price
          )
          const discountPct = Number(course?.discount) || 0
          const hasDiscount = discountPct > 0 && !isNaN(originalPriceNum) && originalPriceNum > 0
          const discountedPriceNum = hasDiscount
            ? Math.max(0, Math.round(originalPriceNum - (originalPriceNum * discountPct) / 100))
            : originalPriceNum

          return (
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-pink-600 text-lg">
                {formatRupiah(discountedPriceNum)}
              </span>
              {hasDiscount && (
                <span className="text-gray-400 line-through text-sm">
                  {formatRupiah(originalPriceNum)}
                </span>
              )}
            </div>
          )
        })()}
      </div>
    </div>
  )
}

const ViewAllCourse = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const subcategoryParam = searchParams.get('subcategory')
  const [categories, setCategories] = useState([])

  const handleSelectCategory = () => {
    navigate('/courses')
  }

  // Handle subcategory selection from sidebar dropdown (when available)
  const handleSelectSubcategory = (sub, ctx) => {
    // ctx.parent may contain parent category { id, name }
    const parentName = ctx?.parent?.name || categoryParam || ''
    // Simpan nama subkategori di URL agar bisa ditampilkan sebagai header.
    const subValue = sub?.name ?? sub?.title ?? sub?.label ?? sub?.id ?? ''
    const params = new URLSearchParams()
    if (parentName) params.set('category', parentName)
    if (subValue) params.set('subcategory', String(subValue))
    navigate(`/courses?${params.toString()}`)
  }

  // Fetch courses from API
  const fetchCourses = async () => {
    try {
      setLoading(true)
      setError(null)
      // getAllCourses already returns an array of courses
      const list = await getAllCourses()
      if (Array.isArray(list)) {
        setCourses(list)
      } else {
        console.warn('API returned non-array for courses, using fallback data', list)
        setCourses(fallbackCourseData)
      }
    } catch (err) {
      console.error('Error fetching courses:', err)
      // Tampilkan pesan error namun tetap tampilkan fallback agar UI tidak kosong
      setError('Gagal memuat kursus. Silakan coba lagi.')
      setCourses(fallbackCourseData)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Scroll to top when component mounts
    window.scrollTo(0, 0)
    fetchCourses()
  }, [])

  // Load categories for filter chips
  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const cats = await getCourseCategories()
        if (!mounted) return
        const normalized = (cats || [])
          .map((c) => ({
            id: c.id || c._id || c.value || c.slug || c.key || c.uuid || c.code,
            name: c.name || c.title || c.label || c.slug || 'Kategori',
          }))
          .filter((c) => c.name)
        setCategories(normalized)
      } catch {
        setCategories([])
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  // Filtered courses by query params (category only)
  // First, filter by category if provided from URL
  const byCategory = (list) => {
    if (!categoryParam) return list
    return list.filter((c) => {
      const cat = c.category
      let catId = null
      let catName = ''
      if (cat && typeof cat === 'object') {
        catId = cat.id || cat._id || cat.value || cat.slug || cat.key || cat.uuid || cat.code || null
        catName = cat.name || cat.title || cat.label || cat.slug || ''
      } else if (typeof cat === 'string') {
        catName = cat
      }
      return (
        String(catId) === String(categoryParam) ||
        (catName && String(catName).toLowerCase() === String(categoryParam).toLowerCase())
      )
    })
  }

  // Then, filter by subcategory when provided
  const bySubcategory = (list) => {
    if (!subcategoryParam) return list
    return list.filter((c) => {
      const raw =
        c?.subcategory ??
        c?.sub_category ??
        c?.subCategory ??
        c?.sub_kategori ??
        null
      if (!raw) return false
      if (typeof raw === 'object') {
        const sid =
          raw.id ?? raw.subcategory_id ?? raw.sub_category_id ?? raw.slug ?? raw.code ?? null
        const sname = raw.name ?? raw.title ?? raw.label ?? null
        return (
          (sid && String(sid) === String(subcategoryParam)) ||
          (sname && String(sname).toLowerCase() === String(subcategoryParam).toLowerCase())
        )
      }
      // primitive string/number
      return String(raw).toLowerCase() === String(subcategoryParam).toLowerCase()
    })
  }
  const displayedCourses = bySubcategory(byCategory(courses))

  // Sorting + Pagination
  const [sortBy, setSortBy] = useState('newest') // newest | reviews_desc | rating_desc
  const PAGE_SIZE = 9
  const [page, setPage] = useState(1)

  const sortedCourses = React.useMemo(() => {
    const list = Array.isArray(displayedCourses) ? [...displayedCourses] : []

    // Helper: jumlah peserta/enrollments dari berbagai kemungkinan field
    const participantsCountOf = (c) => {
      // arrays
      if (Array.isArray(c?.enrollments)) return c.enrollments.length
      if (Array.isArray(c?.participants)) return c.participants.length
      if (Array.isArray(c?.students)) return c.students.length
      // numeric fields
      const candidates = [
        c?.participant_count,
        c?.participants_count,
        c?.students_count,
        c?.student_count,
        c?.enrollment_count,
        c?.enrollments_count,
        c?.total_enrollments,
        c?.total_enrollment,
        c?.total_participants,
      ]
      for (const v of candidates) {
        const n = Number(v)
        if (!isNaN(n)) return n
      }
      return 0
    }

    // Helper untuk nilai rating (fallback 0 jika tidak ada)
    const ratingOf = (c) => {
      const n = Number(c?.rating)
      return isNaN(n) ? 0 : n
    }

    // Terpopuler: peserta terbanyak
    if (sortBy === 'reviews_desc') {
      return list.sort((a, b) => participantsCountOf(b) - participantsCountOf(a))
    }
    if (sortBy === 'rating_desc') {
      return list.sort((a, b) => ratingOf(b) - ratingOf(a))
    }
    // Terbaru: urutkan berdasarkan tanggal dibuat terbaru. Jika tanggal tidak ada/invalid, taruh di bawah.
    return list.sort((a, b) => {
      try {
        // Ambil kandidat field tanggal (created -> updated -> published)
        const pickDate = (obj) => (
          obj?.created_at ?? obj?.createdAt ?? obj?.created_date ?? obj?.date_created ??
          obj?.updated_at ?? obj?.updatedAt ??
          obj?.published_at ?? obj?.publishedAt ?? null
        )
        const aRaw = pickDate(a)
        const bRaw = pickDate(b)

        // Normalisasi ke timestamp (ms). Dukung number/ISO/string tanggal umum
        const toTime = (v) => {
          if (!v && v !== 0) return NaN
          // Jika sudah number (detik/ms)
          if (typeof v === 'number') {
            // heuristik: > 1e12 kemungkinan ms, > 1e9 kemungkinan detik
            return v > 1e12 ? v : v > 1e9 ? v * 1000 : v
          }
          const n = Number(v)
          if (!isNaN(n)) {
            return n > 1e12 ? n : n > 1e9 ? n * 1000 : n
          }
          // Dukungan format MySQL: 'YYYY-MM-DD HH:mm:ss' atau 'YYYY-MM-DD'
          if (typeof v === 'string') {
            const trimmed = v.trim()
            // Jika match 'YYYY-MM-DD HH:mm:ss'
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

        const aTime = toTime(aRaw)
        const bTime = toTime(bRaw)

        const aValid = !isNaN(aTime) && aTime > 0
        const bValid = !isNaN(bTime) && bTime > 0

        // Prioritas: yang punya tanggal valid di atas yang tidak
        if (aValid && bValid) {
          if (bTime !== aTime) return bTime - aTime
          // tie-breaker 1: updated_at (lebih baru dulu)
          const aUpd = toTime(a?.updated_at ?? a?.updatedAt ?? null)
          const bUpd = toTime(b?.updated_at ?? b?.updatedAt ?? null)
          const aUpdValid = !isNaN(aUpd) && aUpd > 0
          const bUpdValid = !isNaN(bUpd) && bUpd > 0
          if (aUpdValid && bUpdValid && bUpd !== aUpd) return bUpd - aUpd
          if (aUpdValid && !bUpdValid) return -1
          if (!aUpdValid && bUpdValid) return 1

          // tie-breaker 2: id sebagai string (desc) untuk dukung UUID
          const aIdStr = (a?.id ?? '').toString()
          const bIdStr = (b?.id ?? '').toString()
          if (aIdStr && bIdStr) return bIdStr.localeCompare(aIdStr)
          if (aIdStr && !bIdStr) return -1
          if (!aIdStr && bIdStr) return 1
          return 0
        }
        if (aValid && !bValid) return -1
        if (!aValid && bValid) return 1

        // Keduanya tidak valid -> fallback ke id desc supaya deterministik
        const aId = (a?.id ?? '').toString()
        const bId = (b?.id ?? '').toString()
        if (aId && bId) return bId.localeCompare(aId)
        if (aId && !bId) return -1
        if (!aId && bId) return 1
        return 0
      } catch (error) {
        console.error('Error sorting courses by date:', error)
        // Fallback ke pengurutan berdasarkan ID jika terjadi error
        return (Number(b?.id) || 0) - (Number(a?.id) || 0)
      }
    })
  }, [displayedCourses, sortBy])

  const totalPages = Math.max(1, Math.ceil(sortedCourses.length / PAGE_SIZE))

  // Reset to first page when the filter (categoryParam) changes
  useEffect(() => {
    setPage(1)
  }, [categoryParam])

  const startIdx = (page - 1) * PAGE_SIZE
  const endIdx = startIdx + PAGE_SIZE
  const pageItems = React.useMemo(() => sortedCourses.slice(startIdx, endIdx), [sortedCourses, startIdx, endIdx])

  const goToPage = (p) => {
    if (p < 1 || p > totalPages) return
    setPage(p)
    // scroll back up to grid top smoothly
    const el = document.getElementById('courses-grid')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  // Dynamic header title based on selected category (or default)
  const headerTitle = React.useMemo(() => {
    // Jika subkategori dipilih, tampilkan subkategori sebagai judul.
    if (subcategoryParam) return String(subcategoryParam)
    if (!categoryParam) return 'Semua Produk'
    const found = categories.find((c) => {
      const label = c.name || c.title || c.label
      return label && String(label).toLowerCase() === String(categoryParam).toLowerCase()
    })
    return (found && (found.name || found.title || found.label)) || String(categoryParam)
  }, [subcategoryParam, categoryParam, categories])

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <HeroViewAll />

      {/* Main Content */}
      <main className="mx-auto w-full px-3 sm:px-4 lg:px-6 xl:px-8 py-6">
        {/* Loading State (Skeleton) */}
        {loading && (
          <div className="w-full">
            {/* Actual Heading (no skeleton) */}
            <div className="mb-6 text-center lg:text-left px-3 sm:px-4 lg:px-6">
              <div className="animate-pulse space-y-3">
                <div className="h-5 bg-gray-200 rounded w-72 sm:w-96 mx-auto lg:mx-0" />
                <div className="h-4 bg-gray-200 rounded w-64 sm:w-80 mx-auto lg:mx-0" />
              </div>
            </div>

          {/* Skeleton grid for courses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-5 lg:gap-6 px-3 sm:px-4 lg:px-6">
            {Array.from({ length: 9 }).map((_, i) => (
              <div key={i} className="animate-pulse bg-white rounded-2xl border border-gray-100 overflow-hidden">
                <div className="bg-gray-200 h-48 w-full" />
                <div className="p-4 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-5/6" />
                  <div className="h-4 bg-gray-200 rounded w-1/3" />
                  <div className="h-4 bg-gray-200 rounded w-1/2" />
                  <div className="h-5 bg-gray-200 rounded w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Error State */}
      {error && !loading && (
        <div className="text-center py-20">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <p className="text-xl font-semibold">{error}</p>
          </div>
          <button
            onClick={fetchCourses}
            className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 transition-colors"
          >
            Coba Lagi
          </button>
        </div>
      )}

      {/* Courses Grid */}
      {!loading && !error && (
        <>
          {/* Content area with left sidebar filter */}
          <div className="grid grid-cols-12 gap-6">
            {/* Sidebar */}
            <KategoriViewAll
              categories={categories}
              activeName={categoryParam}
              onSelect={handleSelectCategory}
              onSelectSub={handleSelectSubcategory}
            />

            {/* Main grid */}
            <section className="col-span-12 lg:col-span-9">
              {/* Header: title and sorter; stacked on mobile, row on larger screens */}
              <div className="mb-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <h3 className="order-2 sm:order-1 font-inter text-lg sm:text-xl font-semibold text-gray-900 mt-1 sm:mt-2">
                  {headerTitle}
                </h3>
                <div className="order-1 sm:order-2 flex items-center gap-2 sm:gap-3 w-full sm:w-auto">
                  <span className="text-sm sm:text-base font-semibold text-gray-900">Urutkan</span>
                  <div className="relative w-full sm:w-auto">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      className="w-full appearance-none pr-10 pl-3 py-2 rounded-xl border border-gray-200 bg-white text-gray-900 text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-pink-500"
                    >
                      <option value="newest">Terbaru</option>
                      <option value="reviews_desc">Terpopuler</option>
                      <option value="rating_desc">Peringkat Tertinggi</option>
                    </select>
                    <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-500">
                      <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
                        <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.25 8.29a.75.75 0 01-.02-1.08z" clipRule="evenodd" />
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
              <div id="courses-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4 gap-5 lg:gap-6">
                {pageItems.length > 0 ? (
                  pageItems.map((course, idx) => (
                    <CourseCard key={course.id || idx} course={course} />
                  ))
                ) : (
                  <div className="col-span-full">
                    <div className="w-full flex flex-col items-center text-center gap-3 text-gray-600 p-10 border border-gray-200 rounded-2xl bg-white">
                      <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      <div>
                        <p className="text-base sm:text-lg font-semibold text-gray-800">Belum ada kursus tersedia</p>
                        <p className="text-sm text-gray-500">Kursus akan segera ditambahkan</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>
          </div>

          {/* Pagination Controls */}
          {displayedCourses.length > 0 && (
            <div className="flex justify-center items-center gap-2 mt-8 mb-16 px-4 relative z-20 w-full">
              {/* Prev */}
              <button
                type="button"
                onClick={() => goToPage(page - 1)}
                disabled={page === 1}
                className={`w-9 h-9 rounded-2xl flex items-center justify-center transition select-none
                  ${page === 1 ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                aria-label="Previous page"
              >
                ‹
              </button>

              {/* Page Numbers */}
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => goToPage(p)}
                  className={`w-9 h-9 rounded-2xl flex items-center justify-center text-sm font-medium transition select-none
                    ${p === page
                      ? 'bg-pink-600 text-white ring-2 ring-pink-500'
                      : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}
                  aria-current={p === page ? 'page' : undefined}
                  aria-label={`Go to page ${p}`}
                >
                  {p}
                </button>
              ))}

              {/* Next */}
              <button
                type="button"
                onClick={() => goToPage(page + 1)}
                disabled={page === totalPages}
                className={`w-9 h-9 rounded-2xl flex items-center justify-center transition select-none
                  ${page === totalPages ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-gray-100 hover:bg-gray-200 text-gray-700'}`}
                aria-label="Next page"
              >
                ›
              </button>
            </div>
          )}

          {/* Empty state now handled inside grid above */}
        </>
      )}
    </main>
  </div>
)
}
export default ViewAllCourse