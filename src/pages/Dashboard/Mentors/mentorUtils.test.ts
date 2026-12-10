import { describe, expect, it } from 'vitest'
import { countSegments, filterMentors, formatRupiahShort, mentorTotals, sortMentors, type MentorRow } from './mentorUtils'

const mentor = (over: Partial<MentorRow>): MentorRow => ({
  mentor_id: over.name ?? 'x',
  user_id: 'u',
  name: 'Mentor',
  email: 'm@test.com',
  is_active: true,
  skills: [],
  status: 'approved',
  joined_at: '2026-01-01T00:00:00Z',
  last_login_at: null,
  revenue: 0,
  pending_enrollments: 0,
  courses: 0,
  published: 0,
  drafts: 0,
  participants: 0,
  completed: 0,
  completion_rate: 0,
  avg_progress: 0,
  time_spent: 0,
  rating: null,
  reviews: 0,
  last_activity: null,
  ...over,
})

const rows = [
  mentor({ name: 'Ayu', courses: 3, published: 2, drafts: 1, participants: 20, completed: 5, completion_rate: 25, rating: 4.5, reviews: 10, revenue: 2_000_000, skills: ['Irigasi'] }),
  mentor({ name: 'Bayu', courses: 1, published: 1, participants: 5, completed: 4, completion_rate: 80, rating: 3.5, reviews: 2, revenue: 500_000, pending_enrollments: 2 }),
  mentor({ name: 'Candra', status: 'pending', job_role: 'Agronom' }),
  mentor({ name: 'Dewi', courses: 1, drafts: 1 }),
  mentor({ name: 'Eko', status: 'rejected' }),
]

describe('mentorUtils', () => {
  it('menghitung segmen mentor', () => {
    expect(countSegments(rows)).toEqual({ all: 5, teaching: 2, pending: 1, rejected: 1, no_course: 1 })
  })

  it('mencari berdasarkan keahlian dan jabatan', () => {
    expect(filterMentors(rows, 'all', 'irigasi').map((m) => m.name)).toEqual(['Ayu'])
    expect(filterMentors(rows, 'pending', 'agronom').map((m) => m.name)).toEqual(['Candra'])
  })

  it('mengurutkan dengan mentor tanpa data di akhir', () => {
    expect(sortMentors(rows, 'rating').slice(0, 2).map((m) => m.name)).toEqual(['Ayu', 'Bayu'])
    expect(sortMentors(rows, 'completion')[0].name).toBe('Bayu')
    expect(sortMentors(rows, 'revenue')[0].name).toBe('Ayu')
  })

  it('merangkum angka untuk kartu atas', () => {
    const t = mentorTotals(rows)
    expect(t.mentors).toBe(5)
    expect(t.pending).toBe(1)
    expect(t.participants).toBe(25)
    expect(t.completionRate).toBe(36)
    expect(t.rating).toBeCloseTo(4.3, 1)
    expect(t.revenue).toBe(2_500_000)
    expect(t.pendingEnrollments).toBe(2)
  })

  it('memformat rupiah ringkas', () => {
    expect(formatRupiahShort(2_500_000)).toBe('Rp2,5 jt')
    expect(formatRupiahShort(350_000)).toBe('Rp350 rb')
    expect(formatRupiahShort(0)).toBe('Rp0')
  })
})
