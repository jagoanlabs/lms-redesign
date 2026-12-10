import { Target } from 'lucide-react'
import TargetChip from './TargetChip'
import type { CourseTargets } from './targetUtils'

interface TargetBarProps {
  data: CourseTargets
  activeChapterId?: string | number
  onOpen: () => void
}

/** Strip tipis di halaman belajar: target bagian yang sedang dibuka dan ajakan mengatur target. */
export default function TargetBar({ data, activeChapterId, onOpen }: TargetBarProps) {
  const { summary } = data
  const active = data.chapters.find((c) => c.chapter_id === String(activeChapterId))
  const allDone = summary.chapters > 0 && summary.done >= summary.chapters

  if (summary.targeted === 0) {
    if (allDone) return null
    return (
      <div className="flex items-center gap-3 border-b border-[#DDEADD] bg-white px-4 py-2 text-xs text-[#4A5A4A]">
        <Target className="h-4 w-4 shrink-0 text-[#587B18]" aria-hidden="true" />
        <span className="min-w-0 flex-1">
          <strong className="text-[#1A1F1A]">Buat target belajar</strong>
          <span className="hidden sm:inline"> agar Anda tahu kapan setiap bagian harus selesai.</span>
        </span>
        <button type="button" onClick={onOpen} className="shrink-0 rounded-lg bg-[#587B18] px-3 py-1 font-semibold text-white hover:bg-[#1A4602]">
          Atur target
        </button>
      </div>
    )
  }

  const next = summary.next
  const showNext = next && next.chapter_id !== active?.chapter_id

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b border-[#DDEADD] bg-white px-4 py-2 text-xs text-[#4A5A4A]">
      <Target className="h-4 w-4 shrink-0 text-[#587B18]" aria-hidden="true" />
      {active && (
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <span className="hidden sm:inline">Bagian ini:</span>
          <TargetChip chapter={active} withDate />
        </span>
      )}
      {showNext && (
        <span className="inline-flex min-w-0 items-center gap-1.5">
          <span>Berikutnya:</span>
          <span className="max-w-[10rem] truncate font-semibold text-[#1A1F1A] sm:max-w-[16rem]">{next.title}</span>
          <TargetChip chapter={next} />
        </span>
      )}
      {summary.overdue > 0 && <span className="font-semibold text-rose-700">{summary.overdue} bagian terlambat</span>}
      <span className="hidden text-[#4A5A4A] md:inline">
        · {summary.done}/{summary.chapters} bagian selesai
      </span>
      <button type="button" onClick={onOpen} className="ml-auto shrink-0 rounded-lg border border-[#D6DFBD] px-2.5 py-1 font-semibold text-[#1A4602] hover:bg-[#F0F7E0]">
        Ubah target
      </button>
    </div>
  )
}
