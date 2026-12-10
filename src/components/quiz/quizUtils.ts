/** Tipe & utilitas kuis (penyusun mentor dan pemain peserta). */

export type QuestionType = 'single' | 'multiple' | 'true_false'

export const QUESTION_TYPES: { id: QuestionType; label: string; hint: string }[] = [
  { id: 'single', label: 'Pilihan ganda', hint: 'Satu jawaban benar' },
  { id: 'multiple', label: 'Banyak jawaban', hint: 'Bisa lebih dari satu jawaban benar' },
  { id: 'true_false', label: 'Benar / Salah', hint: 'Dua pilihan: Benar atau Salah' },
]

export const MAX_OPTIONS = 6
export const OPTION_LETTERS = 'ABCDEF'

// ---------------------------------------------------------------- mentor

export interface EditorOption {
  text: string
  correct: boolean
}

export interface EditorQuestion {
  key: string
  type: QuestionType
  question: string
  explanation: string
  points: number
  options: EditorOption[]
  correct_rate?: number | null
}

export interface QuizSettings {
  passing_score: number
  max_attempts: number
  time_limit: number | null
  shuffle_questions: boolean
  show_answers: boolean
}

export interface QuizStats {
  attempts: number
  participants: number
  avg_score: number | null
  pass_rate: number | null
}

export interface QuizEditorData {
  sub_chapter: { id: string; chapter_id: string; title: string; description: string | null }
  quiz: (QuizSettings & { id: string }) | null
  questions: (Omit<EditorQuestion, 'key' | 'explanation'> & { id: string; explanation: string | null })[]
  stats: QuizStats
}

export const DEFAULT_SETTINGS: QuizSettings = {
  passing_score: 70,
  max_attempts: 3,
  time_limit: null,
  shuffle_questions: false,
  show_answers: true,
}

let seq = 0
export const newKey = () => `q${Date.now().toString(36)}${(seq++).toString(36)}`

const TRUE_FALSE: EditorOption[] = [
  { text: 'Benar', correct: true },
  { text: 'Salah', correct: false },
]

export function newQuestion(type: QuestionType = 'single'): EditorQuestion {
  return {
    key: newKey(),
    type,
    question: '',
    explanation: '',
    points: 1,
    options:
      type === 'true_false'
        ? TRUE_FALSE.map((o) => ({ ...o }))
        : Array.from({ length: 4 }, () => ({ text: '', correct: false })),
  }
}

/** Ganti jenis soal sambil mempertahankan isi yang masih masuk akal. */
export function changeType(q: EditorQuestion, type: QuestionType): EditorQuestion {
  if (type === q.type) return q
  if (type === 'true_false') return { ...q, type, options: TRUE_FALSE.map((o) => ({ ...o })) }
  let options = q.type === 'true_false' ? [...q.options, { text: '', correct: false }, { text: '', correct: false }] : q.options
  if (type === 'single') {
    const first = options.findIndex((o) => o.correct)
    options = options.map((o, i) => ({ ...o, correct: i === first }))
  }
  return { ...q, type, options }
}

export function toggleCorrect(q: EditorQuestion, index: number): EditorQuestion {
  return {
    ...q,
    options: q.options.map((o, i) =>
      q.type === 'multiple' ? (i === index ? { ...o, correct: !o.correct } : o) : { ...o, correct: i === index },
    ),
  }
}

export function moveItem<T>(list: T[], from: number, to: number): T[] {
  if (to < 0 || to >= list.length || from === to) return list
  const next = [...list]
  const [item] = next.splice(from, 1)
  next.splice(to, 0, item)
  return next
}

/** Masalah per soal yang membuat kuis belum bisa disimpan. */
export function questionIssues(q: EditorQuestion): string[] {
  const issues: string[] = []
  if (!q.question.trim()) issues.push('Pertanyaan masih kosong')
  if (q.options.length < 2) issues.push('Butuh minimal 2 pilihan')
  if (q.options.some((o) => !o.text.trim())) issues.push('Ada pilihan jawaban yang kosong')
  const correct = q.options.filter((o) => o.correct).length
  if (q.type === 'multiple' ? correct < 1 : correct !== 1) {
    issues.push(q.type === 'multiple' ? 'Tandai minimal satu jawaban benar' : 'Tandai satu jawaban benar')
  }
  return issues
}

export function quizIssues(title: string, questions: EditorQuestion[]): { title?: string; empty?: string; byKey: Record<string, string[]>; count: number } {
  const byKey: Record<string, string[]> = {}
  let count = 0
  for (const q of questions) {
    const list = questionIssues(q)
    if (list.length) {
      byKey[q.key] = list
      count += 1
    }
  }
  const out: { title?: string; empty?: string; byKey: Record<string, string[]>; count: number } = { byKey, count }
  if (!title.trim()) {
    out.title = 'Judul kuis wajib diisi'
    out.count += 1
  }
  if (questions.length === 0) {
    out.empty = 'Tambahkan minimal satu soal'
    out.count += 1
  }
  return out
}

