/**
 * Logika murni "Database Kursus" (admin): format waktu, status peserta,
 * filter/urutan daftar peserta, dan ringkasan.
 */

export type LearnerStatus = 'not_started' | 'in_progress' | 'completed'
export type LearnerFilter = 'all' | LearnerStatus | 'inactive'
export type LearnerSort = 'recent' | 'progress_desc' | 'progress_asc' | 'time_desc' | 'enrolled_desc' | 'name'

export interface CourseInsightRow {
  course_id: string
  participants: number
  started: number
  completed: number
  completion_rate: number
  avg_progress: number
  time_spent: number
  last_activity: string | null
  rating: number | null
  reviews: number
  lessons: number
}

export interface LearnerRow {
  participant_id: string
  name: string
  email: string
  enrolled_at: string | null
  started_at: string | null
  completed_at: string | null
  last_accessed_at: string | null
  progress: number
  completed_lessons: number
  total_lessons: number
  time_spent: number
  status: LearnerStatus
  best_score: number | null
  quiz_attempts: number
}

export interface CourseDetailData {
  course: {
    id: string
    title: string
    thumbnail?: string | null
    category?: string | null
    mentor?: string | null
    price: number
    is_published: boolean
    created_at?: string | null
  }
  summary: {
    participants: number
    not_started: number
    in_progress: number
    completed: number
    completion_rate: number
    avg_progress: number
    avg_time_spent: number
    total_time_spent: number
    active_7d: number
    avg_score: number | null
    lessons: number
    chapters: number
    rating: number | null
    reviews: number
    rating_distribution: Record<string, number>
  }
  lessons: {
    id: string
    title: string
    sub_chapters: { id: string; title: string; content_type?: string; completed: number; avg_time: number }[]
  }[]
  participants: LearnerRow[]
}

export interface LearnerDetailData {
  participant: LearnerRow
  chapters: {
    id: string
    title: string
    completed: number
    total: number
    time_spent: number
    sub_chapters: {
      id: string
      title: string
      content_type?: string
      estimated_minutes: number | null
      is_completed: boolean
      completed_at: string | null
      time_spent: number
      last_accessed_at: string | null
    }[]
  }[]
  quiz_attempts: { title: string; score: number | null; passing_score: number | null; is_passed: boolean; taken_at: string | null }[]
  review: { rating: number; comment?: string | null; created_at?: string | null } | null
}

/** Peserta dianggap tidak aktif bila belum selesai dan tidak membuka kursus 14 hari. */
export const INACTIVE_AFTER_DAYS = 14

export const STATUS_LABEL: Record<LearnerStatus, string> = {
  not_started: 'Belum mulai',
  in_progress: 'Sedang belajar',
  completed: 'Selesai',
}

export const toDate = (value: string | null | undefined): Date | null => {
  if (!value) return null
  const d = new Date(value.includes('T') ? value : value.replace(' ', 'T'))
  return Number.isNaN(d.getTime()) ? null : d
}

/** Durasi singkat: "45 dtk", "12 mnt", "3 j 20 mnt". */
export function formatDuration(seconds: number | null | undefined): string {
  const s = Math.max(0, Math.round(Number(seconds) || 0))
  if (s === 0) return '0 mnt'
  if (s < 60) return `${s} dtk`
  const minutes = Math.round(s / 60)
  if (minutes < 60) return `${minutes} mnt`
  const h = Math.floor(minutes / 60)
  const m = minutes % 60
  return m ? `${h} j ${m} mnt` : `${h} j`
}

export function relativeTime(value: string | Date | null | undefined, now: Date = new Date()): string {
  const date = value instanceof Date ? value : toDate(value ?? null)
  if (!date) return 'Belum pernah'
  const diff = Math.max(0, now.getTime() - date.getTime())
  const min = Math.floor(diff / 60_000)
  if (min < 1) return 'baru saja'
  if (min < 60) return `${min} menit lalu`
  const hours = Math.floor(min / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 30) return `${days} hari lalu`
  return formatDate(date)
}

export function formatDate(value: string | Date | null | undefined, withTime = false): string {
  const date = value instanceof Date ? value : toDate(value ?? null)
  if (!date) return '-'
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export function isInactive(row: LearnerRow, now: Date = new Date()): boolean {
  if (row.status === 'completed') return false
  const last = toDate(row.last_accessed_at) ?? toDate(row.enrolled_at)
  if (!last) return true
  return now.getTime() - last.getTime() > INACTIVE_AFTER_DAYS * 86_400_000
}

export function filterLearners<T extends LearnerRow>(rows: T[], filter: LearnerFilter, query: string, now: Date = new Date()): T[] {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (filter === 'inactive' ? !isInactive(r, now) : filter !== 'all' && r.status !== filter) return false
    if (!q) return true
    return r.name.toLowerCase().includes(q) || r.email.toLowerCase().includes(q)
  })
}

const t = (v: string | null) => toDate(v)?.getTime() ?? 0

export function sortLearners<T extends LearnerRow>(rows: T[], sort: LearnerSort): T[] {
  const list = [...rows]
  switch (sort) {
    case 'progress_desc':
      return list.sort((a, b) => b.progress - a.progress || b.time_spent - a.time_spent)
    case 'progress_asc':
      return list.sort((a, b) => a.progress - b.progress || a.time_spent - b.time_spent)
    case 'time_desc':
      return list.sort((a, b) => b.time_spent - a.time_spent)
    case 'enrolled_desc':
      return list.sort((a, b) => t(b.enrolled_at) - t(a.enrolled_at))
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'id'))
    default:
      return list.sort((a, b) => t(b.last_accessed_at) - t(a.last_accessed_at))
  }
}

export function countLearners(rows: LearnerRow[], now: Date = new Date()): Record<LearnerFilter, number> {
  const c: Record<LearnerFilter, number> = { all: rows.length, not_started: 0, in_progress: 0, completed: 0, inactive: 0 }
  for (const r of rows) {
    c[r.status] += 1
    if (isInactive(r, now)) c.inactive += 1
  }
  return c
}

/** Ringkasan semua kursus untuk kartu atas halaman Manajemen Kursus. */
export function platformTotals(rows: CourseInsightRow[]) {
  const participants = rows.reduce((s, r) => s + r.participants, 0)
  const completed = rows.reduce((s, r) => s + r.completed, 0)
  const rated = rows.filter((r) => r.rating !== null && r.reviews > 0)
  const reviews = rated.reduce((s, r) => s + r.reviews, 0)
  return {
    participants,
    completed,
    completionRate: participants > 0 ? Math.round((completed / participants) * 1000) / 10 : 0,
    rating: reviews > 0 ? Math.round((rated.reduce((s, r) => s + (r.rating ?? 0) * r.reviews, 0) / reviews) * 10) / 10 : null,
    reviews,
    timeSpent: rows.reduce((s, r) => s + r.time_spent, 0),
  }
}

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}
