import React, { useEffect, useRef, useState } from 'react'
import {
  AlertTriangle,
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  FileUp,
  History,
  Link2,
  Loader2,
  MessageSquareQuote,
  PencilLine,
  RotateCcw,
  Scale,
  Send,
  Target,
  Trash2,
  Type,
  UploadCloud,
  XCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { confirmDialog } from '../../../../components/ui/confirm-dialog'
import { apiErrorMessage } from '../../../../hooks/queries/quizzes'
import { useParticipantAssignment, useSubmitAssignment } from '../../../../hooks/queries/assignments'
import { sanitizeHtml } from '../../../../utils/sanitizeHtml'
import SubmissionContent from '../../../../components/assignment/SubmissionContent'
import {
  dueInfo,
  fileProblem,
  formatBytes,
  formatDateTime,
  isUrl,
  STATE_META,
  stripHtml,
  SUBMISSION_STATUS_META,
  TONE_CLASS,
  type ParticipantAssignment,
  type SubmissionRow,
  type SubmissionType,
} from '../../../../components/assignment/assignmentUtils'

interface Props {
  subChapterId: string
  /** Dipanggil saat tugas berstatus lulus (materi selesai). */
  onPassed?: (info: { fresh: boolean; certificate?: { id: string; certificate_number: string } | null }) => void
}

const TAB_META: Record<SubmissionType, { label: string; icon: React.ElementType }> = {
  file: { label: 'Berkas', icon: FileUp },
  link: { label: 'Tautan', icon: Link2 },
  text: { label: 'Teks', icon: Type },
}

const STEPS = ['Dikerjakan', 'Dikirim', 'Dinilai'] as const

function stepIndex(state: ParticipantAssignment['status']['state']): number {
  if (state === 'not_submitted') return 0
  if (state === 'submitted') return 1
  return 2
}

const AssignmentPlayer: React.FC<Props> = ({ subChapterId, onPassed }) => {
  const { data, isLoading, isError, refetch } = useParticipantAssignment(subChapterId)
  const passedReported = useRef(false)

  useEffect(() => {
    passedReported.current = false
  }, [subChapterId])

  useEffect(() => {
    if (data?.status.state === 'passed' && !passedReported.current) {
      passedReported.current = true
      onPassed?.({ fresh: false })
    }
  }, [data?.status.state, onPassed])

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 rounded-xl border border-[#DDEADD] bg-white p-6 text-sm text-[#4A5A4A]">
        <Loader2 className="h-4 w-4 animate-spin" /> Memuat tugas…
      </div>
    )
  }
  if (isError || !data) {
    return (
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700">
        <AlertTriangle className="h-4 w-4" /> Tugas belum bisa dimuat.
        <button type="button" onClick={() => refetch()} className="font-semibold underline">
          Coba lagi
        </button>
      </div>
    )
  }

  return <AssignmentView key={subChapterId} data={data} subChapterId={subChapterId} />
}

/* ---------------------------------------------------------------- tampilan */

