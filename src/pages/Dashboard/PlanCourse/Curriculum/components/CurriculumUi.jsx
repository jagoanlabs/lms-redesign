import React from 'react'
import { ChevronDown, ChevronUp, ClipboardList, FileText, Headphones, ListChecks, Presentation, FileType2, PlayCircle } from 'lucide-react'
import { BASE_URL } from '../../../../../utils/api/config/baseApi'

/** Metadata tipe konten materi: label Bahasa Indonesia + ikon. */
export const CONTENT_TYPES = {
  video: { label: 'Video', icon: PlayCircle },
  slide: { label: 'PDF', icon: FileType2 },
  google_slide: { label: 'Google Slide', icon: Presentation },
  text: { label: 'Artikel', icon: FileText },
  audio: { label: 'Audio', icon: Headphones },
  quiz: { label: 'Kuis', icon: ListChecks },
  assignment: { label: 'Tugas', icon: ClipboardList },
}

export const getContentTypeMeta = (type) =>
  CONTENT_TYPES[type] || { label: 'Belum ada konten', icon: FileText }

/** True bila materi sudah punya konten sesuai tipenya. */
export const hasContent = (sub) => {
  if (!sub) return false
  const str = (v) => (typeof v === 'string' ? v.trim() : v ? 'x' : '')
  switch (sub.content_type) {
    case 'video':
    case 'google_slide':
      return !!str(sub.content_link)
    case 'text':
      return !!str(String(sub.content_text || '').replace(/<[^>]*>/g, ''))
    case 'slide':
      return !!str(sub.content_file) || !!str(sub.content_link)
    case 'audio':
      return !!str(sub.content_file)
    case 'quiz':
    case 'assignment':
      // Kuis hanya bisa disimpan dengan minimal satu soal
      return true
    default:
      return false
  }
}

/** Ubah path file dari API menjadi URL absolut yang bisa dibuka. */
export const resolveFileUrl = (file) => {
  if (!file) return null
  if (typeof File !== 'undefined' && file instanceof File) return null
  const value = String(file)
  if (/^https?:\/\//i.test(value)) return value
  return `${BASE_URL}/storage/${value.replace(/^\/?(storage\/)?/, '')}`
}

export const getFileName = (file) => {
  if (!file) return ''
  if (typeof File !== 'undefined' && file instanceof File) return file.name
  const clean = String(file).split('?')[0]
  return decodeURIComponent(clean.substring(clean.lastIndexOf('/') + 1)) || clean
}

export const isPersisted = (id) => id !== undefined && id !== null && !String(id).startsWith('temp_')

const cx = (...c) => c.filter(Boolean).join(' ')

/**
 * Tombol ikon dengan tooltip (hover & fokus keyboard) dan aria-label.
 * `tone`: default | danger | active
 */
export const IconButton = ({
  label,
  onClick,
  disabled,
  tone = 'default',
  size = 'md',
  pressed,
  className,
  children,
}) => {
  const toneClass =
    tone === 'danger'
      ? 'text-[#4A5A4A] hover:text-red-600 hover:bg-red-50 hover:border-red-200'
      : tone === 'active'
        ? 'text-[#1A4602] bg-[#F0F7E0] border-[#C9DDB0] hover:bg-[#E4F0D2]'
        : 'text-[#4A5A4A] hover:text-[#1A4602] hover:bg-[#F0F7E0] hover:border-[#DDEADD]'
  const sizeClass = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9'
  return (
    <span className="relative inline-flex group/tt">
      <button
        type="button"
        aria-label={label}
        aria-pressed={pressed}
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation()
          onClick?.(e)
        }}
        className={cx(
          'inline-flex items-center justify-center rounded-lg border border-transparent transition-colors',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50',
          'disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-transparent disabled:hover:border-transparent disabled:hover:text-[#4A5A4A]',
          sizeClass,
          toneClass,
          className,
        )}
      >
        {children}
      </button>
      <span
        aria-hidden="true"
        className={cx(
          'pointer-events-none absolute bottom-full left-1/2 z-30 mb-1.5 -translate-x-1/2 whitespace-nowrap',
          'rounded-md bg-[#1A1F1A] px-2 py-1 text-[11px] font-medium text-white shadow-lg',
          'opacity-0 translate-y-0.5 transition-all duration-150',
          'group-hover/tt:opacity-100 group-hover/tt:translate-y-0 group-focus-within/tt:opacity-100 group-focus-within/tt:translate-y-0',
        )}
      >
        {label}
      </span>
    </span>
  )
}

/** Kontrol urutan: dua tombol bertumpuk berukuran cukup besar untuk diklik. */
export const ReorderControls = ({ itemLabel, isFirst, isLast, onUp, onDown, disabled }) => (
  <div
    className="inline-flex flex-col overflow-visible rounded-lg border border-[#DDEADD] bg-white"
    role="group"
    aria-label={`Ubah urutan ${itemLabel}`}
  >
    <IconButton
      label={`Pindah ${itemLabel} ke atas`}
      onClick={onUp}
      disabled={disabled || isFirst}
      size="sm"
      className="h-6 w-8 rounded-b-none"
    >
      <ChevronUp className="h-4 w-4" strokeWidth={2.5} />
    </IconButton>
    <span className="h-px bg-[#DDEADD]" aria-hidden="true" />
    <IconButton
      label={`Pindah ${itemLabel} ke bawah`}
      onClick={onDown}
      disabled={disabled || isLast}
      size="sm"
      className="h-6 w-8 rounded-t-none"
    >
      <ChevronDown className="h-4 w-4" strokeWidth={2.5} />
    </IconButton>
  </div>
)
