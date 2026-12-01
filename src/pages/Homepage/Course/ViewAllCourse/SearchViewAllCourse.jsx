import React, { useEffect, useMemo, useState, useRef } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import Navbar from '../../../../components/Navbar'
import Footer from '../../../../components/Footer'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../../../utils/api/courses/categoryCourseApi'
import { BASE_URL } from '../../../../utils/api/config/baseApi'

const fallbackSvg =
  'data:image/svg+xml;utf8,<svg width="400" height="200" xmlns="http://www.w3.org/2000/svg"><rect fill="%23f3f4f6" width="400" height="200"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="20">No Image</text></svg>'

const parsePriceToNumber = (value) => {
  if (value === null || value === undefined) return NaN
  if (typeof value === 'number') return value
  const digits = String(value).replace(/[^\d]/g, '')
  if (!digits) return NaN
  return parseInt(digits, 10)
}

const CourseCard = ({ course }) => {
  const navigate = useNavigate()

  const STORAGE_BASE = (import.meta.env.VITE_STORAGE_URL || BASE_URL).replace(/\/+$/, '')
  const ASSET_PREFIX = (import.meta.env.VITE_ASSET_PREFIX || 'storage').replace(/^\/+|\/+$/g, '')
  const getImageUrl = (url) => {
    if (!url || typeof url !== 'string' || url.trim() === '' || url === 'null' || url === 'undefined')
      return fallbackSvg
    if (url.startsWith('http')) return url
    const clean = String(url).replace(/^\/+/, '')
    if ((ASSET_PREFIX && clean.startsWith(ASSET_PREFIX + '/')) || clean.startsWith('public/')) {
      return `${STORAGE_BASE}/${clean}`
    }
    if (ASSET_PREFIX) {
      return `${STORAGE_BASE}/${ASSET_PREFIX}/${clean}`
    }
    return `${STORAGE_BASE}/${clean}`
  }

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

  const reviews = Array.isArray(course.reviews) ? course.reviews : []
  const reviewCount = reviews.length || course.reviews || 0
  const avgRating = course.rating || 5.0

  return (
    <div
      className="group relative bg-white rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 cursor-pointer transform hover:scale-105"
      onClick={() => navigate(`/course/${course.id}`)}
    >
      <div className="relative overflow-hidden">
        <img
          src={getImageUrl(course.image_url || course.thumbnail)}
          alt={course.title}
          className="w-full h-40 sm:h-44 md:h-48 lg:h-52 object-cover group-hover:scale-110 transition-transform duration-500"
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

      <div className="p-4">
        <h3 className="font-bold text-base sm:text-lg mb-2 text-gray-900 leading-tight line-clamp-2 group-hover:text-pink-600 transition-colors">
          {course.title}
        </h3>
        <div className="text-sm text-gray-600 mb-2">
          {course.author || course.created_by || 'Penulis tidak tersedia'}
        </div>
        <div className="flex items-center gap-1 text-yellow-500 text-sm font-semibold mb-3">
          {avgRating}
          <span className="text-yellow-400">★</span>
          <span className="text-gray-400 text-xs font-normal">({reviewCount})</span>
        </div>
        <div className="font-bold text-pink-600 text-base sm:text-lg">{formatRupiah(course.price)}</div>
      </div>
    </div>
  )
}

