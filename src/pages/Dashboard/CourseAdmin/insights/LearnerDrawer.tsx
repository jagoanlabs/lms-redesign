import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import {
  Award,
  CalendarCheck,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Circle,
  Clock,
  History,
  Loader2,
  Star,
  Timer,
  UserRound,
  X,
} from 'lucide-react'
import { useLearnerDetail, type LearnerScope } from '../../../../hooks/queries/courseInsights'
import { STATUS_LABEL, formatDate, formatDuration, initials, relativeTime, type LearnerRow } from './insightUtils'
import LearnerStatusBadge from './LearnerStatusBadge'

interface LearnerDrawerProps {
  courseId: string
  learner: LearnerRow
  position: { index: number; total: number }
  onPrev?: () => void
  onNext?: () => void
  onClose: () => void
  /** Judul panel; bawaan nama & email peserta. Halaman Siswa memakainya untuk judul kursus. */
  heading?: { title: string; subtitle?: string | null }
  /** Kata untuk tombol navigasi, mis. "Peserta" atau "Kursus". */
  itemLabel?: string
  /** Mentor hanya melihat peserta kursusnya sendiri, tanpa tautan ke halaman Siswa admin. */
  scope?: LearnerScope
}

export default function LearnerDrawer({ courseId, learner, position, onPrev, onNext, onClose, heading, itemLabel = 'Peserta', scope = 'admin' }: LearnerDrawerProps) {
  const { data, isLoading, error } = useLearnerDetail(courseId, learner.participant_id, scope)
  const [openChapters, setOpenChapters] = useState<Record<string, boolean>>({})
  const now = new Date()

  useEffect(() => setOpenChapters({}), [learner.participant_id, courseId])

  useEffect(() => {
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = prev
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      else if (e.key === 'ArrowRight' && onNext) onNext()
      else if (e.key === 'ArrowLeft' && onPrev) onPrev()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, onNext, onPrev])

  const row = data?.participant ?? learner
  const chapters = data?.chapters ?? []
  const maxLessonTime = Math.max(1, ...chapters.flatMap((c) => c.sub_chapters.map((s) => s.time_spent)))
  const bestScore = row.best_score

  const facts = [
    { Icon: CalendarCheck, label: 'Terdaftar', value: formatDate(row.enrolled_at, true) },
    { Icon: History, label: 'Terakhir akses', value: relativeTime(row.last_accessed_at, now), sub: row.last_accessed_at ? formatDate(row.last_accessed_at, true) : undefined },
    { Icon: Timer, label: 'Waktu belajar', value: formatDuration(row.time_spent) },
    { Icon: Award, label: 'Skor tes terbaik', value: bestScore !== null ? String(Math.round(bestScore)) : '—', sub: row.quiz_attempts ? `${row.quiz_attempts}× percobaan` : 'Belum ada tes' },
  ]

  return createPortal(
    <div className="fixed inset-0 z-[60] flex justify-end" role="dialog" aria-modal="true" aria-labelledby="learner-title">
      <div className="absolute inset-0 bg-[#1A1F1A]/40 backdrop-blur-[1px]" onClick={onClose} aria-hidden="true" />
      <aside className="animate-drawer-in relative flex h-full w-full max-w-[600px] flex-col bg-white shadow-2xl">
        <header className="flex items-center gap-3 border-b border-[#DDEADD] px-5 py-3.5">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#F0F7E0] text-sm font-bold text-[#1A4602]">
            {initials(heading?.title ?? row.name)}
          </span>
          <div className="min-w-0 flex-1">
            <h2 id="learner-title" className="truncate text-base font-bold text-[#1A1F1A]">
              {heading?.title ?? row.name}
            </h2>
            <p className="truncate text-xs text-[#4A5A4A]">{heading ? heading.subtitle : row.email}</p>
          </div>
          <span className="hidden text-xs text-[#4A5A4A] sm:inline">
            {position.index + 1} dari {position.total}
          </span>
          <button type="button" onClick={onPrev} disabled={!onPrev} className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-30" aria-label={`${itemLabel} sebelumnya`} title="Sebelumnya (←)">
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button type="button" onClick={onNext} disabled={!onNext} className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7] disabled:opacity-30" aria-label={`${itemLabel} berikutnya`} title="Berikutnya (→)">
            <ChevronRight className="h-4 w-4" />
          </button>
          <button type="button" onClick={onClose} className="rounded-lg p-2 text-[#4A5A4A] hover:bg-[#F7FAF7]" aria-label="Tutup" title="Tutup (Esc)">
            <X className="h-4 w-4" />
          </button>
        </header>

        <div className="flex-1 space-y-5 overflow-y-auto px-5 py-5">
          {/* Progres */}
          <div className="rounded-2xl border border-[#D6DFBD] bg-[#F4F7EA] p-4">
            <div className="flex items-center justify-between">
              <LearnerStatusBadge status={row.status} />
              {row.completed_at && <span className="text-xs text-[#587B18]">Selesai {formatDate(row.completed_at)}</span>}
            </div>
            <div className="mt-3 flex items-end justify-between">
              <p className="text-3xl font-bold text-[#1A4602]">{row.progress}%</p>
              <p className="text-sm text-[#4A5A4A]">
                {row.completed_lessons} dari {row.total_lessons} materi
              </p>
            </div>
            <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-white" role="progressbar" aria-valuenow={row.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progres ${STATUS_LABEL[row.status]}`}>
              <div className="h-full rounded-full bg-[#587B18] transition-all" style={{ width: `${row.progress}%` }} />
            </div>
          </div>

          {!heading && scope === 'admin' && (
            <Link
              to={`/students/${row.participant_id}`}
              className="flex items-center gap-2 rounded-xl border border-[#DDEADD] px-3 py-2 text-sm font-semibold text-[#587B18] hover:bg-[#F7FAF7]"
            >
              <UserRound className="h-4 w-4" aria-hidden="true" /> Lihat performa siswa ini di semua kursus
              <ChevronRight className="ml-auto h-4 w-4" aria-hidden="true" />
            </Link>
          )}

          <dl className="grid grid-cols-2 gap-3">
            {facts.map(({ Icon, label, value, sub }) => (
              <div key={label} className="rounded-xl border border-[#DDEADD] p-3">
                <dt className="flex items-center gap-1.5 text-xs text-[#4A5A4A]">
                  <Icon className="h-3.5 w-3.5 text-[#587B18]" aria-hidden="true" /> {label}
                </dt>
                <dd className="mt-1 font-semibold text-[#1A1F1A]">{value}</dd>
                {sub && <dd className="text-[11px] text-[#4A5A4A]">{sub}</dd>}
              </div>
            ))}
          </dl>

          {/* Detail penyelesaian & waktu per bagian */}
          <section aria-labelledby="lessons-title">
            <div className="mb-2 flex items-center justify-between">
              <h3 id="lessons-title" className="text-sm font-semibold text-[#1A1F1A]">
                Penyelesaian & waktu per bagian
              </h3>
              {chapters.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const allOpen = chapters.every((c) => openChapters[c.id])
                    setOpenChapters(Object.fromEntries(chapters.map((c) => [c.id, !allOpen])))
                  }}
                  className="text-xs font-semibold text-[#587B18] hover:underline"
                >
                  {chapters.every((c) => openChapters[c.id]) ? 'Tutup semua' : 'Buka semua'}
                </button>
              )}
            </div>
            {isLoading ? (
              <div className="flex items-center gap-2 py-6 text-sm text-[#4A5A4A]">
                <Loader2 className="h-4 w-4 animate-spin" /> Memuat detail…
              </div>
            ) : error ? (
              <p className="rounded-xl bg-amber-50 px-3 py-2 text-xs text-amber-800">Detail peserta gagal dimuat.</p>
            ) : chapters.length === 0 ? (
              <p className="rounded-xl bg-[#F7FAF7] px-3 py-4 text-center text-xs text-[#4A5A4A]">Kursus ini belum punya materi.</p>
            ) : (
              <ul className="space-y-2">
                {chapters.map((chapter, ci) => {
                  const open = Boolean(openChapters[chapter.id])
                  const pct = chapter.total ? Math.round((chapter.completed / chapter.total) * 100) : 0
                  return (
                    <li key={chapter.id} className="overflow-hidden rounded-xl border border-[#DDEADD]">
                      <button
                        type="button"
                        onClick={() => setOpenChapters((s) => ({ ...s, [chapter.id]: !open }))}
                        aria-expanded={open}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left hover:bg-[#F7FAF7]"
                      >
                        <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[11px] font-bold ${pct === 100 ? 'bg-[#587B18] text-white' : 'bg-[#F0F7E0] text-[#1A4602]'}`}>
                          {pct === 100 ? <CheckCircle2 className="h-4 w-4" /> : ci + 1}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-medium text-[#1A1F1A]">{chapter.title}</span>
                          <span className="text-xs text-[#4A5A4A]">
                            {chapter.completed}/{chapter.total} materi · {formatDuration(chapter.time_spent)}
                          </span>
                        </span>
                        <span className="h-1.5 w-16 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                          <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${pct}%` }} />
                        </span>
                        <ChevronDown className={`h-4 w-4 text-[#4A5A4A] transition-transform ${open ? 'rotate-180' : ''}`} />
                      </button>
                      {open && (
                        <ul className="divide-y divide-[#DDEADD] border-t border-[#DDEADD] bg-[#FCFDFB]">
                          {chapter.sub_chapters.map((sub) => (
                            <li key={sub.id} className="flex items-center gap-3 px-3 py-2.5">
                              {sub.is_completed ? (
                                <CheckCircle2 className="h-4 w-4 shrink-0 text-[#587B18]" aria-label="Selesai" />
                              ) : (
                                <Circle className="h-4 w-4 shrink-0 text-[#C5D0C5]" aria-label="Belum selesai" />
                              )}
                              <div className="min-w-0 flex-1">
                                <p className="truncate text-sm text-[#1A1F1A]">{sub.title}</p>
                                <p className="text-[11px] text-[#4A5A4A]">
                                  {sub.is_completed
                                    ? `Selesai ${sub.completed_at ? formatDate(sub.completed_at, true) : ''}`
                                    : sub.last_accessed_at
                                      ? `Dibuka ${relativeTime(sub.last_accessed_at, now)}`
                                      : 'Belum dibuka'}
                                </p>
                              </div>
                              <div className="w-28 shrink-0 text-right">
                                <p className="text-xs font-semibold text-[#1A1F1A]">{sub.time_spent ? formatDuration(sub.time_spent) : '—'}</p>
                                <div className="mt-1 h-1 overflow-hidden rounded-full bg-[#EEF3EE]" aria-hidden="true">
                                  <div className="h-full rounded-full bg-[#C9D829]" style={{ width: `${(sub.time_spent / maxLessonTime) * 100}%` }} />
                                </div>
                                {sub.estimated_minutes ? <p className="mt-0.5 text-[10px] text-[#4A5A4A]">estimasi {sub.estimated_minutes} mnt</p> : null}
                              </div>
                            </li>
                          ))}
                        </ul>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
          </section>

          {/* Skor tes */}
          <section aria-labelledby="quiz-title">
            <h3 id="quiz-title" className="mb-2 text-sm font-semibold text-[#1A1F1A]">
              Skor tes
            </h3>
            {data && data.quiz_attempts.length > 0 ? (
              <ul className="divide-y divide-[#DDEADD] rounded-xl border border-[#DDEADD]">
                {data.quiz_attempts.map((a, i) => (
                  <li key={i} className="flex items-center gap-3 px-3 py-2.5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-[#1A1F1A]">{a.title}</p>
                      <p className="text-[11px] text-[#4A5A4A]">
                        {formatDate(a.taken_at, true)}
                        {a.passing_score !== null ? ` · batas lulus ${Math.round(a.passing_score)}` : ''}
                      </p>
                    </div>
                    <span className="text-lg font-bold text-[#1A1F1A]">{a.score !== null ? Math.round(a.score) : '—'}</span>
                    <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${a.is_passed ? 'bg-[#F0F7E0] text-[#1A4602]' : 'bg-red-50 text-red-700'}`}>
                      {a.is_passed ? 'Lulus' : 'Belum lulus'}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="rounded-xl bg-[#F7FAF7] px-3 py-3 text-xs text-[#4A5A4A]">
                {isLoading ? 'Memuat…' : 'Peserta belum mengerjakan tes di kursus ini.'}
              </p>
            )}
          </section>

          {/* Ulasan */}
          {data?.review && (
            <section className="rounded-xl border border-[#DDEADD] p-3" aria-label="Ulasan peserta">
              <div className="flex items-center gap-1" aria-label={`Rating ${data.review.rating} dari 5`}>
                {[1, 2, 3, 4, 5].map((s) => (
                  <Star key={s} className={`h-4 w-4 ${s <= data.review!.rating ? 'fill-amber-400 text-amber-400' : 'text-[#DDEADD]'}`} />
                ))}
                <span className="ml-2 text-xs text-[#4A5A4A]">{formatDate(data.review.created_at)}</span>
              </div>
              {data.review.comment && <p className="mt-1.5 text-sm text-[#1A1F1A]">“{data.review.comment}”</p>}
            </section>
          )}

          <p className="flex items-start gap-1.5 text-[11px] text-[#4A5A4A]">
            <Clock className="mt-0.5 h-3 w-3 shrink-0" /> Waktu belajar dicatat saat peserta membuka halaman belajar. Data sebelum pencatatan per bagian aktif hanya tersedia sebagai total.
          </p>
        </div>
      </aside>
    </div>,
    document.body,
  )
}
