import { describe, expect, it } from 'vitest'
import {
  countLearners,
  filterLearners,
  formatDuration,
  isInactive,
  platformTotals,
  relativeTime,
  sortLearners,
  type CourseInsightRow,
  type LearnerRow,
} from './insightUtils'

const now = new Date('2026-12-10T12:00:00+07:00')

const learner = (over: Partial<LearnerRow>): LearnerRow => ({
  participant_id: 'p',
  name: 'Peserta',
  email: 'p@test.com',
  enrolled_at: '2026-12-01T08:00:00+07:00',
  started_at: null,
  completed_at: null,
  last_accessed_at: null,
  progress: 0,
  completed_lessons: 0,
  total_lessons: 10,
  time_spent: 0,
  status: 'not_started',
  best_score: null,
  quiz_attempts: 0,
  ...over,
})

describe('formatDuration', () => {
  it('menyingkat detik, menit, dan jam', () => {
    expect(formatDuration(0)).toBe('0 mnt')
    expect(formatDuration(45)).toBe('45 dtk')
    expect(formatDuration(720)).toBe('12 mnt')
    expect(formatDuration(3600)).toBe('1 j')
    expect(formatDuration(12000)).toBe('3 j 20 mnt')
  })
})

describe('relativeTime', () => {
  it('belum pernah bila kosong, lalu waktu relatif', () => {
    expect(relativeTime(null, now)).toBe('Belum pernah')
    expect(relativeTime('2026-12-10T09:00:00+07:00', now)).toBe('3 jam lalu')
    expect(relativeTime('2026-12-07T12:00:00+07:00', now)).toBe('3 hari lalu')
  })
})

describe('daftar peserta', () => {
  const rows = [
    learner({ participant_id: 'a', name: 'Ani', status: 'completed', progress: 100, time_spent: 5000, last_accessed_at: '2026-11-01T08:00:00+07:00' }),
    learner({ participant_id: 'b', name: 'Budi', status: 'in_progress', progress: 40, time_spent: 900, last_accessed_at: '2026-12-09T08:00:00+07:00' }),
    learner({ participant_id: 'c', name: 'Citra', status: 'in_progress', progress: 10, time_spent: 100, last_accessed_at: '2026-11-10T08:00:00+07:00' }),
    learner({ participant_id: 'd', name: 'Dedi', enrolled_at: '2026-12-08T08:00:00+07:00' }),
  ]

  it('menandai peserta tidak aktif > 14 hari (yang selesai tidak dihitung)', () => {
    expect(rows.map((r) => isInactive(r, now))).toEqual([false, false, true, false])
  })

  it('menghitung per status', () => {
    expect(countLearners(rows, now)).toEqual({ all: 4, completed: 1, in_progress: 2, not_started: 1, inactive: 1 })
  })

  it('filter + cari, lalu urutkan', () => {
    expect(filterLearners(rows, 'in_progress', 'bud', now).map((r) => r.participant_id)).toEqual(['b'])
    expect(filterLearners(rows, 'inactive', '', now).map((r) => r.participant_id)).toEqual(['c'])
    expect(sortLearners(rows, 'progress_desc').map((r) => r.participant_id)).toEqual(['a', 'b', 'c', 'd'])
    expect(sortLearners(rows, 'recent').map((r) => r.participant_id)[0]).toBe('b')
    expect(sortLearners(rows, 'time_desc').map((r) => r.participant_id)[0]).toBe('a')
  })
})

describe('platformTotals', () => {
  it('rating rata-rata ditimbang jumlah ulasan', () => {
    const row = (over: Partial<CourseInsightRow>): CourseInsightRow => ({
      course_id: 'x', participants: 0, started: 0, completed: 0, completion_rate: 0, avg_progress: 0,
      time_spent: 0, last_activity: null, rating: null, reviews: 0, lessons: 0, ...over,
    })
    const totals = platformTotals([
      row({ participants: 8, completed: 2, rating: 5, reviews: 1, time_spent: 100 }),
      row({ participants: 2, completed: 1, rating: 4, reviews: 3, time_spent: 50 }),
      row({}),
    ])
    expect(totals).toEqual({ participants: 10, completed: 3, completionRate: 30, rating: 4.3, reviews: 4, timeSpent: 150 })
  })
})
