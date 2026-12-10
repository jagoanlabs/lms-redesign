/**
 * Logika murni "Database Utama" (dashboard admin): tipe data ringkasan,
 * tren waktu akses, dan data grafik bulanan.
 */

export interface AdminOverview {
  participants: { total: number; new_30d: number; enrolled: number; learning: number; graduated: number; active_7d: number; inactive_14d: number }
  mentors: { total: number; approved: number; pending: number; rejected: number; teaching: number; new_30d: number }
  courses: {
    total: number
    published: number
    drafts: number
    with_participants: number
    enrollments: number
    completed: number
    completion_rate: number
    avg_progress: number
    rating: number | null
    reviews: number
  }
  access: {
    total_seconds: number
    seconds_7d: number
    seconds_30d: number
    seconds_prev_30d: number
    learners_7d: number
    learners_30d: number
    avg_per_learner_30d: number
    tracking_since: string | null
    daily: { date: string; seconds: number; learners: number }[]
    by_course: { course_id: string; title: string; time_spent: number; participants: number }[]
  }
  top_courses: {
    course_id: string
    title: string
    thumbnail?: string | null
    mentor?: string | null
    participants: number
    completion_rate: number
    rating: number | null
    reviews: number
    time_spent: number
  }[]
  top_mentors: {
    mentor_id: string
    name: string
    avatar?: string | null
    job_role?: string | null
    published: number
    participants: number
    completion_rate: number
    rating: number | null
    reviews: number
    revenue: number
  }[]
  top_students: {
    participant_id: string
    name: string
    avatar?: string | null
    courses: number
    completed: number
    avg_progress: number
    time_spent: number
    last_accessed_at: string | null
  }[]
}

export interface MonthlyPoint {
  month: string
  year: number
  value: number | string
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_ID = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** Perubahan persen dibanding periode sebelumnya; null bila tidak bisa dibandingkan. */
export function changePct(current: number, previous: number): number | null {
  if (previous <= 0) return null
  return Math.round(((current - previous) / previous) * 100)
}

/** Tahun yang punya data di grafik bulanan, terurut naik. Bawaan: tahun ini. */
export function yearsOf(series: MonthlyPoint[][], fallback = new Date().getFullYear()): number[] {
  const years = new Set<number>()
  series.flat().forEach((p) => {
    if (Number(p.value) > 0) years.add(Number(p.year))
  })
  years.add(fallback)
  return [...years].sort((a, b) => a - b)
}

/** 12 bulan untuk satu tahun dari data bulanan backend (nama bulan Inggris). */
export function monthlySeries(points: MonthlyPoint[] | undefined, year: number): { label: string; value: number }[] {
  const byMonth = new Map<string, number>()
  ;(points ?? []).filter((p) => Number(p.year) === year).forEach((p) => byMonth.set(p.month, Number(p.value) || 0))
  return MONTHS.map((m, i) => ({ label: MONTHS_ID[i], value: byMonth.get(m) ?? 0 }))
}

/** "10 Des" dari tanggal YYYY-MM-DD. */
export function shortDate(date: string): string {
  const [, m, d] = date.split('-').map(Number)
  return `${d} ${MONTHS_ID[(m || 1) - 1]}`
}
