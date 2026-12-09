import { queryOptions, useQuery } from '@tanstack/react-query'
import { getAllNotifications } from '../../utils/api/content/Notification'
import { getMentorsPending } from '../../utils/api/management/userApi'

export interface NotificationRecord {
  id: string
  type: string
  notifiable_id?: string | number
  data?: {
    title?: string
    message?: string
    mentor_name?: string
    course_title?: string
    student_name?: string
    [key: string]: unknown
  }
  read_at?: string | null
  created_at?: string
}

export const NOTIFICATION_TYPES = {
  newMentor: 'App\\Notifications\\NewMentorRegister',
  newEnrollment: 'App\\Notifications\\NewEnrollment',
} as const

/** Badge dan halaman Notifikasi menyegarkan data tiap 30 detik. */
export const NOTIFICATION_POLL_MS = 30_000

export const notificationKeys = {
  all: ['notifications'] as const,
  mentorsPending: ['mentors', 'pending'] as const,
}

interface Viewer {
  role?: string | null
  userId?: string | number | null
}

/**
 * Notifikasi yang relevan per role: admin melihat pendaftaran mentor dan pembayaran,
 * mentor melihat pembayaran, peserta hanya notifikasi pembayaran miliknya.
 */
export function filterNotificationsForViewer(
  list: NotificationRecord[],
  { role, userId }: Viewer,
): NotificationRecord[] {
  if (role === 'admin') {
    return list.filter(
      (n) => n.type === NOTIFICATION_TYPES.newMentor || n.type === NOTIFICATION_TYPES.newEnrollment,
    )
  }
  if (role === 'mentor') return list.filter((n) => n.type === NOTIFICATION_TYPES.newEnrollment)
  return list.filter(
    (n) =>
      n.type === NOTIFICATION_TYPES.newEnrollment &&
      userId != null &&
      String(n.notifiable_id) === String(userId),
  )
}

export function countUnread(list: NotificationRecord[]): number {
  return list.filter((n) => !n.read_at).length
}

/**
 * Notifikasi pengguna yang sedang login, sudah disaring per role.
 * Header (badge) dan halaman Notifikasi memakai query yang sama, jadi menandai dibaca
 * di halaman langsung mengubah badge.
 */
export function useNotifications(viewer: Viewer, { enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: notificationKeys.all,
    queryFn: async () => {
      const raw = await getAllNotifications()
      return (Array.isArray(raw) ? raw : []) as NotificationRecord[]
    },
    enabled,
    refetchInterval: NOTIFICATION_POLL_MS,
    select: (list) => filterNotificationsForViewer(list, viewer),
  })
}

/** Daftar mentor menunggu persetujuan; dipakai bersama halaman Manage Users dan badge sidebar. */
export const mentorsPendingQuery = queryOptions({
  queryKey: notificationKeys.mentorsPending,
  queryFn: async () => {
    const mentors = await getMentorsPending()
    return (Array.isArray(mentors) ? mentors : []) as Record<string, any>[]
  },
})

/** Jumlah mentor menunggu persetujuan (badge sidebar admin), diperbarui tiap 30 detik. */
export function useMentorsPendingQuery({ enabled }: { enabled: boolean }) {
  return useQuery({
    ...mentorsPendingQuery,
    enabled,
    refetchInterval: NOTIFICATION_POLL_MS,
    select: (list) => list.length,
  })
}
