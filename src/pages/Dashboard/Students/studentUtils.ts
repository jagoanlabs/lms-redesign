/**
 * Logika murni "Database Siswa" (admin): tipe data, segmen, filter dan urutan
 * daftar siswa. Format waktu & status memakai utilitas Database Kursus.
 */
import { INACTIVE_AFTER_DAYS, toDate, type LearnerRow, type LearnerStatus } from '../CourseAdmin/insights/insightUtils'

export interface LearningSummary {
  courses: number
  not_started: number
  in_progress: number
  completed: number
  avg_progress: number
  completed_lessons: number
  total_lessons: number
  time_spent: number
  last_accessed_at: string | null
  avg_score: number | null
  quiz_attempts: number
}

export interface StudentRow extends LearningSummary {
  participant_id: string
  user_id: string
  name: string
  email: string
  avatar?: string | null
  is_active: boolean
  occupation?: string | null
  organization?: string | null
  joined_at: string | null
  last_login_at: string | null
  pending_enrollments: number
  certificates: number
}

export interface StudentCourseRow extends LearnerRow {
  course_id: string
  course_title: string
  course_thumbnail?: string | null
  course_category?: string | null
}

export interface StudentActivity {
  type: 'lesson' | 'quiz'
  title: string
  course_id: string
  course_title: string
  score: number | null
  is_passed: boolean | null
  at: string | null
}

export interface StudentDetailData {
  student: {
    participant_id: string
    user_id: string
    name: string
    email: string
    phone_number?: string | null
    avatar?: string | null
    is_active: boolean
    occupation?: string | null
    organization?: string | null
    joined_at: string | null
    last_login_at: string | null
  }
  summary: LearningSummary
  courses: StudentCourseRow[]
  other_enrollments: { course_id: string; title: string; status: string; created_at: string | null }[]
  certificates: { id: string; number: string; course_title: string; completion_date: string | null }[]
  activity: StudentActivity[]
}

export type StudentSegment = 'all' | 'learning' | 'graduated' | 'no_course' | 'inactive'
export type StudentSort = 'recent' | 'progress_desc' | 'progress_asc' | 'time_desc' | 'courses_desc' | 'joined_desc' | 'name'

export const SEGMENT_LABEL: Record<StudentSegment, string> = {
  all: 'Semua',
  learning: 'Sedang belajar',
  graduated: 'Pernah lulus kursus',
  no_course: 'Belum ikut kursus',
  inactive: `Tidak aktif ${INACTIVE_AFTER_DAYS} hari`,
}

const time = (v: string | null | undefined) => toDate(v ?? null)?.getTime() ?? 0

/** Punya kursus yang belum selesai tetapi tidak membuka kursus apa pun 14 hari. */
export function isStudentInactive(s: StudentRow, now: Date = new Date()): boolean {
  if (s.courses === 0 || s.courses === s.completed) return false
  const last = time(s.last_accessed_at)
  return !last || now.getTime() - last > INACTIVE_AFTER_DAYS * 86_400_000
}

export function inSegment(s: StudentRow, segment: StudentSegment, now: Date = new Date()): boolean {
  switch (segment) {
    case 'learning':
      return s.in_progress > 0
    case 'graduated':
      return s.completed > 0
    case 'no_course':
      return s.courses === 0
    case 'inactive':
      return isStudentInactive(s, now)
    default:
      return true
  }
}

export function filterStudents(rows: StudentRow[], segment: StudentSegment, query: string, now: Date = new Date()): StudentRow[] {
  const q = query.trim().toLowerCase()
  return rows.filter((s) => {
    if (!inSegment(s, segment, now)) return false
    if (!q) return true
    return [s.name, s.email, s.organization ?? '', s.occupation ?? ''].some((v) => v.toLowerCase().includes(q))
  })
}

export function sortStudents(rows: StudentRow[], sort: StudentSort): StudentRow[] {
  const list = [...rows]
  switch (sort) {
    case 'progress_desc':
      return list.sort((a, b) => b.avg_progress - a.avg_progress || b.courses - a.courses)
    case 'progress_asc':
      // Siswa tanpa kursus di akhir: yang perlu didorong adalah yang sudah ikut tapi tertinggal
      return list.sort((a, b) => Number(a.courses === 0) - Number(b.courses === 0) || a.avg_progress - b.avg_progress)
    case 'time_desc':
      return list.sort((a, b) => b.time_spent - a.time_spent)
    case 'courses_desc':
      return list.sort((a, b) => b.courses - a.courses || b.completed - a.completed)
    case 'joined_desc':
      return list.sort((a, b) => time(b.joined_at) - time(a.joined_at))
    case 'name':
      return list.sort((a, b) => a.name.localeCompare(b.name, 'id'))
    default:
      return list.sort((a, b) => time(b.last_accessed_at) - time(a.last_accessed_at) || time(b.joined_at) - time(a.joined_at))
  }
}

export function countSegments(rows: StudentRow[], now: Date = new Date()): Record<StudentSegment, number> {
  const keys: StudentSegment[] = ['all', 'learning', 'graduated', 'no_course', 'inactive']
  return Object.fromEntries(keys.map((k) => [k, rows.filter((s) => inSegment(s, k, now)).length])) as Record<StudentSegment, number>
}

/** Angka ringkasan untuk kartu atas halaman Siswa. */
export function studentTotals(rows: StudentRow[], now: Date = new Date()) {
  const enrolled = rows.filter((s) => s.courses > 0)
  const weekAgo = now.getTime() - 7 * 86_400_000
  const monthAgo = now.getTime() - 30 * 86_400_000
  const scores = rows.map((s) => s.avg_score).filter((v): v is number => v !== null)
  return {
    students: rows.length,
    newThisMonth: rows.filter((s) => time(s.joined_at) >= monthAgo).length,
    enrolled: enrolled.length,
    active7d: rows.filter((s) => time(s.last_accessed_at) >= weekAgo).length,
    avgProgress: enrolled.length ? Math.round((enrolled.reduce((sum, s) => sum + s.avg_progress, 0) / enrolled.length) * 10) / 10 : 0,
    enrollments: rows.reduce((sum, s) => sum + s.courses, 0),
    completions: rows.reduce((sum, s) => sum + s.completed, 0),
    timeSpent: rows.reduce((sum, s) => sum + s.time_spent, 0),
    avgScore: scores.length ? Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10 : null,
  }
}

export type CourseFilter = 'all' | LearnerStatus

export const ENROLLMENT_STATUS_LABEL: Record<string, string> = {
  pending: 'Menunggu verifikasi',
  rejected: 'Ditolak',
  cancelled: 'Dibatalkan',
}
