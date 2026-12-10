import { useMe } from './queries/account'
import { invalidateRequestCache } from '../utils/api/config'

export type MentorApprovalStatus = 'pending' | 'approved' | 'rejected'

/**
 * Status persetujuan akun mentor dari /auth/me (kolom mentors.status).
 * Mentor baru bisa membuat kursus setelah disetujui admin; backend juga menolaknya (403).
 * Role selain mentor selalu dianggap boleh.
 */
export function useMentorApproval() {
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const isMentor = role === 'mentor'
  const meQuery = useMe()
  const raw = String((meQuery.data as { status?: string } | null)?.status ?? '')
  const status: MentorApprovalStatus | null = !isMentor
    ? null
    : raw === 'approved' || raw === 'rejected'
      ? raw
      : 'pending'

  return {
    isMentor,
    status,
    loading: isMentor && meQuery.isPending,
    /** true bila boleh membuat kursus; selama status belum termuat dianggap belum boleh */
    canCreateCourse: !isMentor || (!meQuery.isPending && status === 'approved'),
    /** Ambil status terbaru dari server (lewati cache /auth/me 30 detik) */
    refetch: () => {
      invalidateRequestCache('/auth/me')
      return meQuery.refetch()
    },
    isRefetching: meQuery.isRefetching,
  }
}
