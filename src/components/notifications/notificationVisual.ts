import type { LucideIcon } from 'lucide-react'
import { Bell, CheckCircle2, ClipboardCheck, ClipboardList, CreditCard, MessageSquareWarning, UserPlus, XCircle } from 'lucide-react'
import type { NotificationKind, NotificationView } from '../../hooks/queries/notifications'

/** Ikon & warna kotak gambar notifikasi (seperti thumbnail di daftar notifikasi e-commerce). */
export function notificationVisual(view: Pick<NotificationView, 'kind' | 'tone' | 'label'>): { icon: LucideIcon; tile: string; chip: string } {
  const tones = {
    success: { tile: 'bg-[#F0F7E0] text-[#587B18] ring-[#D6DFBD]', chip: 'bg-[#F0F7E0] text-[#1A4602]' },
    warning: { tile: 'bg-amber-50 text-amber-600 ring-amber-200', chip: 'bg-amber-50 text-amber-800' },
    danger: { tile: 'bg-red-50 text-red-600 ring-red-200', chip: 'bg-red-50 text-red-700' },
    neutral: { tile: 'bg-sky-50 text-sky-600 ring-sky-200', chip: 'bg-sky-50 text-sky-800' },
  }
  const t = tones[view.tone]
  switch (view.kind) {
    case 'mentor':
      return { icon: UserPlus, ...tones.warning }
    case 'enrollment':
      return { icon: CreditCard, ...tones.success }
    case 'status':
      return { icon: view.tone === 'danger' ? XCircle : CheckCircle2, ...t }
    case 'assignment':
      return { icon: view.label === 'Perlu Revisi' ? MessageSquareWarning : view.label === 'Tugas Masuk' ? ClipboardList : ClipboardCheck, ...t }
    default:
      return { icon: Bell, tile: 'bg-[#F7FAF7] text-[#4A5A4A] ring-[#DDEADD]', chip: 'bg-[#F7FAF7] text-[#4A5A4A]' }
  }
}

export const KIND_ICON: Record<NotificationKind | 'all' | 'unread', LucideIcon> = {
  all: Bell,
  unread: Bell,
  mentor: UserPlus,
  enrollment: CreditCard,
  status: CheckCircle2,
  assignment: ClipboardCheck,
  other: Bell,
}