export const totalPoints = (questions: { points?: number }[]) =>
  questions.reduce((sum, q) => sum + (Number(q.points) || 1), 0)

export function fromEditorData(data: QuizEditorData): { settings: QuizSettings; questions: EditorQuestion[] } {
  return {
    settings: data.quiz
      ? {
          passing_score: data.quiz.passing_score,
          max_attempts: data.quiz.max_attempts,
          time_limit: data.quiz.time_limit,
          shuffle_questions: data.quiz.shuffle_questions,
          show_answers: data.quiz.show_answers,
        }
      : { ...DEFAULT_SETTINGS },
    questions: data.questions.map((q) => ({
      key: newKey(),
      type: q.type,
      question: q.question,
      explanation: q.explanation ?? '',
      points: q.points || 1,
      options: q.options.map((o) => ({ text: o.text, correct: o.correct })),
      correct_rate: q.correct_rate,
    })),
  }
}

export function toPayload(title: string, description: string, settings: QuizSettings, questions: EditorQuestion[]) {
  return {
    title: title.trim(),
    description,
    ...settings,
    time_limit: settings.time_limit || null,
    questions: questions.map((q) => ({
      type: q.type,
      question: q.question.trim(),
      explanation: q.explanation.trim() || null,
      points: q.points || 1,
      options: q.options.map((o) => ({ text: o.text.trim(), correct: o.correct })),
    })),
  }
}

/** Tingkat kesulitan dari persentase jawaban benar peserta. */
export function difficultyOf(rate: number | null | undefined): { label: string; tone: 'easy' | 'medium' | 'hard' } | null {
  if (rate === null || rate === undefined) return null
  if (rate >= 80) return { label: 'Mudah', tone: 'easy' }
  if (rate >= 50) return { label: 'Sedang', tone: 'medium' }
  return { label: 'Sulit', tone: 'hard' }
}

// ---------------------------------------------------------------- peserta

export interface PlayerOption {
  id: string
  text: string
}

export interface PlayerQuestion {
  id: string
  type: QuestionType
  question: string
  points: number
  options: PlayerOption[]
}

export interface RunningAttempt {
  attempt_id: string
  started_at: string
  expires_at: string | null
  questions: PlayerQuestion[]
}

export interface QuizStatus {
  attempts_used: number
  attempts_left: number | null
  best_score: number | null
  passed: boolean
  can_start: boolean
}

export interface AttemptRow {
  id: string
  score: number
  is_passed: boolean
  correct: number
  total: number
  completed_at: string | null
  duration_seconds: number | null
}

export interface ParticipantQuiz {
  quiz: QuizSettings & {
    id: string
    sub_chapter_id: string
    title: string
    description: string | null
    question_count: number
    total_points: number
  }
  status: QuizStatus
  attempts: AttemptRow[]
  running: RunningAttempt | null
}

export interface ReviewItem {
  question_id: string
  type: QuestionType
  question: string
  options: PlayerOption[]
  selected: string[]
  correct: string[]
  is_correct: boolean
  points: number
  explanation: string | null
}

export interface SubmitResult {
  result: {
    attempt_id: string
    score: number
    is_passed: boolean
    correct: number
    total: number
    earned_points: number
    total_points: number
    late: boolean
    duration_seconds: number
    new_certificate: { id: string; certificate_number: string } | null
  }
  review: ReviewItem[] | null
  status: QuizStatus
  attempts: AttemptRow[]
}

export type Answers = Record<string, string[]>

/** Pilih/lepas jawaban: pilihan ganda & benar/salah menggantikan, banyak jawaban menambah. */
export function pickAnswer(answers: Answers, q: PlayerQuestion, optionId: string): Answers {
  const current = answers[q.id] ?? []
  const next =
    q.type === 'multiple'
      ? current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId]
      : [optionId]
  return { ...answers, [q.id]: next }
}

export const isAnswered = (answers: Answers, id: string) => (answers[id]?.length ?? 0) > 0

export const answeredCount = (answers: Answers, questions: { id: string }[]) =>
  questions.filter((q) => isAnswered(answers, q.id)).length

export function remainingSeconds(expiresAt: string | null, now: number = Date.now()): number | null {
  if (!expiresAt) return null
  return Math.max(0, Math.floor((new Date(expiresAt).getTime() - now) / 1000))
}

/** 75 → "01:15", 3700 → "1:01:40". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  const mm = String(m).padStart(2, '0')
  const ss = String(sec).padStart(2, '0')
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`
}

/** 200 → "3m 20d", 45 → "45d". */
export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return '–'
  const s = Math.max(0, Math.round(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  if (h > 0) return `${h}j ${m}m`
  if (m > 0) return sec ? `${m}m ${sec}d` : `${m}m`
  return `${sec}d`
}

export function attemptsLabel(maxAttempts: number, status: QuizStatus): string {
  if (maxAttempts === 0) return 'Tanpa batas percobaan'
  return `${status.attempts_left ?? 0} dari ${maxAttempts} kesempatan tersisa`
}
