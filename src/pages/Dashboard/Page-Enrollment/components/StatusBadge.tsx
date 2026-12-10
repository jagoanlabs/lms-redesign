import { CheckCircle2, Clock, Hourglass, XCircle } from 'lucide-react'
import { STATUS_META, type ReviewStatus } from '../reviewUtils'

const STYLES: Record<ReviewStatus, { cls: string; Icon: typeof Clock }> = {
  review: { cls: 'border-amber-200 bg-amber-50 text-amber-800', Icon: Clock },
  awaiting_proof: { cls: 'border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]', Icon: Hourglass },
  approved: { cls: 'border-[#D6DFBD] bg-[#F0F7E0] text-[#1A4602]', Icon: CheckCircle2 },
  rejected: { cls: 'border-red-200 bg-red-50 text-red-700', Icon: XCircle },
}

export default function StatusBadge({ status }: { status: ReviewStatus }) {
  const { cls, Icon } = STYLES[status]
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cls}`}>
      <Icon className="h-3 w-3" aria-hidden="true" />
      {STATUS_META[status].short}
    </span>
  )
}
