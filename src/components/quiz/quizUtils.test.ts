import { describe, expect, it } from 'vitest'
import {
  answeredCount,
  changeType,
  difficultyOf,
  formatClock,
  formatDuration,
  moveItem,
  newQuestion,
  pickAnswer,
  questionIssues,
  quizIssues,
  remainingSeconds,
  toggleCorrect,
  toPayload,
  DEFAULT_SETTINGS,
  type PlayerQuestion,
} from './quizUtils'

describe('penyusun kuis', () => {
  it('membuat soal baru sesuai jenis', () => {
    expect(newQuestion().options).toHaveLength(4)
    const tf = newQuestion('true_false')
    expect(tf.options.map((o) => o.text)).toEqual(['Benar', 'Salah'])
    expect(questionIssues({ ...tf, question: 'Padi butuh air?' })).toEqual([])
  })

  it('menandai jawaban benar sesuai jenis soal', () => {
    const q = { ...newQuestion(), question: 'A?', options: ['x', 'y', 'z'].map((text) => ({ text, correct: false })) }
    const single = toggleCorrect(toggleCorrect(q, 0), 2)
    expect(single.options.map((o) => o.correct)).toEqual([false, false, true])
    const multi = toggleCorrect(toggleCorrect({ ...q, type: 'multiple' }, 0), 2)
    expect(multi.options.map((o) => o.correct)).toEqual([true, false, true])
    // dari banyak jawaban ke pilihan ganda: hanya jawaban benar pertama yang dipertahankan
    expect(changeType(multi, 'single').options.map((o) => o.correct)).toEqual([true, false, false])
    expect(changeType(multi, 'true_false').options).toHaveLength(2)
  })

  it('mendeteksi soal yang belum lengkap', () => {
    const q = newQuestion()
    expect(questionIssues(q)).toEqual(['Pertanyaan masih kosong', 'Ada pilihan jawaban yang kosong', 'Tandai satu jawaban benar'])
    const issues = quizIssues('', [q])
    expect(issues.title).toBeDefined()
    expect(issues.count).toBe(2)
    expect(quizIssues('Kuis', []).empty).toBeDefined()
  })

  it('menyusun payload API dan memindah urutan', () => {
    const q = { ...newQuestion('true_false'), question: ' Benar? ', explanation: '  ' }
    const body = toPayload(' Kuis 1 ', '', { ...DEFAULT_SETTINGS, time_limit: 0 }, [q])
    expect(body.title).toBe('Kuis 1')
    expect(body.time_limit).toBeNull()
    expect(body.questions[0]).toMatchObject({ question: 'Benar?', explanation: null, type: 'true_false' })
    expect(moveItem([1, 2, 3], 0, 2)).toEqual([2, 3, 1])
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3])
  })

  it('memberi label kesulitan dari tingkat benar', () => {
    expect(difficultyOf(null)).toBeNull()
    expect(difficultyOf(90)?.label).toBe('Mudah')
    expect(difficultyOf(60)?.label).toBe('Sedang')
    expect(difficultyOf(20)?.label).toBe('Sulit')
  })
})

describe('pemain kuis', () => {
  const single: PlayerQuestion = { id: 's', type: 'single', question: '?', points: 1, options: [{ id: 'a', text: 'A' }, { id: 'b', text: 'B' }] }
  const multi: PlayerQuestion = { ...single, id: 'm', type: 'multiple' }

  it('memilih jawaban', () => {
    let answers = pickAnswer({}, single, 'a')
    answers = pickAnswer(answers, single, 'b')
    expect(answers.s).toEqual(['b'])
    answers = pickAnswer(pickAnswer(answers, multi, 'a'), multi, 'b')
    expect(answers.m).toEqual(['a', 'b'])
    answers = pickAnswer(answers, multi, 'a')
    expect(answers.m).toEqual(['b'])
    expect(answeredCount({ ...answers, m: [] }, [single, multi])).toBe(1)
  })

  it('menghitung dan memformat waktu', () => {
    const now = Date.parse('2026-12-10T10:00:00Z')
    expect(remainingSeconds('2026-12-10T10:01:15Z', now)).toBe(75)
    expect(remainingSeconds('2026-12-10T09:00:00Z', now)).toBe(0)
    expect(remainingSeconds(null, now)).toBeNull()
    expect(formatClock(75)).toBe('01:15')
    expect(formatClock(3700)).toBe('1:01:40')
    expect(formatDuration(200)).toBe('3m 20d')
    expect(formatDuration(45)).toBe('45d')
    expect(formatDuration(null)).toBe('–')
  })
})
