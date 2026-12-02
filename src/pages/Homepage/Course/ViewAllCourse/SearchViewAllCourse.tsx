import React, { useEffect, useMemo, useState, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AlertCircle, BookOpen } from 'lucide-react'
import Navbar from '../../../../components/Navbar'
import Footer from '../../../../components/Footer'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../../../utils/api/courses/categoryCourseApi'
import CourseCard from '../../../../components/common/CourseCard'
import PageBanner from '../../../../components/common/PageBanner'
import type { Course } from '../../../../types/course'

interface CategoryOption {
  id?: string | number
  name?: string
  title?: string
  label?: string
}

const PRIORITY_LABELS = ['IT & Programming', 'Business', 'Health & Fitness', 'Music']

const SearchViewAllCourse: React.FC = () => {
  const [params] = useSearchParams()
  const q = (params.get('q') || '').trim()
  const [courses, setCourses] = useState<Course[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [selectedCategory, setSelectedCategory] = useState<string | CategoryOption>('Semua')
  const [catError, setCatError] = useState<string | null>(null)
  const categoryBarRef = useRef<HTMLDivElement | null>(null)

  const orderedLabels = useMemo(() => {
    const names = categories
      .map((c) => c?.name || c?.title || c?.label)
      .filter((x): x is string => typeof x === 'string' && x.trim().length > 0)
    const set = new Set<string>(names)
    const prio = PRIORITY_LABELS.filter((l) => set.has(l))
    const rest = Array.from(set).filter((l) => !PRIORITY_LABELS.includes(l))
    return [...prio, ...rest]
  }, [categories])

  const handleSelectCategory = (
    e: React.MouseEvent<HTMLButtonElement>,
    matched: CategoryOption | undefined,
    label: string,
  ) => {
    setSelectedCategory(matched || label)
    e.currentTarget?.scrollIntoView?.({
      behavior: 'smooth',
      inline: 'center',
      block: 'nearest',
    })
  }

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    Promise.all([getAllCourses(), getCourseCategories()])
      .then(([allCourses, cats]) => {
        if (!active) return
        setCourses(Array.isArray(allCourses) ? allCourses : [])
        setCategories(Array.isArray(cats) ? cats : [])
      })
      .catch((e) => {
        if (!active) return
        setError(e?.message || 'Gagal memuat hasil pencarian')
        setCatError('Gagal memuat kategori')
      })
      .finally(() => {
        if (active) setLoading(false)
      })
    return () => {
      active = false
    }
  }, [])

  const baseAfterKeyword = useMemo(() => {
    if (!q) return courses
    const term = q.toLowerCase()
    return courses.filter((c) => {
      const title = String(c.title || '').toLowerCase()
      const author = String(c.author || c.created_by || '').toLowerCase()
      const cat =
        typeof c.category === 'object'
          ? String((c.category as any)?.name || '').toLowerCase()
          : String(c.category || '').toLowerCase()
      return title.includes(term) || author.includes(term) || cat.includes(term)
    })
  }, [courses, q])

  const countsByLabel = useMemo(() => {
    const counts: Record<string, number> = {}
    for (const label of orderedLabels) {
      const low = label.toLowerCase()
      counts[label] = baseAfterKeyword.filter((c) => {
        const cat =
          typeof c.category === 'object'
            ? String((c.category as any)?.name || '').toLowerCase()
            : String(c.category || c.category_name || '').toLowerCase()
        return cat === low
      }).length
    }
    return counts
  }, [baseAfterKeyword, orderedLabels])

  const displayed = useMemo(() => {
    if (!selectedCategory || selectedCategory === 'Semua') return baseAfterKeyword
    const selectedName =
      typeof selectedCategory === 'string'
        ? selectedCategory
        : selectedCategory.name || selectedCategory.title || ''
    const selectedId =
      typeof selectedCategory === 'object' ? selectedCategory.id : null

    return baseAfterKeyword.filter((c: any) => {
      const catName =
        typeof c.category === 'object'
          ? String(c.category?.name || '').toLowerCase()
          : String(c.category || c.category_name || '').toLowerCase()
      const catId = c.category_id || c.categoryId || c.categoryID || c.category?.id
      const byName = selectedName ? catName === selectedName.toLowerCase() : false
      const byId = selectedId ? String(catId) === String(selectedId) : false
      return byName || byId
    })
  }, [baseAfterKeyword, selectedCategory])

  return (
    <>
      <Navbar />
      <div className="app-container bg-white text-[#1A1F1A] flex flex-col min-h-screen overflow-x-hidden">
        <PageBanner
          breadcrumbs={[
            { label: 'Home', to: '/' },
            { label: 'Kursus', to: '/courses' },
            { label: 'Pencarian' },
          ]}
          title={q ? `Hasil Pencarian: "${q}"` : 'Pencarian Kursus'}
          subtitle={`${displayed.length} kursus ditemukan`}
        />

        <main className="app-main flex-1">
          <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-12">
            <div className="mb-8">
              <div
                ref={categoryBarRef}
                className="flex gap-2 md:flex-wrap overflow-x-auto md:overflow-visible no-scrollbar py-1 snap-x snap-mandatory"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    setSelectedCategory('Semua')
                    e.currentTarget?.scrollIntoView?.({
                      behavior: 'smooth',
                      inline: 'center',
                      block: 'nearest',
                    })
                  }}
                  className={`px-5 py-2 rounded-full border text-sm font-semibold whitespace-nowrap snap-start transition-colors cursor-pointer ${
                    selectedCategory === 'Semua'
                      ? 'bg-[#587B18] text-white border-[#587B18]'
                      : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F7FAF7]'
                  }`}
                >
                  {`Semua (${baseAfterKeyword.length})`}
                </button>
                {orderedLabels.map((label) => {
                  const matched = categories.find(
                    (c) => (c?.name || c?.title || c?.label || '').toLowerCase() === label.toLowerCase(),
                  )
                  const active =
                    (typeof selectedCategory === 'object' &&
                      matched &&
                      selectedCategory?.id === matched?.id) ||
                    (typeof selectedCategory === 'string' && selectedCategory === label)
                  return (
                    <button
                      key={matched?.id ?? label}
                      type="button"
                      onClick={(e) => handleSelectCategory(e, matched, label)}
                      className={`px-5 py-2 rounded-full border text-sm font-semibold whitespace-nowrap snap-start transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#587B18] text-white border-[#587B18]'
                          : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F7FAF7]'
                      }`}
                    >
                      {`${label} (${countsByLabel[label] ?? 0})`}
                    </button>
                  )
                })}
              </div>
              {catError && <div className="text-xs text-red-600 mt-2">{catError}</div>}
            </div>

            {loading && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-[20px] border border-[#DDEADD] p-4 animate-pulse"
                  >
                    <div className="w-full aspect-[16/9] bg-[#F0F7E0] rounded-xl mb-4" />
                    <div className="h-5 w-3/4 bg-[#F0F7E0] rounded mb-2" />
                    <div className="h-4 w-1/2 bg-[#F7FAF7] rounded" />
                  </div>
                ))}
              </div>
            )}

            {error && !loading && (
              <div className="text-center py-20 text-red-600">
                <AlertCircle className="w-12 h-12 mx-auto mb-3" />
                <p className="text-lg font-semibold">{error}</p>
              </div>
            )}

            {!loading && !error && (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6">
                  {displayed.map((course, idx) => (
                    <CourseCard key={course.id || idx} course={course} />
                  ))}
                </div>
                {displayed.length === 0 && (
                  <div className="text-center py-16 bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px]">
                    <BookOpen className="w-12 h-12 mx-auto mb-3 text-[#587B18]" />
                    <p className="text-lg font-semibold text-[#1A1F1A]">Tidak ada hasil</p>
                    <p className="text-sm text-[#4A5A4A] mt-1">Coba kata kunci lain</p>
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
