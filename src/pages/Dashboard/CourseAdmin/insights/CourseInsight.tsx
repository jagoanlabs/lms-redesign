import React, { useEffect, useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Eye,
  ImageIcon,
  Pencil,
  RefreshCw,
  Search,
  Star,
  Timer,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import DashboardLayout from '../../../../components/DashboardLayout'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { useCourseInsightDetail } from '../../../../hooks/queries/courseInsights'
import LearnerDrawer from './LearnerDrawer'
import LearnerStatusBadge from './LearnerStatusBadge'
import {
  countLearners,
  filterLearners,
  formatDate,
  formatDuration,
  initials,
  isInactive,
  relativeTime,
  sortLearners,
  type LearnerFilter,
  type LearnerSort,
} from './insightUtils'

const PAGE_SIZE = 10

const FILTERS: { key: LearnerFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'in_progress', label: 'Sedang belajar' },
  { key: 'completed', label: 'Selesai' },
  { key: 'not_started', label: 'Belum mulai' },
  { key: 'inactive', label: 'Tidak aktif 14 hari' },
]

const SORTS: { key: LearnerSort; label: string }[] = [
  { key: 'recent', label: 'Akses terbaru' },
  { key: 'progress_desc', label: 'Progres tertinggi' },
  { key: 'progress_asc', label: 'Progres terendah' },
  { key: 'time_desc', label: 'Waktu terlama' },
  { key: 'enrolled_desc', label: 'Daftar terbaru' },
  { key: 'name', label: 'Nama (A–Z)' },
]

const FUNNEL = [
  { key: 'not_started' as const, label: 'Belum mulai', color: 'bg-[#DDEADD]' },
  { key: 'in_progress' as const, label: 'Sedang belajar', color: 'bg-[#C9D829]' },
  { key: 'completed' as const, label: 'Selesai', color: 'bg-[#587B18]' },
]

function Stars({ value }: { value: number | null }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`h-3.5 w-3.5 ${value !== null && s <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-[#DDEADD]'}`} />
      ))}
    </span>
  )
}

