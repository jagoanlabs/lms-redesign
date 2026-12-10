import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Eye,
  HelpCircle,
  Lightbulb,
  ListChecks,
  Loader2,
  PencilLine,
  Plus,
  RotateCcw,
  Shuffle,
  Target,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { confirmDialog } from '../../../../../components/ui/confirm-dialog'
import { apiErrorMessage, useQuizEditor, useSaveQuiz } from '../../../../../hooks/queries/quizzes'
import {
  changeType,
  DEFAULT_SETTINGS,
  difficultyOf,
  fromEditorData,
  MAX_OPTIONS,
  moveItem,
  newKey,
  newQuestion,
  OPTION_LETTERS,
  QUESTION_TYPES,
  quizIssues,
  toggleCorrect,
  totalPoints,
  toPayload,
  type EditorQuestion,
  type QuestionType,
  type QuizEditorData,
  type QuizSettings,
} from '../../../../../components/quiz/quizUtils'

interface Props {
  open: boolean
  onClose: () => void
  /** Bab tujuan untuk kuis baru. */
  chapterId?: string | number | null
  /** Materi kuis yang diedit. */
  subChapterId?: string | number | null
  initialTitle?: string
  initialDescription?: string
  onSaved?: (data: QuizEditorData) => void
}

const TIME_PRESETS = [0, 5, 10, 15, 30]
const ATTEMPT_PRESETS = [1, 2, 3, 5, 0]

const DIFFICULTY_STYLE = {
  easy: 'border-[#D6DFBD] bg-[#F4F7EA] text-[#1A4602]',
  medium: 'border-amber-200 bg-amber-50 text-amber-800',
  hard: 'border-red-200 bg-red-50 text-red-700',
}

const chip = (active: boolean) =>
  `inline-flex h-8 items-center justify-center rounded-lg border px-3 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 ${
    active ? 'border-[#587B18] bg-[#587B18] text-white' : 'border-[#DDEADD] bg-white text-[#4A5A4A] hover:border-[#587B18]/60 hover:bg-[#F0F7E0]'
  }`

const inputCls =
  'w-full rounded-lg border border-[#DDEADD] bg-white px-3 py-2 text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/60 focus:outline-none focus:ring-2 focus:ring-[#587B18]/40'

const stripHtml = (html: string) => html.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()

