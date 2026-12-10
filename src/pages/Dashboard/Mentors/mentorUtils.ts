/**
 * Logika murni "Database Mentor" (admin): tipe data, segmen, filter, urutan,
 * dan ringkasan daftar mentor.
 */
import { toDate } from '../CourseAdmin/insights/insightUtils'

export type MentorStatus = 'approved' | 'pending' | 'rejected'

export interface MentorSummary {
  courses: number
  published: number
  drafts: number
  participants: number
  completed: number
  completion_rate: number
  avg_progress: number
  time_spent: number
  rating: number | null
  reviews: number
  last_activity: string | null
}

export interface MentorRow extends MentorSummary {
  mentor_id: string
  user_id: string
  name: string
  email: string
  avatar?: string | null
  is_active: boolean
  job_role?: string | null
  skills: string[]
  status: MentorStatus
  joined_at: string | null
  last_login_at: string | null
  revenue: number
  pending_enrollments: number
}

export interface MentorCourseRow {
  course_id: string
  title: string
  thumbnail?: string | null
  category?: string | null
  is_published: boolean
  price: number
  created_at: string | null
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

export interface MentorDetailData {
  mentor: {
    mentor_id: string
    user_id: string
    name: string
    email: string
    phone_number?: string | null
    avatar?: string | null
    is_active: boolean
    job_role?: string | null
    skills: string[]
    bio?: string | null
    experience?: string | null
    affiliate?: string | null
    linkedin?: string | null
    youtube?: string | null
    status: MentorStatus
    rejection_reason?: string | null
    joined_at: string | null
    last_login_at: string | null
  }
  summary: MentorSummary & { revenue: number; pending_enrollments: number; rating_distribution: Record<string, number> }
  courses: MentorCourseRow[]
  monthly: { month: string; enrollments: number; revenue: number }[]
  reviews: { id: string; rating: number; comment?: string | null; name: string; course_title: string; created_at: string | null }[]
}

export type MentorSegment = 'all' | 'teaching' | 'pending' | 'rejected' | 'no_course'
export type MentorSort = 'participants' | 'revenue' | 'rating' | 'completion' | 'courses' | 'activity' | 'joined' | 'name'

export const SEGMENT_LABEL: Record<MentorSegment, string> = {
  all: 'Semua',
  teaching: 'Aktif mengajar',
  pending: 'Menunggu persetujuan',
  rejected: 'Ditolak',
  no_course: 'Belum terbitkan kursus',
}

export const STATUS_LABEL: Record<MentorStatus, string> = {
  approved: 'Disetujui',
  pending: 'Menunggu persetujuan',
  rejected: 'Ditolak',
}

export function inSegment(m: MentorRow, segment: MentorSegment): boolean {
  switch (segment) {
    case 'teaching':
      return m.status === 'approved' && m.published > 0
    case 'pending':
      return m.status === 'pending'
    case 'rejected':
      return m.status === 'rejected'
    case 'no_course':
      return m.status === 'approved' && m.published === 0
    default:
      return true
  }
}

export function filterMentors(rows: MentorRow[], segment: MentorSegment, query: string): MentorRow[] {
  const q = query.trim().toLowerCase()
  return rows.filter((m) => {
    if (!inSegment(m, segment)) return false
    if (!q) return true
    return [m.name, m.email, m.job_role ?? '', ...m.skills].some((v) => v.toLowerCase().includes(q))
  })
}

const time = (v: string | null | undefined) => toDate(v ?? null)?.getTime() ?? 0

export function sortMentors(rows: MentorRow[], sort: MentorSort): MentorRow[] {
  const list = [...rows]
  switch (sort) {
    case 'revenue':
      return list.sort((a, b) => b.revenue - a.revenue || b.participants - a.participants)
    case 'rating':
      // Mentor tanpa ulasan di akhir
      return list.sort((a, b) => (b.rating ?? -1) - (a.rating ?? -1) || b.reviews - a.reviews)
    case 'completion':
      return list.sort((a, b) => Number(b.participants > 0) - Number(a.participants > 0) || b.completion_rate - a.completion_rate)
    case 'courses':
      return list.sort((a, b) => b.published - a.published || b.courses - a.courses)
    case 'activity':
      return list.sort((a, b) => time(b.last_activity) - time(a.last_activity))
    case 'joined':
      return list.sort((a, b) => time(b.joined_at) - time(a.joined_at))
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'id'))
    default:
      return list.sort((a, b) => b.participants - a.participants || b.published - a.published)
  }
}

export function countSegments(rows: MentorRow[]): Record<MentorSegment, number> {
  const keys: MentorSegment[] = ['all', 'teaching', 'pending', 'rejected', 'no_course']
  return Object.fromEntries(keys.map((k) => [k, rows.filter((m) => inSegment(m, k)).length])) as Record<MentorSegment, number>
}

/** Angka ringkasan untuk kartu atas halaman Mentor. */
export function mentorTotals(rows: MentorRow[]) {
  const participants = rows.reduce((s, m) => s + m.participants, 0)
  const completed = rows.reduce((s, m) => s + m.completed, 0)
  const reviews = rows.reduce((s, m) => s + m.reviews, 0)
  const ratingSum = rows.reduce((s, m) => s + (m.rating !== null ? m.rating * m.reviews : 0), 0)
  return {
    mentors: rows.length,
    approved: rows.filter((m) => m.status === 'approved').length,
    pending: rows.filter((m) => m.status === 'pending').length,
    teaching: rows.filter((m) => inSegment(m, 'teaching')).length,
    published: rows.reduce((s, m) => s + m.published, 0),
    participants,
    completionRate: participants ? Math.round((completed / participants) * 1000) / 10 : 0,
    rating: reviews ? Math.round((ratingSum / reviews) * 10) / 10 : null,
    reviews,
    revenue: rows.reduce((s, m) => s + m.revenue, 0),
    pendingEnrollments: rows.reduce((s, m) => s + m.pending_enrollments, 0),
  }
}

export function formatRupiah(value: number): string {
  return `Rp${Math.round(value).toLocaleString('id-ID')}`
}

/** Rupiah ringkas untuk ruang sempit: Rp1,2 jt, Rp350 rb. */
export function formatRupiahShort(value: number): string {
  if (value >= 1_000_000_000) return `Rp${(value / 1_000_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} M`
  if (value >= 1_000_000) return `Rp${(value / 1_000_000).toLocaleString('id-ID', { maximumFractionDigits: 1 })} jt`
  if (value >= 1_000) return `Rp${Math.round(value / 1_000).toLocaleString('id-ID')} rb`
  return formatRupiah(value)
}

export function monthLabel(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, (m || 1) - 1, 1).toLocaleDateString('id-ID', { month: 'short' })
}
