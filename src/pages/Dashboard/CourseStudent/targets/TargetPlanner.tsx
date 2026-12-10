import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { toast } from 'react-toastify'
import { CalendarRange, CheckCircle2, Loader2, Sparkles, Target, Trash2, X } from 'lucide-react'
import { useSaveTargets } from '../../../../hooks/queries/learningTargets'
import TargetChip from './TargetChip'
import { addDays, autoPlan, minutesPerDay, previewStatus, shortDate, type CourseTargets, type PlanMode } from './targetUtils'

interface TargetPlannerProps {
  courseId: string
  data: CourseTargets
  /** Bagian yang sedang dibuka di halaman belajar, disorot di daftar. */
  activeChapterId?: string | number
  onClose: () => void
}

const PACES = [1, 2, 3, 7]

/** Modal untuk mengatur tanggal target tiap bagian kursus, manual atau otomatis. */
export default function TargetPlanner({ courseId, data, activeChapterId, onClose }: TargetPlannerProps) {
  const today = data.today
  const year = Number(today.slice(0, 4))
  const initial = useMemo(() => Object.fromEntries(data.chapters.map((c) => [c.chapter_id, c.target_date ?? ''])), [data.chapters])
  const [draft, setDraft] = useState<Record<string, string>>(initial)
  const [mode, setMode] = useState<'every' | 'finish_by'>('every')
  const [pace, setPace] = useState(3)
  const [finishBy, setFinishBy] = useState(() => data.summary.finish_by ?? addDays(today, 14))
  const save = useSaveTargets(courseId)

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  const rows = data.chapters.map((c) => {
    const date = draft[c.chapter_id] || null
    return { ...c, draftDate: date, ...previewStatus(c, date, today) }
  })
  const open = rows.filter((r) => !r.is_done)
  const changed = rows.filter((r) => (r.draftDate ?? '') !== (initial[r.chapter_id] ?? ''))
  const invalid = changed.filter((r) => r.draftDate && r.draftDate < today)
  const lastDate = rows.map((r) => r.draftDate).filter(Boolean).sort().pop() ?? null
  const remaining = open.reduce((s, r) => s + r.remaining_minutes, 0)
  const perDay = minutesPerDay(remaining, today, lastDate)
  const untargeted = open.filter((r) => !r.draftDate).length

  const applyPlan = () => {
    const plan: PlanMode = mode === 'every' ? { kind: 'every', days: pace, start: today } : { kind: 'finish_by', date: finishBy, start: today }
    setDraft((d) => ({ ...d, ...autoPlan(data.chapters, plan) }))
  }

  const submit = async () => {
    if (invalid.length) return
    try {
      await save.mutateAsync(changed.map((r) => ({ chapter_id: r.chapter_id, target_date: r.draftDate })))
      toast.success('Target belajar disimpan')
      onClose()
    } catch (err: unknown) {
      const msg = (err as { response?: { data?: { message?: string } } })?.response?.data?.message
      toast.error(msg || 'Target belajar gagal disimpan')
    }
  }

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby="target-title">
      <div className="absolute inset-0 bg-[#1A1F1A]/40 backdrop-blur-[1px]" onClick={onClose} aria-hidden="true" />
      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <header className="flex items-start gap-3 border-b border-[#DDEADD] px-5 py-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]">
            <Target className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="target-title" className="text-base font-bold text-[#1A1F1A]">
              Target belajar
            </h2>
            <p className="truncate text-xs text-[#4A5A4A]">Tentukan kapan Anda ingin menyelesaikan setiap bagian {data.course.title}</p>
          </div>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7]" aria-label="Tutup">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          {/* Rencana otomatis */}
          {open.length > 0 && (
            <div className="rounded-2xl border border-[#D6DFBD] bg-[#F4F7EA] p-4">
              <p className="flex items-center gap-1.5 text-sm font-semibold text-[#1A4602]">
                <Sparkles className="h-4 w-4" /> Isi otomatis untuk {open.length} bagian yang belum selesai
              </p>
              <div className="mt-3 flex rounded-lg bg-white p-0.5 text-xs font-semibold" role="tablist" aria-label="Cara mengisi otomatis">
                {(
                  [
                    ['every', 'Ritme tetap'],
                    ['finish_by', 'Selesai pada tanggal'],
                  ] as const
                ).map(([k, label]) => (
                  <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setMode(k)} className={`flex-1 rounded-md px-3 py-1.5 ${mode === k ? 'bg-[#587B18] text-white' : 'text-[#4A5A4A]'}`}>
                    {label}
                  </button>
                ))}
              </div>
              <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-center">
                {mode === 'every' ? (
                  <div className="flex flex-1 flex-wrap items-center gap-1.5 text-xs text-[#4A5A4A]">
                    <span>1 bagian setiap</span>
                    {PACES.map((p) => (
                      <button key={p} type="button" onClick={() => setPace(p)} aria-pressed={pace === p} className={`rounded-full border px-2.5 py-1 font-semibold ${pace === p ? 'border-[#587B18] bg-white text-[#1A4602]' : 'border-[#D6DFBD] text-[#4A5A4A] hover:bg-white'}`}>
                        {p === 1 ? 'hari' : p === 7 ? 'minggu' : `${p} hari`}
                      </button>
                    ))}
                  </div>
                ) : (
                  <label className="flex flex-1 items-center gap-2 text-xs text-[#4A5A4A]">
                    Selesai seluruhnya pada
                    <input type="date" value={finishBy} min={addDays(today, 1)} onChange={(e) => setFinishBy(e.target.value)} className="h-8 rounded-lg border border-[#DDEADD] bg-white px-2 text-xs font-semibold text-[#1A1F1A] outline-none focus:border-[#587B18]" />
                  </label>
                )}
                <button type="button" onClick={applyPlan} disabled={mode === 'finish_by' && (!finishBy || finishBy <= today)} className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#1A4602] px-3 py-2 text-xs font-semibold text-white hover:bg-[#587B18] disabled:opacity-50">
                  <CalendarRange className="h-3.5 w-3.5" /> Terapkan
                </button>
              </div>
            </div>
          )}

          {/* Daftar bagian */}
          <ol className="space-y-2">
            {rows.map((r, i) => {
              const active = String(activeChapterId) === r.chapter_id
              const wrong = r.draftDate && r.draftDate < today && (r.draftDate ?? '') !== (initial[r.chapter_id] ?? '')
              return (
                <li key={r.chapter_id} className={`rounded-xl border p-3 ${active ? 'border-[#587B18] bg-[#F7FAF7]' : 'border-[#DDEADD]'}`}>
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 text-sm font-semibold text-[#1A1F1A]">
                        <span className="text-xs text-[#4A5A4A]">{i + 1}.</span>
                        <span className="truncate">{r.title}</span>
                        {active && <span className="shrink-0 rounded-full bg-[#F0F7E0] px-1.5 text-[10px] font-semibold text-[#1A4602]">sedang dibuka</span>}
                      </p>
                      <div className="mt-1 flex items-center gap-2">
                        <span className="h-1.5 w-24 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                          <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${r.progress}%` }} />
                        </span>
                        <span className="text-[11px] text-[#4A5A4A]">
                          {r.completed}/{r.lessons} materi
                          {!r.is_done && r.remaining_minutes > 0 ? ` · sisa ±${r.remaining_minutes} mnt` : ''}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 sm:justify-end">
                      {r.is_done ? (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#587B18]">
                          <CheckCircle2 className="h-3.5 w-3.5" /> Selesai {r.finished_on ? shortDate(r.finished_on, year) : ''}
                        </span>
                      ) : (
                        <input
                          type="date"
                          value={r.draftDate ?? ''}
                          min={today}
                          onChange={(e) => setDraft((d) => ({ ...d, [r.chapter_id]: e.target.value }))}
                          aria-label={`Tanggal target ${r.title}`}
                          className={`h-8 rounded-lg border bg-white px-2 text-xs font-semibold outline-none focus:border-[#587B18] ${wrong ? 'border-rose-400' : 'border-[#DDEADD]'}`}
                        />
                      )}
                      {r.draftDate && !r.is_done && (
                        <button type="button" onClick={() => setDraft((d) => ({ ...d, [r.chapter_id]: '' }))} className="rounded-lg p-1.5 text-[#4A5A4A] hover:bg-[#F7FAF7]" aria-label={`Hapus target ${r.title}`} title="Hapus target">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="mt-2">
                    <TargetChip chapter={{ status: r.status, days_left: r.days_left, target_date: r.draftDate, finished_on: r.finished_on }} withDate />
                    {wrong && <span className="ml-2 text-[11px] text-rose-700">Tanggal tidak boleh sebelum hari ini</span>}
                  </div>
                </li>
              )
            })}
          </ol>
        </div>

        <footer className="space-y-3 border-t border-[#DDEADD] bg-[#F7FAF7] px-5 py-3">
          <p className="text-xs text-[#4A5A4A]">
            {lastDate ? (
              <>
                Target selesai seluruhnya <strong className="text-[#1A1F1A]">{shortDate(lastDate, year)}</strong>
                {perDay ? (
                  <>
                    {' '}
                    · butuh sekitar <strong className="text-[#1A1F1A]">{perDay} menit/hari</strong>
                  </>
                ) : null}
                {untargeted > 0 ? ` · ${untargeted} bagian belum punya target` : ''}
              </>
            ) : (
              'Belum ada tanggal target. Isi manual atau pakai isi otomatis di atas.'
            )}
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {rows.some((r) => r.draftDate && !r.is_done) && (
              <button
                type="button"
                onClick={() => setDraft((d) => Object.fromEntries(Object.entries(d).map(([k, v]) => [k, rows.find((r) => r.chapter_id === k)?.is_done ? v : ''])))}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-3.5 w-3.5" /> Kosongkan
              </button>
            )}
            <div className="ml-auto flex gap-2">
              <button type="button" onClick={onClose} className="rounded-xl border border-[#DDEADD] bg-white px-4 py-2 text-sm font-semibold text-[#1A1F1A] hover:bg-[#F7FAF7]">
                Batal
              </button>
              <button
                type="button"
                onClick={submit}
                disabled={changed.length === 0 || invalid.length > 0 || save.isPending}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#587B18] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-50"
              >
                {save.isPending && <Loader2 className="h-4 w-4 animate-spin" />}
                Simpan target{changed.length > 0 ? ` (${changed.length})` : ''}
              </button>
            </div>
          </div>
        </footer>
      </div>
    </div>,
    document.body,
  )
}