const QuizBuilder: React.FC<Props> = ({ open, onClose, chapterId, subChapterId, initialTitle = '', initialDescription = '', onSaved }) => {
  const editing = Boolean(subChapterId)
  const editor = useQuizEditor(subChapterId ? String(subChapterId) : null, open)
  const save = useSaveQuiz()

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [settings, setSettings] = useState<QuizSettings>({ ...DEFAULT_SETTINGS })
  const [questions, setQuestions] = useState<EditorQuestion[]>([])
  const [tab, setTab] = useState<'build' | 'preview'>('build')
  const [showIssues, setShowIssues] = useState(false)
  const [dirty, setDirty] = useState(false)
  const [loaded, setLoaded] = useState(false)

  // Isi awal: kuis baru dari form materi, atau data kuis yang diedit
  useEffect(() => {
    if (!open) {
      setLoaded(false)
      return
    }
    if (loaded) return
    if (editing) {
      if (!editor.data) return
      const parsed = fromEditorData(editor.data)
      setTitle(editor.data.sub_chapter.title)
      setDescription(stripHtml(editor.data.sub_chapter.description ?? ''))
      setSettings(parsed.settings)
      setQuestions(parsed.questions)
    } else {
      setTitle(initialTitle)
      setDescription(stripHtml(initialDescription))
      setSettings({ ...DEFAULT_SETTINGS })
      setQuestions([newQuestion('single')])
    }
    setTab('build')
    setShowIssues(false)
    setDirty(false)
    setLoaded(true)
  }, [open, loaded, editing, editor.data, initialTitle, initialDescription])

  const issues = useMemo(() => quizIssues(title, questions), [title, questions])
  const points = totalPoints(questions)
  const stats = editor.data?.stats

  if (!open) return null

  const touch = () => setDirty(true)
  const updateSettings = (patch: Partial<QuizSettings>) => {
    setSettings((s) => ({ ...s, ...patch }))
    touch()
  }
  const updateQuestion = (key: string, fn: (q: EditorQuestion) => EditorQuestion) => {
    setQuestions((list) => list.map((q) => (q.key === key ? fn(q) : q)))
    touch()
  }
  const addQuestion = (type: QuestionType) => {
    const q = newQuestion(type)
    setQuestions((list) => [...list, q])
    touch()
    requestAnimationFrame(() => document.getElementById(`quiz-q-${q.key}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' }))
  }
  const removeQuestion = async (key: string, index: number) => {
    const q = questions.find((x) => x.key === key)
    if (q && (q.question.trim() || q.options.some((o) => o.text.trim() && o.text !== 'Benar' && o.text !== 'Salah'))) {
      const ok = await confirmDialog({
        title: `Hapus soal ${index + 1}?`,
        text: 'Pertanyaan, pilihan jawaban, dan pembahasannya akan dihapus dari kuis ini.',
        confirmText: 'Hapus soal',
        cancelText: 'Batal',
        variant: 'destructive',
      })
      if (!ok) return
    }
    setQuestions((list) => list.filter((x) => x.key !== key))
    touch()
  }

  const handleClose = async () => {
    if (dirty) {
      const ok = await confirmDialog({
        title: 'Tutup tanpa menyimpan?',
        text: 'Perubahan pada kuis ini belum disimpan dan akan hilang.',
        confirmText: 'Tutup tanpa simpan',
        cancelText: 'Lanjut menyusun',
        variant: 'destructive',
      })
      if (!ok) return
    }
    onClose()
  }

  const handleSave = async () => {
    setShowIssues(true)
    if (issues.count > 0) {
      setTab('build')
      const firstKey = Object.keys(issues.byKey)[0]
      if (firstKey) document.getElementById(`quiz-q-${firstKey}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' })
      toast.error(`Masih ada ${issues.count} hal yang perlu dilengkapi sebelum kuis disimpan.`)
      return
    }
    try {
      const data = await save.mutateAsync({
        chapterId: chapterId ? String(chapterId) : undefined,
        subChapterId: subChapterId ? String(subChapterId) : undefined,
        body: toPayload(title, description, settings, questions),
      })
      setDirty(false)
      toast.success(editing ? 'Kuis diperbarui!' : 'Kuis berhasil ditambahkan!')
      onSaved?.(data)
      onClose()
    } catch (err) {
      toast.error(apiErrorMessage(err, 'Gagal menyimpan kuis.'))
    }
  }

  const loading = editing && !loaded

  return (
    <div className="fixed inset-0 z-50 flex items-stretch justify-center bg-black/30 backdrop-blur-sm sm:p-4" role="dialog" aria-modal="true" aria-labelledby="quiz-builder-title">
      <div className="flex w-full max-w-6xl flex-col overflow-hidden bg-[#F7FAF7] shadow-xl sm:rounded-2xl">
        {/* Kepala */}
        <header className="flex flex-wrap items-center gap-3 border-b border-[#DDEADD] bg-white px-4 py-3 sm:px-6">
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]" aria-hidden="true">
            <ListChecks className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="quiz-builder-title" className="truncate text-base font-bold text-[#1A1F1A]">
              {editing ? 'Ubah Kuis' : 'Susun Kuis Baru'}
            </h2>
            <p className="text-xs text-[#4A5A4A]">
              {questions.length} soal · {points} poin
              {settings.time_limit ? ` · ${settings.time_limit} menit` : ' · tanpa batas waktu'}
              {dirty && <span className="ml-1 font-semibold text-amber-700">· belum disimpan</span>}
            </p>
          </div>
          <div className="order-3 flex w-full rounded-lg border border-[#DDEADD] bg-[#F7FAF7] p-0.5 sm:order-none sm:w-auto" role="tablist">
            {(
              [
                ['build', 'Susun', PencilLine],
                ['preview', 'Pratinjau peserta', Eye],
              ] as const
            ).map(([id, label, Icon]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={tab === id}
                onClick={() => setTab(id)}
                className={`inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md px-3 text-xs font-semibold transition-colors sm:flex-none ${
                  tab === id ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A] hover:text-[#1A4602]'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSave}
              disabled={save.isPending || loading}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[#587B18] px-4 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
            >
              {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {save.isPending ? 'Menyimpan…' : 'Simpan kuis'}
            </button>
            <button
              type="button"
              onClick={handleClose}
              aria-label="Tutup"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </header>

        {loading ? (
          <div className="flex flex-1 items-center justify-center gap-2 text-sm text-[#4A5A4A]">
            {editor.isError ? (
              <>
                <AlertTriangle className="h-4 w-4 text-red-600" /> Gagal memuat kuis.
                <button type="button" className="font-semibold text-[#587B18] underline" onClick={() => editor.refetch()}>
                  Coba lagi
                </button>
              </>
            ) : (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat kuis…
              </>
            )}
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            <div className="grid gap-5 p-4 sm:p-6 lg:grid-cols-[320px_minmax(0,1fr)]">
              {/* Pengaturan */}
              <aside className="space-y-4 lg:sticky lg:top-0 lg:self-start">
                <section className="space-y-3 rounded-xl border border-[#DDEADD] bg-white p-4">
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Judul kuis *</span>
                    <input
                      value={title}
                      onChange={(e) => {
                        setTitle(e.target.value)
                        touch()
                      }}
                      className={`${inputCls} ${showIssues && issues.title ? 'border-red-400' : ''}`}
                      placeholder="mis. Kuis Bab 1: Dasar Agribisnis"
                    />
                    {showIssues && issues.title && <span className="mt-1 block text-xs text-red-600">{issues.title}</span>}
                  </label>
                  <label className="block">
                    <span className="mb-1 block text-xs font-semibold text-[#4A5A4A]">Petunjuk untuk peserta</span>
                    <textarea
                      value={description}
                      onChange={(e) => {
                        setDescription(e.target.value)
                        touch()
                      }}
                      rows={3}
                      className={inputCls}
                      placeholder="mis. Kerjakan setelah menonton video bab ini."
                    />
                  </label>
                </section>

                <section className="space-y-4 rounded-xl border border-[#DDEADD] bg-white p-4">
                  <h3 className="text-sm font-bold text-[#1A1F1A]">Aturan kuis</h3>

                  <div>
                    <div className="mb-1.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5A4A]">
                        <Target className="h-3.5 w-3.5 text-[#587B18]" /> Nilai lulus
                      </span>
                      <span className="rounded-md bg-[#F0F7E0] px-2 py-0.5 text-xs font-bold tabular-nums text-[#1A4602]">{settings.passing_score}</span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      step={5}
                      value={settings.passing_score}
                      onChange={(e) => updateSettings({ passing_score: Number(e.target.value) })}
                      className="w-full accent-[#587B18]"
                      aria-label="Nilai lulus"
                    />
                    <p className="mt-1 text-[11px] text-[#4A5A4A]">
                      Peserta lulus bila menjawab benar ≥ {settings.passing_score}% poin. Lulus kuis otomatis menyelesaikan materi ini.
                    </p>
                  </div>

                  <div>
                    <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5A4A]">
                      <Clock className="h-3.5 w-3.5 text-[#587B18]" /> Batas waktu
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {TIME_PRESETS.map((m) => (
                        <button key={m} type="button" className={chip((settings.time_limit ?? 0) === m)} onClick={() => updateSettings({ time_limit: m || null })}>
                          {m ? `${m} mnt` : 'Tanpa batas'}
                        </button>
                      ))}
                      <input
                        type="number"
                        min={0}
                        max={300}
                        value={settings.time_limit && !TIME_PRESETS.includes(settings.time_limit) ? settings.time_limit : ''}
                        onChange={(e) => updateSettings({ time_limit: Math.min(300, Math.max(0, Number(e.target.value) || 0)) || null })}
                        placeholder="Lain"
                        aria-label="Batas waktu lain (menit)"
                        className="h-8 w-16 rounded-lg border border-[#DDEADD] px-2 text-xs focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                      />
                    </div>
                  </div>

                  <div>
                    <span className="mb-1.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A5A4A]">
                      <RotateCcw className="h-3.5 w-3.5 text-[#587B18]" /> Kesempatan mengerjakan
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {ATTEMPT_PRESETS.map((n) => (
                        <button key={n} type="button" className={chip(settings.max_attempts === n)} onClick={() => updateSettings({ max_attempts: n })}>
                          {n ? `${n}×` : 'Tanpa batas'}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-[#DDEADD] pt-3">
                    <Toggle
                      icon={Shuffle}
                      label="Acak urutan soal"
                      hint="Tiap percobaan mendapat urutan berbeda."
                      checked={settings.shuffle_questions}
                      onChange={(v) => updateSettings({ shuffle_questions: v })}
                    />
                    <Toggle
                      icon={Lightbulb}
                      label="Tampilkan pembahasan"
                      hint="Setelah dikumpulkan, peserta melihat jawaban benar & penjelasannya."
                      checked={settings.show_answers}
                      onChange={(v) => updateSettings({ show_answers: v })}
                    />
                  </div>
                </section>

                {editing && stats && (
                  <section className="rounded-xl border border-[#DDEADD] bg-white p-4">
                    <h3 className="mb-3 inline-flex items-center gap-1.5 text-sm font-bold text-[#1A1F1A]">
                      <Users className="h-4 w-4 text-[#587B18]" /> Hasil peserta
                    </h3>
                    {stats.attempts === 0 ? (
                      <p className="text-xs text-[#4A5A4A]">Belum ada peserta yang mengerjakan kuis ini.</p>
                    ) : (
                      <dl className="grid grid-cols-2 gap-2 text-center">
                        <Stat label="Percobaan" value={stats.attempts} />
                        <Stat label="Peserta" value={stats.participants} />
                        <Stat label="Rata-rata nilai" value={stats.avg_score ?? '–'} />
                        <Stat label="Tingkat lulus" value={stats.pass_rate !== null ? `${stats.pass_rate}%` : '–'} />
                      </dl>
                    )}
                    {stats.attempts > 0 && (
                      <p className="mt-3 text-[11px] text-[#4A5A4A]">Tingkat benar tiap soal terlihat di kartu soal. Mengubah soal tidak menghapus riwayat nilai.</p>
                    )}
                  </section>
                )}
              </aside>

              {/* Soal */}
              <main className="min-w-0 space-y-4">
                {showIssues && issues.count > 0 && (
                  <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900" role="alert">
                    <AlertTriangle className="mt-0.5 h-4 w-4 flex-shrink-0" />
                    <span>
                      {issues.count} hal perlu dilengkapi. Soal yang bermasalah ditandai dengan garis kuning.
                    </span>
                  </div>
                )}

                {tab === 'build' ? (
                  <>
                    {questions.length === 0 && (
                      <div className="rounded-xl border border-dashed border-[#D6DFBD] bg-white p-8 text-center">
                        <HelpCircle className="mx-auto h-8 w-8 text-[#587B18]" />
                        <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">Belum ada soal</p>
                        <p className="text-xs text-[#4A5A4A]">Pilih jenis soal di bawah untuk mulai.</p>
                      </div>
                    )}
                    {questions.map((q, i) => (
                      <QuestionCard
                        key={q.key}
                        q={q}
                        index={i}
                        total={questions.length}
                        issues={showIssues ? issues.byKey[q.key] : undefined}
                        onChange={(fn) => updateQuestion(q.key, fn)}
                        onMove={(dir) => {
                          setQuestions((list) => moveItem(list, i, i + dir))
                          touch()
                        }}
                        onDuplicate={() => {
                          setQuestions((list) => [...list.slice(0, i + 1), { ...q, key: newKey(), correct_rate: null, options: q.options.map((o) => ({ ...o })) }, ...list.slice(i + 1)])
                          touch()
                        }}
                        onRemove={() => removeQuestion(q.key, i)}
                      />
                    ))}

                    <div className="rounded-xl border border-dashed border-[#D6DFBD] bg-white p-4">
                      <p className="mb-2 text-xs font-semibold text-[#4A5A4A]">Tambah soal</p>
                      <div className="grid gap-2 sm:grid-cols-3">
                        {QUESTION_TYPES.map((t) => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => addQuestion(t.id)}
                            className="flex items-start gap-2 rounded-lg border border-[#DDEADD] bg-[#F7FAF7] p-3 text-left transition-colors hover:border-[#587B18]/60 hover:bg-[#F0F7E0]"
                          >
                            <Plus className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
                            <span>
                              <span className="block text-sm font-semibold text-[#1A1F1A]">{t.label}</span>
                              <span className="block text-[11px] text-[#4A5A4A]">{t.hint}</span>
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </>
                ) : (
                  <PreviewList title={title} description={description} settings={settings} questions={questions} />
                )}
              </main>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

/* ---------- Bagian kecil ---------- */

const Toggle: React.FC<{ icon: React.ElementType; label: string; hint: string; checked: boolean; onChange: (v: boolean) => void }> = ({
  icon: Icon,
  label,
  hint,
  checked,
  onChange,
}) => (
  <label className="flex cursor-pointer items-start gap-3">
    <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#587B18]" />
    <span className="min-w-0 flex-1">
      <span className="block text-xs font-semibold text-[#1A1F1A]">{label}</span>
      <span className="block text-[11px] text-[#4A5A4A]">{hint}</span>
    </span>
    <input type="checkbox" className="peer sr-only" checked={checked} onChange={(e) => onChange(e.target.checked)} />
    <span
      aria-hidden="true"
      className={`relative mt-0.5 h-5 w-9 flex-shrink-0 rounded-full transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-[#587B18]/50 ${checked ? 'bg-[#587B18]' : 'bg-[#DDEADD]'}`}
    >
      <span className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all ${checked ? 'left-[18px]' : 'left-0.5'}`} />
    </span>
  </label>
)

const Stat: React.FC<{ label: string; value: React.ReactNode }> = ({ label, value }) => (
  <div className="rounded-lg bg-[#F7FAF7] px-2 py-2">
    <dd className="text-base font-bold tabular-nums text-[#1A1F1A]">{value}</dd>
    <dt className="text-[11px] text-[#4A5A4A]">{label}</dt>
  </div>
)

interface CardProps {
  q: EditorQuestion
  index: number
  total: number
  issues?: string[]
  onChange: (fn: (q: EditorQuestion) => EditorQuestion) => void
  onMove: (dir: -1 | 1) => void
  onDuplicate: () => void
  onRemove: () => void
}

const QuestionCard: React.FC<CardProps> = ({ q, index, total, issues, onChange, onMove, onDuplicate, onRemove }) => {
  const [showExplanation, setShowExplanation] = useState(Boolean(q.explanation))
  const difficulty = difficultyOf(q.correct_rate)
  const multiple = q.type === 'multiple'
  const fixedOptions = q.type === 'true_false'
  const iconBtn =
    'inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0] hover:text-[#1A4602] disabled:opacity-30 disabled:hover:bg-transparent'

  return (
    <article
      id={`quiz-q-${q.key}`}
      className={`scroll-mt-4 rounded-xl border bg-white ${issues?.length ? 'border-amber-300 ring-1 ring-amber-200' : 'border-[#DDEADD]'}`}
    >
      <div className="flex flex-wrap items-center gap-2 border-b border-[#DDEADD] px-4 py-2.5">
        <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#1A4602] px-2 text-xs font-bold tabular-nums text-white">{index + 1}</span>
        <select
          value={q.type}
          onChange={(e) => onChange((x) => changeType(x, e.target.value as QuestionType))}
          className="h-8 rounded-lg border border-[#DDEADD] bg-[#F7FAF7] px-2 text-xs font-semibold text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
          aria-label={`Jenis soal ${index + 1}`}
        >
          {QUESTION_TYPES.map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
        <label className="inline-flex items-center gap-1 text-xs text-[#4A5A4A]">
          <input
            type="number"
            min={1}
            max={100}
            value={q.points}
            onChange={(e) => onChange((x) => ({ ...x, points: Math.min(100, Math.max(1, Number(e.target.value) || 1)) }))}
            className="h-8 w-14 rounded-lg border border-[#DDEADD] px-2 text-xs tabular-nums focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
            aria-label={`Poin soal ${index + 1}`}
          />
          poin
        </label>
        {difficulty && (
          <span
            className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold ${DIFFICULTY_STYLE[difficulty.tone]}`}
            title="Persentase jawaban benar dari seluruh percobaan peserta"
          >
            <CheckCircle2 className="h-3 w-3" /> {q.correct_rate}% benar · {difficulty.label}
          </span>
        )}
        <div className="ml-auto flex items-center">
          <button type="button" className={iconBtn} onClick={() => onMove(-1)} disabled={index === 0} aria-label="Naikkan soal" title="Naikkan">
            <ArrowUp className="h-4 w-4" />
          </button>
          <button type="button" className={iconBtn} onClick={() => onMove(1)} disabled={index === total - 1} aria-label="Turunkan soal" title="Turunkan">
            <ArrowDown className="h-4 w-4" />
          </button>
          <button type="button" className={iconBtn} onClick={onDuplicate} aria-label="Duplikat soal" title="Duplikat">
            <Copy className="h-4 w-4" />
          </button>
          <button type="button" className={`${iconBtn} hover:!bg-red-50 hover:!text-red-600`} onClick={onRemove} aria-label="Hapus soal" title="Hapus">
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-3 p-4">
        <textarea
          value={q.question}
          onChange={(e) => onChange((x) => ({ ...x, question: e.target.value }))}
          rows={2}
          className={inputCls}
          placeholder="Tulis pertanyaan…"
          aria-label={`Pertanyaan ${index + 1}`}
        />

        <div>
          <p className="mb-1.5 text-[11px] font-semibold text-[#4A5A4A]">
            {multiple ? 'Centang semua jawaban benar' : 'Klik lingkaran untuk menandai jawaban benar'}
          </p>
          <ul className="space-y-2">
            {q.options.map((o, i) => (
              <li key={i} className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onChange((x) => toggleCorrect(x, i))}
                  aria-pressed={o.correct}
                  aria-label={`Tandai pilihan ${OPTION_LETTERS[i]} sebagai jawaban benar`}
                  title={o.correct ? 'Jawaban benar' : 'Tandai sebagai jawaban benar'}
                  className={`flex h-8 w-8 flex-shrink-0 items-center justify-center border-2 transition-colors ${multiple ? 'rounded-md' : 'rounded-full'} ${
                    o.correct ? 'border-[#587B18] bg-[#587B18] text-white' : 'border-[#DDEADD] bg-white text-[#4A5A4A] hover:border-[#587B18]'
                  }`}
                >
                  {o.correct ? <Check className="h-4 w-4" /> : <span className="text-[11px] font-bold">{OPTION_LETTERS[i]}</span>}
                </button>
                <input
                  value={o.text}
                  onChange={(e) =>
                    onChange((x) => ({ ...x, options: x.options.map((opt, j) => (j === i ? { ...opt, text: e.target.value } : opt)) }))
                  }
                  readOnly={fixedOptions}
                  className={`${inputCls} ${o.correct ? 'border-[#587B18]/60 bg-[#F4F7EA]' : ''} ${fixedOptions ? 'cursor-default' : ''}`}
                  placeholder={`Pilihan ${OPTION_LETTERS[i]}`}
                  aria-label={`Teks pilihan ${OPTION_LETTERS[i]}`}
                />
                {!fixedOptions && (
                  <button
                    type="button"
                    onClick={() => onChange((x) => ({ ...x, options: x.options.filter((_, j) => j !== i) }))}
                    disabled={q.options.length <= 2}
                    className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:hover:bg-transparent"
                    aria-label={`Hapus pilihan ${OPTION_LETTERS[i]}`}
                    title="Hapus pilihan"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-3">
            {!fixedOptions && q.options.length < MAX_OPTIONS && (
              <button
                type="button"
                onClick={() => onChange((x) => ({ ...x, options: [...x.options, { text: '', correct: false }] }))}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#587B18] hover:text-[#1A4602]"
              >
                <Plus className="h-3.5 w-3.5" /> Tambah pilihan
              </button>
            )}
            {!showExplanation && (
              <button
                type="button"
                onClick={() => setShowExplanation(true)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#587B18] hover:text-[#1A4602]"
              >
                <Lightbulb className="h-3.5 w-3.5" /> Tambah pembahasan
              </button>
            )}
          </div>
        </div>

        {showExplanation && (
          <label className="block">
            <span className="mb-1 inline-flex items-center gap-1 text-[11px] font-semibold text-[#4A5A4A]">
              <Lightbulb className="h-3.5 w-3.5 text-[#587B18]" /> Pembahasan (tampil setelah peserta mengumpulkan)
            </span>
            <textarea
              value={q.explanation}
              onChange={(e) => onChange((x) => ({ ...x, explanation: e.target.value }))}
              rows={2}
              className={inputCls}
              placeholder="Jelaskan mengapa jawaban tersebut benar…"
            />
          </label>
        )}

        {issues && issues.length > 0 && (
          <ul className="flex flex-wrap gap-1.5" aria-label="Yang perlu dilengkapi">
            {issues.map((msg) => (
              <li key={msg} className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-800">
                <AlertTriangle className="h-3 w-3" /> {msg}
              </li>
            ))}
          </ul>
        )}
      </div>
    </article>
  )
}

const PreviewList: React.FC<{ title: string; description: string; settings: QuizSettings; questions: EditorQuestion[] }> = ({
  title,
  description,
  settings,
  questions,
}) => (
  <div className="space-y-4">
    <div className="rounded-xl border border-[#DDEADD] bg-white p-4">
      <p className="text-xs font-semibold text-[#587B18]">Tampilan peserta</p>
      <h3 className="text-lg font-bold text-[#1A1F1A]">{title || 'Tanpa judul'}</h3>
      {description && <p className="mt-1 text-sm text-[#4A5A4A]">{description}</p>}
      <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-semibold">
        <span className="rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">{questions.length} soal</span>
        <span className="rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">Lulus ≥ {settings.passing_score}</span>
        <span className="rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">
          {settings.time_limit ? `${settings.time_limit} menit` : 'Tanpa batas waktu'}
        </span>
        <span className="rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2 py-0.5 text-[#1A4602]">
          {settings.max_attempts ? `${settings.max_attempts}× kesempatan` : 'Kesempatan tanpa batas'}
        </span>
      </div>
      <p className="mt-2 text-[11px] text-[#4A5A4A]">Jawaban benar ditandai di sini hanya untuk Anda; peserta tidak melihatnya saat mengerjakan.</p>
    </div>
    {questions.map((q, i) => (
      <div key={q.key} className="rounded-xl border border-[#DDEADD] bg-white p-4">
        <p className="text-xs font-semibold text-[#4A5A4A]">
          Soal {i + 1} · {QUESTION_TYPES.find((t) => t.id === q.type)?.label} · {q.points} poin
        </p>
        <p className="mt-1 whitespace-pre-line text-sm font-semibold text-[#1A1F1A]">{q.question || <em className="text-[#4A5A4A]">Pertanyaan kosong</em>}</p>
        <ul className="mt-3 space-y-1.5">
          {q.options.map((o, j) => (
            <li
              key={j}
              className={`flex items-center gap-2 rounded-lg border px-3 py-2 text-sm ${o.correct ? 'border-[#587B18]/50 bg-[#F4F7EA]' : 'border-[#DDEADD]'}`}
            >
              <span className="flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border border-[#DDEADD] bg-white text-[11px] font-bold text-[#4A5A4A]">
                {OPTION_LETTERS[j]}
              </span>
              <span className="min-w-0 flex-1 text-[#1A1F1A]">{o.text || '—'}</span>
              {o.correct && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1A4602]">
                  <CheckCircle2 className="h-3.5 w-3.5" /> Benar
                </span>
              )}
            </li>
          ))}
        </ul>
        {q.explanation.trim() && (
          <p className="mt-2 flex gap-1.5 rounded-lg bg-[#F7FAF7] px-3 py-2 text-xs text-[#4A5A4A]">
            <Lightbulb className="mt-0.5 h-3.5 w-3.5 flex-shrink-0 text-[#587B18]" /> {q.explanation}
          </p>
        )}
      </div>
    ))}
  </div>
)

export default QuizBuilder