const AssignmentView: React.FC<{ data: ParticipantAssignment; subChapterId: string }> = ({ data, subChapterId }) => {
  const { assignment: a, status, submissions } = data
  const latest = submissions[0] ?? null
  const meta = STATE_META[status.state]
  const due = dueInfo(a.due_at)
  const [editing, setEditing] = useState(false)
  const [showHistory, setShowHistory] = useState(false)
  const showForm = status.can_submit && (status.state !== 'submitted' || editing)
  const step = stepIndex(status.state)

  return (
    <div className="space-y-4">
      {/* Kepala tugas */}
      <section className="overflow-hidden rounded-xl border border-[#DDEADD] bg-white">
        <div className="flex flex-wrap items-start gap-3 border-b border-[#DDEADD] bg-gradient-to-r from-[#F4F7EA] to-white p-4 sm:p-5">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-[#587B18] text-white" aria-hidden="true">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-[#587B18]">Tugas</p>
            <h2 className="text-lg font-bold text-[#1A1F1A]">{a.title}</h2>
            {a.description && <p className="mt-0.5 text-sm text-[#4A5A4A]">{stripHtml(a.description)}</p>}
          </div>
          <span className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold ${TONE_CLASS[meta.tone]}`}>
            {status.state === 'passed' ? <CheckCircle2 className="h-3.5 w-3.5" /> : status.state === 'failed' ? <XCircle className="h-3.5 w-3.5" /> : null}
            {meta.label}
          </span>
        </div>

        <div className="grid gap-3 p-4 sm:grid-cols-3 sm:p-5">
          <div className="flex items-start gap-2.5">
            <CalendarClock className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
            <div className="min-w-0">
              <p className="text-[11px] text-[#4A5A4A]">Tenggat</p>
              <p className="text-sm font-semibold text-[#1A1F1A]">{a.due_at ? formatDateTime(a.due_at) : 'Tanpa tenggat'}</p>
              {a.due_at && !['passed', 'failed'].includes(status.state) && (
                <span className={`mt-1 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS[due.tone]}`}>{due.label}</span>
              )}
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <Target className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
            <div>
              <p className="text-[11px] text-[#4A5A4A]">Nilai lulus</p>
              <p className="text-sm font-semibold text-[#1A1F1A]">≥ {a.passing_score} dari 100</p>
            </div>
          </div>
          <div className="flex items-start gap-2.5">
            <UploadCloud className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
            <div className="min-w-0">
              <p className="text-[11px] text-[#4A5A4A]">Cara kirim</p>
              <p className="text-sm font-semibold text-[#1A1F1A]">{a.submission_types.map((t) => TAB_META[t].label).join(' / ')}</p>
              {a.submission_types.includes('file') && (
                <p className="text-[11px] text-[#4A5A4A]">
                  {a.allowed_extensions.map((e) => `.${e}`).join(' ')} · maks {a.max_file_mb} MB
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Linimasa status */}
        <ol className="flex items-center gap-2 border-t border-[#DDEADD] px-4 py-3 sm:px-5" aria-label="Tahap tugas">
          {STEPS.map((label, i) => {
            const done = i < step || (i === 2 && ['passed', 'failed'].includes(status.state))
            const current = i === step && !done
            return (
              <li key={label} className="flex flex-1 items-center gap-2" aria-current={current ? 'step' : undefined}>
                <span
                  className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${
                    done ? 'bg-[#587B18] text-white' : current ? 'bg-[#C9D829] text-[#1A1F1A]' : 'bg-[#EEF3EE] text-[#4A5A4A]'
                  }`}
                >
                  {done ? '✓' : i + 1}
                </span>
                <span className={`text-xs ${done || current ? 'font-semibold text-[#1A1F1A]' : 'text-[#4A5A4A]'}`}>
                  {i === 2 && status.state === 'revision' ? 'Revisi' : label}
                </span>
                {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 rounded ${i < step ? 'bg-[#587B18]' : 'bg-[#EEF3EE]'}`} />}
              </li>
            )
          })}
        </ol>
        <p className="border-t border-[#DDEADD] bg-[#F7FAF7] px-4 py-2.5 text-xs text-[#4A5A4A] sm:px-5">{meta.hint}</p>
      </section>

      {/* Hasil penilaian / catatan mentor */}
      {latest && (latest.status === 'graded' || latest.status === 'revision') && <FeedbackCard row={latest} rubric={a.rubric} passingScore={a.passing_score} />}

      {/* Instruksi + rubrik */}
      <section className="space-y-4 rounded-xl border border-[#DDEADD] bg-white p-4 sm:p-5">
        <h3 className="text-sm font-bold text-[#1A1F1A]">Instruksi</h3>
        <div className="prose prose-sm max-w-none text-[#1A1F1A]" dangerouslySetInnerHTML={{ __html: sanitizeHtml(a.instructions) }} />
        {a.rubric.length > 0 && (
          <div>
            <h4 className="mb-2 inline-flex items-center gap-1.5 text-sm font-bold text-[#1A1F1A]">
              <Scale className="h-4 w-4 text-[#587B18]" /> Rubrik penilaian
            </h4>
            <ul className="divide-y divide-[#EEF3EE] rounded-lg border border-[#DDEADD]">
              {a.rubric.map((r, i) => (
                <li key={i} className="flex items-start gap-3 px-3 py-2.5">
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-semibold text-[#1A1F1A]">{r.title}</span>
                    {r.description && <span className="block text-xs text-[#4A5A4A]">{r.description}</span>}
                  </span>
                  <span className="flex-shrink-0 rounded-md bg-[#F0F7E0] px-2 py-0.5 text-xs font-bold tabular-nums text-[#1A4602]">{r.points} poin</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Kiriman terkini (menunggu dinilai) */}
      {latest && status.state === 'submitted' && !editing && (
        <section className="space-y-3 rounded-xl border border-sky-200 bg-white p-4 sm:p-5">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="flex-1 text-sm font-bold text-[#1A1F1A]">Kiriman Anda</h3>
            <span className="text-xs text-[#4A5A4A]">
              #{latest.attempt} · {formatDateTime(latest.submitted_at)}
              {latest.is_late && <span className="ml-1 font-semibold text-red-700">· terlambat</span>}
            </span>
          </div>
          <SubmissionContent row={latest} />
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-sky-50 px-3 py-2 text-xs text-sky-900">
            <span>Menunggu penilaian mentor. Anda akan mendapat notifikasi saat dinilai.</span>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex h-8 items-center gap-1 rounded-lg border border-sky-300 bg-white px-3 font-semibold text-sky-900 hover:bg-sky-100"
            >
              <PencilLine className="h-3.5 w-3.5" /> Perbarui kiriman
            </button>
          </div>
        </section>
      )}

      {showForm && (
        <SubmitForm
          data={data}
          subChapterId={subChapterId}
          editingRow={status.state === 'submitted' ? latest : null}
          onCancel={status.state === 'submitted' ? () => setEditing(false) : undefined}
          onDone={() => setEditing(false)}
        />
      )}

      {!status.can_submit && status.state === 'failed' && (
        <p className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">Tugas ini tidak menerima kiriman ulang. Hubungi mentor bila ada pertanyaan.</p>
      )}

      {/* Riwayat */}
      {submissions.length > 1 && (
        <section className="rounded-xl border border-[#DDEADD] bg-white p-4 sm:p-5">
          <button type="button" onClick={() => setShowHistory((v) => !v)} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1A1F1A]" aria-expanded={showHistory}>
            <History className="h-4 w-4 text-[#587B18]" /> Riwayat kiriman ({submissions.length})
          </button>
          {showHistory && (
            <ul className="mt-3 space-y-2">
              {submissions.map((s) => (
                <li key={s.id}>
                  <details className="rounded-lg border border-[#EEF3EE] p-3">
                    <summary className="flex cursor-pointer flex-wrap items-center gap-2 text-xs font-semibold text-[#1A1F1A]">
                      Kiriman #{s.attempt} · {formatDateTime(s.submitted_at)}
                      <span className={`rounded-full border px-2 py-0.5 text-[11px] ${TONE_CLASS[s.status === 'graded' ? (s.passed ? 'success' : 'danger') : SUBMISSION_STATUS_META[s.status].tone]}`}>
                        {s.status === 'graded' ? `Nilai ${s.score}` : SUBMISSION_STATUS_META[s.status].label}
                      </span>
                    </summary>
                    <div className="mt-2 space-y-2">
                      <SubmissionContent row={s} allowPreview={false} />
                      {s.feedback && <p className="rounded-lg bg-[#F7FAF7] p-2 text-xs text-[#4A5A4A]">Catatan mentor: {s.feedback}</p>}
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </div>
  )
}

/* ---------------------------------------------------------------- hasil */

const FeedbackCard: React.FC<{ row: SubmissionRow; rubric: { title: string; points: number }[]; passingScore: number }> = ({ row, rubric, passingScore }) => {
  const revision = row.status === 'revision'
  const tone = revision ? 'warning' : row.passed ? 'success' : 'danger'
  return (
    <section className={`space-y-3 rounded-xl border p-4 sm:p-5 ${TONE_CLASS[tone]}`} aria-live="polite">
      <div className="flex flex-wrap items-center gap-3">
        {revision ? (
          <RotateCcw className="h-6 w-6 flex-shrink-0" />
        ) : (
          <span className="flex h-14 w-14 flex-shrink-0 flex-col items-center justify-center rounded-xl bg-white text-center shadow-sm">
            <span className="text-xl font-extrabold leading-none tabular-nums text-[#1A1F1A]">{row.score}</span>
            <span className="text-[10px] text-[#4A5A4A]">/ 100</span>
          </span>
        )}
        <div className="min-w-0 flex-1">
          <p className="text-sm font-bold">{revision ? 'Mentor meminta revisi' : row.passed ? 'Selamat, tugas Anda lulus!' : `Belum mencapai nilai lulus (${passingScore})`}</p>
          <p className="text-xs opacity-80">
            {row.grader_name ? `${row.grader_name} · ` : ''}
            {formatDateTime(row.graded_at)}
          </p>
        </div>
      </div>
      {!revision && rubric.length > 0 && row.rubric_scores && (
        <ul className="space-y-1.5 rounded-lg bg-white/70 p-3">
          {rubric.map((r, i) => {
            const got = row.rubric_scores?.[i] ?? 0
            return (
              <li key={i} className="text-xs text-[#1A1F1A]">
                <div className="mb-0.5 flex justify-between gap-2">
                  <span>{r.title}</span>
                  <span className="font-bold tabular-nums">
                    {got}/{r.points}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-[#EEF3EE]">
                  <div className="h-full rounded-full bg-[#587B18]" style={{ width: `${(got / r.points) * 100}%` }} />
                </div>
              </li>
            )
          })}
        </ul>
      )}
      {row.feedback && (
        <blockquote className="flex gap-2 rounded-lg bg-white/70 p-3 text-sm text-[#1A1F1A]">
          <MessageSquareQuote className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
          <span className="whitespace-pre-line">{row.feedback}</span>
        </blockquote>
      )}
    </section>
  )
}

/* ---------------------------------------------------------------- formulir */

const SubmitForm: React.FC<{
  data: ParticipantAssignment
  subChapterId: string
  editingRow: SubmissionRow | null
  onCancel?: () => void
  onDone: () => void
}> = ({ data, subChapterId, editingRow, onCancel, onDone }) => {
  const a = data.assignment
  const submit = useSubmitAssignment(subChapterId)
  const types = a.submission_types
  const [tab, setTab] = useState<SubmissionType>(types[0])
  const [file, setFile] = useState<File | null>(null)
  const [keepFile, setKeepFile] = useState(Boolean(editingRow?.file_name))
  const [link, setLink] = useState(editingRow?.link_url ?? '')
  const [text, setText] = useState(editingRow?.text_answer ?? '')
  const [dragOver, setDragOver] = useState(false)
  const [progress, setProgress] = useState<number | null>(null)
  const [fileError, setFileError] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const linkInvalid = link.trim() !== '' && !isUrl(link)
  const filled = {
    file: Boolean(file) || keepFile,
    link: link.trim() !== '' && !linkInvalid,
    text: text.trim() !== '',
  }
  const anyFilled = types.some((t) => filled[t])
  const overdue = data.status.is_overdue

  const pickFile = (f: File | undefined | null) => {
    if (!f) return
    const problem = fileProblem(f, a.allowed_extensions, a.max_file_mb)
    setFileError(problem)
    if (problem) return
    setFile(f)
    setKeepFile(false)
  }

  const handleSubmit = async () => {
    if (!anyFilled) {
      toast.error(linkInvalid ? 'Tautan harus diawali http:// atau https://' : 'Isi minimal satu bagian kiriman.')
      return
    }
    if (linkInvalid) {
      toast.error('Tautan harus diawali http:// atau https://')
      setTab('link')
      return
    }
    if (overdue && !editingRow) {
      const ok = await confirmDialog({
        title: 'Tenggat sudah lewat',
        text: 'Kiriman tetap diterima tetapi akan ditandai terlambat. Kirim sekarang?',
        confirmText: 'Kirim',
        cancelText: 'Batal',
        variant: 'primary',
      })
      if (!ok) return
    }
    try {
      setProgress(file ? 0 : null)
      const res = await submit.mutateAsync({
        file: types.includes('file') ? file : null,
        keepFile: types.includes('file') && !file && keepFile,
        link_url: types.includes('link') ? link.trim() : undefined,
        text_answer: types.includes('text') ? text.trim() : undefined,
        onProgress: file ? setProgress : undefined,
      })
      toast.success(res.edited ? 'Kiriman diperbarui.' : 'Tugas terkirim! Mentor akan segera menilai.')
      onDone()
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Gagal mengirim tugas.'))
    } finally {
      setProgress(null)
    }
  }

  return (
    <section className="space-y-4 rounded-xl border-2 border-[#587B18]/40 bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="flex-1 text-sm font-bold text-[#1A1F1A]">
          {editingRow ? 'Perbarui kiriman' : data.status.state === 'not_submitted' ? 'Kirim tugas' : `Kirim ulang (kiriman ke-${data.status.attempts + 1})`}
        </h3>
        {types.length > 1 && <span className="text-[11px] text-[#4A5A4A]">Isi minimal satu bagian</span>}
      </div>

      {types.length > 1 && (
        <div className="flex gap-1 rounded-lg bg-[#F7FAF7] p-1" role="tablist">
          {types.map((t) => {
            const { label, icon: Icon } = TAB_META[t]
            return (
              <button
                key={t}
                type="button"
                role="tab"
                aria-selected={tab === t}
                onClick={() => setTab(t)}
                className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-md px-2 py-2 text-xs font-semibold transition-colors ${
                  tab === t ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A] hover:text-[#1A1F1A]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" /> {label}
                {filled[t] && <CheckCircle2 className="h-3.5 w-3.5 text-[#587B18]" aria-label="terisi" />}
              </button>
            )
          })}
        </div>
      )}

      {tab === 'file' && (
        <div className="space-y-2">
          {file || keepFile ? (
            <div className="flex items-center gap-3 rounded-lg border border-[#D6DFBD] bg-[#F4F7EA] p-3">
              <FileUp className="h-5 w-5 flex-shrink-0 text-[#587B18]" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[#1A1F1A]">{file ? file.name : editingRow?.file_name}</p>
                <p className="text-[11px] text-[#4A5A4A]">{file ? formatBytes(file.size) : `${formatBytes(editingRow?.file_size)} · berkas sebelumnya`}</p>
              </div>
              <button type="button" onClick={() => inputRef.current?.click()} className="text-xs font-semibold text-[#587B18] hover:text-[#1A4602]">
                Ganti
              </button>
              <button
                type="button"
                onClick={() => {
                  setFile(null)
                  setKeepFile(false)
                }}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-red-50 hover:text-red-600"
                aria-label="Hapus berkas"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault()
                setDragOver(true)
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={(e) => {
                e.preventDefault()
                setDragOver(false)
                pickFile(e.dataTransfer.files?.[0])
              }}
              className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors ${
                dragOver ? 'border-[#587B18] bg-[#F0F7E0]' : 'border-[#D6DFBD] bg-[#F7FAF7] hover:border-[#587B18]/60'
              }`}
            >
              <UploadCloud className="h-8 w-8 text-[#587B18]" />
              <span className="text-sm font-semibold text-[#1A1F1A]">Seret berkas ke sini atau klik untuk memilih</span>
              <span className="text-[11px] text-[#4A5A4A]">
                {a.allowed_extensions.map((e) => `.${e}`).join(', ')} · maks {a.max_file_mb} MB
              </span>
            </button>
          )}
          <input
            ref={inputRef}
            type="file"
            className="hidden"
            accept={a.allowed_extensions.map((e) => `.${e}`).join(',')}
            onChange={(e) => {
              pickFile(e.target.files?.[0])
              e.target.value = ''
            }}
          />
          {fileError && (
            <p className="flex items-center gap-1 text-xs text-red-600" role="alert">
              <AlertTriangle className="h-3.5 w-3.5" /> {fileError}
            </p>
          )}
        </div>
      )}

      {tab === 'link' && (
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Tautan hasil kerja</span>
          <input
            type="url"
            value={link}
            onChange={(e) => setLink(e.target.value)}
            placeholder="https://drive.google.com/…"
            className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]/40 ${linkInvalid ? 'border-red-400' : 'border-[#DDEADD]'}`}
          />
          <span className={`mt-1 block text-[11px] ${linkInvalid ? 'text-red-600' : 'text-[#4A5A4A]'}`}>
            {linkInvalid ? 'Tautan harus diawali http:// atau https://' : 'Pastikan aksesnya bisa dibuka mentor (mis. "Siapa saja yang memiliki link").'}
          </span>
        </label>
      )}

      {tab === 'text' && (
        <label className="block">
          <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Jawaban</span>
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={7}
            maxLength={20000}
            placeholder="Tulis jawaban Anda di sini…"
            className="w-full rounded-lg border border-[#DDEADD] px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
          />
          <span className="mt-1 block text-right text-[11px] tabular-nums text-[#4A5A4A]">{text.trim().split(/\s+/).filter(Boolean).length} kata</span>
        </label>
      )}

      {progress !== null && (
        <div aria-live="polite">
          <div className="mb-1 flex justify-between text-[11px] text-[#4A5A4A]">
            <span>Mengunggah…</span>
            <span className="tabular-nums">{progress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-[#EEF3EE]">
            <div className="h-full rounded-full bg-[#587B18] transition-all" style={{ width: `${progress}%` }} />
          </div>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-end gap-2 border-t border-[#EEF3EE] pt-3">
        {overdue && !editingRow && (
          <span className="mr-auto inline-flex items-center gap-1 text-xs font-semibold text-red-700">
            <AlertTriangle className="h-3.5 w-3.5" /> Tenggat lewat — akan ditandai terlambat
          </span>
        )}
        {onCancel && (
          <button type="button" onClick={onCancel} className="h-9 rounded-lg border border-[#DDEADD] px-4 text-sm font-semibold text-[#4A5A4A] hover:bg-[#F7FAF7]">
            Batal
          </button>
        )}
        <button
          type="button"
          onClick={handleSubmit}
          disabled={submit.isPending || !anyFilled}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-5 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
        >
          {submit.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
          {editingRow ? 'Simpan perubahan' : 'Kirim tugas'}
        </button>
      </div>
    </section>
  )
}

export default AssignmentPlayer
