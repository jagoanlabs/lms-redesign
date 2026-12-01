import React from 'react'
import { getCoursesByCategory } from '../../../../utils/api/courses/filterByCategoryApi'

/**
 * SubKategoriViewAll
 * - Memuat subkategori dari daftar course per kategori (fallback jika tidak ada endpoint subkategori)
 *
 * Props:
 * - category: { id, name } kategori aktif
 * - visible: boolean (show/hide dropdown)
 * - onSelectSub: function(subcategoryObj)
 * - onRequestClose: function() dipanggil saat mouse leave/blur
 * - anchorClassName: string posisi dropdown relatif ke anchor
 */
const SubKategoriViewAll = ({
  category,
  visible,
  onSelectSub,
  onRequestClose,
  anchorClassName = 'absolute left-0 top-full mt-2',
  fullWidth = false,
  showArrow = true,
}) => {
  const [loading, setLoading] = React.useState(false)
  const [error, setError] = React.useState('')
  const [items, setItems] = React.useState([])
  const [selectedId, setSelectedId] = React.useState(null)

  React.useEffect(() => {
    let mounted = true
    async function load() {
      if (!visible || !category?.id) return
      setLoading(true)
      setError('')
      try {
        const courses = await getCoursesByCategory(category.id)
        if (!mounted) return

        // Ekstrak subkategori dari berbagai kemungkinan field pada course
        const map = new Map()
        for (const c of courses || []) {
          const raw =
            c?.subcategory ??
            c?.sub_category ??
            c?.subCategory ??
            c?.sub_kategori ??
            null

          if (!raw) continue
          let id, name
          if (typeof raw === 'object') {
            id =
              raw.id ??
              raw.subcategory_id ??
              raw.sub_category_id ??
              raw.slug ??
              raw.code ??
              String(raw.name || '').toLowerCase()
            name = raw.name ?? raw.title ?? raw.label ?? String(id)
          } else {
            id = String(raw)
            name = String(raw)
          }
          if (!id) continue

          // Hitung jumlah course per subkategori (untuk badge)
          const key = String(id)
          const prev = map.get(key)
          if (prev) {
            map.set(key, { ...prev, count: (prev.count || 0) + 1 })
          } else {
            map.set(key, { id, name, count: 1 })
          }
        }

        const list = Array.from(map.values()).sort((a, b) =>
          String(a.name || '').localeCompare(String(b.name || ''))
        )
        setItems(list)
      } catch (e) {
        if (!mounted) return
        setError(e?.message || 'Gagal memuat subkategori')
        setItems([])
      } finally {
        if (mounted) setLoading(false)
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [category?.id, visible])

  // Reset selected when hidden or category changes
  React.useEffect(() => {
    if (!visible) setSelectedId(null)
  }, [visible, category?.id])

  // Close only on Escape key (explicit), not on mouse leave/blur
  React.useEffect(() => {
    if (!visible) return
    const onKey = (e) => {
      if (e.key === 'Escape') onRequestClose?.()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [visible, onRequestClose])

  if (!visible) return null

  return (
    <div
      className={`${anchorClassName}`}
    >
      <div className={`${fullWidth ? 'w-full' : 'w-64'} ${showArrow ? 'relative bg-white rounded-xl shadow-lg border border-gray-100 p-2' : 'relative p-1'}`}>
        {showArrow && (
          <span className="absolute -top-2 left-6 w-3 h-3 bg-white border border-gray-100 rotate-45" />
        )}

        {error && (
          <div className="text-xs text-red-600 px-2 py-1">{error}</div>
        )}

        <ul className="max-h-72 overflow-auto space-y-0.5">
          {!loading && items.length === 0 && (
            <li className="px-3 py-2 text-xs text-[#4A5A4A]">Tidak ada subkategori</li>
          )}
          {items.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() => {
                  setSelectedId(String(s.id))
                  onSelectSub?.(s)
                }}
                className={`w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-xs sm:text-sm transition cursor-pointer hover:bg-[#F0F7E0] ${
                  String(selectedId) === String(s.id)
                    ? 'font-semibold text-[#1A4602] bg-[#F0F7E0]'
                    : 'text-[#4A5A4A]'
                }`}
              >
                <span className="truncate">{s.name}</span>
                <span
                  className={`ml-3 inline-flex items-center justify-center min-w-[1.25rem] h-5 px-1.5 text-[10px] rounded-full border ${
                    String(selectedId) === String(s.id)
                      ? 'bg-[#587B18] text-white border-[#587B18]'
                      : 'bg-white text-[#1A4602] border-[#DDEADD]'
                  }`}
                  aria-label={`Jumlah course untuk ${s.name}`}
                >
                  {Number(s.count ?? 0)}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

export default SubKategoriViewAll