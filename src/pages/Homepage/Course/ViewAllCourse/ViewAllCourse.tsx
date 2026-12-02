import React, { useState, useEffect, useMemo } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  AlertCircle,
  Search,
  X,
} from 'lucide-react'
import HeroViewAll from './HeroViewAll'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../../../utils/api/courses/categoryCourseApi'
import { Button } from '../../../../components/ui/button'
import CourseCard from '../../../../components/common/CourseCard'
import { sortCoursesNewest } from '../../../../utils/courseHelpers'
import type { Course } from '../../../../types/course'

interface CategoryOption {
  id: string | number
  name: string
}

const fallbackCourseData: Course[] = [
  {
    id: 1,
    title: 'Pengantar Pemrograman',
    author: 'Tim Digital Agtech Indonesia',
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
    author: 'Tim Digital Agtech Indonesia',
    price: 150000,
    image_url: '',
    reviews: [],
    rating: 5.0,
    label: 'Berbayar',
    category: 'IT & Programming',
  },
  {
    id: 3,
    title: 'UI/UX Design Pemula',
    author: 'Tim Digital Agtech Indonesia',
    price: 200000,
    image_url: '',
    reviews: [],
    rating: 4.8,
    label: 'Populer',
    category: 'Design',
  },
]

const getCategoryNameAndId = (cat: Course['category']) => {
  if (cat && typeof cat === 'object') {
    const obj = cat as Record<string, any>
    return {
      id: obj.id || obj._id || obj.value || obj.slug || obj.key || obj.uuid || obj.code || null,
      name: obj.name || obj.title || obj.label || obj.slug || '',
    }
  }
  return {
    id: null,
    name: typeof cat === 'string' ? cat : '',
  }
}

const getSubcategoryNameAndId = (c: any) => {
  const raw = c?.subcategory ?? c?.sub_category ?? c?.subCategory ?? c?.sub_kategori ?? null
  if (!raw) return null
  if (typeof raw === 'object') {
    return {
      id: raw.id ?? raw.subcategory_id ?? raw.sub_category_id ?? raw.slug ?? raw.code ?? null,
      name: raw.name ?? raw.title ?? raw.label ?? '',
    }
  }
  return { id: null, name: String(raw) }
}

