/** Tipe & utilitas tugas (pengaturan mentor, penilaian, dan pengumpulan peserta). */

export type SubmissionType = 'file' | 'link' | 'text'
export type SubmissionStatus = 'submitted' | 'revision' | 'graded'
export type ParticipantState = 'not_submitted' | 'submitted' | 'revision' | 'passed' | 'failed'

export const SUBMISSION_TYPES: { id: SubmissionType; label: string; hint: string }[] = [
  { id: 'file', label: 'Unggah berkas', hint: 'PDF, dokumen, slide, gambar, dll.' },
  { id: 'link', label: 'Tautan', hint: 'Google Drive, GitHub, Figma, dll.' },
  { id: 'text', label: 'Jawaban teks', hint: 'Ditulis langsung di halaman' },
]

export const EXTENSION_GROUPS: { label: string; exts: string[] }[] = [
  { label: 'Dokumen', exts: ['pdf', 'doc', 'docx', 'txt'] },
  { label: 'Presentasi', exts: ['ppt', 'pptx'] },
  { label: 'Spreadsheet', exts: ['xls', 'xlsx', 'csv'] },
  { label: 'Gambar', exts: ['jpg', 'jpeg', 'png'] },
  { label: 'Kode & arsip', exts: ['zip', 'py', 'ipynb'] },
]

export const ALL_EXTENSIONS = EXTENSION_GROUPS.flatMap((g) => g.exts)

export interface RubricCriterion {
  title: string
  description?: string | null
  points: number
}

export interface AssignmentSettings {
  instructions: string
  submission_types: SubmissionType[]
  allowed_extensions: string[]
  max_file_mb: number
  due_at: string | null
  passing_score: number
  allow_resubmit: boolean
  rubric: RubricCriterion[]
}

export interface SubmissionRow {
  id: string
  attempt: number
  status: SubmissionStatus
  passed: boolean | null
  text_answer: string | null
  link_url: string | null
  file_url: string | null
  file_path: string | null
  file_name: string | null
  file_size: number | null
  score: number | null
  rubric_scores: number[] | null
  feedback: string | null
  grader_name: string | null
  submitted_at: string | null
  graded_at: string | null
  is_late: boolean
  participant?: { id: string; name: string | null; email: string | null }
}

export interface AssignmentStats {
  enrolled: number
  submitted: number
  not_submitted: number
  pending: number
  revision: number
  graded: number
  passed: number
  late: number
  avg_score: number | null
}

export interface AssignmentEditorData {
  sub_chapter: { id: string; chapter_id: string; title: string; description: string | null }
  assignment: (AssignmentSettings & { id: string }) | null
  stats: AssignmentStats
  submissions: SubmissionRow[]
}

export interface ParticipantAssignment {
  assignment: AssignmentSettings & { id: string; sub_chapter_id: string; title: string; description: string | null }
  status: { state: ParticipantState; can_submit: boolean; is_overdue: boolean; attempts: number }
  submissions: SubmissionRow[]
  edited?: boolean
}

export const DEFAULT_SETTINGS: AssignmentSettings = {
  instructions: '',
  submission_types: ['file'],
  allowed_extensions: ['pdf', 'doc', 'docx'],
  max_file_mb: 10,
  due_at: null,
  passing_score: 70,
  allow_resubmit: true,
  rubric: [],
}

// ---------------------------------------------------------------- status

export const STATE_META: Record<ParticipantState, { label: string; tone: 'neutral' | 'info' | 'warning' | 'success' | 'danger'; hint: string }> = {
  not_submitted: { label: 'Belum dikirim', tone: 'neutral', hint: 'Kerjakan tugas lalu kirim sebelum tenggat.' },
  submitted: { label: 'Menunggu penilaian', tone: 'info', hint: 'Mentor akan menilai kiriman Anda. Anda masih bisa memperbaikinya sebelum dinilai.' },
  revision: { label: 'Perlu revisi', tone: 'warning', hint: 'Baca catatan mentor, perbaiki, lalu kirim ulang.' },
  passed: { label: 'Lulus', tone: 'success', hint: 'Tugas dinilai lulus dan materi ini sudah selesai.' },
  failed: { label: 'Belum lulus', tone: 'danger', hint: 'Nilai belum mencapai batas lulus.' },
}

export const SUBMISSION_STATUS_META: Record<SubmissionStatus, { label: string; tone: 'info' | 'warning' | 'success' }> = {
  submitted: { label: 'Menunggu dinilai', tone: 'info' },
  revision: { label: 'Perlu revisi', tone: 'warning' },
  graded: { label: 'Dinilai', tone: 'success' },
}

export const TONE_CLASS = {
  neutral: 'border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]',
  info: 'border-sky-200 bg-sky-50 text-sky-800',
  warning: 'border-amber-200 bg-amber-50 text-amber-800',
  success: 'border-[#D6DFBD] bg-[#F4F7EA] text-[#1A4602]',
  danger: 'border-red-200 bg-red-50 text-red-700',
} as const

// ---------------------------------------------------------------- tenggat

const DAY = 86_400_000

/** Keterangan tenggat relatif: "3 hari lagi", "Hari ini 14.00", "Terlambat 2 hari". */
export function dueInfo(dueAt: string | null, now: number = Date.now()): { label: string; tone: 'neutral' | 'warning' | 'danger' | 'success' } {
  if (!dueAt) return { label: 'Tanpa tenggat', tone: 'neutral' }
  const due = new Date(dueAt).getTime()
  const diff = due - now
  const time = new Date(dueAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })
  if (diff < 0) {
    const days = Math.floor(-diff / DAY)
    return { label: days >= 1 ? `Lewat tenggat ${days} hari` : 'Lewat tenggat', tone: 'danger' }
  }
  if (diff < DAY) {
    const hours = Math.floor(diff / 3_600_000)
    return { label: hours >= 1 ? `${hours} jam lagi (${time})` : `Kurang dari 1 jam (${time})`, tone: 'danger' }
  }
  const days = Math.floor(diff / DAY)
  return { label: `${days} hari lagi`, tone: days <= 3 ? 'warning' : 'success' }
}

