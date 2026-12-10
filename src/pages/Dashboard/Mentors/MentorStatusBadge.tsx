import { STATUS_LABEL, type MentorStatus } from './mentorUtils'

const STYLE: Record<MentorStatus, string> = {
  approved: 'bg-[#F0F7E0] text-[#1A4602]',
  pending: 'bg-amber-50 text-amber-800',
  rejected: 'bg-red-50 text-red-700',
}

export default function MentorStatusBadge({ status, short = false }: { status: MentorStatus; short?: boolean }) {
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2 py-0.5 text-[11px] font-semibold ${STYLE[status] ?? STYLE.pending}`}>
      {short && status === 'pending' ? 'Menunggu' : STATUS_LABEL[status] ?? status}
    </span>
  )
}
