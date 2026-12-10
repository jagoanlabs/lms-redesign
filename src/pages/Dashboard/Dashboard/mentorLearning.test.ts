import { describe, expect, it } from 'vitest'
import { byCourse, learnerKey, statusShare } from './mentorLearning'

describe('mentorLearning', () => {
  it('membuat kunci unik per peserta per kursus', () => {
    expect(learnerKey({ participant_id: 'p1', course_id: 'c1' })).not.toBe(learnerKey({ participant_id: 'p1', course_id: 'c2' }))
  })

  it('menyaring baris per kursus', () => {
    const rows = [{ course_id: 'a' }, { course_id: 'b' }, { course_id: 'a' }]
    expect(byCourse(rows, 'all')).toHaveLength(3)
    expect(byCourse(rows, 'a')).toHaveLength(2)
  })

  it('menghitung sebaran status', () => {
    expect(statusShare({ not_started: 1, in_progress: 1, completed: 2 })).toEqual({ total: 4, not_started: 25, in_progress: 25, completed: 50 })
    expect(statusShare({ not_started: 0, in_progress: 0, completed: 0 }).completed).toBe(0)
  })
})
