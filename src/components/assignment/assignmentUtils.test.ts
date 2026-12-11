import { describe, expect, it } from 'vitest'
import {
  DEFAULT_SETTINGS,
  dueInDays,
  dueInfo,
  fileProblem,
  filterSubmissions,
  formatBytes,
  fromLocalInput,
  isUrl,
  rubricTotal,
  scoreFromRubric,
  settingsIssues,
  splitEvenly,
  toLocalInput,
  toPayload,
  type SubmissionRow,
} from './assignmentUtils'

const now = Date.parse('2026-12-10T10:00:00Z')

describe('tenggat', () => {
  it('memberi label relatif', () => {
    expect(dueInfo(null, now)).toEqual({ label: 'Tanpa tenggat', tone: 'neutral' })
    expect(dueInfo('2026-12-17T10:00:00Z', now)).toMatchObject({ label: '7 hari lagi', tone: 'success' })
    expect(dueInfo('2026-12-12T10:00:00Z', now)).toMatchObject({ label: '2 hari lagi', tone: 'warning' })
    expect(dueInfo('2026-12-10T15:00:00Z', now).label).toMatch(/^5 jam lagi/)
    expect(dueInfo('2026-12-07T09:00:00Z', now)).toMatchObject({ label: 'Lewat tenggat 3 hari', tone: 'danger' })
  })

  it('mengonversi datetime-local bolak-balik', () => {
    const iso = dueInDays(3, new Date(now))
    expect(new Date(iso).getHours()).toBe(23)
    expect(fromLocalInput(toLocalInput(iso))).toBe(iso.replace(':59:00.000Z', ':59:00.000Z'))
    expect(fromLocalInput('')).toBeNull()
  })
})

describe('berkas & tautan', () => {
  it('memeriksa jenis dan ukuran berkas', () => {
    expect(fileProblem({ name: 'a.PDF', size: 1000 }, ['pdf'], 5)).toBeNull()
    expect(fileProblem({ name: 'a.exe', size: 1000 }, ['pdf'], 5)).toMatch(/tidak diterima/)
    expect(fileProblem({ name: 'a.pdf', size: 6 * 1024 * 1024 }, ['pdf'], 5)).toMatch(/melebihi/)
    expect(formatBytes(1536)).toBe('2 KB')
    expect(formatBytes(2.5 * 1024 * 1024)).toBe('2.5 MB')
    expect(isUrl('https://drive.google.com/x')).toBe(true)
    expect(isUrl('drive.google.com')).toBe(false)
  })
})

describe('pengaturan & rubrik', () => {
  it('memvalidasi pengaturan', () => {
    expect(settingsIssues('', DEFAULT_SETTINGS)).toMatchObject({ title: expect.any(String), instructions: expect.any(String) })
    const ok = { ...DEFAULT_SETTINGS, instructions: '<p>Kerjakan</p>' }
    expect(settingsIssues('Tugas', ok)).toEqual({})
    expect(settingsIssues('Tugas', { ...ok, allowed_extensions: [] }).allowed_extensions).toBeDefined()
    expect(settingsIssues('Tugas', { ...ok, rubric: [{ title: 'A', points: 40 }] }).rubric).toMatch(/40/)
  })

  it('membagi poin rubrik & menghitung nilai', () => {
    const rubric = splitEvenly([{ title: 'A', points: 0 }, { title: 'B', points: 0 }, { title: 'C', points: 0 }])
    expect(rubric.map((r) => r.points)).toEqual([34, 33, 33])
    expect(rubricTotal(rubric)).toBe(100)
    expect(scoreFromRubric(rubric, [40, 10, -5])).toBe(44)
    const body = toPayload(' T ', '', { ...DEFAULT_SETTINGS, submission_types: ['link'], rubric: [] })
    expect(body).toMatchObject({ title: 'T', allowed_extensions: [], rubric: null })
  })
})

describe('penilaian', () => {
  const row = (status: SubmissionRow['status'], name: string): SubmissionRow =>
    ({ id: name, status, participant: { id: name, name, email: `${name}@x.id` } }) as SubmissionRow

  it('menyaring kiriman', () => {
    const rows = [row('submitted', 'Budi'), row('revision', 'Siti'), row('graded', 'Andi')]
    expect(filterSubmissions(rows, 'pending').map((r) => r.id)).toEqual(['Budi'])
    expect(filterSubmissions(rows, 'all', 'sit').map((r) => r.id)).toEqual(['Siti'])
    expect(filterSubmissions(rows, 'graded')).toHaveLength(1)
  })
})
