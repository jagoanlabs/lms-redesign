import React from 'react'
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
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
        <div className="flex items-center mb-3">
          <h4 className="font-semibold text-gray-900">Kategori ({totalFilters})</h4>
        </div>

        <div className="space-y-1">
          <button
            type="button"
            onClick={() => onSelect(null)}
            className={`w-full text-left px-3 py-2 rounded-md transition ${
              !activeName ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-700 hover:bg-gray-50'
            }`}
          >
            Semua Kursus
          </button>

          {/* Skeleton while loading local fetch and no categories yet */}
          {loading && (!sourceCategories || sourceCategories.length === 0) && (
            <div className="space-y-1 mt-1" aria-hidden="true">
              {[1, 2, 3, 4].map((i) => (
                <div key={i} className="h-8 bg-gray-100 rounded-md animate-pulse" />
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
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md transition ${
                    active ? 'bg-gray-100 font-semibold text-gray-900' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <span className="truncate min-w-0">{label}</span>
                  <span className="ml-2 flex items-center gap-2">
                    {/* Chevron indicator on the right */}
                    <svg
                      className={`shrink-0 h-4 w-4 text-gray-400 transition-transform duration-150 ${
                        openCategoryId === catId ? 'rotate-180' : 'rotate-0'
                      }`}
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 10.94l3.71-3.71a.75.75 0 111.06 1.06l-4.24 4.24a.75.75 0 01-1.06 0L5.25 8.29a.75.75 0 01-.02-1.08z" clipRule="evenodd" />
                    </svg>
                    {typeof count === 'number' && (
                      <span className={`text-xs px-2 py-0.5 rounded-full border ${
                        active ? 'border-gray-300 text-gray-800' : 'border-gray-200 text-gray-500'
                      }`}>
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
                  anchorClassName="mt-2"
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