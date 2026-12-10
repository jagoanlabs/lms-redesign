import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock,
  Flag,
  History,
  Lightbulb,
  ListChecks,
  Loader2,
  Lock,
  Play,
  RotateCcw,
  Send,
  Target,
  Timer,
  XCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { confirmDialog } from '../../../../components/ui/confirm-dialog'
import { apiErrorMessage, quizKeys, useParticipantQuiz, useStartQuiz, useSubmitQuiz } from '../../../../hooks/queries/quizzes'
import { useQueryClient } from '@tanstack/react-query'
import {
  answeredCount,
  attemptsLabel,
  formatClock,
  formatDuration,
  isAnswered,
  OPTION_LETTERS,
  pickAnswer,
  remainingSeconds,
  type Answers,
  type ParticipantQuiz,
  type ReviewItem,
  type RunningAttempt,
  type SubmitResult,
} from '../../../../components/quiz/quizUtils'

interface Props {
  subChapterId: string
  /** Dipanggil saat status lulus diketahui (dimuat atau baru lulus). */
  onPassed?: (info: { fresh: boolean; certificate?: { id: string; certificate_number: string } | null }) => void
}

const storeKey = (attemptId: string) => `quiz-answers:${attemptId}`
const readStored = (attemptId: string): { answers: Answers; flagged: string[] } => {
  try {
    const raw = localStorage.getItem(storeKey(attemptId))
    if (raw) return JSON.parse(raw)
  } catch {
    /* abaikan */
  }
  return { answers: {}, flagged: [] }
}

const dateFmt = new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })

const TYPE_HINT = {
  single: 'Pilih satu jawaban',
  multiple: 'Pilih semua jawaban yang benar',
  true_false: 'Benar atau salah?',
}

