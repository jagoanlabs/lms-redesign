import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  History,
  Inbox,
  Loader2,
  MessageSquareWarning,
  Search,
  Send,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { apiErrorMessage } from '../../../../../hooks/queries/quizzes'
import { useAssignmentEditor, useGradeSubmission, useSubmissionHistory } from '../../../../../hooks/queries/assignments'
import SubmissionContent from '../../../../../components/assignment/SubmissionContent'
import {
  FEEDBACK_TEMPLATES,
  filterSubmissions,
  formatDateTime,
  scoreFromRubric,
  SUBMISSION_STATUS_META,
  TONE_CLASS,
  type ReviewFilter,
  type SubmissionRow,
} from '../../../../../components/assignment/assignmentUtils'

interface Props {
  open: boolean
  subChapterId: string | number | null
  onClose: () => void
}

const initials = (name?: string | null) =>
  (name ?? '?')
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('')

const StatusBadge: React.FC<{ row: SubmissionRow }> = ({ row }) => {
  const meta = SUBMISSION_STATUS_META[row.status]
  if (row.status === 'graded') {
    return row.passed ? (
      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS.success}`}>
        <CheckCircle2 className="h-3 w-3" /> Lulus · {row.score}
      </span>
    ) : (
      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS.danger}`}>
        <XCircle className="h-3 w-3" /> Belum lulus · {row.score}
      </span>
    )
  }
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS[meta.tone]}`}>
      {row.status === 'submitted' ? <Clock className="h-3 w-3" /> : <MessageSquareWarning className="h-3 w-3" />} {meta.label}
    </span>
  )
}

const AssignmentReview: React.FC<Props> = ({ open, subChapterId, onClose }) => {
  const id = subChapterId ? String(subChapterId) : ''
  const editor = useAssignmentEditor(id || null, open)
  const grade = useGradeSubmission(id)
  const [filter, setFilter] = useState<ReviewFilter>('pending')
  const [query, setQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [initialized, setInitialized] = useState(false)

  const rows = useMemo(() => editor.data?.submissions ?? [], [editor.data])
  const assignment = editor.data?.assignment
  const shown = filterSubmissions(rows, filter, query)
  const selected = rows.find((r) => r.id === selectedId) ?? null

  // Buka pertama kali: tab "Menunggu" bila ada, pilih kiriman pertama
  useEffect(() => {
    if (!open) {
      setInitialized(false)
      setSelectedId(null)
      return
    }
    if (initialized || !editor.data) return
    const hasPending = rows.some((r) => r.status === 'submitted')
    setFilter(hasPending ? 'pending' : 'all')
    if (window.innerWidth >= 1024) setSelectedId((hasPending ? rows.find((r) => r.status === 'submitted') : rows[0])?.id ?? null)
    setInitialized(true)
  }, [open, initialized, editor.data, rows])

  if (!open) return null

  const stats = editor.data?.stats
  const tabs: { id: ReviewFilter; label: string; count: number }[] = [
    { id: 'pending', label: 'Menunggu', count: stats?.pending ?? 0 },
    { id: 'revision', label: 'Revisi', count: stats?.revision ?? 0 },
    { id: 'graded', label: 'Dinilai', count: stats?.graded ?? 0 },
    { id: 'all', label: 'Semua', count: rows.length },
  ]

  const afterGrade = (gradedId: string) => {
    const next = rows.find((r) => r.status === 'submitted' && r.id !== gradedId)
    if (next) setSelectedId(next.id)
    else setFilter('all')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/30 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-labelledby="assignment-review-title">
      <div className="flex w-full max-w-6xl flex-col overflow-hidden bg-[#F7FAF7] shadow-xl sm:rounded-2xl">
        <header className="flex flex-wrap items-center gap-3 border-b border-[#DDEADD] bg-white px-4 py-3 sm:px-6">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]" aria-hidden="true">
            <ClipboardCheck className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="assignment-review-title" className="truncate text-base font-bold text-[#1A1F1A]">
              Penilaian: {editor.data?.sub_chapter.title ?? 'Tugas'}
            </h2>
            {stats && (
              <p className="text-xs text-[#4A5A4A]">
                {stats.submitted}/{stats.enrolled} peserta mengirim · {stats.pending} menunggu · lulus {stats.passed}
                {stats.avg_score !== null ? ` · rata-rata ${stats.avg_score}` : ''}
                {stats.late ? ` · ${stats.late} terlambat` : ''}
              </p>
            )}
          </div>
          <button type="button" onClick={onClose} aria-label="Tutup" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0]">
            <X className="h-5 w-5" />
          </button>
        </header>

        {stats && stats.enrolled > 0 && (
          <div className="border-b border-[#DDEADD] bg-white px-4 pb-3 sm:px-6" aria-label="Progres pengumpulan">
            <div className="flex h-2 overflow-hidden rounded-full bg-[#EEF3EE]">
              <div className="bg-[#587B18]" style={{ width: `${(stats.graded / stats.enrolled) * 100}%` }} title={`${stats.graded} dinilai`} />
              <div className="bg-[#C9D829]" style={{ width: `${((stats.pending + stats.revision) / stats.enrolled) * 100}%` }} title={`${stats.pending + stats.revision} menunggu/revisi`} />
            </div>
            <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-[#4A5A4A]">
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#587B18]" /> Dinilai {stats.graded}</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#C9D829]" /> Menunggu/revisi {stats.pending + stats.revision}</span>
              <span className="inline-flex items-center gap-1"><span className="h-2 w-2 rounded-full bg-[#EEF3EE] ring-1 ring-[#DDEADD]" /> Belum mengirim {stats.not_submitted}</span>
            </div>
          </div>
        )}

        {editor.isLoading ? (
          <div className="flex flex-1 items-center justify-center gap-2 text-sm text-[#4A5A4A]">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat kiriman…
          </div>
        ) : rows.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-2 p-8 text-center">
            <Inbox className="h-10 w-10 text-[#587B18]" />
            <p className="text-sm font-semibold text-[#1A1F1A]">Belum ada kiriman</p>
            <p className="max-w-sm text-xs text-[#4A5A4A]">Anda akan mendapat notifikasi saat peserta mengirim tugas ini.</p>
          </div>
        ) : (
          <div className="grid min-h-0 flex-1 lg:grid-cols-[320px_minmax(0,1fr)]">
            {/* Daftar kiriman */}
            <aside className={`flex min-h-0 flex-col border-r border-[#DDEADD] bg-white ${selected ? 'hidden lg:flex' : 'flex'}`}>
              <div className="space-y-2 border-b border-[#DDEADD] p-3">
                <div className="grid grid-cols-4 gap-1 rounded-lg bg-[#F7FAF7] p-0.5" role="tablist">
                  {tabs.map((t) => (
                    <button
                      key={t.id}
                      type="button"
                      role="tab"
                      aria-selected={filter === t.id}
                      onClick={() => setFilter(t.id)}
                      className={`whitespace-nowrap rounded-md px-0.5 py-1.5 text-[11px] font-semibold ${filter === t.id ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A]'}`}
                    >
                      {t.label} <span className="tabular-nums opacity-70">{t.count}</span>
                    </button>
                  ))}
                </div>
                <label className="relative block">
                  <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4A5A4A]" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari peserta…"
                    className="h-8 w-full rounded-lg border border-[#DDEADD] pl-8 pr-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                  />
                </label>
              </div>
              <ul className="min-h-0 flex-1 divide-y divide-[#EEF3EE] overflow-y-auto">
                {shown.length === 0 && <li className="p-4 text-center text-xs text-[#4A5A4A]">Tidak ada kiriman di kategori ini.</li>}
                {shown.map((r) => (
                  <li key={r.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(r.id)}
                      aria-current={r.id === selectedId}
                      className={`flex w-full items-start gap-2.5 px-3 py-2.5 text-left transition-colors ${r.id === selectedId ? 'bg-[#F0F7E0]' : 'hover:bg-[#F7FAF7]'}`}
                    >
                      <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-[#1A4602] text-[11px] font-bold text-white">{initials(r.participant?.name)}</span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-[#1A1F1A]">{r.participant?.name ?? 'Peserta'}</span>
                        <span className="block text-[11px] text-[#4A5A4A]">
                          Kiriman #{r.attempt} · {formatDateTime(r.submitted_at)}
                          {r.is_late && <span className="ml-1 font-semibold text-red-700">· terlambat</span>}
                        </span>
                        <span className="mt-1 block">
                          <StatusBadge row={r} />
                        </span>
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </aside>

            {/* Detail & penilaian */}
            <section className={`min-h-0 overflow-y-auto ${selected ? 'block' : 'hidden lg:block'}`}>
              {selected && assignment ? (
                <GradePanel
                  key={selected.id}
                  row={selected}
                  subChapterId={id}
                  rubric={assignment.rubric ?? []}
                  passingScore={assignment.passing_score}
                  pending={grade.isPending}
                  onBack={() => setSelectedId(null)}
                  onGrade={async (body) => {
                    try {
                      await grade.mutateAsync({ submissionId: selected.id, ...body })
                      toast.success(body.status === 'revision' ? 'Permintaan revisi terkirim ke peserta.' : 'Nilai tersimpan dan dikirim ke peserta.')
                      afterGrade(selected.id)
                    } catch (err) {
                      toast.error(apiErrorMessage(err, 'Gagal menyimpan penilaian.'))
                    }
                  }}
                />
              ) : (
                <div className="flex h-full items-center justify-center p-8 text-sm text-[#4A5A4A]">Pilih kiriman di samping untuk mulai menilai.</div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- Panel penilaian ---------- */

interface GradeBody {
  status: 'graded' | 'revision'
  score?: number | null
  rubric_scores?: number[] | null
  feedback?: string | null
}

const GradePanel: React.FC<{
  row: SubmissionRow
  subChapterId: string
  rubric: { title: string; description?: string | null; points: number }[]
  passingScore: number
  pending: boolean
  onBack: () => void
  onGrade: (body: GradeBody) => void
}> = ({ row, subChapterId, rubric, passingScore, pending, onBack, onGrade }) => {
  const useRubric = rubric.length > 0
  const [scores, setScores] = useState<number[]>(() => rubric.map((_, i) => row.rubric_scores?.[i] ?? 0))
  const [score, setScore] = useState<number>(row.score ?? passingScore)
  const [feedback, setFeedback] = useState(row.feedback ?? '')
  const [showHistory, setShowHistory] = useState(false)
  const [touched, setTouched] = useState(false)
  const history = useSubmissionHistory(subChapterId, showHistory ? row.participant?.id : null)

  const total = useRubric ? scoreFromRubric(rubric, scores) : score
  const passed = total >= passingScore

  return (
    <div className="space-y-4 p-4 sm:p-6">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={onBack} className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#DDEADD] bg-white px-2.5 text-xs font-semibold text-[#4A5A4A] lg:hidden">
          <ArrowLeft className="h-3.5 w-3.5" /> Daftar
        </button>
        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-[#1A4602] text-xs font-bold text-white">{initials(row.participant?.name)}</span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-bold text-[#1A1F1A]">{row.participant?.name}</p>
          <p className="truncate text-[11px] text-[#4A5A4A]">{row.participant?.email}</p>
        </div>
        <StatusBadge row={row} />
      </div>

      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4A5A4A]">
        <span>Kiriman #{row.attempt}</span>
        <span>Dikirim {formatDateTime(row.submitted_at)}</span>
        {row.is_late && (
          <span className="inline-flex items-center gap-1 font-semibold text-red-700">
            <AlertTriangle className="h-3.5 w-3.5" /> Terlambat
          </span>
        )}
        {row.attempt > 1 && (
          <button type="button" onClick={() => setShowHistory((v) => !v)} className="inline-flex items-center gap-1 font-semibold text-[#587B18] hover:text-[#1A4602]">
            <History className="h-3.5 w-3.5" /> {showHistory ? 'Sembunyikan' : 'Lihat'} kiriman sebelumnya
          </button>
        )}
      </div>

      <SubmissionContent row={row} />

      {showHistory && (
        <div className="space-y-2 rounded-xl border border-dashed border-[#D6DFBD] bg-white p-3">
          {history.isLoading && <p className="text-xs text-[#4A5A4A]">Memuat riwayat…</p>}
          {history.data
            ?.filter((h) => h.id !== row.id)
            .map((h) => (
              <details key={h.id} className="rounded-lg border border-[#EEF3EE] p-2.5">
                <summary className="flex cursor-pointer flex-wrap items-center gap-2 text-xs font-semibold text-[#1A1F1A]">
                  Kiriman #{h.attempt} · {formatDateTime(h.submitted_at)} <StatusBadge row={h} />
                </summary>
                <div className="mt-2 space-y-2">
                  <SubmissionContent row={h} allowPreview={false} />
                  {h.feedback && <p className="rounded-lg bg-[#F7FAF7] p-2 text-xs text-[#4A5A4A]">Catatan: {h.feedback}</p>}
                </div>
              </details>
            ))}
        </div>
      )}

      {/* Penilaian */}
      <div className="space-y-4 rounded-xl border border-[#DDEADD] bg-white p-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-sm font-bold text-[#1A1F1A]">Penilaian</h3>
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-bold tabular-nums ${passed ? TONE_CLASS.success : TONE_CLASS.danger}`}
            aria-live="polite"
          >
            {passed ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
            {total} · {passed ? 'Lulus' : `Belum lulus (butuh ${passingScore})`}
          </span>
        </div>

        {useRubric ? (
          <ul className="space-y-3">
            {rubric.map((c, i) => (
              <li key={i}>
                <div className="mb-1 flex items-baseline justify-between gap-2">
                  <span className="min-w-0 text-xs font-semibold text-[#1A1F1A]">
                    {c.title}
                    {c.description && <span className="block font-normal text-[#4A5A4A]">{c.description}</span>}
                  </span>
                  <span className="flex flex-shrink-0 items-center gap-1 text-xs text-[#4A5A4A]">
                    <input
                      type="number"
                      min={0}
                      max={c.points}
                      value={scores[i] ?? 0}
                      onChange={(e) => {
                        setTouched(true)
                        setScores((prev) => prev.map((v, j) => (j === i ? Math.min(c.points, Math.max(0, Number(e.target.value) || 0)) : v)))
                      }}
                      className="h-8 w-14 rounded-lg border border-[#DDEADD] px-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                      aria-label={`Nilai ${c.title}`}
                    />
                    / {c.points}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={c.points}
                  value={scores[i] ?? 0}
                  onChange={(e) => {
                    setTouched(true)
                    setScores((prev) => prev.map((v, j) => (j === i ? Number(e.target.value) : v)))
                  }}
                  className="w-full accent-[#587B18]"
                  aria-hidden="true"
                  tabIndex={-1}
                />
              </li>
            ))}
          </ul>
        ) : (
          <div>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={score}
                onChange={(e) => {
                  setTouched(true)
                  setScore(Number(e.target.value))
                }}
                className="flex-1 accent-[#587B18]"
                aria-hidden="true"
                tabIndex={-1}
              />
              <input
                type="number"
                min={0}
                max={100}
                value={score}
                onChange={(e) => {
                  setTouched(true)
                  setScore(Math.min(100, Math.max(0, Number(e.target.value) || 0)))
                }}
                className="h-9 w-20 rounded-lg border border-[#DDEADD] px-2 text-sm font-bold tabular-nums focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                aria-label="Nilai (0–100)"
              />
            </div>
          </div>
        )}

        <div>
          <label htmlFor="grade-feedback" className="mb-1 block text-xs font-semibold text-[#4A5A4A]">
            Catatan untuk peserta
          </label>
          <div className="mb-2 flex flex-wrap gap-1.5">
            {FEEDBACK_TEMPLATES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setFeedback((f) => (f.trim() ? `${f.trim()} ${t}` : t))}
                className="rounded-full border border-[#DDEADD] bg-[#F7FAF7] px-2.5 py-1 text-[11px] text-[#4A5A4A] hover:border-[#587B18]/50 hover:text-[#1A4602]"
              >
                + {t}
              </button>
            ))}
          </div>
          <textarea
            id="grade-feedback"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-[#DDEADD] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
            placeholder="Apa yang sudah baik dan apa yang bisa ditingkatkan…"
          />
        </div>

          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              disabled={pending}
              onClick={() => {
                if (!feedback.trim()) {
                  toast.error('Tuliskan catatan apa yang perlu direvisi.')
                  document.getElementById('grade-feedback')?.focus()
                  return
                }
                onGrade({ status: 'revision', feedback })
              }}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-amber-300 bg-amber-50 px-4 text-sm font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
            >
              <MessageSquareWarning className="h-4 w-4" /> Minta revisi
            </button>
            <button
              type="button"
              disabled={pending || (useRubric && !touched && row.status !== 'graded')}
              title={useRubric && !touched && row.status !== 'graded' ? 'Isi nilai tiap kriteria terlebih dahulu' : undefined}
              onClick={() => onGrade({ status: 'graded', score: total, rubric_scores: useRubric ? scores : null, feedback: feedback || null })}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-4 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
            >
              {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
              {row.status === 'graded' ? 'Perbarui nilai' : 'Simpan nilai'}
            </button>
          </div>
      </div>
    </div>
  )
}

export default AssignmentReview
