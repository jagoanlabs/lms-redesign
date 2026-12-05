import React, { useState, useEffect, useCallback, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { BookOpen, ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'
import { getAllCourses } from '../../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../../utils/api/courses/categoryCourseApi'
import { getCoursesByCategory } from '../../../utils/api/courses/filterByCategoryApi'
import { Button } from '../../../components/ui/button'
import { Badge } from '../../../components/ui/badge'
import CourseCard from '../../../components/common/CourseCard'
import { sortCoursesNewest } from '../../../utils/courseHelpers'
import type { Course } from '../../../types/course'

interface CategoryOption {
  id: string | number
  name: string
  raw?: unknown
}

const SkeletonCard: React.FC = () => (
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

const EmptyState: React.FC = () => (
  <div className="w-full flex flex-col items-center justify-center py-12 sm:py-14 lg:py-16">
    <div className="w-20 h-20 rounded-full bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center mb-4">
      <BookOpen className="w-9 h-9 text-[#587B18] stroke-[1.5]" />
    </div>
    <p className="text-base sm:text-lg font-semibold text-[#1A1F1A]">
      Belum ada course saat ini
    </p>
  </div>
)

const mapCourses = (data: any[]): Course[] =>
  data.map((item) => ({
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

interface HomeCoursesProps {
  initialCourses?: any[]
  initialCategories?: any[]
}

const normalizeCategories = (cats: any[]): CategoryOption[] => {
  const normalized: CategoryOption[] = (cats || [])
    .map((c: any) => ({
      id: c.id || c._id || c.value || c.slug || c.key || c.uuid || c.code,
      name: c.name || c.title || c.label || c.slug || 'Kategori',
      raw: c,
    }))
    .filter((c: CategoryOption) => Boolean(c.id))
  const isItProgramming = (name?: string) => {
    if (!name) return false
    const n = String(name).toLowerCase().replace(/\s*&\s*/g, '&').trim()
    return n === 'it&programming' || n === 'it & programming'
  }
  return [
    ...normalized.filter((c) => isItProgramming(c.name)),
    ...normalized.filter((c) => !isItProgramming(c.name)),
  ]
}

const Courses: React.FC<HomeCoursesProps> = ({
  initialCourses,
  initialCategories,
}) => {
  const hasPreloadedCourses = initialCourses !== undefined
  const hasPreloadedCategories = initialCategories !== undefined
  const [courses, setCourses] = useState<Course[]>(() =>
    hasPreloadedCourses ? sortCoursesNewest(mapCourses(initialCourses)) : [],
  )
  const [loading, setLoading] = useState(!hasPreloadedCourses)
  const [error, setError] = useState<string | null>(null)
  const [showAll] = useState(false)
  const [slide, setSlide] = useState(0)
  const [animating, setAnimating] = useState(false)
  const [slideDir, setSlideDir] = useState<-1 | 0 | 1>(0)
  const [categories, setCategories] = useState<CategoryOption[]>(() =>
    hasPreloadedCategories ? normalizeCategories(initialCategories) : [],
  )
  const [selectedCategory, setSelectedCategory] = useState<string | number | null>(null)
  const [isFiltering, setIsFiltering] = useState(false)
  const [filterError, setFilterError] = useState<string | null>(null)
  const [gridKey, setGridKey] = useState(0)
  const [itemsPerSlide, setItemsPerSlide] = useState(4)
  const catRowRef = useRef<HTMLDivElement | null>(null)
  const [catCanLeft, setCatCanLeft] = useState(false)
  const [catCanRight, setCatCanRight] = useState(false)
  const touchStartRef = useRef<{ x: number; y: number } | null>(null)

  const navigate = useNavigate()

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const response = await getAllCourses()
      const data = response && Array.isArray(response.data) ? response.data : response
      const mapped = Array.isArray(data) ? mapCourses(data) : []
      const next = mapped.length > 0 ? sortCoursesNewest(mapped) : []
      setCourses(next)
      setGridKey((k) => k + 1)
    } catch {
      setError('Gagal memuat data kursus.')
      setCourses([])
    } finally {
      setLoading(false)
    }
  }, [])

  const fetchCategories = useCallback(async () => {
    try {
      const cats = await getCourseCategories()
      setCategories(normalizeCategories(cats || []))
    } catch {
      setCategories([])
    }
  }, [])

  const handleViewAll = () => {
    if (selectedCategory) {
      const catObj = categories.find((c) => c.id === selectedCategory)
      const categoryQuery = catObj?.name || String(selectedCategory)
      navigate(`/courses?category=${encodeURIComponent(categoryQuery)}`)
    } else {
      navigate('/courses')
    }
  }

  useEffect(() => {
    if (!hasPreloadedCourses) fetchCourses()
    if (!hasPreloadedCategories) fetchCategories()
  }, [hasPreloadedCourses, hasPreloadedCategories, fetchCourses, fetchCategories])

  useEffect(() => {
    const updateItemsPerSlide = () => {
      const w = window.innerWidth
      if (w < 640) setItemsPerSlide(1)
      else if (w < 1024) setItemsPerSlide(2)
      else setItemsPerSlide(4)
    }
    updateItemsPerSlide()
    window.addEventListener('resize', updateItemsPerSlide)
    return () => window.removeEventListener('resize', updateItemsPerSlide)
  }, [])

  useEffect(() => {
    if (slide * itemsPerSlide >= courses.length) {
      setSlide(Math.floor(courses.length / itemsPerSlide))
    }
  }, [itemsPerSlide, courses.length, slide])

  const updateCatArrows = () => {
    const el = catRowRef.current
    if (!el) return
    const nearStart = el.scrollLeft <= 2
    const nearEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
    setCatCanLeft(!nearStart)
    setCatCanRight(!nearEnd)
  }

  const scrollCats = (dir: number) => {
    const el = catRowRef.current
    if (!el) return
    const delta = Math.max(140, Math.floor(el.clientWidth * 0.6))
    el.scrollBy({ left: dir * delta, behavior: 'smooth' })
    setTimeout(() => {
      if (dir < 0 && el.scrollLeft <= 16) {
        el.scrollTo({ left: 0, behavior: 'auto' })
      }
      updateCatArrows()
    }, 280)
  }

  useEffect(() => {
    updateCatArrows()
    const el = catRowRef.current
    if (!el) return
    const onScroll = () => {
      if (el.scrollLeft <= 1) setCatCanLeft(false)
      updateCatArrows()
    }
    el.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', updateCatArrows)
    return () => {
      el.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', updateCatArrows)
    }
  }, [categories])

  useEffect(() => {
    const el = catRowRef.current
    if (!el) return
    el.scrollTo({ left: 0, behavior: 'auto' })
    requestAnimationFrame(() => {
      setCatCanLeft(false)
      updateCatArrows()
    })
  }, [categories])

  const handleSelectAll = async () => {
    setSelectedCategory(null)
    setFilterError(null)
    setSlide(0)
    setIsFiltering(true)
    try {
      await fetchCourses()
    } finally {
      setIsFiltering(false)
    }
  }

  const handleSelectCategory = async (categoryId: string | number) => {
    if (!categoryId) return handleSelectAll()
    setSelectedCategory(categoryId)
    setFilterError(null)
    setIsFiltering(true)
    setSlide(0)
    try {
      const list = await getCoursesByCategory(categoryId)
      const mapped = Array.isArray(list) ? mapCourses(list) : []
      setCourses(sortCoursesNewest(mapped))
      setGridKey((k) => k + 1)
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

  const handleSlide = (dir: -1 | 1) => {
    if (animating) return
    setSlideDir(dir)
    setAnimating(true)
    setTimeout(() => {
      setSlide((s) => s + dir)
      setAnimating(false)
      setSlideDir(0)
    }, 250)
  }

  const onTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (showAll) return
    const t = e.touches?.[0]
    if (!t) return
    touchStartRef.current = { x: t.clientX, y: t.clientY }
  }

  const onTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (showAll) return
    const start = touchStartRef.current
    touchStartRef.current = null
    if (!start) return
    const t = e.changedTouches?.[0]
    if (!t) return
    const dx = t.clientX - start.x
    const dy = Math.abs(t.clientY - start.y)
    if (Math.abs(dx) < 40 || dy > Math.abs(dx)) return
    if (dx > 0) {
      if (canSlideLeft && !animating) handleSlide(-1)
    } else if (canSlideRight && !animating) {
      handleSlide(1)
    }
  }

  if (loading || error) {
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
              <button
                disabled
                className="px-5 py-2 rounded-full font-semibold bg-[#587B18]/70 text-white cursor-not-allowed text-xs sm:text-sm"
              >
                Semua
              </button>
              <button
                disabled
                className="px-5 py-2 rounded-full font-semibold text-[#9FB57C] cursor-not-allowed text-xs sm:text-sm"
              >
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
          <button
            type="button"
            className={`absolute left-0 top-1/2 -translate-y-1/2 z-10 flex lg:hidden w-8 h-8 items-center justify-center rounded-full bg-white border border-[#DDEADD] shadow text-[#4A5A4A] hover:text-[#587B18] transition-opacity ${
              !catCanLeft ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
            onClick={() => scrollCats(-1)}
            aria-label="Scroll kategori sebelumnya"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            className={`absolute right-0 top-1/2 -translate-y-1/2 z-10 flex lg:hidden w-8 h-8 items-center justify-center rounded-full bg-white border border-[#DDEADD] shadow text-[#4A5A4A] hover:text-[#587B18] transition-opacity ${
              !catCanRight ? 'opacity-0 pointer-events-none' : 'opacity-100'
            }`}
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
                isFiltering || loading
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
                  isFiltering || loading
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
          {!showAll && (
            <>
              <button
                className={`flex absolute left-1 lg:-left-5 top-1/2 -translate-y-1/2 bg-white border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.08)] rounded-full w-10 h-10 md:w-11 md:h-11 items-center justify-center text-[#4A5A4A] hover:text-[#587B18] hover:border-[#587B18] transition z-10 cursor-pointer ${
                  !canSlideLeft ? 'opacity-0 pointer-events-none' : ''
                }`}
                onClick={() => handleSlide(-1)}
                disabled={!canSlideLeft || animating}
                aria-label="Sebelumnya"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                className={`flex absolute right-1 lg:-right-5 top-1/2 -translate-y-1/2 bg-white border border-[#DDEADD] shadow-[0_4px_20px_rgba(26,70,2,0.08)] rounded-full w-10 h-10 md:w-11 md:h-11 items-center justify-center text-[#4A5A4A] hover:text-[#587B18] hover:border-[#587B18] transition z-10 cursor-pointer ${
                  !canSlideRight ? 'opacity-0 pointer-events-none' : ''
                }`}
                onClick={() => handleSlide(1)}
                disabled={!canSlideRight || animating}
                aria-label="Selanjutnya"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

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
          ) : isFiltering ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch">
              {[...Array(8)].map((_, i) => (
                <SkeletonCard key={`sv-${i}`} />
              ))}
            </div>
          ) : courses.length === 0 ? (
            <EmptyState />
          ) : (
            <div
              key={gridKey}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 justify-items-center lg:justify-items-stretch opacity-0 animate-fade-in"
            >
              {courses.map((course, idx) => (
                <CourseCard key={course.id || idx} course={course} />
              ))}
            </div>
          )}
        </div>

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