export function formatDateTime(iso: string | null | undefined): string {
  if (!iso) return '–'
  return new Date(iso).toLocaleString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** ISO → nilai input datetime-local (waktu lokal). */
export function toLocalInput(iso: string | null): string {
  if (!iso) return ''
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

/** Nilai datetime-local → ISO; kosong → null. */
export function fromLocalInput(value: string): string | null {
  if (!value) return null
  const d = new Date(value)
  return Number.isNaN(d.getTime()) ? null : d.toISOString()
}

/** Tenggat N hari dari sekarang pukul 23.59 waktu lokal. */
export function dueInDays(days: number, now: Date = new Date()): string {
  const d = new Date(now)
  d.setDate(d.getDate() + days)
  d.setHours(23, 59, 0, 0)
  return d.toISOString()
}

// ---------------------------------------------------------------- berkas

export function formatBytes(bytes: number | null | undefined): string {
  if (!bytes && bytes !== 0) return ''
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export const extOf = (name: string) => (name.includes('.') ? name.split('.').pop()!.toLowerCase() : '')

/** Galat berkas sebelum diunggah; null bila aman. */
export function fileProblem(file: { name: string; size: number }, allowed: string[], maxMb: number): string | null {
  const ext = extOf(file.name)
  if (allowed.length && !allowed.includes(ext)) return `Jenis berkas .${ext || '?'} tidak diterima. Gunakan: ${allowed.join(', ')}.`
  if (file.size > maxMb * 1024 * 1024) return `Ukuran berkas ${formatBytes(file.size)} melebihi batas ${maxMb} MB.`
  return null
}

export const isUrl = (value: string) => /^https?:\/\/[^\s.]+\.[^\s]+$/i.test(value.trim())

export const stripHtml = (html: string | null | undefined) =>
  String(html ?? '').replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim()

// ---------------------------------------------------------------- pengaturan

export const rubricTotal = (rubric: RubricCriterion[]) => rubric.reduce((s, r) => s + (Number(r.points) || 0), 0)

/** Bagi 100 poin rata ke semua kriteria (sisa ke kriteria pertama). */
export function splitEvenly(rubric: RubricCriterion[]): RubricCriterion[] {
  if (!rubric.length) return rubric
  const base = Math.floor(100 / rubric.length)
  const rest = 100 - base * rubric.length
  return rubric.map((r, i) => ({ ...r, points: base + (i === 0 ? rest : 0) }))
}

export function settingsIssues(title: string, s: AssignmentSettings): Record<string, string> {
  const issues: Record<string, string> = {}
  if (!title.trim()) issues.title = 'Judul tugas wajib diisi'
  if (!stripHtml(s.instructions)) issues.instructions = 'Tuliskan instruksi tugas'
  if (s.submission_types.length === 0) issues.submission_types = 'Pilih minimal satu cara pengumpulan'
  if (s.submission_types.includes('file') && s.allowed_extensions.length === 0) issues.allowed_extensions = 'Pilih minimal satu jenis berkas'
  if (s.rubric.length) {
    if (s.rubric.some((r) => !r.title.trim())) issues.rubric = 'Nama kriteria rubrik belum lengkap'
    else if (rubricTotal(s.rubric) !== 100) issues.rubric = `Total poin rubrik harus 100 (sekarang ${rubricTotal(s.rubric)})`
  }
  return issues
}

export function toPayload(title: string, description: string, s: AssignmentSettings) {
  return {
    title: title.trim(),
    description,
    instructions: s.instructions,
    submission_types: s.submission_types,
    allowed_extensions: s.submission_types.includes('file') ? s.allowed_extensions : [],
    max_file_mb: s.max_file_mb,
    due_at: s.due_at,
    passing_score: s.passing_score,
    allow_resubmit: s.allow_resubmit,
    rubric: s.rubric.length ? s.rubric.map((r) => ({ title: r.title.trim(), description: r.description || null, points: Number(r.points) || 0 })) : null,
  }
}

// ---------------------------------------------------------------- penilaian

export type ReviewFilter = 'pending' | 'revision' | 'graded' | 'all'

export function filterSubmissions(rows: SubmissionRow[], filter: ReviewFilter, query = ''): SubmissionRow[] {
  const q = query.trim().toLowerCase()
  return rows.filter((r) => {
    if (filter === 'pending' && r.status !== 'submitted') return false
    if (filter === 'revision' && r.status !== 'revision') return false
    if (filter === 'graded' && r.status !== 'graded') return false
    if (!q) return true
    return `${r.participant?.name ?? ''} ${r.participant?.email ?? ''}`.toLowerCase().includes(q)
  })
}

/** Nilai total dari skor rubrik, tiap kriteria dibatasi poin maksimumnya. */
export function scoreFromRubric(rubric: RubricCriterion[], scores: number[]): number {
  return rubric.reduce((sum, r, i) => sum + Math.min(r.points, Math.max(0, Number(scores[i]) || 0)), 0)
}

export const FEEDBACK_TEMPLATES = [
  'Kerja bagus! Analisis Anda jelas dan runtut.',
  'Sudah baik, tambahkan data/contoh pendukung.',
  'Perhatikan kembali instruksi tugas.',
  'Rapikan format dan struktur laporan.',
]