const QuizPlayer: React.FC<Props> = ({ subChapterId, onPassed }) => {
  const qc = useQueryClient()
  const info = useParticipantQuiz(subChapterId)
  const start = useStartQuiz(subChapterId)
  const submit = useSubmitQuiz(subChapterId)

  const [running, setRunning] = useState<RunningAttempt | null>(null)
  const [answers, setAnswers] = useState<Answers>({})
  const [flagged, setFlagged] = useState<string[]>([])
  const [current, setCurrent] = useState(0)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [now, setNow] = useState(() => Date.now())
  const submittingRef = useRef(false)
  const passedNotified = useRef(false)

  // Ganti materi: kembali ke awal
  useEffect(() => {
    setRunning(null)
    setResult(null)
    setAnswers({})
    setFlagged([])
    setCurrent(0)
    passedNotified.current = false
  }, [subChapterId])

  useEffect(() => {
    if (info.data?.status.passed && !passedNotified.current) {
      passedNotified.current = true
      onPassed?.({ fresh: false })
    }
  }, [info.data?.status.passed, onPassed])

  // Simpan jawaban sementara agar tidak hilang saat halaman dimuat ulang
  useEffect(() => {
    if (running) localStorage.setItem(storeKey(running.attempt_id), JSON.stringify({ answers, flagged }))
  }, [running, answers, flagged])

  const left = running ? remainingSeconds(running.expires_at, now) : null

  useEffect(() => {
    if (!running?.expires_at) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [running?.expires_at])

  const begin = async () => {
    try {
      const attempt = await start.mutateAsync()
      const stored = readStored(attempt.attempt_id)
      setAnswers(stored.answers)
      setFlagged(stored.flagged)
      setCurrent(0)
      setResult(null)
      setNow(Date.now())
      setRunning(attempt)
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Gagal memulai kuis.'))
      info.refetch()
    }
  }

  const doSubmit = useCallback(
    async (auto = false) => {
      if (!running || submittingRef.current) return
      submittingRef.current = true
      try {
        const res = await submit.mutateAsync(answers)
        localStorage.removeItem(storeKey(running.attempt_id))
        setResult(res)
        setRunning(null)
        qc.setQueryData(quizKeys.participant(subChapterId), (old: ParticipantQuiz | undefined) =>
          old ? { ...old, status: res.status, attempts: res.attempts, running: null } : old,
        )
        if (auto) toast.info('Waktu habis — jawaban Anda dikumpulkan otomatis.')
        if (res.result.is_passed) {
          passedNotified.current = true
          onPassed?.({ fresh: true, certificate: res.result.new_certificate })
        }
      } catch (err) {
        toast.error(apiErrorMessage(err, 'Gagal mengumpulkan jawaban. Periksa koneksi lalu coba lagi.'))
      } finally {
        submittingRef.current = false
      }
    },
    [running, submit, answers, qc, subChapterId, onPassed],
  )

  // Waktu habis → kumpulkan otomatis
  useEffect(() => {
    if (left === 0 && running) doSubmit(true)
  }, [left, running, doSubmit])

  const questions = useMemo(() => running?.questions ?? [], [running])
  const q = questions[current]

  const askSubmit = async () => {
    const unanswered = questions.length - answeredCount(answers, questions)
    const flaggedLeft = flagged.filter((id) => questions.some((x) => x.id === id)).length
    const notes = [
      unanswered > 0 ? `${unanswered} soal belum dijawab dan akan dihitung salah.` : null,
      flaggedLeft > 0 ? `${flaggedLeft} soal masih ditandai ragu-ragu.` : null,
    ].filter(Boolean)
    const ok = await confirmDialog({
      title: 'Kumpulkan jawaban?',
      text: notes.length ? notes.join(' ') : 'Semua soal sudah dijawab. Jawaban tidak bisa diubah setelah dikumpulkan.',
      confirmText: 'Kumpulkan',
      cancelText: 'Periksa lagi',
      variant: unanswered > 0 ? 'destructive' : 'primary',
    })
    if (ok) doSubmit(false)
  }

  // Pintasan keyboard saat mengerjakan
  useEffect(() => {
    if (!running || !q) return
    const onKey = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const key = e.key.toUpperCase()
      const idx = /^[1-6]$/.test(key) ? Number(key) - 1 : OPTION_LETTERS.indexOf(key)
      if (idx >= 0 && idx < q.options.length && key.length === 1) {
        setAnswers((a) => pickAnswer(a, q, q.options[idx].id))
      } else if (e.key === 'ArrowRight') {
        setCurrent((c) => Math.min(questions.length - 1, c + 1))
      } else if (e.key === 'ArrowLeft') {
        setCurrent((c) => Math.max(0, c - 1))
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [running, q, questions.length])

  // ------------------------------------------------------------ tampilan

  if (info.isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border border-[#DDEADD] bg-white p-10 text-sm text-[#4A5A4A]">
        <Loader2 className="h-4 w-4 animate-spin" /> Memuat kuis…
      </div>
    )
  }
  if (info.isError || !info.data) {
    return (
      <div className="flex flex-col items-center gap-2 rounded-xl border border-[#DDEADD] bg-white p-10 text-center text-sm text-[#4A5A4A]">
        <AlertTriangle className="h-6 w-6 text-amber-600" />
        <p>{apiErrorMessage(info.error, 'Kuis belum bisa dimuat.')}</p>
        <button type="button" onClick={() => info.refetch()} className="font-semibold text-[#587B18] underline">
          Coba lagi
        </button>
      </div>
    )
  }

  const { quiz, status, attempts } = info.data

  // ---------------- mengerjakan
  if (running && q) {
    const answered = answeredCount(answers, questions)
    const isFlagged = flagged.includes(q.id)
    const urgent = left !== null && left <= 60
    const isLast = current === questions.length - 1
    return (
      <div className="space-y-4">
        <div className="sticky top-0 z-10 rounded-xl border border-[#DDEADD] bg-white/95 p-3 backdrop-blur sm:p-4">
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[#4A5A4A]">
                Soal <b className="tabular-nums text-[#1A1F1A]">{current + 1}</b> dari {questions.length} · {answered} terjawab
              </p>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF3EE]" role="progressbar" aria-valuemin={0} aria-valuemax={questions.length} aria-valuenow={answered} aria-label="Soal terjawab">
                <div className="h-full rounded-full bg-[#587B18] transition-all duration-300" style={{ width: `${(answered / questions.length) * 100}%` }} />
              </div>
            </div>
            {left !== null && (
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-bold tabular-nums ${
                  urgent ? 'animate-pulse border-red-200 bg-red-50 text-red-700' : 'border-[#DDEADD] bg-[#F7FAF7] text-[#1A1F1A]'
                }`}
                aria-live={urgent ? 'polite' : 'off'}
                title="Sisa waktu"
              >
                <Timer className="h-4 w-4" /> {formatClock(left)}
                {urgent && <span className="sr-only">Waktu hampir habis</span>}
              </span>
            )}
            <button
              type="button"
              onClick={askSubmit}
              disabled={submit.isPending}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-4 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
            >
              {submit.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              Kumpulkan
            </button>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_220px]">
          <section className="rounded-xl border border-[#DDEADD] bg-white p-4 sm:p-6" aria-labelledby={`q-${q.id}`}>
            <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
              <span className="rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">{TYPE_HINT[q.type]}</span>
              <span className="text-[#4A5A4A]">{q.points} poin</span>
              <button
                type="button"
                onClick={() => setFlagged((f) => (f.includes(q.id) ? f.filter((x) => x !== q.id) : [...f, q.id]))}
                aria-pressed={isFlagged}
                className={`ml-auto inline-flex items-center gap-1 rounded-full border px-2.5 py-1 transition-colors ${
                  isFlagged ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-[#DDEADD] text-[#4A5A4A] hover:bg-[#F7FAF7]'
                }`}
              >
                <Flag className="h-3 w-3" /> {isFlagged ? 'Ditandai ragu' : 'Tandai ragu'}
              </button>
            </div>
            <h3 id={`q-${q.id}`} className="mt-3 whitespace-pre-line text-base font-semibold leading-relaxed text-[#1A1F1A] sm:text-lg">
              {q.question}
            </h3>

            <div className="mt-5 space-y-2.5" role={q.type === 'multiple' ? 'group' : 'radiogroup'} aria-labelledby={`q-${q.id}`}>
              {q.options.map((o, i) => {
                const selected = (answers[q.id] ?? []).includes(o.id)
                return (
                  <button
                    key={o.id}
                    type="button"
                    role={q.type === 'multiple' ? 'checkbox' : 'radio'}
                    aria-checked={selected}
                    onClick={() => setAnswers((a) => pickAnswer(a, q, o.id))}
                    className={`flex w-full items-center gap-3 rounded-xl border-2 px-4 py-3 text-left text-sm transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 ${
                      selected ? 'border-[#587B18] bg-[#F4F7EA] shadow-sm' : 'border-[#DDEADD] bg-white hover:border-[#587B18]/50 hover:bg-[#F7FAF7]'
                    }`}
                  >
                    <span
                      className={`flex h-7 w-7 flex-shrink-0 items-center justify-center text-xs font-bold transition-colors ${q.type === 'multiple' ? 'rounded-md' : 'rounded-full'} ${
                        selected ? 'bg-[#587B18] text-white' : 'border border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]'
                      }`}
                    >
                      {selected ? <Check className="h-4 w-4" /> : OPTION_LETTERS[i]}
                    </span>
                    <span className="min-w-0 flex-1 text-[#1A1F1A]">{o.text}</span>
                  </button>
                )
              })}
            </div>

            <div className="mt-6 flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => setCurrent((c) => Math.max(0, c - 1))}
                disabled={current === 0}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-40"
              >
                <ArrowLeft className="h-4 w-4" /> Sebelumnya
              </button>
              <p className="hidden text-[11px] text-[#4A5A4A] sm:block">Pintasan: tombol A–{OPTION_LETTERS[q.options.length - 1]} untuk memilih, ← → untuk pindah soal</p>
              {isLast ? (
                <button
                  type="button"
                  onClick={askSubmit}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-4 text-sm font-semibold text-white hover:bg-[#1A4602]"
                >
                  Selesai <Send className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setCurrent((c) => c + 1)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#1A4602] px-4 text-sm font-semibold text-white hover:bg-[#587B18]"
                >
                  Berikutnya <ArrowRight className="h-4 w-4" />
                </button>
              )}
            </div>
          </section>

          <aside className="rounded-xl border border-[#DDEADD] bg-white p-4 lg:self-start">
            <p className="mb-2 text-xs font-bold text-[#1A1F1A]">Navigasi soal</p>
            <div className="grid grid-cols-8 gap-1.5 lg:grid-cols-5">
              {questions.map((x, i) => {
                const done = isAnswered(answers, x.id)
                const flag = flagged.includes(x.id)
                return (
                  <button
                    key={x.id}
                    type="button"
                    onClick={() => setCurrent(i)}
                    aria-label={`Soal ${i + 1}${done ? ', terjawab' : ', belum dijawab'}${flag ? ', ditandai ragu' : ''}`}
                    aria-current={i === current ? 'step' : undefined}
                    className={`relative flex h-9 items-center justify-center rounded-lg text-xs font-bold tabular-nums transition-colors ${
                      done ? 'bg-[#587B18] text-white' : 'border border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A] hover:border-[#587B18]/60'
                    } ${i === current ? 'ring-2 ring-[#1A4602] ring-offset-1' : ''}`}
                  >
                    {i + 1}
                    {flag && <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-amber-500" aria-hidden="true" />}
                  </button>
                )
              })}
            </div>
            <ul className="mt-3 space-y-1 text-[11px] text-[#4A5A4A]">
              <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded bg-[#587B18]" /> Terjawab</li>
              <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded border border-[#DDEADD] bg-[#F7FAF7]" /> Belum dijawab</li>
              <li className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-full bg-amber-500" /> Ragu-ragu</li>
            </ul>
          </aside>
        </div>
      </div>
    )
  }

  // ---------------- hasil
  if (result) {
    return <ResultView result={result} passingScore={quiz.passing_score} maxAttempts={quiz.max_attempts} onRetry={begin} retrying={start.isPending} onBack={() => setResult(null)} />
  }

  // ---------------- pembuka
  const rules = [
    { icon: ListChecks, label: `${quiz.question_count} soal · ${quiz.total_points} poin` },
    { icon: Target, label: `Nilai lulus ${quiz.passing_score}` },
    { icon: Clock, label: quiz.time_limit ? `${quiz.time_limit} menit` : 'Tanpa batas waktu' },
    { icon: RotateCcw, label: attemptsLabel(quiz.max_attempts, status) },
  ]
  const resuming = Boolean(info.data.running)

  return (
    <div className="space-y-4">
      <section className="overflow-hidden rounded-xl border border-[#DDEADD] bg-white">
        <div className="bg-gradient-to-br from-[#1A4602] to-[#587B18] px-5 py-6 text-white sm:px-6">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#C9D829]">
            <ListChecks className="h-4 w-4" /> Kuis
          </p>
          <h3 className="mt-1 text-xl font-bold">{quiz.title}</h3>
          {quiz.description && <p className="mt-1 max-w-2xl whitespace-pre-line text-sm text-white/85">{quiz.description.replace(/<[^>]*>/g, ' ')}</p>}
        </div>
        <div className="space-y-5 p-5 sm:p-6">
          <ul className="grid gap-2 sm:grid-cols-2">
            {rules.map(({ icon: Icon, label }) => (
              <li key={label} className="flex items-center gap-2.5 rounded-lg bg-[#F7FAF7] px-3 py-2.5 text-sm text-[#1A1F1A]">
                <Icon className="h-4 w-4 flex-shrink-0 text-[#587B18]" /> {label}
              </li>
            ))}
          </ul>

          {status.passed ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-[#D6DFBD] bg-[#F4F7EA] px-4 py-3 text-sm text-[#1A4602]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>
                <b>Lulus</b> dengan nilai terbaik {status.best_score}. Materi ini sudah selesai
                {status.can_start ? ' — Anda tetap boleh mencoba lagi untuk latihan.' : '.'}
              </span>
            </div>
          ) : status.attempts_used > 0 ? (
            <div className="flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
              <span>
                <b>Belum lulus.</b> Nilai terbaik Anda {status.best_score}, butuh {quiz.passing_score}.
                {status.can_start ? ' Pelajari lagi materinya lalu coba kembali.' : ' Kesempatan sudah habis — hubungi mentor bila perlu.'}
              </span>
            </div>
          ) : (
            <ul className="space-y-1.5 text-sm text-[#4A5A4A]">
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" /> Kerjakan satu per satu; Anda bisa kembali ke soal sebelumnya dan menandai soal yang ragu.</li>
              {quiz.time_limit ? (
                <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" /> Waktu berjalan sejak tombol mulai ditekan; jawaban dikumpulkan otomatis saat waktu habis.</li>
              ) : null}
              <li className="flex gap-2"><Check className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" /> Lulus kuis otomatis menandai materi ini selesai.</li>
            </ul>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={begin}
              disabled={!status.can_start || start.isPending}
              className="inline-flex h-11 items-center gap-2 rounded-xl bg-[#587B18] px-6 text-sm font-bold text-white shadow-sm hover:bg-[#1A4602] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {start.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : !status.can_start ? <Lock className="h-4 w-4" /> : resuming ? <Play className="h-4 w-4" /> : status.attempts_used ? <RotateCcw className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              {!status.can_start ? 'Kesempatan habis' : resuming ? 'Lanjutkan percobaan' : status.attempts_used ? 'Coba lagi' : 'Mulai kuis'}
            </button>
            {resuming && <span className="text-xs text-[#4A5A4A]">Percobaan sebelumnya belum dikumpulkan — waktu tetap berjalan.</span>}
          </div>
        </div>
      </section>

      {attempts.length > 0 && <HistoryCard attempts={attempts} passingScore={quiz.passing_score} />}
    </div>
  )
}

/* ---------- Riwayat ---------- */

const HistoryCard: React.FC<{ attempts: SubmitResult['attempts']; passingScore: number }> = ({ attempts, passingScore }) => {
  const max = Math.max(100, ...attempts.map((a) => a.score))
  const chronological = [...attempts].reverse()
  return (
    <section className="rounded-xl border border-[#DDEADD] bg-white p-5">
      <h4 className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#1A1F1A]">
        <History className="h-4 w-4 text-[#587B18]" /> Riwayat percobaan
      </h4>
      {chronological.length > 1 && (
        <div className="relative mb-4 flex h-24 items-end gap-2 border-b border-[#DDEADD] pb-px" aria-hidden="true">
          <div className="absolute inset-x-0 border-t border-dashed border-[#4A5A4A]/40" style={{ bottom: `${(passingScore / max) * 100}%` }}>
            <span className="absolute -top-4 right-0 text-[10px] text-[#4A5A4A]">lulus {passingScore}</span>
          </div>
          {chronological.map((a, i) => (
            <div key={a.id} className="group relative flex flex-1 flex-col items-center justify-end" style={{ height: '100%' }}>
              <div className="w-full max-w-10 rounded-t bg-[#587B18]" style={{ height: `${Math.max(3, (a.score / max) * 100)}%`, opacity: a.is_passed ? 1 : 0.45 }} />
              <span className="pointer-events-none absolute -top-6 rounded bg-[#1A1F1A] px-1.5 py-0.5 text-[10px] text-white opacity-0 group-hover:opacity-100">
                #{i + 1}: {a.score}
              </span>
            </div>
          ))}
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[420px] text-left text-sm">
          <thead className="text-[11px] uppercase tracking-wide text-[#4A5A4A]">
            <tr>
              <th className="pb-2 font-semibold">#</th>
              <th className="pb-2 font-semibold">Nilai</th>
              <th className="pb-2 font-semibold">Status</th>
              <th className="pb-2 font-semibold">Benar</th>
              <th className="pb-2 font-semibold">Durasi</th>
              <th className="pb-2 font-semibold">Waktu</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EEF3EE]">
            {attempts.map((a, i) => (
              <tr key={a.id}>
                <td className="py-2 tabular-nums text-[#4A5A4A]">{attempts.length - i}</td>
                <td className="py-2 font-bold tabular-nums text-[#1A1F1A]">{a.score}</td>
                <td className="py-2">
                  {a.is_passed ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1A4602]"><CheckCircle2 className="h-3.5 w-3.5" /> Lulus</span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-700"><XCircle className="h-3.5 w-3.5" /> Belum lulus</span>
                  )}
                </td>
                <td className="py-2 tabular-nums text-[#4A5A4A]">{a.correct}/{a.total}</td>
                <td className="py-2 tabular-nums text-[#4A5A4A]">{formatDuration(a.duration_seconds)}</td>
                <td className="py-2 text-xs text-[#4A5A4A]">{a.completed_at ? dateFmt.format(new Date(a.completed_at)) : '–'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

/* ---------- Hasil ---------- */

const ScoreRing: React.FC<{ score: number; passed: boolean }> = ({ score, passed }) => {
  const r = 52
  const c = 2 * Math.PI * r
  return (
    <div className="relative h-36 w-36 flex-shrink-0">
      <svg viewBox="0 0 120 120" className="h-full w-full -rotate-90" aria-hidden="true">
        <circle cx="60" cy="60" r={r} fill="none" stroke="#EEF3EE" strokeWidth="10" />
        <circle
          cx="60"
          cy="60"
          r={r}
          fill="none"
          stroke={passed ? '#587B18' : '#D97706'}
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c * (1 - score / 100)}
          style={{ transition: 'stroke-dashoffset 900ms ease-out' }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-3xl font-bold tabular-nums text-[#1A1F1A]">{score}</span>
        <span className="text-[11px] text-[#4A5A4A]">dari 100</span>
      </div>
    </div>
  )
}

const ResultView: React.FC<{
  result: SubmitResult
  passingScore: number
  maxAttempts: number
  onRetry: () => void
  retrying: boolean
  onBack: () => void
}> = ({ result, passingScore, maxAttempts, onRetry, retrying, onBack }) => {
  const r = result.result
  const [filter, setFilter] = useState<'all' | 'wrong' | 'right'>(r.is_passed ? 'all' : 'wrong')
  const review = result.review ?? []
  const shown = review.filter((x) => (filter === 'all' ? true : filter === 'wrong' ? !x.is_correct : x.is_correct))
  const wrong = review.filter((x) => !x.is_correct).length

  return (
    <div className="space-y-4">
      <section className="rounded-xl border border-[#DDEADD] bg-white p-5 sm:p-6">
        <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center">
          <ScoreRing score={r.score} passed={r.is_passed} />
          <div className="min-w-0 flex-1 text-center sm:text-left">
            {r.is_passed ? (
              <p className="inline-flex items-center gap-1.5 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-3 py-1 text-sm font-bold text-[#1A4602]">
                <Award className="h-4 w-4" /> Lulus!
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-sm font-bold text-amber-800">
                <AlertTriangle className="h-4 w-4" /> Belum lulus
              </p>
            )}
            <h3 className="mt-2 text-lg font-bold text-[#1A1F1A]">
              {r.is_passed ? 'Kerja bagus — materi ini selesai.' : `Butuh nilai ${passingScore} untuk lulus.`}
            </h3>
            <dl className="mt-3 grid grid-cols-3 gap-2">
              <div className="rounded-lg bg-[#F7FAF7] px-3 py-2">
                <dd className="text-base font-bold tabular-nums text-[#1A1F1A]">{r.correct}/{r.total}</dd>
                <dt className="text-[11px] text-[#4A5A4A]">Jawaban benar</dt>
              </div>
              <div className="rounded-lg bg-[#F7FAF7] px-3 py-2">
                <dd className="text-base font-bold tabular-nums text-[#1A1F1A]">{r.earned_points}/{r.total_points}</dd>
                <dt className="text-[11px] text-[#4A5A4A]">Poin</dt>
              </div>
              <div className="rounded-lg bg-[#F7FAF7] px-3 py-2">
                <dd className="text-base font-bold tabular-nums text-[#1A1F1A]">{formatDuration(r.duration_seconds)}</dd>
                <dt className="text-[11px] text-[#4A5A4A]">Durasi</dt>
              </div>
            </dl>
            <p className="mt-2 text-xs text-[#4A5A4A]">
              Nilai terbaik {result.status.best_score ?? r.score} · {attemptsLabel(maxAttempts, result.status)}
              {r.late && ' · dikumpulkan setelah waktu habis'}
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-center gap-2 border-t border-[#EEF3EE] pt-4 sm:justify-start">
          {result.status.can_start && (
            <button
              type="button"
              onClick={onRetry}
              disabled={retrying}
              className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-4 text-sm font-semibold disabled:opacity-50 ${
                r.is_passed ? 'border border-[#DDEADD] bg-white text-[#4A5A4A] hover:bg-[#F7FAF7]' : 'bg-[#587B18] text-white hover:bg-[#1A4602]'
              }`}
            >
              {retrying ? <Loader2 className="h-4 w-4 animate-spin" /> : <RotateCcw className="h-4 w-4" />} Coba lagi
            </button>
          )}
          <button
            type="button"
            onClick={onBack}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-[#DDEADD] bg-white px-4 text-sm font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]"
          >
            <History className="h-4 w-4" /> Ringkasan & riwayat
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-[#DDEADD] bg-white p-5 sm:p-6">
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <h4 className="inline-flex flex-1 items-center gap-1.5 text-sm font-bold text-[#1A1F1A]">
            <Lightbulb className="h-4 w-4 text-[#587B18]" /> Pembahasan
          </h4>
          {result.review && (
            <div className="flex rounded-lg border border-[#DDEADD] bg-[#F7FAF7] p-0.5 text-xs font-semibold" role="tablist">
              {(
                [
                  ['all', `Semua (${review.length})`],
                  ['wrong', `Salah (${wrong})`],
                  ['right', `Benar (${review.length - wrong})`],
                ] as const
              ).map(([id, label]) => (
                <button
                  key={id}
                  type="button"
                  role="tab"
                  aria-selected={filter === id}
                  onClick={() => setFilter(id)}
                  className={`rounded-md px-2.5 py-1 ${filter === id ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A]'}`}
                >
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
        {!result.review ? (
          <p className="inline-flex items-center gap-2 text-sm text-[#4A5A4A]">
            <Lock className="h-4 w-4" /> Mentor tidak menampilkan kunci jawaban untuk kuis ini.
          </p>
        ) : shown.length === 0 ? (
          <p className="text-sm text-[#4A5A4A]">{filter === 'wrong' ? 'Tidak ada jawaban salah. Sempurna!' : 'Tidak ada soal di kategori ini.'}</p>
        ) : (
          <ol className="space-y-3">
            {shown.map((item) => (
              <ReviewCard key={item.question_id} item={item} number={review.indexOf(item) + 1} />
            ))}
          </ol>
        )}
      </section>
    </div>
  )
}

const ReviewCard: React.FC<{ item: ReviewItem; number: number }> = ({ item, number }) => (
  <li className={`rounded-xl border p-4 ${item.is_correct ? 'border-[#DDEADD]' : 'border-red-200 bg-red-50/30'}`}>
    <div className="flex items-start gap-2">
      {item.is_correct ? (
        <CheckCircle2 className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#587B18]" aria-label="Benar" />
      ) : (
        <XCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-red-600" aria-label="Salah" />
      )}
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold text-[#4A5A4A]">
          Soal {number} · {item.is_correct ? `+${item.points} poin` : '0 poin'}
          {item.selected.length === 0 && ' · tidak dijawab'}
        </p>
        <p className="mt-0.5 whitespace-pre-line text-sm font-semibold text-[#1A1F1A]">{item.question}</p>
        <ul className="mt-2 space-y-1.5">
          {item.options.map((o, i) => {
            const picked = item.selected.includes(o.id)
            const correct = item.correct.includes(o.id)
            return (
              <li
                key={o.id}
                className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${
                  correct ? 'border-[#587B18]/50 bg-[#F4F7EA]' : picked ? 'border-red-200 bg-red-50' : 'border-[#EEF3EE] bg-white'
                }`}
              >
                <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-[#DDEADD] bg-white text-[11px] font-bold text-[#4A5A4A]">
                  {OPTION_LETTERS[i]}
                </span>
                <span className="min-w-0 flex-1 text-[#1A1F1A]">{o.text}</span>
                {correct && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A4602]">
                    <Check className="h-3.5 w-3.5" /> Jawaban benar
                  </span>
                )}
                {picked && !correct && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700">
                    <XCircle className="h-3.5 w-3.5" /> Pilihan Anda
                  </span>
                )}
                {picked && correct && <span className="text-[11px] font-semibold text-[#1A4602]">· Pilihan Anda</span>}
              </li>
            )
          })}
        </ul>
        {item.explanation && (
          <p className="mt-2 flex gap-1.5 rounded-lg bg-[#F7FAF7] px-3 py-2 text-xs text-[#4A5A4A]">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#587B18]" /> {item.explanation}
          </p>
        )}
      </div>
    </div>
  </li>
)

export default QuizPlayer
