import { queryOptions, useQuery } from '@tanstack/react-query'
import { getAllNotifications } from '../../utils/api/content/Notification'
import { getMentorsPending } from '../../utils/api/management/userApi'

export interface NotificationRecord {
  id: string
  type: string
  notifiable_id?: string | number
  data?: {
    message?: string
    mentor_name?: string
    mentor_email?: string
    participant_name?: string
    course_name?: string
    status?: string
    [key: string]: unknown
  }
  read_at?: string | null
  created_at?: string
}

export const NOTIFICATION_TYPES = {
  newMentor: 'App\\Notifications\\NewMentorRegister',
  newEnrollment: 'App\\Notifications\\NewEnrollment',
  enrollmentStatus: 'App\\Notifications\\StatusEnrollment',
} as const

/** Badge dan halaman Notifikasi menyegarkan data tiap 30 detik. */
export const NOTIFICATION_POLL_MS = 30_000

export const notificationKeys = {
  all: ['notifications'] as const,
  mentorsPending: ['mentors', 'pending'] as const,
}

export function countUnread(list: NotificationRecord[]): number {
  return list.filter((n) => !n.read_at).length
}

export type NotificationKind = 'mentor' | 'enrollment' | 'status' | 'other'

export interface NotificationView {
  kind: NotificationKind
  /** Label singkat jenis notifikasi. */
  label: string
  title: string
  body?: string
  /** Halaman yang dibuka tombol "Lihat"; kosong bila tidak ada tujuan. */
  link?: string
  tone: 'warning' | 'success' | 'danger' | 'neutral'
}

const text = (value: unknown) => (typeof value === 'string' && value.trim() ? value.trim() : '')

/**
 * Susun judul, isi, dan tujuan tautan dari data notifikasi Laravel.
 * Notifikasi lama (sebelum pesan diperbaiki di backend) tetap terbaca karena judul
 * disusun dari nama peserta/kursus, bukan dari pesan bawaan.
 */
export function describeNotification(n: NotificationRecord): NotificationView {
  const data = n.data ?? {}
  if (n.type === NOTIFICATION_TYPES.newMentor) {
    const name = text(data.mentor_name) || 'Mentor baru'
    return {
      kind: 'mentor',
      label: 'Mentor Baru',
      title: `${name} mendaftar sebagai mentor`,
      body: text(data.mentor_email) ? `${text(data.mentor_email)} · menunggu persetujuan` : 'Menunggu persetujuan',
      link: '/user-management?tab=pending',
      tone: 'warning',
    }
  }
  if (n.type === NOTIFICATION_TYPES.newEnrollment) {
    const participant = text(data.participant_name) || 'Peserta'
    const course = text(data.course_name)
    const joinedFree = data.status === 'approved'
    return {
      kind: 'enrollment',
      label: 'Pendaftaran',
      title: course ? `${participant} ${joinedFree ? 'bergabung di' : 'mendaftar di'} ${course}` : `${participant} mendaftar kursus`,
      // Notifikasi lama belum menyimpan status; keterangan hanya ditampilkan bila statusnya diketahui
      body: joinedFree ? 'Kursus gratis, langsung aktif' : data.status === 'pending' ? 'Menunggu pembayaran dan verifikasi' : undefined,
      link: '/enrollment-dashboard',
      tone: 'success',
    }
  }
  if (n.type === NOTIFICATION_TYPES.enrollmentStatus) {
    const approved = data.status === 'approved'
    return {
      kind: 'status',
      label: approved ? 'Diterima' : 'Ditolak',
      title: approved ? 'Pendaftaran kursus diterima' : 'Pendaftaran kursus ditolak',
      body: text(data.message) || undefined,
      link: approved ? '/student/course' : '/transaksi',
      tone: approved ? 'success' : 'danger',
    }
  }
  return {
    kind: 'other',
    label: 'Info',
    title: text(data.message) || 'Pemberitahuan',
    tone: 'neutral',
  }
}

/**
 * Notifikasi pengguna yang sedang login. Backend sudah hanya mengembalikan notifikasi
 * milik akun ini, jadi tidak disaring lagi per role (sebelumnya penyaringan itu membuang
 * notifikasi diterima/ditolak milik peserta).
 * Header (badge) dan halaman Notifikasi memakai query yang sama, jadi menandai dibaca
 * di halaman langsung mengubah badge.
 */
export function useNotifications({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: notificationKeys.all,
    queryFn: async () => {
      const raw = await getAllNotifications()
      return (Array.isArray(raw) ? raw : []) as NotificationRecord[]
    },
    enabled,
    refetchInterval: NOTIFICATION_POLL_MS,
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
