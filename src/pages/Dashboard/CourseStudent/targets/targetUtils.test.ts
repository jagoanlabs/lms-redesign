import { describe, expect, it } from 'vitest'
import { addDays, autoPlan, daysBetween, dueLabel, minutesPerDay, previewStatus, shortDate } from './targetUtils'

const chapters = [
  { chapter_id: 'a', is_done: true },
  { chapter_id: 'b', is_done: false },
  { chapter_id: 'c', is_done: false },
  { chapter_id: 'd', is_done: false },
]

describe('targetUtils', () => {
  it('menghitung tanggal', () => {
    expect(addDays('2026-12-30', 3)).toBe('2027-01-02')
    expect(daysBetween('2026-12-10', '2026-12-20')).toBe(10)
    expect(shortDate('2027-01-02', 2026)).toBe('2 Jan 2027')
    expect(shortDate('2026-12-12', 2026)).toBe('12 Des')
  })

  it('rencana otomatis: satu bagian tiap N hari, melewati yang sudah selesai', () => {
    expect(autoPlan(chapters, { kind: 'every', days: 3, start: '2026-12-10' })).toEqual({ b: '2026-12-13', c: '2026-12-16', d: '2026-12-19' })
  })

  it('rencana otomatis: dibagi rata sampai tanggal akhir', () => {
    expect(autoPlan(chapters, { kind: 'finish_by', date: '2026-12-19', start: '2026-12-10' })).toEqual({ b: '2026-12-13', c: '2026-12-16', d: '2026-12-19' })
  })

  it('pratinjau status sebelum disimpan', () => {
    expect(previewStatus({ is_done: false, finished_on: null }, '2026-12-11', '2026-12-10')).toEqual({ status: 'due_soon', days_left: 1 })
    expect(previewStatus({ is_done: false, finished_on: null }, '2026-12-20', '2026-12-10').status).toBe('on_track')
    expect(previewStatus({ is_done: false, finished_on: null }, '2026-12-09', '2026-12-10').status).toBe('overdue')
    expect(previewStatus({ is_done: true, finished_on: '2026-12-12' }, '2026-12-11', '2026-12-10').status).toBe('done_late')
    expect(previewStatus({ is_done: false, finished_on: null }, null, '2026-12-10').status).toBe('no_target')
  })

  it('label tenggat', () => {
    expect(dueLabel({ status: 'on_track', days_left: 5, target_date: '2026-12-15', finished_on: null })).toBe('5 hari lagi')
    expect(dueLabel({ status: 'due_soon', days_left: 0, target_date: '2026-12-10', finished_on: null })).toBe('Hari ini')
    expect(dueLabel({ status: 'overdue', days_left: -2, target_date: '2026-12-08', finished_on: null })).toBe('Terlambat 2 hari')
    expect(dueLabel({ status: 'done_late', days_left: null, target_date: '2026-12-08', finished_on: '2026-12-11' })).toBe('Terlambat 3 hari')
  })

  it('menit per hari untuk menyelesaikan sisa materi', () => {
    expect(minutesPerDay(90, '2026-12-10', '2026-12-12')).toBe(30)
    expect(minutesPerDay(0, '2026-12-10', '2026-12-12')).toBeNull()
  })
})
