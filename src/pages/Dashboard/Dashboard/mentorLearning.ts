/**
 * Logika murni dashboard mentor: progres peserta di kursus milik mentor.
 */
import type { LearnerRow } from '../CourseAdmin/insights/insightUtils'

/** Satu peserta di satu kursus (peserta yang ikut dua kursus muncul dua kali). */
export interface MentorLearnerRow extends LearnerRow {
  course_id: string
  course_title: string
}

export interface MentorCourseRow {
  course_id: string
  title: string
  thumbnail?: string | null
  is_published: boolean
  participants?: number
  completed?: number
  completion_rate?: number
  avg_progress?: number
  time_spent?: number
  rating?: number | null
  reviews?: number
  lessons?: number
  last_activity?: string | null
}

export interface MentorLearning {
  summary: {
    enrollments: number
    learners: number
    not_started: number
    in_progress: number
    completed: number
    completion_rate: number
    avg_progress: number
    total_time_spent: number
    avg_time_spent: number
    active_7d: number
    avg_score: number | null
  }
  courses: MentorCourseRow[]
  learners: MentorLearnerRow[]
}

export const EMPTY_LEARNING: MentorLearning = {
  summary: { enrollments: 0, learners: 0, not_started: 0, in_progress: 0, completed: 0, completion_rate: 0, avg_progress: 0, total_time_spent: 0, avg_time_spent: 0, active_7d: 0, avg_score: null },
  courses: [],
  learners: [],
}

/** Kunci unik baris: peserta + kursus. */
export const learnerKey = (row: Pick<MentorLearnerRow, 'participant_id' | 'course_id'>) => `${row.course_id}:${row.participant_id}`

/** Saring baris ke satu kursus ('all' = semua kursus). */
export function byCourse<T extends Pick<MentorLearnerRow, 'course_id'>>(rows: T[], courseId: string): T[] {
  return courseId === 'all' ? rows : rows.filter((r) => r.course_id === courseId)
}

/** Lebar segmen bar sebaran status (persen, total 100 bila ada data). */
export function statusShare(counts: { not_started: number; in_progress: number; completed: number }) {
  const total = counts.not_started + counts.in_progress + counts.completed
  const pct = (n: number) => (total > 0 ? (n / total) * 100 : 0)
  return { total, not_started: pct(counts.not_started), in_progress: pct(counts.in_progress), completed: pct(counts.completed) }
}
