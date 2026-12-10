import { AlertTriangle, CalendarClock, CheckCircle2, Target } from 'lucide-react'
import { STATUS_META, dueLabel, shortDate, type TargetChapter } from './targetUtils'

interface TargetChipProps {
  chapter: Pick<TargetChapter, 'status' | 'days_left' | 'target_date' | 'finished_on'>
  /** Tampilkan tanggal target di depan label tenggat. */
  withDate?: boolean
  className?: string
}

/** Lencana status target satu bagian kursus. Warna selalu disertai ikon dan teks. */
export default function TargetChip({ chapter, withDate = false, className = '' }: TargetChipProps) {
  const meta = STATUS_META[chapter.status]
  const Icon =
    chapter.status === 'overdue' || chapter.status === 'due_soon'
      ? AlertTriangle
      : chapter.status.startsWith('done')
        ? CheckCircle2
        : chapter.status === 'no_target'
          ? Target
          : CalendarClock
  const label = dueLabel(chapter)
  const date = withDate && chapter.target_date ? shortDate(chapter.target_date, new Date().getFullYear()) : null

  return (
    <span
      className={`inline-flex max-w-full items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[10px] font-semibold ${meta.chip} ${className}`}
      title={`${meta.label}${chapter.target_date ? ` · target ${shortDate(chapter.target_date)}` : ''}`}
    >
      <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />
      <span className="truncate">{date ? `${date} · ${label}` : label}</span>
    </span>
  )
}
