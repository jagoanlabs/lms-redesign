import React, { useEffect, useMemo, useRef, useState } from 'react'

/**
 * DropdownViewAll
 * Props:
 * - open: boolean
 * - onClose: () => void
 * - categories: Array<{ id?: string|number, name: string }>
 * - onSelect: (cat: { id?: string|number, name: string } | null) => void
 * - anchorRef: React.RefObject<HTMLElement> // ref tombol "Kategori"
 * - activeName?: string                     // kategori aktif (dari query)
 */
const DropdownViewAll = ({ open, onClose, categories = [], onSelect, anchorRef, activeName }) => {
  const panelRef = useRef(null)
  const [pos, setPos] = useState({ top: 0, left: 0, width: 280 })
  // Control whether clicking outside should close the dropdown.
  // Set to false to keep the dropdown open even if the cursor moves away or user clicks elsewhere.
  const CLOSE_ON_OUTSIDE_CLICK = false

  // Hitung posisi panel relatif anchor
  useEffect(() => {
    const calc = () => {
      const anchor = anchorRef?.current
      if (!anchor) return
      const rect = anchor.getBoundingClientRect()
      const w = Math.max(260, Math.min(320, rect.width + 40)) // lebar nyaman
      const left = Math.max(12, Math.min(window.innerWidth - w - 12, rect.left))
      const top = rect.bottom + 8
      setPos({ top, left, width: w })
    }
    calc()
    window.addEventListener('resize', calc)
    window.addEventListener('scroll', calc, true)
    return () => {
      window.removeEventListener('resize', calc)
      window.removeEventListener('scroll', calc, true)
    }
  }, [anchorRef, open])

  // Tutup saat klik di luar
  useEffect(() => {
    if (!open || !CLOSE_ON_OUTSIDE_CLICK) return
    const handler = (e) => {
      if (!panelRef.current) return
      if (panelRef.current.contains(e.target)) return
      if (anchorRef?.current && anchorRef.current.contains(e.target)) return
      onClose?.()
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [open, onClose, anchorRef, CLOSE_ON_OUTSIDE_CLICK])

  // Tutup saat tekan Esc
  useEffect(() => {
    if (!open) return
    const onKey = (e) => { if (e.key === 'Escape') onClose?.() }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const items = useMemo(() => {
    const list = (categories || []).map((c, i) => ({
      id: c.id ?? c._id ?? c.value ?? c.slug ?? c.key ?? c.uuid ?? c.code ?? i,
      name: c.name ?? c.title ?? c.label ?? c.slug ?? 'Kategori',
    }))
    return list.filter((it) => it.name)
  }, [categories])

  if (!open) return null

  const itemBase = 'block w-full text-left px-4 py-2.5 rounded-lg transition-colors cursor-pointer select-none'
  const activeClass = 'bg-gray-100 font-bold text-gray-900'
  const normalClass = 'bg-white text-gray-800 hover:bg-gray-50'

  return (
    <div className="fixed inset-0 z-40" style={{ pointerEvents: 'none' }}>
      <div
        ref={panelRef}
        className="absolute z-50 bg-white rounded-xl shadow-xl border border-gray-200 overflow-hidden"
        style={{ top: pos.top, left: pos.left, width: pos.width, pointerEvents: 'auto' }}
        role="menu"
        aria-label="Kategori"
      >
        <div className="px-4 py-2 text-sm font-semibold text-gray-700 border-b border-gray-100">
          Pilih Kategori
        </div>
        <div className="max-h-[420px] overflow-y-auto py-2 no-scrollbar">
          <button
            type="button"
            className={[itemBase, !activeName ? activeClass : normalClass].join(' ')}
            onClick={() => onSelect?.(null)}
          >
            Semua Kategori
          </button>
          {items.map((it) => {
            const isActive = activeName && String(activeName).toLowerCase() === String(it.name).toLowerCase()
            return (
              <button
                key={it.id}
                type="button"
                className={[itemBase, isActive ? activeClass : normalClass].join(' ')}
                onClick={() => onSelect?.(it)}
                title={it.name}
              >
                {it.name}
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default DropdownViewAll