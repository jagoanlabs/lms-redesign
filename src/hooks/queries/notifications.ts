import { useCallback } from 'react'
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query'
import {
  clearAllNotifications,
  deleteNotification,
  getAllNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../../utils/api/content/Notification'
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
  assignmentSubmitted: 'App\\Notifications\\AssignmentSubmitted',
  assignmentReviewed: 'App\\Notifications\\AssignmentReviewed',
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

export type NotificationKind = 'mentor' | 'enrollment' | 'status' | 'assignment' | 'other'

export interface NotificationView {
  kind: NotificationKind
  /** Label singkat jenis notifikasi. */
  label: string
  title: string
  body?: string
  /** Halaman yang dibuka tombol "Lihat"; kosong bila tidak ada tujuan. */
  link?: string
  /** State router untuk tautan, mis. kursus yang dibuka di halaman kurikulum. */
  linkState?: Record<string, unknown>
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
  if (n.type === NOTIFICATION_TYPES.assignmentSubmitted) {
    const participant = text(data.participant_name) || 'Peserta'
    const title = text(data.assignment_title) || 'tugas'
    const course = text(data.course_name)
    const attempt = Number(data.attempt) || 1
    const extras = [course, attempt > 1 ? `kiriman ke-${attempt}` : '', data.is_late ? 'terlambat' : ''].filter(Boolean)
    return {
      kind: 'assignment',
      label: 'Tugas Masuk',
      title: `${participant} mengirim tugas "${title}"`,
      body: extras.length ? `${extras.join(' · ')} · menunggu dinilai` : 'Menunggu dinilai',
      link: text(data.sub_chapter_id) ? `/plan-course/curriculum?review=${text(data.sub_chapter_id)}` : '/plan-course/curriculum',
      linkState: text(data.course_id) ? { course: { id: text(data.course_id), title: course } } : undefined,
      tone: data.is_late ? 'warning' : 'neutral',
    }
  }
  if (n.type === NOTIFICATION_TYPES.assignmentReviewed) {
    const title = text(data.assignment_title) || 'Tugas'
    const status = data.status
    return {
      kind: 'assignment',
      label: status === 'passed' ? 'Tugas Lulus' : status === 'revision' ? 'Perlu Revisi' : 'Tugas Dinilai',
      title:
        status === 'revision'
          ? `Tugas "${title}" perlu direvisi`
          : `Tugas "${title}" dinilai${typeof data.score === 'number' ? `: ${data.score}` : ''}`,
      body: [text(data.course_name), status === 'passed' ? 'Lulus, materi selesai' : status === 'failed' ? 'Belum mencapai nilai lulus' : status === 'revision' ? 'Baca catatan mentor lalu kirim ulang' : '']
        .filter(Boolean)
        .join(' · ') || undefined,
      link: text(data.course_id) ? `/student/course/${text(data.course_id)}` : '/student/course',
      tone: status === 'passed' ? 'success' : status === 'failed' ? 'danger' : 'warning',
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

// ---------------------------------------------------------------- kategori & waktu

export interface NotificationCategory {
  kind: NotificationKind
  label: string
  /** Keterangan singkat di menu kategori halaman Notifikasi. */
  hint: string
}

/** Kategori notifikasi dan teks pengantar per role (dipakai panel lonceng & halaman Notifikasi). */
export const ROLE_NOTIFICATION_SETUP: Record<string, { subtitle: string; categories: NotificationCategory[] }> = {
  admin: {
    subtitle: 'Pendaftaran mentor baru dan pendaftaran kursus di seluruh platform.',
    categories: [
      { kind: 'mentor', label: 'Mentor Baru', hint: 'Menunggu persetujuan' },
      { kind: 'enrollment', label: 'Pendaftaran Kursus', hint: 'Peserta baru & pembayaran' },
    ],
  },
  mentor: {
    subtitle: 'Peserta yang mendaftar dan mengirim tugas di kursus Anda.',
    categories: [
      { kind: 'enrollment', label: 'Pendaftaran Kursus', hint: 'Peserta baru di kursus Anda' },
      { kind: 'assignment', label: 'Tugas Masuk', hint: 'Kiriman yang perlu dinilai' },
    ],
  },
  participant: {
    subtitle: 'Status pendaftaran, pembayaran, dan penilaian tugas Anda.',
    categories: [
      { kind: 'status', label: 'Status Pendaftaran', hint: 'Diterima atau ditolak' },
      { kind: 'assignment', label: 'Penilaian Tugas', hint: 'Nilai & permintaan revisi' },
    ],
  },
}

export function notificationSetup(role: string | null | undefined) {
  return ROLE_NOTIFICATION_SETUP[role ?? ''] ?? ROLE_NOTIFICATION_SETUP.participant
}

const MINUTE = 60_000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

const startOfDay = (t: number) => {
  const d = new Date(t)
  d.setHours(0, 0, 0, 0)
  return d.getTime()
}

/** Waktu relatif singkat: "Baru saja", "5 mnt lalu", "3 jam lalu", "Kemarin 14.05", "12 Des". */
export function relativeTime(iso: string | null | undefined, now: number = Date.now()): string {
  if (!iso) return ''
  const t = new Date(iso).getTime()
  if (Number.isNaN(t)) return ''
  const diff = now - t
  if (diff < MINUTE) return 'Baru saja'
  if (diff < HOUR) return `${Math.floor(diff / MINUTE)} mnt lalu`
  const today = startOfDay(now)
  const time = new Date(t).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  if (t >= today) return `${Math.floor(diff / HOUR)} jam lalu`
  if (t >= today - DAY) return `Kemarin ${time}`
  const sameYear = new Date(t).getFullYear() === new Date(now).getFullYear()
  return new Date(t).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', ...(sameYear ? {} : { year: 'numeric' }) })
}

export type DateGroup = 'Hari ini' | 'Kemarin' | '7 hari terakhir' | 'Lebih lama'

export function dateGroup(iso: string | null | undefined, now: number = Date.now()): DateGroup {
  const t = iso ? new Date(iso).getTime() : NaN
  if (Number.isNaN(t)) return 'Lebih lama'
  const today = startOfDay(now)
  if (t >= today) return 'Hari ini'
  if (t >= today - DAY) return 'Kemarin'
  if (t >= today - 6 * DAY) return '7 hari terakhir'
  return 'Lebih lama'
}

/** Kelompokkan (urutan masukan dipertahankan) per tanggal untuk daftar bersekat. */
export function groupByDate<T>(items: T[], getIso: (item: T) => string | null | undefined, now: number = Date.now()) {
  const groups: { label: DateGroup; items: T[] }[] = []
  for (const item of items) {
    const label = dateGroup(getIso(item), now)
    const last = groups[groups.length - 1]
    if (last && last.label === label) last.items.push(item)
    else groups.push({ label, items: [item] })
  }
  return groups
}

// ---------------------------------------------------------------- aksi bersama

/**
 * Aksi notifikasi dengan pembaruan cache seketika (badge, panel lonceng, dan halaman
 * memakai query yang sama). Galat diteruskan agar pemanggil bisa menampilkan pesan.
 */
export function useNotificationActions() {
  const qc = useQueryClient()
  const update = useCallback(
    (fn: (list: NotificationRecord[]) => NotificationRecord[]) =>
      qc.setQueryData<NotificationRecord[]>(notificationKeys.all, (prev) => fn(prev ?? [])),
    [qc],
  )
  const stamp = () => new Date().toISOString()

  const markRead = useCallback(
    async (id: string) => {
      const before = qc.getQueryData<NotificationRecord[]>(notificationKeys.all)
      update((list) => list.map((n) => (n.id === id ? { ...n, read_at: n.read_at || stamp() } : n)))
      try {
        await markNotificationAsRead(id)
      } catch (err) {
        if (before) qc.setQueryData(notificationKeys.all, before)
        throw err
      }
    },
    [qc, update],
  )

  const markAllRead = useCallback(async () => {
    await markAllNotificationsAsRead()
    update((list) => list.map((n) => ({ ...n, read_at: n.read_at || stamp() })))
  }, [update])

  const remove = useCallback(
    async (id: string) => {
      await deleteNotification(id)
      update((list) => list.filter((n) => n.id !== id))
    },
    [update],
  )

  const clearAll = useCallback(async () => {
    await clearAllNotifications()
    update(() => [])
  }, [update])

  return { markRead, markAllRead, remove, clearAll }
}
