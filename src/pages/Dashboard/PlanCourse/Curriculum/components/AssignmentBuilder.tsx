import React, { useEffect, useState } from 'react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import {
  AlertTriangle,
  CalendarClock,
  Check,
  ClipboardList,
  FileUp,
  Link2,
  Loader2,
  Plus,
  RotateCcw,
  Scale,
  Target,
  Trash2,
  Type,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { confirmDialog } from '../../../../../components/ui/confirm-dialog'
import { apiErrorMessage } from '../../../../../hooks/queries/quizzes'
import { useAssignmentEditor, useSaveAssignment } from '../../../../../hooks/queries/assignments'
import {
  DEFAULT_SETTINGS,
  dueInDays,
  dueInfo,
  EXTENSION_GROUPS,
  formatDateTime,
  fromLocalInput,
  rubricTotal,
  settingsIssues,
  splitEvenly,
  stripHtml,
  SUBMISSION_TYPES,
  toLocalInput,
  toPayload,
  TONE_CLASS,
  type AssignmentEditorData,
  type AssignmentSettings,
  type SubmissionType,
} from '../../../../../components/assignment/assignmentUtils'

interface Props {
  open: boolean
  onClose: () => void
  chapterId?: string | number | null
  subChapterId?: string | number | null
  initialTitle?: string
  initialDescription?: string
  onSaved?: (data: AssignmentEditorData) => void
}

const TYPE_ICON: Record<SubmissionType, React.ElementType> = { file: FileUp, link: Link2, text: Type }
const DUE_PRESETS = [3, 7, 14]
const SIZE_PRESETS = [5, 10, 25, 50]

const quillModules = {
  toolbar: [[{ header: [2, 3, false] }], ['bold', 'italic', 'underline'], [{ list: 'ordered' }, { list: 'bullet' }], ['link'], ['clean']],
}

const inputCls =
  'w-full rounded-lg border border-[#DDEADD] bg-white px-3 py-2 text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/60 focus:outline-none focus:ring-2 focus:ring-[#587B18]/40'

const chip = (active: boolean) =>
  `inline-flex h-8 items-center justify-center gap-1 rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 ${
    active ? 'border-[#587B18] bg-[#587B18] text-white' : 'border-[#DDEADD] bg-white text-[#4A5A4A] hover:border-[#587B18]/60 hover:bg-[#F0F7E0]'
  }`

