import { CheckCircle2, CircleDashed, PlayCircle } from 'lucide-react'
import { STATUS_LABEL, type LearnerStatus } from './insightUtils'

const STYLES: Record<LearnerStatus, { cls: string; Icon: typeof PlayCircle }> = {
  not_started: { cls: 'border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]', Icon: CircleDashed },
  in_progress: { cls: 'border-sky-200 bg-sky-50 text-sky-800', Icon: PlayCircle },
  completed: { cls: 'border-[#D6DFBD] bg-[#F0F7E0] text-[#1A4602]', Icon: CheckCircle2 },
}

export default function LearnerStatusBadge({ status }: { status: LearnerStatus }) {
  const { cls, Icon } = STYLES[status]
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {STATUS_LABEL[status]}
    </span>
  )
}