const ViewAllCourse: React.FC = () => {
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const categoryParam = searchParams.get('category')
  const subcategoryParam = searchParams.get('subcategory')
  const [searchQuery, setSearchQuery] = useState('')
  const [sortBy, setSortBy] = useState<'newest' | 'reviews_desc' | 'rating_desc'>('newest')
  const [page, setPage] = useState(1)
  const PAGE_SIZE = 12

  const handleResetFilters = () => {
    setSearchQuery('')
    navigate('/courses')
  }

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    navigate(val ? `/courses?category=${encodeURIComponent(val)}` : '/courses')
  }

  const handleSubcategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value
    const params = new URLSearchParams()
    if (categoryParam) params.set('category', categoryParam)
    if (val) params.set('subcategory', val)
    const qs = params.toString()
    navigate(qs ? `/courses?${qs}` : '/courses')
  }

  const handleSearchSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const q = searchQuery.trim()
    if (q) {
      navigate(`/courses/search?q=${encodeURIComponent(q)}`)
    }
  }

  const fetchCourses = async () => {
    try {
      setLoading(true)
      setError(null)
      const list = await getAllCourses()
      setCourses(Array.isArray(list) ? list : fallbackCourseData)
    } catch {
      setError('Gagal memuat kursus. Silakan coba lagi.')
      setCourses(fallbackCourseData)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    window.scrollTo(0, 0)
    fetchCourses()
  }, [])

  useEffect(() => {
    let mounted = true
    ;(async () => {
      try {
        const cats = await getCourseCategories()
        if (!mounted) return
        const normalized: CategoryOption[] = (cats || [])
          .map((c: any) => ({
            id: c.id || c._id || c.value || c.slug || c.key || c.uuid || c.code,
            name: c.name || c.title || c.label || c.slug || 'Kategori',
          }))
          .filter((c: CategoryOption) => Boolean(c.name))
        setCategories(normalized)
      } catch {
        setCategories([])
      }
    })()
    return () => {
      mounted = false
    }
  }, [])

  const subcategoryOptions = useMemo(() => {
    const base = !categoryParam
      ? courses
      : courses.filter((c) => {
          const { id, name } = getCategoryNameAndId(c.category)
          return (
            String(id) === String(categoryParam) ||
            (name && name.toLowerCase() === categoryParam.toLowerCase())
          )
        })

    const set = new Set<string>()
    for (const c of base) {
      const sub = getSubcategoryNameAndId(c)
      if (sub?.name?.trim()) set.add(sub.name.trim())
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b))
  }, [courses, categoryParam])

  const displayedCourses = useMemo(() => {
    let list = courses
    if (categoryParam) {
      list = list.filter((c) => {
        const { id, name } = getCategoryNameAndId(c.category)
        return (
          String(id) === String(categoryParam) ||
          (name && name.toLowerCase() === categoryParam.toLowerCase())
        )
      })
    }
    if (subcategoryParam) {
      list = list.filter((c) => {
        const sub = getSubcategoryNameAndId(c)
        if (!sub) return false
        return (
          (sub.id && String(sub.id) === String(subcategoryParam)) ||
          sub.name.toLowerCase() === subcategoryParam.toLowerCase()
        )
      })
    }
    const term = searchQuery.trim().toLowerCase()
    if (term) {
      list = list.filter((c) => {
        const title = String(c?.title || '').toLowerCase()
        const author = String(c?.author || c?.created_by || '').toLowerCase()
        const { name: cat } = getCategoryNameAndId(c.category)
        return (
          title.includes(term) ||
          author.includes(term) ||
          cat.toLowerCase().includes(term)
        )
      })
    }
    return list
  }, [courses, categoryParam, subcategoryParam, searchQuery])

  const sortedCourses = useMemo(() => {
    const list = [...displayedCourses]

    const participantsCountOf = (c: any): number => {
      if (Array.isArray(c?.enrollments)) return c.enrollments.length
      if (Array.isArray(c?.participants)) return c.participants.length
      if (Array.isArray(c?.students)) return c.students.length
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
        if (!Number.isNaN(n)) return n
      }
      return 0
    }

    const ratingOf = (c: Course): number => {
      const n = Number(c?.rating)
      return Number.isNaN(n) ? 0 : n
    }

    if (sortBy === 'reviews_desc') {
      return list.sort((a, b) => participantsCountOf(b) - participantsCountOf(a))
    }
    if (sortBy === 'rating_desc') {
      return list.sort((a, b) => ratingOf(b) - ratingOf(a))
    }
    return sortCoursesNewest(list)
  }, [displayedCourses, sortBy])

  const totalPages = Math.max(1, Math.ceil(sortedCourses.length / PAGE_SIZE))

  useEffect(() => {
    setPage(1)
  }, [categoryParam, subcategoryParam, searchQuery])

  const pageItems = useMemo(
    () => sortedCourses.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
    [sortedCourses, page],
  )

  const goToPage = (p: number) => {
    if (p < 1 || p > totalPages) return
    setPage(p)
    const el = document.getElementById('courses-grid')
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <div className="min-h-screen bg-white text-[#1A1F1A]">
      <HeroViewAll />

      <main className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        {loading && (
          <div className="w-full">
            <div className="mb-6 animate-pulse space-y-3">
              <div className="h-5 bg-[#F0F7E0] rounded w-56" />
              <div className="h-4 bg-[#F7FAF7] rounded w-40" />
            </div>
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

        {!loading && !error && (
          <>
            <div className="mb-8 rounded-2xl bg-white border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.06)] p-3 sm:p-4">
              <form
                onSubmit={handleSearchSubmit}
                className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3"
              >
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

                <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-2.5 shrink-0">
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

                  <div className="relative lg:w-44">
                    <select
                      value={sortBy}
                      onChange={(e) =>
                        setSortBy(e.target.value as 'newest' | 'reviews_desc' | 'rating_desc')
                      }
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

            {displayedCourses.length > 0 && (
              <div className="flex justify-center items-center gap-2 mt-10 mb-8 px-4 relative z-20 w-full">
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
