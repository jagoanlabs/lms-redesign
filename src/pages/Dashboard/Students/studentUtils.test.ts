import { describe, expect, it } from 'vitest'
import { countSegments, filterStudents, sortStudents, studentTotals, type StudentRow } from './studentUtils'

const now = new Date('2026-12-10T10:00:00Z')
const daysAgo = (d: number) => new Date(now.getTime() - d * 86_400_000).toISOString()

const student = (over: Partial<StudentRow>): StudentRow => ({
  participant_id: over.name ?? 'x',
  user_id: 'u',
  name: 'Siswa',
  email: 'siswa@test.com',
  is_active: true,
  joined_at: daysAgo(60),
  last_login_at: null,
  pending_enrollments: 0,
  certificates: 0,
  courses: 0,
  not_started: 0,
  in_progress: 0,
  completed: 0,
  avg_progress: 0,
  completed_lessons: 0,
  total_lessons: 0,
  time_spent: 0,
  last_accessed_at: null,
  avg_score: null,
  quiz_attempts: 0,
  ...over,
})

const rows = [
  student({ name: 'Ani', email: 'ani@test.com', courses: 2, in_progress: 1, completed: 1, avg_progress: 70, time_spent: 3600, last_accessed_at: daysAgo(1), avg_score: 80, joined_at: daysAgo(5) }),
  student({ name: 'Budi', email: 'budi@test.com', courses: 1, in_progress: 1, avg_progress: 20, time_spent: 600, last_accessed_at: daysAgo(30), organization: 'Koperasi Tani' }),
  student({ name: 'Citra', email: 'citra@test.com', courses: 1, completed: 1, avg_progress: 100, time_spent: 1800, last_accessed_at: daysAgo(40), avg_score: 90 }),
  student({ name: 'Dedi', email: 'dedi@test.com' }),
]

describe('studentUtils', () => {
  it('menghitung segmen siswa', () => {
    expect(countSegments(rows, now)).toEqual({ all: 4, learning: 2, graduated: 2, no_course: 1, inactive: 1 })
  })

  it('memfilter segmen dan pencarian termasuk organisasi', () => {
    expect(filterStudents(rows, 'inactive', '', now).map((s) => s.name)).toEqual(['Budi'])
    expect(filterStudents(rows, 'all', 'koperasi', now).map((s) => s.name)).toEqual(['Budi'])
    expect(filterStudents(rows, 'no_course', '', now).map((s) => s.name)).toEqual(['Dedi'])
  })

  it('mengurutkan progres terendah tanpa siswa yang belum ikut kursus di depan', () => {
    expect(sortStudents(rows, 'progress_asc').map((s) => s.name)).toEqual(['Budi', 'Ani', 'Citra', 'Dedi'])
    expect(sortStudents(rows, 'recent')[0].name).toBe('Ani')
    expect(sortStudents(rows, 'time_desc')[0].name).toBe('Ani')
  })

  it('merangkum angka untuk kartu atas', () => {
    const t = studentTotals(rows, now)
    expect(t.students).toBe(4)
    expect(t.newThisMonth).toBe(1)
    expect(t.enrolled).toBe(3)
    expect(t.active7d).toBe(1)
    expect(t.avgProgress).toBeCloseTo(63.3, 1)
    expect(t.completions).toBe(2)
    expect(t.timeSpent).toBe(6000)
    expect(t.avgScore).toBe(85)
  })
})
