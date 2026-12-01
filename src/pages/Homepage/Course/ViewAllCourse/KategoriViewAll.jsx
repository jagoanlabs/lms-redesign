import React from 'react'
import { ChevronDown, SlidersHorizontal } from 'lucide-react'
import { getCourseCategories } from '../../../../utils/api/courses/categoryCourseApi'
import SubKategoriViewAll from './SubKategoriViewAll'

const KategoriViewAll = ({ categories = [], activeName, onSelect, onSelectSub }) => {
  const isActive = (label) =>
    activeName && String(activeName).toLowerCase() === String(label).toLowerCase()

  // Local categories state if parent doesn't provide any
  const [localCategories, setLocalCategories] = React.useState([])
  const [loading, setLoading] = React.useState(false)
  // Accordion: open/close by click
  const [openCategoryId, setOpenCategoryId] = React.useState(null)
  const toggleOpen = (id) => {
    setOpenCategoryId((prev) => (prev === id ? null : id))
  }

  React.useEffect(() => {
    let mounted = true
    // Only fetch if parent didn't pass categories
    if (!categories || categories.length === 0) {
      setLoading(true)
      ;(async () => {
        try {
          const cats = await getCourseCategories()
          if (!mounted) return
          setLocalCategories(Array.isArray(cats) ? cats : [])
        } catch {
          if (!mounted) return
          setLocalCategories([])
        } finally {
          if (mounted) setLoading(false)
        }
      })()
    }
    return () => {
      mounted = false
    }
  }, [categories])

  const sourceCategories = (categories && categories.length > 0) ? categories : localCategories

  // Enforce custom order after "Semua Kursus":
  // IT & Programming, Bisnis, Kesehatan & Fitness, Musik, then others alphabetically
  const orderedCategories = React.useMemo(() => {
    const priority = [
      'IT & Programming',
      'Bisnis',
      'Kesehatan & Fitness',
      'Musik',
    ]
    const pMap = new Map(priority.map((p, i) => [p.toLowerCase(), i]))
    const list = (sourceCategories || []).map((c) => ({
      ...c,
      __label: c.name || c.title || c.label,
    }))
    return list.sort((a, b) => {
      const al = (a.__label || '').toLowerCase()
      const bl = (b.__label || '').toLowerCase()
      const ai = pMap.has(al) ? pMap.get(al) : Number.MAX_SAFE_INTEGER
      const bi = pMap.has(bl) ? pMap.get(bl) : Number.MAX_SAFE_INTEGER
      if (ai !== bi) return ai - bi
      return (a.__label || '').localeCompare(b.__label || '')
    })
  }, [sourceCategories])

  // +1 to include the "Semua Kursus" option in the header count
  const totalFilters = (Array.isArray(sourceCategories) ? sourceCategories.length : 0) + 1

  return (
    <aside className="col-span-12 lg:col-span-3">
      <div className="bg-[#F7FAF7] rounded-[20px] border border-[#DDEADD] p-5 lg:sticky lg:top-24">
        <div className="flex items-center gap-2 mb-4 pb-3 border-b border-[#DDEADD]">
          <SlidersHorizontal className="w-4 h-4 text-[#587B18]" />
          <h4 className="font-bold text-sm uppercase tracking-[0.08em] text-[#1A4602]">
            Kategori ({totalFilters})
          </h4>
        </div>

        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={`w-full text-left px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
              !activeName
                ? 'bg-[#587B18] font-semibold text-white shadow-sm'
                : 'text-[#1A1F1A] font-medium hover:bg-[#F0F7E0] hover:text-[#1A4602]'
            }`}
          >
            Semua Kursus
          </button>

          {/* Skeleton while loading local fetch and no categories yet */}
          {loading && (!sourceCategories || sourceCategories.length === 0) && (
            <div className="space-y-1.5 mt-1" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-9 bg-[#F0F7E0] rounded-xl animate-pulse" />
              ))}
            </div>
          )}

          {orderedCategories.map((cat) => {
            const label = cat.__label
            const count = cat.count ?? cat.courses_count ?? cat.total ?? cat.total_courses
            const active = isActive(label)
            const catId = cat.id ?? cat.category_id ?? cat.slug ?? cat.code ?? label
            return (
              <div key={catId} className="group">
                <button
                  type="button"
                  onClick={() => {
                    onSelect(cat)
                    toggleOpen(catId)
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm transition cursor-pointer ${
                    active
                      ? 'bg-[#587B18] font-semibold text-white shadow-sm'
                      : 'text-[#1A1F1A] font-medium hover:bg-[#F0F7E0] hover:text-[#1A4602]'
                  }`}
                >
                  <span className="truncate min-w-0">{label}</span>
                  <span className="ml-2 flex items-center gap-2">
                    <ChevronDown
                      className={`shrink-0 h-4 w-4 transition-transform duration-150 ${
                        active ? 'text-white/90' : 'text-[#4A5A4A]'
                      } ${openCategoryId === catId ? 'rotate-180' : 'rotate-0'}`}
                      aria-hidden="true"
                    />
                    {typeof count === 'number' && (
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${
                          active
                            ? 'bg-white/20 border-white/30 text-white'
                            : 'bg-[#F4F7EA] border-[#D6DFBD] text-[#1A4602]'
                        }`}
                      >
                        {count}
                      </span>
                    )}
                  </span>
                </button>

                {/* Inline subcategories panel (below) */}
                <SubKategoriViewAll
                  category={{ id: catId, name: label }}
                  visible={openCategoryId === catId}
                  onRequestClose={() => setOpenCategoryId(null)}
                  onSelectSub={(sub) => {
                    if (typeof onSelectSub === 'function') {
                      onSelectSub(sub, { parent: { id: catId, name: label } })
                    }
                  }}
                  anchorClassName="mt-1.5 pl-2"
                  fullWidth={true}
                  showArrow={false}
                />
              </div>
            )
          })}
        </div>
      </div>
    </aside>
  )
}

export default KategoriViewAll