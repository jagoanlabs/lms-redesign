/**
 * Logika murni "Target belajar": tipe data, label status, dan rencana otomatis
 * tanggal target per bagian (bab) kursus.
 */

export type TargetStatus = 'no_target' | 'on_track' | 'due_soon' | 'overdue' | 'done_on_time' | 'done_late' | 'done'

export interface TargetChapter {
  chapter_id: string
  course_id: string
  title: string
  order: number
  lessons: number
  completed: number
  progress: number
  is_done: boolean
  finished_on: string | null
  remaining_minutes: number
  target_date: string | null
  days_left: number | null
  status: TargetStatus
  course_title?: string | null
}

export interface CourseTargets {
  course: { id: string; title: string }
  today: string
  summary: {
    chapters: number
    targeted: number
    done: number
    on_time: number
    late: number
    overdue: number
    due_soon: number
    next: TargetChapter | null
    finish_by: string | null
  }
  chapters: TargetChapter[]
}

export interface UpcomingTargets {
  today: string
  summary: { open: number; overdue: number; due_soon: number; on_time: number; late: number }
  targets: TargetChapter[]
}

/** Sama dengan backend: tenggat 0–2 hari lagi dianggap mendekati. */
export const DUE_SOON_DAYS = 2

export const STATUS_META: Record<TargetStatus, { label: string; chip: string }> = {
  no_target: { label: 'Belum ada target', chip: 'border-dashed border-[#C5D0C5] bg-white text-[#4A5A4A]' },
  on_track: { label: 'Sesuai jadwal', chip: 'border-[#D6DFBD] bg-[#F4F7EA] text-[#1A4602]' },
  due_soon: { label: 'Mendekati tenggat', chip: 'border-amber-200 bg-amber-50 text-amber-800' },
  overdue: { label: 'Terlambat', chip: 'border-rose-200 bg-rose-50 text-rose-700' },
  done_on_time: { label: 'Selesai tepat waktu', chip: 'border-[#587B18] bg-[#587B18] text-white' },
  done_late: { label: 'Selesai terlambat', chip: 'border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]' },
  done: { label: 'Selesai', chip: 'border-[#D6DFBD] bg-[#F4F7EA] text-[#1A4602]' },
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des']

/** YYYY-MM-DD (tanggal lokal) dari Date. */
export function isoDate(d: Date): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`
}

/** Date lokal (tengah malam) dari YYYY-MM-DD. */
export function parseDate(value: string): Date {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y, (m || 1) - 1, d || 1)
}

export function addDays(value: string, days: number): string {
  const d = parseDate(value)
  d.setDate(d.getDate() + days)
  return isoDate(d)
}

/** Selisih hari kalender b - a. */
export function daysBetween(a: string, b: string): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86_400_000)
}

/** "12 Des" (tambah tahun bila beda dengan tahun acuan). */
export function shortDate(value: string, refYear?: number): string {
  const d = parseDate(value)
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]}`
  return refYear !== undefined && d.getFullYear() !== refYear ? `${base} ${d.getFullYear()}` : base
}

/** Teks tenggat singkat untuk satu bagian, mis. "3 hari lagi", "Hari ini", "Terlambat 2 hari". */
export function dueLabel(ch: Pick<TargetChapter, 'status' | 'days_left' | 'target_date' | 'finished_on'>): string {
  switch (ch.status) {
    case 'no_target':
      return 'Belum ada target'
    case 'done':
      return 'Selesai'
    case 'done_on_time':
      return 'Tepat waktu'
    case 'done_late':
      return ch.finished_on && ch.target_date ? `Terlambat ${daysBetween(ch.target_date, ch.finished_on)} hari` : 'Selesai terlambat'
    case 'overdue':
      return `Terlambat ${Math.abs(ch.days_left ?? 0)} hari`
    default:
      if (ch.days_left === 0) return 'Hari ini'
      if (ch.days_left === 1) return 'Besok'
      return `${ch.days_left} hari lagi`
  }
}

/** Status pratinjau untuk tanggal yang sedang diedit (sebelum disimpan). */
export function previewStatus(ch: Pick<TargetChapter, 'is_done' | 'finished_on'>, targetDate: string | null, today: string): { status: TargetStatus; days_left: number | null } {
  if (ch.is_done) {
    if (!targetDate) return { status: 'done', days_left: null }
    return { status: !ch.finished_on || ch.finished_on <= targetDate ? 'done_on_time' : 'done_late', days_left: null }
  }
  if (!targetDate) return { status: 'no_target', days_left: null }
  const left = daysBetween(today, targetDate)
  return { status: left < 0 ? 'overdue' : left <= DUE_SOON_DAYS ? 'due_soon' : 'on_track', days_left: left }
}

export type PlanMode = { kind: 'every'; days: number; start: string } | { kind: 'finish_by'; date: string; start: string }

/**
 * Rencana otomatis untuk bagian yang belum selesai, berurutan:
 * - every: satu bagian setiap N hari mulai dari tanggal start
 * - finish_by: dibagi rata sampai tanggal akhir (bagian terakhir tepat di tanggal akhir)
 */
export function autoPlan(chapters: Pick<TargetChapter, 'chapter_id' | 'is_done'>[], mode: PlanMode): Record<string, string> {
  const open = chapters.filter((c) => !c.is_done)
  const plan: Record<string, string> = {}
  if (open.length === 0) return plan
  if (mode.kind === 'every') {
    const step = Math.max(1, Math.round(mode.days))
    open.forEach((c, i) => (plan[c.chapter_id] = addDays(mode.start, step * (i + 1))))
    return plan
  }
  const span = Math.max(0, daysBetween(mode.start, mode.date))
  open.forEach((c, i) => (plan[c.chapter_id] = addDays(mode.start, Math.round((span * (i + 1)) / open.length))))
  return plan
}

/** Menit per hari yang dibutuhkan agar sisa materi selesai pada tanggal akhir. */
export function minutesPerDay(remainingMinutes: number, today: string, finishBy: string | null): number | null {
  if (!finishBy || remainingMinutes <= 0) return null
  const days = Math.max(1, daysBetween(today, finishBy) + 1)
  return Math.ceil(remainingMinutes / days)
}