const SearchViewAllCourse = () => {
  const [params] = useSearchParams()
  const q = (params.get('q') || '').trim()
  const [courses, setCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [categories, setCategories] = useState([])
  const [selectedCategory, setSelectedCategory] = useState('Semua')
  const [catError, setCatError] = useState(null)

  // Urutan kategori diturunkan dari backend; gunakan prioritas jika tersedia
  const PRIORITY_LABELS = useMemo(
    () => ['IT & Programming', 'Business', 'Health & Fitness', 'Music'],
    [],
  )

  const orderedLabels = useMemo(() => {
    if (!Array.isArray(categories) || categories.length === 0) {
      // fallback saat kategori belum termuat
      return PRIORITY_LABELS
    }

    const apiNames = categories.map((c) => String(c?.name || c?.title || c?.label || '').trim())
    const lowerSet = new Set(apiNames.map((n) => n.toLowerCase()))

    // Ambil label prioritas yang benar-benar ada di API
    const prioritized = PRIORITY_LABELS.filter((p) => lowerSet.has(p.toLowerCase()))

    // Tambahkan sisa kategori dari API yang tidak ada di prioritas, urut sesuai API
    const remaining = apiNames.filter(
      (n) => !PRIORITY_LABELS.map((p) => p.toLowerCase()).includes(n.toLowerCase()),
    )

    return [...prioritized, ...remaining]
  }, [categories, PRIORITY_LABELS])

  // Data setelah filter keyword saja (tanpa filter kategori)
  const baseAfterKeyword = useMemo(() => {
    const normalized = q.toLowerCase()
    if (!normalized) return courses
    return courses.filter((c) => {
      const title = String(c.title || '').toLowerCase()
      const author = String(c.author || c.created_by || '').toLowerCase()
      const category = String(c.category || c.category_name || '').toLowerCase()
      return (
        title.includes(normalized) ||
        author.includes(normalized) ||
        category.includes(normalized)
      )
    })
  }, [courses, q])

  // Hitung jumlah per label kategori berdasarkan baseAfterKeyword
  const countsByLabel = useMemo(() => {
    const counts = {}
    const lowerMap = new Map()
    categories.forEach((c) => {
      const name = String(c?.name || c?.title || c?.label || '').trim()
      if (name) lowerMap.set(name.toLowerCase(), { id: c?.id, name })
    })

    // Helper cocok kategori
    const isInCategory = (course, label) => {
      const matched = lowerMap.get(label.toLowerCase())
      const catName = String(course.category || course.category_name || '').toLowerCase()
      const catId = course.category_id || course.categoryId || course.categoryID
      const byName = matched ? catName === matched.name.toLowerCase() : false
      const byId = matched?.id ? String(catId) === String(matched.id) : false
      return byName || byId
    }

    orderedLabels.forEach((label) => {
      counts[label] = baseAfterKeyword.filter((c) => isInCategory(c, label)).length
    })
    return counts
  }, [baseAfterKeyword, categories, orderedLabels])

  const categoryBarRef = useRef(null)

  const handleSelectCategory = (e, matched, label) => {
    if (matched?.id) {
      setSelectedCategory({ id: matched.id, name: label })
    } else {
      setSelectedCategory(label)
    }
    // Auto-scroll the clicked button into view
    if (e?.currentTarget?.scrollIntoView) {
      e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    const fetchCourses = async () => {
      try {
        setLoading(true)
        setError(null)
        const response = await getAllCourses()
        if (response && Array.isArray(response.data)) setCourses(response.data)
        else if (response && Array.isArray(response)) setCourses(response)
        else setCourses([])
      } catch (err) {
        console.error('Error fetching courses (search):', err)
        setError('Failed to load courses')
        setCourses([])
      } finally {
        setLoading(false)
      }
    }
    fetchCourses()
  }, [q])

  // Fetch categories once
  useEffect(() => {
    let mounted = true
    const fetchCats = async () => {
      try {
        setCatError(null)
        const data = await getCourseCategories()
        if (!mounted) return
        if (Array.isArray(data)) {
          setCategories(data)
        } else {
          setCategories([])
        }
      } catch (err) {
        if (!mounted) return
        console.warn('Gagal memuat kategori:', err)
        setCatError('Kategori tidak dapat dimuat')
        setCategories([])
      } finally {
        // no-op
      }
    }
    fetchCats()
    return () => {
      mounted = false
    }
  }, [])

  const displayed = useMemo(() => {
    const normalized = q.toLowerCase()
    let base = courses
    // keyword filter
    if (normalized) {
      base = base.filter((c) => {
        const title = String(c.title || '').toLowerCase()
        const author = String(c.author || c.created_by || '').toLowerCase()
        const category = String(c.category || '').toLowerCase()
        return (
          title.includes(normalized) ||
          author.includes(normalized) ||
          category.includes(normalized)
        )
      })
    }
    // category filter
    if (selectedCategory && selectedCategory !== 'Semua') {
      const selectedName =
        typeof selectedCategory === 'string'
          ? selectedCategory
          : (selectedCategory?.name || selectedCategory?.title || '')
      const selectedId =
        typeof selectedCategory === 'object' ? selectedCategory?.id : null

      base = base.filter((c) => {
        const catName = String(c.category || c.category_name || '').toLowerCase()
        const catId = c.category_id || c.categoryId || c.categoryID
        const byName = selectedName
          ? catName === String(selectedName).toLowerCase()
          : false
        const byId = selectedId ? String(catId) === String(selectedId) : false
        return byName || byId
      })
    }

    return base
  }, [courses, q, selectedCategory])

  return (
    <>
      <Navbar />
      <div className="app-container bg-white flex flex-col min-h-screen overflow-x-hidden">
        <main className="app-main flex-1">
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
            {/* Category Buttons */}
            <div className="mb-6">
              <div
                ref={categoryBarRef}
                className="flex gap-2 md:flex-wrap overflow-x-auto md:overflow-visible no-scrollbar py-1 snap-x snap-mandatory px-1 sm:px-0 -mx-4 px-4 md:mx-0 md:px-0"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    setSelectedCategory('Semua')
                    if (e?.currentTarget?.scrollIntoView) {
                      e.currentTarget.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' })
                    }
                  }}
                  className={[
                    'px-5 py-2.5 rounded-full border text-sm sm:text-base font-medium whitespace-nowrap snap-start',
                    selectedCategory === 'Semua'
                      ? 'bg-pink-600 text-white border-pink-600'
                      : 'bg-white text-pink-700 border-pink-300 hover:bg-pink-50',
                  ].join(' ')}
                >
                  {`Semua (${baseAfterKeyword.length})`}
                </button>
                {orderedLabels.map((label) => {
                  const matched = categories.find((c) => {
                    const n = (c?.name || c?.title || c?.label || '').toLowerCase()
                    return n === label.toLowerCase()
                  })
                  const active =
                    (typeof selectedCategory === 'object' && matched && selectedCategory?.id === matched?.id) ||
                    (typeof selectedCategory === 'string' && selectedCategory === label)
                  return (
                    <button
                      key={matched?.id ?? label}
                      type="button"
                      onClick={(e) => handleSelectCategory(e, matched, label)}
                      className={[
                        'px-5 py-2.5 rounded-full border text-sm sm:text-base font-medium whitespace-nowrap snap-start',
                        active
                          ? 'bg-pink-600 text-white border-pink-600'
                          : 'bg-white text-pink-700 border-pink-300 hover:bg-pink-50',
                      ].join(' ')}
                    >
                      {`${label} (${countsByLabel[label] ?? 0})`}
                    </button>
                  )
                })}
              </div>
              {catError && (
                <div className="text-xs text-red-500 mt-2">{catError}</div>
              )}
            </div>

            {loading && (
              <>
                {/* Loading summary text */}
                <div className="mt-6 mb-6">
                  <p className="text-gray-900 text-2xl sm:text-3xl font-bold">Mencari...</p>
                </div>

                {/* Skeleton grid for course cards */}
                <div id="courses-grid-skeleton" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-5 lg:gap-6 px-1 sm:px-0">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="bg-white rounded-2xl border border-gray-100 p-4">
                      <div className="w-full h-48 bg-gray-200 rounded-lg mb-4 animate-pulse"></div>
                      <div className="h-5 w-3/4 bg-gray-200 rounded mb-2 animate-pulse"></div>
                      <div className="h-4 w-1/3 bg-gray-200 rounded mb-3 animate-pulse"></div>
                      <div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {error && !loading && (
              <div className="text-center py-20">
                <div className="text-red-600 mb-4">
                  <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <p className="text-xl font-semibold">{error}</p>
                </div>
              </div>
            )}

            {!loading && !error && (
              <>
                <div className="mt-6 mb-6">
                  <p className="text-gray-900 text-2xl sm:text-3xl font-bold">
                    Ditemukan <span>{displayed.length}</span> hasil pencarian untuk "<span>{q || '(kosong)'} </span>" (Diurutkan berdasarkan relevansi)
                  </p>
                  <p className="text-gray-600 text-base sm:text-lg mt-1">
                    {(() => {
                      const total = displayed.length
                      const start = total > 0 ? 1 : 0
                      const end = total
                      return `Menampilkan ${start}-${end} dari ${total} hasil`
                    })()}
                  </p>
                </div>
                <div id="courses-grid" className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 gap-5 lg:gap-6 px-1 sm:px-0">
                  {displayed.map((course, idx) => (
                    <CourseCard key={course.id || idx} course={course} />
                  ))}
                </div>
                {displayed.length === 0 && (
                  <div className="text-center py-20">
                    <div className="text-gray-400 mb-4">
                      <svg className="w-16 h-16 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.746 0 3.332.477 4.5 1.253v13C19.832 18.477 18.246 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                      </svg>
                      <p className="text-xl font-semibold">Tidak ada hasil</p>
                      <p className="text-gray-500 mt-2">Coba kata kunci lain</p>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </main>
        <Footer />
      </div>
    </>
  )
}

export default SearchViewAllCourse