const CourseInsight: React.FC = () => {
  const { courseId } = useParams<{ courseId: string }>()
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const { data, isLoading, error, refetch, isFetching, dataUpdatedAt } = useCourseInsightDetail(courseId)

  const [filter, setFilter] = useState<LearnerFilter>('all')
  const [sort, setSort] = useState<LearnerSort>('recent')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const [thumbFailed, setThumbFailed] = useState(false)
  // "Sekarang" mengikuti waktu data dimuat agar status tidak aktif konsisten
  const now = useMemo(() => (dataUpdatedAt ? new Date(dataUpdatedAt) : new Date()), [dataUpdatedAt])

  const learners = useMemo(() => data?.participants ?? [], [data])
  const counts = useMemo(() => countLearners(learners, now), [learners, now])
  const visible = useMemo(() => sortLearners(filterLearners(learners, filter, query, now), sort), [learners, filter, query, sort, now])
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  useEffect(() => setPage(1), [filter, query, sort])

  const openIndex = openId ? visible.findIndex((l) => l.participant_id === openId) : -1
  const openLearner = openIndex >= 0 ? visible[openIndex] : openId ? learners.find((l) => l.participant_id === openId) : undefined

  if (role !== 'admin') return <Navigate to="/courses-dashboard" replace />

  const s = data?.summary
  const course = data?.course
  const totalRatings = s ? Object.values(s.rating_distribution).reduce((a, b) => a + b, 0) : 0
  const lessonRows = (data?.lessons ?? []).flatMap((c, ci) => c.sub_chapters.map((sub, si) => ({ ...sub, chapter: c.title, label: `${ci + 1}.${si + 1}` })))
  const maxCompleted = Math.max(1, s?.participants ?? 0)
  // Materi dengan penurunan terbesar dibanding materi sebelumnya
  const biggestDrop = lessonRows.reduce<{ label: string; title: string; drop: number } | null>((best, l, i) => {
    if (i === 0) return best
    const drop = lessonRows[i - 1].completed - l.completed
    return drop > 0 && (!best || drop > best.drop) ? { label: l.label, title: l.title, drop } : best
  }, null)

  const kpis = s
    ? [
        { Icon: Users, label: 'Jumlah peserta', value: String(s.participants), sub: `${s.active_7d} aktif 7 hari terakhir` },
        { Icon: TrendingUp, label: 'Persentase penyelesaian', value: `${s.completion_rate}%`, sub: `${s.completed} selesai · rata-rata progres ${s.avg_progress}%` },
        { Icon: Star, label: 'Rating kursus', value: s.rating !== null ? s.rating.toFixed(1) : '—', sub: s.reviews ? `${s.reviews} ulasan` : 'Belum ada ulasan', stars: s.rating },
        { Icon: Timer, label: 'Rata-rata waktu belajar', value: formatDuration(s.avg_time_spent), sub: `Total ${formatDuration(s.total_time_spent)}` },
        { Icon: Award, label: 'Skor tes rata-rata', value: s.avg_score !== null ? String(Math.round(s.avg_score)) : '—', sub: s.avg_score !== null ? 'Skor terbaik tiap peserta' : 'Belum ada tes dikerjakan' },
      ]
    : []

  return (
    <DashboardLayout title="Kursus">
      <div className="w-full space-y-6">
        <Link to="/courses-dashboard" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Semua kursus
        </Link>

        {error ? (
          <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-12 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
            <p className="mt-2 font-semibold text-[#1A1F1A]">Data kursus gagal dimuat</p>
            <button type="button" onClick={() => refetch()} className="mt-3 rounded-xl border border-[#DDEADD] bg-white px-3 py-1.5 text-sm font-semibold">
              Coba lagi
            </button>
          </div>
        ) : isLoading || !data || !s || !course ? (
          <div className="space-y-4" aria-busy="true" aria-label="Memuat data kursus">
            <div className="h-28 animate-pulse rounded-2xl bg-white" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : (
          <>
            {/* Kepala kursus */}
            <header className="flex flex-col gap-4 rounded-2xl border border-[#DDEADD] bg-white p-5 sm:flex-row sm:items-center">
              {course.thumbnail && !thumbFailed ? (
                <img src={getAssetUrl(course.thumbnail)} alt="" onError={() => setThumbFailed(true)} className="h-20 w-32 shrink-0 rounded-xl object-cover" />
              ) : (
                <span className="flex h-20 w-32 shrink-0 items-center justify-center rounded-xl bg-[#F0F7E0] text-[#587B18]">
                  <ImageIcon className="h-6 w-6" />
                </span>
              )}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${course.is_published ? 'bg-[#F0F7E0] text-[#1A4602]' : 'bg-[#F7FAF7] text-[#4A5A4A]'}`}>
                    {course.is_published ? 'Published' : 'Draft'}
                  </span>
                  {course.category && <span className="rounded-full border border-[#D6DFBD] px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#1A4602]">{course.category}</span>}
                </div>
                <h1 className="mt-1.5 text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">{course.title}</h1>
                <p className="mt-1 text-sm text-[#4A5A4A]">
                  {course.mentor ? `oleh ${course.mentor} · ` : ''}
                  {s.chapters} bab · {s.lessons} materi · {course.price > 0 ? `Rp${course.price.toLocaleString('id-ID')}` : 'Gratis'}
                </p>
              </div>
              <div className="flex gap-2 self-start sm:self-center">
                <button type="button" onClick={() => refetch()} disabled={isFetching} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDEADD] px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60">
                  <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${isFetching ? 'animate-spin' : ''}`} /> Segarkan
                </button>
                <a href={`/course/${course.id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDEADD] px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7]">
                  <Eye className="h-3.5 w-3.5 text-[#587B18]" /> Lihat halaman
                </a>
              </div>
            </header>

            {/* KPI */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {kpis.map(({ Icon, label, value, sub, stars }) => (
                <div key={label} className="rounded-2xl border border-[#DDEADD] bg-white p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 flex items-center gap-2 text-2xl font-bold text-[#1A1F1A]">
                    {value} {stars !== undefined && <Stars value={stars} />}
                  </p>
                  <p className="text-sm font-medium text-[#1A1F1A]">{label}</p>
                  <p className="mt-0.5 text-xs text-[#4A5A4A]">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
              {/* Sebaran status */}
              <section className="rounded-2xl border border-[#DDEADD] bg-white p-5 lg:col-span-2" aria-labelledby="funnel-title">
                <div className="flex items-center justify-between">
                  <h2 id="funnel-title" className="font-semibold text-[#1A1F1A]">
                    Status belajar peserta
                  </h2>
                  <span className="text-xs text-[#4A5A4A]">Klik untuk memfilter daftar</span>
                </div>
                {s.participants === 0 ? (
                  <p className="mt-4 rounded-xl bg-[#F7FAF7] px-4 py-6 text-center text-sm text-[#4A5A4A]">Belum ada peserta yang terdaftar.</p>
                ) : (
                  <>
                    <div className="mt-4 flex h-4 overflow-hidden rounded-full bg-[#F7FAF7]">
                      {FUNNEL.map((f) => (s[f.key] ? <div key={f.key} className={f.color} style={{ width: `${(s[f.key] / s.participants) * 100}%` }} title={`${f.label}: ${s[f.key]}`} /> : null))}
                    </div>
                    <div className="mt-4 grid grid-cols-3 gap-2">
                      {FUNNEL.map((f) => (
                        <button
                          key={f.key}
                          type="button"
                          onClick={() => {
                            setFilter(filter === f.key ? 'all' : f.key)
                            document.getElementById('learners')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                          }}
                          aria-pressed={filter === f.key}
                          className={`rounded-xl border p-3 text-left transition-colors hover:bg-[#F7FAF7] ${filter === f.key ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD]'}`}
                        >
                          <span className="flex items-center gap-1.5 text-xs text-[#4A5A4A]">
                            <span className={`h-2.5 w-2.5 rounded-full ${f.color}`} /> {f.label}
                          </span>
                          <span className="mt-1 block text-xl font-bold text-[#1A1F1A]">{s[f.key]}</span>
                          <span className="text-[11px] text-[#4A5A4A]">{Math.round((s[f.key] / s.participants) * 100)}% peserta</span>
                        </button>
                      ))}
                    </div>
                    {counts.inactive > 0 && (
                      <button
                        type="button"
                        onClick={() => {
                          setFilter('inactive')
                          document.getElementById('learners')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                        }}
                        className="mt-3 flex w-full items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-left text-xs text-amber-900 hover:bg-amber-100"
                      >
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                        <span>
                          <strong>{counts.inactive} peserta</strong> belum selesai dan tidak membuka kursus lebih dari 14 hari. Lihat daftarnya →
                        </span>
                      </button>
                    )}
                  </>
                )}
              </section>

              {/* Rating */}
              <section className="rounded-2xl border border-[#DDEADD] bg-white p-5" aria-labelledby="rating-title">
                <h2 id="rating-title" className="font-semibold text-[#1A1F1A]">
                  Rating kursus
                </h2>
                <div className="mt-3 flex items-end gap-2">
                  <span className="text-4xl font-bold text-[#1A1F1A]">{s.rating !== null ? s.rating.toFixed(1) : '—'}</span>
                  <div className="pb-1">
                    <Stars value={s.rating} />
                    <p className="text-xs text-[#4A5A4A]">{s.reviews} ulasan</p>
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const n = s.rating_distribution[String(star)] ?? 0
                    return (
                      <li key={star} className="flex items-center gap-2 text-xs text-[#4A5A4A]">
                        <span className="w-6">{star}★</span>
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]">
                          <span className="block h-full rounded-full bg-amber-400" style={{ width: totalRatings ? `${(n / totalRatings) * 100}%` : 0 }} />
                        </span>
                        <span className="w-6 text-right">{n}</span>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </div>

            {/* Penyelesaian per materi */}
            {lessonRows.length > 0 && (
              <section className="rounded-2xl border border-[#DDEADD] bg-white p-5" aria-labelledby="lesson-title">
                <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                  <h2 id="lesson-title" className="font-semibold text-[#1A1F1A]">
                    Penyelesaian per materi
                  </h2>
                  {biggestDrop && s.participants > 0 && (
                    <p className="text-xs text-amber-800">
                      Penurunan terbesar di materi {biggestDrop.label} “{biggestDrop.title}” ({biggestDrop.drop} peserta berhenti)
                    </p>
                  )}
                </div>
                <ol className="mt-4 max-h-80 space-y-2 overflow-y-auto pr-1">
                  {lessonRows.map((l) => (
                    <li key={l.id} className="grid grid-cols-[2.5rem_minmax(0,1fr)_minmax(0,40%)_4.5rem] items-center gap-3 text-sm">
                      <span className="text-xs font-semibold text-[#4A5A4A]">{l.label}</span>
                      <span className="truncate text-[#1A1F1A]" title={`${l.chapter} — ${l.title}`}>
                        {l.title}
                      </span>
                      <span className="flex items-center gap-2">
                        <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]">
                          <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${(l.completed / maxCompleted) * 100}%` }} />
                        </span>
                        <span className="w-14 text-right text-xs text-[#4A5A4A]">
                          {l.completed}/{s.participants}
                        </span>
                      </span>
                      <span className="text-right text-xs text-[#4A5A4A]" title="Rata-rata waktu di materi ini">
                        {l.avg_time ? formatDuration(l.avg_time) : '—'}
                      </span>
                    </li>
                  ))}
                </ol>
              </section>
            )}

            {/* Daftar peserta */}
            <section id="learners" className="scroll-mt-24 rounded-2xl border border-[#DDEADD] bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[#DDEADD] p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-[#1A1F1A]">Peserta & performa</h2>
                  <span className="text-xs text-[#4A5A4A]">Klik peserta untuk detail</span>
                </div>
                <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
                  <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter peserta">
                    {FILTERS.map((f) => {
                      const active = filter === f.key
                      return (
                        <button
                          key={f.key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setFilter(f.key)}
                          className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${active ? 'bg-[#F0F7E0] text-[#1A4602]' : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'}`}
                        >
                          {f.label}
                          <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-[#587B18] text-white' : 'bg-[#F7FAF7]'}`}>{counts[f.key]}</span>
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1 xl:w-60 xl:flex-none">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5A4A]" aria-hidden="true" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari nama atau email…"
                        aria-label="Cari peserta"
                        className="h-9 w-full rounded-xl border border-[#DDEADD] pl-9 pr-8 text-sm outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/20"
                      />
                      {query && (
                        <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#4A5A4A]" aria-label="Hapus pencarian">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <select value={sort} onChange={(e) => setSort(e.target.value as LearnerSort)} aria-label="Urutkan peserta" className="h-9 rounded-xl border border-[#DDEADD] bg-white px-2.5 text-sm outline-none focus:border-[#587B18]">
                      {SORTS.map((o) => (
                        <option key={o.key} value={o.key}>
                          {o.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5">
                {pageRows.length === 0 ? (
                  <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-12 text-center">
                    <Users className="h-8 w-8 text-[#587B18]/60" />
                    <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">{learners.length === 0 ? 'Belum ada peserta' : 'Tidak ada peserta yang cocok'}</p>
                    <p className="mt-1 text-xs text-[#4A5A4A]">
                      {learners.length === 0 ? 'Peserta muncul di sini setelah pendaftarannya disetujui.' : 'Coba ubah filter atau kata pencarian.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="hidden overflow-hidden rounded-xl border border-[#DDEADD] lg:block">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#DDEADD] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                            <th className="px-4 py-3">Peserta</th>
                            <th className="px-4 py-3">Terdaftar</th>
                            <th className="px-4 py-3 w-56">Progres</th>
                            <th className="px-4 py-3">Waktu belajar</th>
                            <th className="px-4 py-3">Terakhir akses</th>
                            <th className="px-4 py-3 text-center">Skor tes</th>
                            <th className="px-4 py-3">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DDEADD]">
                          {pageRows.map((l) => {
                            const inactive = isInactive(l, now)
                            return (
                              <tr
                                key={l.participant_id}
                                onClick={() => setOpenId(l.participant_id)}
                                onKeyDown={(e) => e.key === 'Enter' && setOpenId(l.participant_id)}
                                tabIndex={0}
                                className={`cursor-pointer outline-none transition-colors hover:bg-[#F7FAF7] focus-visible:bg-[#F0F7E0] ${openId === l.participant_id ? 'bg-[#F0F7E0]' : ''}`}
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F7E0] text-[11px] font-bold text-[#1A4602]">{initials(l.name)}</span>
                                    <div className="min-w-0">
                                      <p className="truncate font-semibold text-[#1A1F1A]">{l.name}</p>
                                      <p className="truncate text-xs text-[#4A5A4A]">{l.email}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-xs text-[#4A5A4A]">{formatDate(l.enrolled_at)}</td>
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2">
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]">
                                      <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${l.progress}%` }} />
                                    </span>
                                    <span className="w-10 text-right text-xs font-semibold text-[#1A1F1A]">{l.progress}%</span>
                                  </div>
                                  <p className="mt-0.5 text-[11px] text-[#4A5A4A]">
                                    {l.completed_lessons}/{l.total_lessons} materi
                                  </p>
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-[#1A1F1A]">{formatDuration(l.time_spent)}</td>
                                <td className={`whitespace-nowrap px-4 py-3 text-xs ${inactive ? 'font-semibold text-amber-700' : 'text-[#4A5A4A]'}`}>
                                  {inactive && <AlertTriangle className="mr-1 inline h-3 w-3" aria-hidden="true" />}
                                  {relativeTime(l.last_accessed_at, now)}
                                </td>
                                <td className="px-4 py-3 text-center font-semibold text-[#1A1F1A]">{l.best_score !== null ? Math.round(l.best_score) : <span className="text-[#C5D0C5]">—</span>}</td>
                                <td className="px-4 py-3">
                                  <LearnerStatusBadge status={l.status} />
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-2 lg:hidden">
                      {pageRows.map((l) => (
                        <li key={l.participant_id}>
                          <button type="button" onClick={() => setOpenId(l.participant_id)} className="w-full rounded-xl border border-[#DDEADD] p-3 text-left hover:bg-[#F7FAF7]">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate font-semibold text-[#1A1F1A]">{l.name}</p>
                              <LearnerStatusBadge status={l.status} />
                            </div>
                            <div className="mt-2 flex items-center gap-2">
                              <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]">
                                <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${l.progress}%` }} />
                              </span>
                              <span className="text-xs font-semibold">{l.progress}%</span>
                            </div>
                            <p className="mt-1.5 text-xs text-[#4A5A4A]">
                              {formatDuration(l.time_spent)} · {relativeTime(l.last_accessed_at, now)}
                              {l.best_score !== null ? ` · skor ${Math.round(l.best_score)}` : ''}
                            </p>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col items-center justify-between gap-2 pt-4 text-xs text-[#4A5A4A] sm:flex-row">
                      <span>
                        Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, visible.length)} dari {visible.length} peserta
                      </span>
                      {totalPages > 1 && (
                        <div className="flex items-center gap-1.5">
                          <button type="button" disabled={currentPage <= 1} onClick={() => setPage(currentPage - 1)} className="rounded-lg border border-[#DDEADD] p-1.5 disabled:opacity-40" aria-label="Halaman sebelumnya">
                            <ChevronLeft className="h-4 w-4" />
                          </button>
                          <span className="px-2">
                            {currentPage} / {totalPages}
                          </span>
                          <button type="button" disabled={currentPage >= totalPages} onClick={() => setPage(currentPage + 1)} className="rounded-lg border border-[#DDEADD] p-1.5 disabled:opacity-40" aria-label="Halaman berikutnya">
                            <ChevronRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </section>

            <div className="flex flex-wrap gap-2 text-xs text-[#4A5A4A]">
              <BookOpen className="h-3.5 w-3.5" /> Dibuat {formatDate(course.created_at)}
              <button type="button" onClick={() => navigate('/courses-dashboard')} className="ml-auto inline-flex items-center gap-1 font-semibold text-[#587B18] hover:underline">
                <Pencil className="h-3 w-3" /> Kelola konten di daftar kursus
              </button>
            </div>
          </>
        )}
      </div>

      {openLearner && courseId && (
        <LearnerDrawer
          courseId={courseId}
          learner={openLearner}
          position={{ index: Math.max(0, openIndex), total: Math.max(1, visible.length) }}
          onPrev={openIndex > 0 ? () => setOpenId(visible[openIndex - 1].participant_id) : undefined}
          onNext={openIndex >= 0 && openIndex < visible.length - 1 ? () => setOpenId(visible[openIndex + 1].participant_id) : undefined}
          onClose={() => setOpenId(null)}
        />
      )}
    </DashboardLayout>
  )
}

export default CourseInsight
