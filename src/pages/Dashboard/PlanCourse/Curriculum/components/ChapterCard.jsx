import React, { useEffect, useState } from 'react'
import { Check, ChevronRight, Pencil, Plus, Trash2, X } from 'lucide-react'
import { IconButton, ReorderControls, getContentTypeMeta, hasContent } from './CurriculumUi'

/** Ringkasan isi chapter, mis. "3 materi · 2 Video, 1 PDF". */
const summarize = (subchapters = []) => {
  const counts = {}
  subchapters.forEach((s) => {
    const label = getContentTypeMeta(s.content_type).label
    counts[label] = (counts[label] || 0) + 1
  })
  return Object.entries(counts)
    .map(([label, n]) => `${n} ${label}`)
    .join(', ')
}

const ChapterCard = ({
  chapter,
  index,
  isExpanded,
  onToggleExpand,
  onEdit,
  onDelete,
  onAddSubchapter,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
  reorderDisabled,
  children,
}) => {
  const [isEditing, setIsEditing] = useState(false)
  const [editTitle, setEditTitle] = useState(chapter.title)

  useEffect(() => {
    if (!isEditing) setEditTitle(chapter.title)
  }, [chapter.title, isEditing])

  const subs = chapter.subchapters || []
  const total = subs.length
  const emptyContent = subs.filter((s) => !hasContent(s)).length
  const previewCount = subs.filter((s) => s.is_preview).length

  const handleSave = () => {
    const title = editTitle.trim()
    if (title && title !== chapter.title) onEdit(chapter.id, { title })
    setIsEditing(false)
  }

  const handleCancel = () => {
    setEditTitle(chapter.title)
    setIsEditing(false)
  }

  const contentId = `chapter-content-${chapter.id}`

  return (
    <section
      className="rounded-xl border border-[#DDEADD] bg-white shadow-sm transition-shadow hover:shadow-md"
      aria-label={`Chapter ${index + 1}: ${chapter.title}`}
    >
      <header className="flex flex-col gap-3 p-3 sm:flex-row sm:items-center sm:p-4">
        <div className="flex min-w-0 flex-1 items-start gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onToggleExpand}
            aria-expanded={isExpanded}
            aria-controls={contentId}
            aria-label={isExpanded ? 'Tutup chapter' : 'Buka chapter'}
            title={isExpanded ? 'Tutup chapter' : 'Buka chapter'}
            className="mt-0.5 inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50"
          >
            <ChevronRight
              className={`h-5 w-5 transition-transform duration-200 ${isExpanded ? 'rotate-90' : ''}`}
            />
          </button>

          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-[#587B18]">
              Chapter {index + 1}
            </p>
            {isEditing ? (
              <div className="mt-1 flex items-center gap-1.5">
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSave()
                    else if (e.key === 'Escape') handleCancel()
                  }}
                  aria-label="Judul chapter"
                  className="min-w-0 flex-1 rounded-lg border border-[#DDEADD] px-3 py-1.5 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/50 sm:text-base"
                  autoFocus
                />
                <IconButton label="Simpan judul" tone="active" onClick={handleSave}>
                  <Check className="h-4 w-4" />
                </IconButton>
                <IconButton label="Batal" onClick={handleCancel}>
                  <X className="h-4 w-4" />
                </IconButton>
              </div>
            ) : (
              <button
                type="button"
                onClick={onToggleExpand}
                className="block w-full text-left"
                tabIndex={-1}
              >
                <h3 className="truncate text-sm font-semibold text-[#1A1F1A] sm:text-base">
                  {chapter.title}
                </h3>
              </button>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-[#4A5A4A]">
              <span className="font-semibold text-[#1A1F1A]">{total} materi</span>
              {total > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{summarize(subs)}</span>
                </>
              )}
              {previewCount > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{previewCount} pratinjau gratis</span>
                </>
              )}
              {emptyContent > 0 && (
                <span className="rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 font-medium text-amber-800">
                  {emptyContent} belum ada konten
                </span>
              )}
            </div>
          </div>
        </div>

        {!isEditing && (
          <div className="flex flex-shrink-0 items-center gap-1.5 self-end sm:self-center">
            <ReorderControls
              itemLabel="chapter"
              isFirst={isFirst}
              isLast={isLast}
              disabled={reorderDisabled}
              onUp={() => onMoveUp?.(chapter.id)}
              onDown={() => onMoveDown?.(chapter.id)}
            />
            <IconButton label="Ubah judul chapter" onClick={() => setIsEditing(true)}>
              <Pencil className="h-4 w-4" />
            </IconButton>
            <IconButton label="Hapus chapter" tone="danger" onClick={() => onDelete(chapter.id)}>
              <Trash2 className="h-4 w-4" />
            </IconButton>
            <button
              type="button"
              onClick={() => onAddSubchapter(chapter.id)}
              className="ml-1 inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#1A4602] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Tambah Materi</span>
            </button>
          </div>
        )}
      </header>

      {isExpanded && (
        <div id={contentId} className="border-t border-[#EEF3EE] p-3 sm:p-4">
          {children}
        </div>
      )}
    </section>
  )
}

export default ChapterCard
