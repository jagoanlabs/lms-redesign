import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'

import HeroViewAll from './HeroViewAll'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../../../utils/api/courses/categoryCourseApi'
import { BASE_URL } from '../../../../utils/api/config/baseApi'
import { getCourseReviews } from '../../../../utils/api/content/reviewApi'
import { User, Star, ArrowRight, BookOpen, ChevronLeft, ChevronRight, ChevronDown, AlertCircle, Search, X } from 'lucide-react'
import { Button } from '../../../../components/ui/button'
import { Card } from '../../../../components/ui/card'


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

  const categoryName =
    course?.category && typeof course.category === 'object'
      ? course.category.name || course.category.title || course.category.label
      : typeof course?.category === 'string' && course.category !== '-'
      ? course.category
      : null

  return (
    <Card
      className="group relative hover:shadow-[0_12px_40px_rgba(26,70,2,0.10)] hover:-translate-y-1 transition-all duration-200 overflow-hidden cursor-pointer flex flex-col h-full"
      onClick={() => navigate(`/course/${course.id}`)}
    >
      {/* Image Container */}
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F7FAF7]">
        <img
          src={getImageUrl(course.image_url || course.thumbnail)}
          alt={course.title}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          onError={(e) => {
            e.target.src = fallbackSvg
          }}
        />
      </div>

      {/* Content */}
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

        <h3 className="font-bold text-base sm:text-lg mb-3 text-[#1A1F1A] leading-snug line-clamp-2 group-hover:text-[#587B18] transition-colors">
          {course.title}
        </h3>

        <div className="space-y-1.5 text-xs sm:text-sm text-[#4A5A4A] mb-4">
          <div className="flex items-center gap-2 line-clamp-1">
            <User className="w-4 h-4 text-[#587B18] stroke-[1.5] shrink-0" />
            <span className="truncate">
              {course.author || course.created_by || 'Penulis tidak tersedia'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-[#587B18] fill-[#C9D829] stroke-[1.5] shrink-0" />
            <span className="font-semibold text-[#1A4602]">
              {Number(avgRating).toLocaleString('id-ID', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span className="text-[#4A5A4A]/75 text-xs font-normal">
              ({Number(reviewCount || 0).toLocaleString('id-ID')} ulasan)
            </span>
          </div>
        </div>

        {(() => {
          const originalPriceNum = parsePriceToNumber(
            course?.original_price ?? course?.price
          )
          const discountPct = Number(course?.discount) || 0
          const hasDiscount =
            discountPct > 0 && !isNaN(originalPriceNum) && originalPriceNum > 0
          const discountedPriceNum = hasDiscount
            ? Math.max(
                0,
                Math.round(
                  originalPriceNum - (originalPriceNum * discountPct) / 100
                )
              )
            : originalPriceNum

          return (
            <div className="mt-auto pt-3 border-t border-[#DDEADD]/70 space-y-3">
              <div className="flex items-baseline justify-between gap-2">
                <div className="flex items-baseline gap-2">
                  <span className="font-bold text-[#1A4602] text-base sm:text-lg">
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
                  navigate(`/course/${course.id}`)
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

const ViewAllCourse = () => {
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const subcategoryParam = searchParams.get('subcategory')
  const [categories, setCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')

  const handleResetFilters = () => {
    setSearchQuery('')
    navigate('/courses')
  }

  const handleCategoryChange = (e) => {
    const val = e.target.value
    if (!val) {
      navigate('/courses')
    } else {
      navigate(`/courses?category=${encodeURIComponent(val)}`)
    }
  }

  const handleSubcategoryChange = (e) => {
    const val = e.target.value
    const params = new URLSearchParams()
    if (categoryParam) params.set('category', categoryParam)
    if (val) params.set('subcategory', val)
    const qs = params.toString()
    navigate(qs ? `/courses?${qs}` : '/courses')
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (q) {
      navigate(`/courses/search?q=${encodeURIComponent(q)}`)
    }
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
  const bySearch = (list) => {
    const term = searchQuery.trim().toLowerCase()
    if (!term) return list
    return list.filter((c) => {
      const title = String(c?.title || '').toLowerCase()
      const author = String(c?.author || c?.created_by || '').toLowerCase()
      const cat =
        typeof c?.category === 'object'
          ? String(c.category?.name || c.category?.title || '').toLowerCase()
          : String(c?.category || '').toLowerCase()
      return title.includes(term) || author.includes(term) || cat.includes(term)
    })
  }

  const subcategoryOptions = useMemo(() => {
    const base = !categoryParam
      ? courses
      : courses.filter((c) => {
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
    const set = new Set()
    for (const c of base) {
      const raw =
        c?.subcategory ??
        c?.sub_category ??
        c?.subCategory ??
        c?.sub_kategori ??
        null
      if (!raw) continue
      const name =
        typeof raw === 'object'
          ? raw.name ?? raw.title ?? raw.label ?? ''
          : String(raw)
      if (name && name.trim()) set.add(name.trim())
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [courses, categoryParam])

  const displayedCourses = bySearch(bySubcategory(byCategory(courses)))

  // Sorting + Pagination
  const [sortBy, setSortBy] = useState('newest') // newest | reviews_desc | rating_desc
  const PAGE_SIZE = 12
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

  // Reset to first page when the filter or search changes
  useEffect(() => {
    setPage(1)
  }, [categoryParam, subcategoryParam, searchQuery])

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

  return (
    <div className="min-h-screen bg-white text-[#1A1F1A]">
      {/* Hero Section */}
      <HeroViewAll />

      {/* Main Content */}
      <main className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        {/* Loading State (Skeleton) */}
        {loading && (
          <div className="w-full">
            <div className="mb-6">
              <div className="animate-pulse space-y-3">
                <div className="h-5 bg-[#F0F7E0] rounded w-56" />
                <div className="h-4 bg-[#F7FAF7] rounded w-40" />
              </div>
            </div>

            {/* Skeleton grid for courses */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6">
              {Array.from({ length: 8 }).map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-white rounded-[20px] border border-[#DDEADD] overflow-hidden"
                >
                  <div className="bg-[#F0F7E0] aspect-[16/9] w-full" />
                  <div className="p-5 space-y-3">
                    <div className="h-5 bg-[#F0F7E0] rounded w-5/6" />
                    <div className="h-4 bg-[#F7FAF7] rounded w-1/2" />
                    <div className="h-4 bg-[#F7FAF7] rounded w-1/3" />
                    <div className="h-10 bg-[#F0F7E0] rounded-xl w-full mt-2" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !loading && (
          <div className="text-center py-20">
            <div className="text-red-600 mb-5 flex flex-col items-center">
              <AlertCircle className="w-14 h-14 mb-3 stroke-[1.5]" />
              <p className="text-lg sm:text-xl font-semibold">{error}</p>
            </div>
            <Button variant="primary" size="lg" onClick={fetchCourses}>
              Coba Lagi
            </Button>
          </div>
        )}

        {/* Courses Grid */}
        {!loading && !error && (
          <>
            {/* Unified 1-row Search + Filter Bar (below banner) */}
            <div className="mb-8 rounded-2xl bg-white border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.06)] p-3 sm:p-4">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3"
              >
                {/* Search input */}
                <div className="relative flex-1 min-w-0">
                  <Search className="w-4 h-4 text-[#587B18] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kursus, mentor, atau kategori..."
                    aria-label="Cari kursus"
                    className="w-full h-11 pl-10 pr-9 rounded-xl border border-[#DDEADD] bg-[#F7FAF7] focus:bg-white text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/70 focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 transition"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Hapus pencarian"
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Filter dropdowns in one row */}
                <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-2.5 shrink-0">
                  {/* Category */}
                  <div className="relative lg:w-48">
                    <select
                      value={categoryParam || ''}
                      onChange={handleCategoryChange}
                      aria-label="Filter kategori"
                      className="w-full h-11 appearance-none pr-9 pl-3.5 rounded-xl border border-[#DDEADD] bg-white text-[#1A1F1A] text-sm font-medium focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 cursor-pointer"
                    >
                      <option value="">Semua Kategori</option>
                      {categories.map((cat) => (
                        <option key={cat.id || cat.name} value={cat.name}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#4A5A4A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>

                  {/* Subcategory */}
                  <div className="relative lg:w-48">
                    <select
                      value={subcategoryParam || ''}
                      onChange={handleSubcategoryChange}
                      disabled={subcategoryOptions.length === 0}
                      aria-label="Filter subkategori"
                      className="w-full h-11 appearance-none pr-9 pl-3.5 rounded-xl border border-[#DDEADD] bg-white text-[#1A1F1A] text-sm font-medium focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 disabled:bg-[#F7FAF7] disabled:text-[#9FB57C] disabled:cursor-not-allowed cursor-pointer"
                    >
                      <option value="">Semua Subkategori</option>
                      {subcategoryOptions.map((sub) => (
                        <option key={sub} value={sub}>
                          {sub}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#4A5A4A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>

                  {/* Sort */}
                  <div className="relative lg:w-44">
                    <select
                      value={sortBy}
                      onChange={(e) => setSortBy(e.target.value)}
                      aria-label="Urutkan kursus"
                      className="w-full h-11 appearance-none pr-9 pl-3.5 rounded-xl border border-[#DDEADD] bg-white text-[#1A1F1A] text-sm font-medium focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 cursor-pointer"
                    >
                      <option value="newest">Terbaru</option>
                      <option value="reviews_desc">Terpopuler</option>
                      <option value="rating_desc">Peringkat Tertinggi</option>
                    </select>
                    <ChevronDown className="w-4 h-4 text-[#4A5A4A] pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                  </div>
                </div>

                {/* Result count + Reset */}
                <div className="flex items-center justify-between lg:justify-end gap-3 pl-1 lg:pl-2 shrink-0">
                  <span className="text-xs sm:text-sm text-[#4A5A4A] font-medium whitespace-nowrap">
                    {sortedCourses.length} kursus ditemukan
                  </span>
                  {(categoryParam || subcategoryParam || searchQuery) && (
                    <button
                      type="button"
                      onClick={handleResetFilters}
                      className="inline-flex items-center gap-1 rounded-full bg-[#F4F7EA] border border-[#D6DFBD] px-3 py-1.5 text-xs font-semibold text-[#1A4602] hover:bg-[#F0F7E0] transition cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                      Reset
                    </button>
                  )}
                </div>
              </form>
            </div>

            {/* Full-width Courses Grid */}
            <section>
              <div
                id="courses-grid"
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 lg:gap-6"
              >
                {pageItems.length > 0 ? (
                  pageItems.map((course, idx) => (
                    <CourseCard key={course.id || idx} course={course} />
                  ))
                ) : (
                  <div className="col-span-full">
                    <div className="w-full flex flex-col items-center text-center gap-3 text-[#4A5A4A] p-12 border border-[#DDEADD] rounded-[20px] bg-[#F7FAF7]">
                      <span className="w-14 h-14 rounded-full bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18]">
                        <BookOpen className="w-7 h-7 stroke-[1.5]" aria-hidden="true" />
                      </span>
                      <div>
                        <p className="text-base sm:text-lg font-semibold text-[#1A1F1A]">
                          Belum ada kursus tersedia
                        </p>
                        <p className="text-sm text-[#4A5A4A]">
                          Kursus akan segera ditambahkan
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </section>

            {/* Pagination Controls */}
            {displayedCourses.length > 0 && (
              <div className="flex justify-center items-center gap-2 mt-10 mb-8 px-4 relative z-20 w-full">
                {/* Prev */}
                <button
                  type="button"
                  onClick={() => goToPage(page - 1)}
                  disabled={page === 1}
                  className={`w-10 h-10 rounded-full flex items-center justify-center border transition select-none ${
                    page === 1
                      ? 'bg-[#F7FAF7] border-[#DDEADD] text-[#9FB57C] cursor-not-allowed'
                      : 'bg-white border-[#DDEADD] hover:bg-[#F0F7E0] hover:border-[#587B18] text-[#1A4602] cursor-pointer'
                  }`}
                  aria-label="Previous page"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {/* Page Numbers */}
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => goToPage(p)}
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold transition select-none cursor-pointer ${
                      p === page
                        ? 'bg-[#587B18] text-white shadow-sm'
                        : 'bg-[#F7FAF7] border border-[#DDEADD] text-[#1A4602] hover:bg-[#F0F7E0]'
                    }`}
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
                  className={`w-10 h-10 rounded-full flex items-center justify-center border transition select-none ${
                    page === totalPages
                      ? 'bg-[#F7FAF7] border-[#DDEADD] text-[#9FB57C] cursor-not-allowed'
                      : 'bg-white border-[#DDEADD] hover:bg-[#F0F7E0] hover:border-[#587B18] text-[#1A4602] cursor-pointer'
                  }`}
                  aria-label="Next page"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  )
}
export default ViewAllCourse