const AssignmentBuilder: React.FC<Props> = ({ open, onClose, chapterId, subChapterId, initialTitle = '', initialDescription = '', onSaved }) => {
  const editing = Boolean(subChapterId)
  const editor = useAssignmentEditor(subChapterId ? String(subChapterId) : null, open)
  const save = useSaveAssignment()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [s, setS] = useState<AssignmentSettings>({ ...DEFAULT_SETTINGS })
  const [showIssues, setShowIssues] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    if (!open) {
      setLoaded(false)
      return
    }
    if (loaded) return
    if (editing) {
      if (!editor.data) return
      setTitle(editor.data.sub_chapter.title)
      setDescription(stripHtml(editor.data.sub_chapter.description))
      setS(editor.data.assignment ? { ...DEFAULT_SETTINGS, ...editor.data.assignment, rubric: editor.data.assignment.rubric ?? [] } : { ...DEFAULT_SETTINGS })
    } else {
      setTitle(initialTitle)
      setDescription(stripHtml(initialDescription))
      setS({ ...DEFAULT_SETTINGS, due_at: dueInDays(7) })
    }
    setShowIssues(false)
    setDirty(false)
    setLoaded(true)
  }, [open, loaded, editing, editor.data, initialTitle, initialDescription])

  if (!open) return null

  const issues = settingsIssues(title, s)
  const issueCount = Object.keys(issues).length
  const update = (patch: Partial<AssignmentSettings>) => {
    setS((prev) => ({ ...prev, ...patch }))
    setDirty(true)
  }
  const toggleType = (t: SubmissionType) =>
    update({ submission_types: s.submission_types.includes(t) ? s.submission_types.filter((x) => x !== t) : [...s.submission_types, t] })
  const toggleExt = (exts: string[]) => {
    const all = exts.every((e) => s.allowed_extensions.includes(e))
    update({ allowed_extensions: all ? s.allowed_extensions.filter((e) => !exts.includes(e)) : Array.from(new Set([...s.allowed_extensions, ...exts])) })
  }
  const total = rubricTotal(s.rubric)
  const due = dueInfo(s.due_at)
  const stats = editor.data?.stats

  const handleClose = async () => {
    if (dirty) {
      const ok = await confirmDialog({
        title: 'Tutup tanpa menyimpan?',
        text: 'Perubahan pengaturan tugas belum disimpan dan akan hilang.',
        confirmText: 'Tutup tanpa simpan',
        cancelText: 'Lanjut mengatur',
        variant: 'destructive',
      })
      if (!ok) return
    }
    onClose()
  }

  const handleSave = async () => {
    setShowIssues(true)
    if (issueCount > 0) {
      toast.error(`Masih ada ${issueCount} hal yang perlu dilengkapi.`)
      return
    }
    try {
      const data = await save.mutateAsync({
        chapterId: chapterId ? String(chapterId) : undefined,
        subChapterId: subChapterId ? String(subChapterId) : undefined,
        body: toPayload(title, description, s),
      })
      setDirty(false)
      toast.success(editing ? 'Tugas diperbarui!' : 'Tugas berhasil ditambahkan!')
      onSaved?.(data)
      onClose()
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Gagal menyimpan tugas.'))
    }
  }

  const err = (key: string) => (showIssues && issues[key] ? <p className="mt-1 text-xs text-red-600">{issues[key]}</p> : null)
  const loading = editing && !loaded

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/30 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-labelledby="assignment-builder-title">
      <div className="flex w-full max-w-6xl flex-col overflow-hidden bg-[#F7FAF7] shadow-xl sm:rounded-2xl">
        <header className="flex flex-wrap items-center gap-3 border-b border-[#DDEADD] bg-white px-4 py-3 sm:px-6">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]" aria-hidden="true">
            <ClipboardList className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="assignment-builder-title" className="truncate text-base font-bold text-[#1A1F1A]">
              {editing ? 'Ubah Tugas' : 'Atur Tugas Baru'}
            </h2>
            <p className="text-xs text-[#4A5A4A]">
              {s.due_at ? `Tenggat ${formatDateTime(s.due_at)}` : 'Tanpa tenggat'} · lulus ≥ {s.passing_score}
              {s.rubric.length ? ` · ${s.rubric.length} kriteria rubrik` : ''}
              {dirty && <span className="ml-1 font-semibold text-amber-700">· belum disimpan</span>}
            </p>
          </div>
          <button
            type="button"
            onClick={handleSave}
            disabled={save.isPending || loading}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-4 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
          >
            {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
            {save.isPending ? 'Menyimpan…' : 'Simpan tugas'}
          </button>
          <button type="button" onClick={handleClose} aria-label="Tutup" className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0]">
            <X className="h-5 w-5" />
          </button>
        </header>

        {loading ? (
          <div className="flex flex-1 items-center justify-center gap-2 text-sm text-[#4A5A4A]">
            <Loader2 className="h-4 w-4 animate-spin" /> Memuat tugas…
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[minmax(0,1fr)_320px]">
              <main className="min-w-0 space-y-4">
                {showIssues && issueCount > 0 && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
                    <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>{issueCount} hal perlu dilengkapi sebelum tugas disimpan.</span>
                  </div>
                )}

                <section className="space-y-3 rounded-xl border border-[#DDEADD] bg-white p-4">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Judul tugas *</span>
                    <input
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value)
                        setDirty(true)
                      }}
                      className={inputCls}
                      placeholder="mis. Analisis Data Panen Musim Lalu"
                    />
                    {err('title')}
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Ringkasan singkat</span>
                    <input
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value)
                        setDirty(true)
                      }}
                      className={inputCls}
                      placeholder="Tampil di daftar materi, mis. Latihan membersihkan dan memvisualkan data"
                    />
                  </label>
                  <div>
                    <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Instruksi tugas *</span>
                    <div className={`rounded-lg border bg-white ${showIssues && issues.instructions ? 'border-red-400' : 'border-[#DDEADD]'}`}>
                      <ReactQuill
                        value={s.instructions}
                        onChange={(v) => update({ instructions: v })}
                        modules={quillModules}
                        placeholder="Jelaskan apa yang harus dikerjakan, format hasil, dan tips agar peserta berhasil…"
                        style={{ minHeight: 160 }}
                      />
                    </div>
                    {err('instructions')}
                  </div>
                </section>

                <section className="space-y-3 rounded-xl border border-[#DDEADD] bg-white p-4">
                  <div>
                    <h3 className="text-sm font-bold text-[#1A1F1A]">Cara pengumpulan</h3>
                    <p className="text-xs text-[#4A5A4A]">Peserta cukup mengisi salah satu bagian yang Anda aktifkan.</p>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-3">
                    {SUBMISSION_TYPES.map((t) => {
                      const on = s.submission_types.includes(t.id)
                      const Icon = TYPE_ICON[t.id]
                      return (
                        <button
                          key={t.id}
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          onClick={() => toggleType(t.id)}
                          className={`flex items-start gap-2.5 rounded-xl border-2 p-3 text-left transition-colors ${
                            on ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD] bg-white hover:border-[#587B18]/50'
                          }`}
                        >
                          <span className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${on ? 'bg-[#587B18] text-white' : 'bg-[#F7FAF7] text-[#587B18]'}`}>
                            <Icon className="h-4 w-4" />
                          </span>
                          <span className="min-w-0">
                            <span className="block text-sm font-semibold text-[#1A1F1A]">{t.label}</span>
                            <span className="block text-[11px] text-[#4A5A4A]">{t.hint}</span>
                          </span>
                        </button>
                      )
                    })}
                  </div>
                  {err('submission_types')}

                  {s.submission_types.includes('file') && (
                    <div className="space-y-3 rounded-lg bg-[#F7FAF7] p-3">
                      <div>
                        <p className="mb-1.5 text-xs font-semibold text-[#4A5A4A]">Jenis berkas yang diterima</p>
                        <div className="space-y-2">
                          {EXTENSION_GROUPS.map((g) => {
                            const all = g.exts.every((e) => s.allowed_extensions.includes(e))
                            return (
                              <div key={g.label} className="flex flex-wrap items-center gap-1.5">
                                <button type="button" onClick={() => toggleExt(g.exts)} className={`${chip(all)} min-w-[110px] justify-start`}>
                                  {all && <Check className="h-3 w-3" />} {g.label}
                                </button>
                                {g.exts.map((e) => {
                                  const on = s.allowed_extensions.includes(e)
                                  return (
                                    <button
                                      key={e}
                                      type="button"
                                      aria-pressed={on}
                                      onClick={() => toggleExt([e])}
                                      className={`h-7 rounded-md border px-2 font-mono text-[11px] font-semibold ${
                                        on ? 'border-[#587B18]/60 bg-white text-[#1A4602]' : 'border-transparent text-[#4A5A4A]/70 hover:border-[#DDEADD] hover:bg-white'
                                      }`}
                                    >
                                      .{e}
                                    </button>
                                  )
                                })}
                              </div>
                            )
                          })}
                        </div>
                        {err('allowed_extensions')}
                      </div>
                      <div>
                        <p className="mb-1.5 text-xs font-semibold text-[#4A5A4A]">Ukuran maksimal</p>
                        <div className="flex flex-wrap gap-1.5">
                          {SIZE_PRESETS.map((mb) => (
                            <button key={mb} type="button" className={chip(s.max_file_mb === mb)} onClick={() => update({ max_file_mb: mb })}>
                              {mb} MB
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </section>

                <section className="space-y-3 rounded-xl border border-[#DDEADD] bg-white p-4">
                  <div className="flex flex-wrap items-start gap-2">
                    <div className="min-w-0 flex-1">
                      <h3 className="inline-flex items-center gap-1.5 text-sm font-bold text-[#1A1F1A]">
                        <Scale className="h-4 w-4 text-[#587B18]" /> Rubrik penilaian <span className="font-normal text-[#4A5A4A]">(opsional)</span>
                      </h3>
                      <p className="text-xs text-[#4A5A4A]">Peserta melihat kriteria ini sebelum mengerjakan; Anda menilai per kriteria dan nilainya dijumlahkan otomatis.</p>
                    </div>
                    {s.rubric.length > 1 && (
                      <button type="button" onClick={() => update({ rubric: splitEvenly(s.rubric) })} className="text-xs font-semibold text-[#587B18] hover:text-[#1A4602]">
                        Bagi rata
                      </button>
                    )}
                  </div>
                  {s.rubric.length > 0 && (
                    <>
                      <ul className="space-y-2">
                        {s.rubric.map((r, i) => (
                          <li key={i} className="flex flex-wrap items-start gap-2 rounded-lg border border-[#DDEADD] p-2.5 sm:flex-nowrap">
                            <span className="mt-2 inline-flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md bg-[#1A4602] text-[11px] font-bold text-white">{i + 1}</span>
                            <div className="min-w-0 flex-1 space-y-1.5">
                              <input
                                value={r.title}
                                onChange={(e) => update({ rubric: s.rubric.map((x, j) => (j === i ? { ...x, title: e.target.value } : x)) })}
                                className={inputCls}
                                placeholder="Nama kriteria, mis. Ketepatan analisis"
                                aria-label={`Nama kriteria ${i + 1}`}
                              />
                              <input
                                value={r.description ?? ''}
                                onChange={(e) => update({ rubric: s.rubric.map((x, j) => (j === i ? { ...x, description: e.target.value } : x)) })}
                                className={`${inputCls} text-xs`}
                                placeholder="Keterangan (opsional)"
                                aria-label={`Keterangan kriteria ${i + 1}`}
                              />
                            </div>
                            <label className="flex items-center gap-1 text-xs text-[#4A5A4A]">
                              <input
                                type="number"
                                min={1}
                                max={100}
                                value={r.points}
                                onChange={(e) => update({ rubric: s.rubric.map((x, j) => (j === i ? { ...x, points: Math.min(100, Math.max(0, Number(e.target.value) || 0)) } : x)) })}
                                className="h-9 w-16 rounded-lg border border-[#DDEADD] px-2 text-sm tabular-nums focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                                aria-label={`Poin kriteria ${i + 1}`}
                              />
                              poin
                            </label>
                            <button
                              type="button"
                              onClick={() => update({ rubric: s.rubric.filter((_, j) => j !== i) })}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-red-50 hover:text-red-600"
                              aria-label={`Hapus kriteria ${i + 1}`}
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <div>
                        <div className="mb-1 flex justify-between text-xs">
                          <span className="font-semibold text-[#4A5A4A]">Total poin</span>
                          <span className={`font-bold tabular-nums ${total === 100 ? 'text-[#1A4602]' : 'text-amber-700'}`}>
                            {total} / 100 {total === 100 ? '✓' : ''}
                          </span>
                        </div>
                        <div className="h-2 overflow-hidden rounded-full bg-[#EEF3EE]">
                          <div className={`h-full rounded-full transition-all ${total === 100 ? 'bg-[#587B18]' : 'bg-amber-500'}`} style={{ width: `${Math.min(100, total)}%` }} />
                        </div>
                        {err('rubric')}
                      </div>
                    </>
                  )}
                  {s.rubric.length < 10 && (
                    <button
                      type="button"
                      onClick={() => {
                        const next = [...s.rubric, { title: '', description: '', points: 0 }]
                        update({ rubric: s.rubric.length === 0 || total === 100 ? splitEvenly(next) : next })
                      }}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#587B18] hover:text-[#1A4602]"
                    >
                      <Plus className="h-3.5 w-3.5" /> Tambah kriteria
                    </button>
                  )}
                </section>
              </main>

              <aside className="space-y-4 lg:sticky lg:top-0 lg:self-start">
                <section className="space-y-4 rounded-xl border border-[#DDEADD] bg-white p-4">
                  <div>
                    <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5A4A]">
                      <CalendarClock className="h-3.5 w-3.5 text-[#587B18]" /> Tenggat
                    </span>
                    <div className="mb-2 flex flex-wrap gap-1.5">
                      {DUE_PRESETS.map((d) => (
                        <button key={d} type="button" className={chip(false)} onClick={() => update({ due_at: dueInDays(d) })}>
                          +{d} hari
                        </button>
                      ))}
                      <button type="button" className={chip(!s.due_at)} onClick={() => update({ due_at: null })}>
                        Tanpa tenggat
                      </button>
                    </div>
                    <input
                      type="datetime-local"
                      value={toLocalInput(s.due_at)}
                      onChange={(e) => update({ due_at: fromLocalInput(e.target.value) })}
                      className={inputCls}
                      aria-label="Tanggal & jam tenggat"
                    />
                    <span className={`mt-1.5 inline-flex rounded-full border px-2 py-0.5 text-[11px] font-semibold ${TONE_CLASS[due.tone === 'success' ? 'success' : due.tone]}`}>
                      {due.label}
                    </span>
                    <p className="mt-1 text-[11px] text-[#4A5A4A]">Kiriman setelah tenggat tetap diterima, tetapi ditandai terlambat.</p>
                  </div>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5A4A]">
                        <Target className="h-3.5 w-3.5 text-[#587B18]" /> Nilai lulus
                      </span>
                      <span className="rounded-md bg-[#F0F7E0] px-2 py-0.5 text-xs font-bold tabular-nums text-[#1A4602]">{s.passing_score}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={s.passing_score}
                      onChange={(e) => update({ passing_score: Number(e.target.value) })}
                      className="w-full accent-[#587B18]"
                      aria-label="Nilai lulus"
                    />
                    <p className="mt-1 text-[11px] text-[#4A5A4A]">Nilai ≥ {s.passing_score} otomatis menyelesaikan materi ini untuk peserta.</p>
                  </div>

                  <label className="flex cursor-pointer items-start gap-3 border-t border-[#DDEADD] pt-3">
                    <RotateCcw className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
                    <span className="min-w-0 flex-1">
                      <span className="block text-xs font-semibold text-[#1A1F1A]">Boleh kirim ulang bila belum lulus</span>
                      <span className="block text-[11px] text-[#4A5A4A]">Permintaan revisi selalu membuka kiriman ulang.</span>
                    </span>
                    <input type="checkbox" className="peer sr-only" checked={s.allow_resubmit} onChange={(e) => update({ allow_resubmit: e.target.checked })} />
                    <span aria-hidden="true" className={`relative mt-0.5 h-5 w-9 flex-shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#587B18]/50 ${s.allow_resubmit ? 'bg-[#587B18]' : 'bg-[#DDEADD]'}`}>
                      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${s.allow_resubmit ? 'left-[18px]' : 'left-0.5'}`} />
                    </span>
                  </label>
                </section>

                {editing && stats && (
                  <section className="rounded-xl border border-[#DDEADD] bg-white p-4 text-xs text-[#4A5A4A]">
                    <p className="mb-2 text-sm font-bold text-[#1A1F1A]">Kiriman peserta</p>
                    <p>
                      <b className="text-[#1A1F1A]">{stats.submitted}</b> dari {stats.enrolled} peserta sudah mengirim · <b className="text-[#1A1F1A]">{stats.pending}</b> menunggu dinilai
                    </p>
                    <p className="mt-1">Mengubah pengaturan tidak menghapus kiriman atau nilai yang sudah ada.</p>
                  </section>
                )}
              </aside>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default AssignmentBuilder
