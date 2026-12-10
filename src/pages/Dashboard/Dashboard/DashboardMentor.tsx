import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  AlertTriangle,
  Award,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  CreditCard,
  Gauge,
  RefreshCw,
  Search,
  Star,
  Timer,
  User,
  Users,
  X,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../../../components/DashboardLayout'
import QuickActionCard from '../../../components/QuickActionCard'
import MentorApprovalNotice from '../../../components/MentorApprovalNotice'
import { useMentorCompleteness } from '../../../hooks/useMentorCompleteness'
import { useMentorApproval } from '../../../hooks/useMentorApproval'
import { useMentorDashboard } from '../../../hooks/queries/account'
import LearnerDrawer from '../CourseAdmin/insights/LearnerDrawer'
import LearnerStatusBadge from '../CourseAdmin/insights/LearnerStatusBadge'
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
} from '../CourseAdmin/insights/insightUtils'
import { monthlySeries, yearsOf, type MonthlyPoint } from './adminOverview'
import { EMPTY_LEARNING, byCourse, learnerKey, statusShare, type MentorLearning } from './mentorLearning'

interface MentorDashboardData {
  total_participants?: number
  total_courses?: number
  average_rating?: number | string
  pending_enrollments?: number
  participant_growth?: MonthlyPoint[]
  learning?: MentorLearning
}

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

const AXIS = { fontSize: 11, stroke: '#4A5A4A', tickLine: false, axisLine: false } as const

const DashboardMentor: React.FC = () => {
  const dashboardQuery = useMentorDashboard()
  const data = (dashboardQuery.data as MentorDashboardData | null | undefined) ?? null
  const loading = dashboardQuery.isPending
  const learning = data?.learning ?? EMPTY_LEARNING
  const s = learning.summary

  const { loading: completenessLoading, error: completenessError, profileCompletion, hasBankAccount } = useMentorCompleteness()
  // Selama akun ditinjau, langkah lengkapi profil sudah tampil di kartu status
  const awaitingApproval = !useMentorApproval().canCreateCourse

  const [course, setCourse] = useState('all')
  const [filter, setFilter] = useState<LearnerFilter>('all')
  const [sort, setSort] = useState<LearnerSort>('recent')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [openKey, setOpenKey] = useState<string | null>(null)
  const [year, setYear] = useState(() => new Date().getFullYear())
  const tableRef = useRef<HTMLElement>(null)
  const now = useMemo(() => new Date(dashboardQuery.dataUpdatedAt || Date.now()), [dashboardQuery.dataUpdatedAt])

  const inCourse = useMemo(() => byCourse(learning.learners, course), [learning.learners, course])
  const counts = useMemo(() => countLearners(inCourse, now), [inCourse, now])
  const share = statusShare(counts)
  const visible = useMemo(() => sortLearners(filterLearners(inCourse, filter, query, now), sort), [inCourse, filter, query, sort, now])
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  useEffect(() => setPage(1), [course, filter, query, sort])

  const openIndex = openKey ? visible.findIndex((l) => learnerKey(l) === openKey) : -1
  const openLearner = openIndex >= 0 ? visible[openIndex] : openKey ? learning.learners.find((l) => learnerKey(l) === openKey) : undefined

  const years = useMemo(() => yearsOf([data?.participant_growth ?? []]), [data])
  const monthly = useMemo(() => monthlySeries(data?.participant_growth, year), [data, year])
  const monthlyTotal = monthly.reduce((sum, p) => sum + p.value, 0)

  const showCourse = (courseId: string, status: LearnerFilter = 'all') => {
    setCourse(courseId)
    setFilter(status)
    tableRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const kpis = [
    {
      Icon: Users,
      title: 'Peserta',
      value: s.learners.toLocaleString('id-ID'),
      sub: `${s.enrollments} pendaftaran · ${s.active_7d} aktif 7 hari terakhir`,
    },
    {
      Icon: Gauge,
      title: 'Rata-rata progres',
      value: `${Math.round(s.avg_progress)}%`,
      sub: `${s.completed} selesai · tingkat penyelesaian ${s.completion_rate}%`,
      bar: s.avg_progress,
    },
    {
      Icon: Timer,
      title: 'Waktu belajar',
      value: formatDuration(s.total_time_spent),
      sub: `Rata-rata ${formatDuration(s.avg_time_spent)} per peserta`,
    },
    {
      Icon: Award,
      title: 'Skor tes rata-rata',
      value: s.avg_score !== null ? String(Math.round(s.avg_score)) : '—',
      sub: s.avg_score !== null ? 'Dari skor terbaik tiap peserta' : 'Belum ada peserta yang mengerjakan tes',
    },
  ]

  return (
    <DashboardLayout title="Dashboard Mentor">
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Dashboard Mentor</h1>
            <p className="mt-1 text-sm text-[#4A5A4A]">Pantau progres, waktu belajar, dan skor peserta di kursus Anda.</p>
          </div>
          <div className="flex items-center gap-3">
            {data && <span className="hidden text-xs text-[#4A5A4A] sm:inline">Diperbarui {relativeTime(now, new Date())}</span>}
            <button
              type="button"
              onClick={() => dashboardQuery.refetch()}
              disabled={dashboardQuery.isFetching}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${dashboardQuery.isFetching ? 'animate-spin' : ''}`} /> Segarkan
            </button>
          </div>
        </div>

        <MentorApprovalNotice />

        {!completenessLoading && (
          <div className="space-y-3">
            {!awaitingApproval && profileCompletion && profileCompletion.completionPercentage < 100 && (
              <QuickActionCard
                title="Profil Belum Lengkap"
                description={`Profil Anda baru ${profileCompletion.completionPercentage}% lengkap. Lengkapi data untuk meningkatkan kredibilitas sebagai mentor.`}
                icon={User}
                actionText="Lengkapi Profil"
                actionLink="/profile"
                type="warning"
              />
            )}
            {!hasBankAccount && (
              <QuickActionCard
                title="Belum Ada Akun Bank"
                description="Tambahkan akun bank untuk menerima pembayaran dari peserta kursus Anda."
                icon={CreditCard}
                actionText="Tambah Akun Bank"
                actionLink="/bank"
                type="info"
              />
            )}
          </div>
        )}

        {(dashboardQuery.isError || completenessError) && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {dashboardQuery.isError ? 'Data dashboard gagal dimuat.' : completenessError}
            </span>
            {dashboardQuery.isError && (
              <button type="button" onClick={() => dashboardQuery.refetch()} className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-semibold">
                Coba lagi
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="space-y-6" aria-busy="true" aria-label="Memuat dashboard">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-36 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
            <div className="h-96 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : (
          <>
            {/* KPI */}
            <section className="space-y-3" aria-label="Ringkasan">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {kpis.map(({ Icon, title, value, sub, bar }, i) => {
                  const hero = i === 0
                  return (
                    <div
                      key={title}
                      className={`rounded-2xl p-5 ${hero ? 'bg-gradient-to-br from-[#1A4602] via-[#2D591C] to-[#587B18] text-white shadow-md' : 'border border-[#DDEADD] bg-white'}`}
                    >
                      <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${hero ? 'bg-white/15 text-[#C9D829]' : 'bg-[#F0F7E0] text-[#587B18]'}`}>
                        <Icon className="h-4 w-4" />
                      </span>
                      <p className={`mt-4 text-3xl font-bold tracking-tight ${hero ? 'text-white' : 'text-[#1A1F1A]'}`}>{value}</p>
                      <p className={`text-sm font-semibold ${hero ? 'text-white' : 'text-[#1A1F1A]'}`}>{title}</p>
                      {bar !== undefined && (
                        <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                          <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${Math.min(100, bar)}%` }} />
                        </span>
                      )}
                      <p className={`mt-1 text-xs ${hero ? 'text-white/80' : 'text-[#4A5A4A]'}`}>{sub}</p>
                    </div>
                  )
                })}
              </div>
              <div className="flex flex-wrap gap-2 text-xs">
                <Link to="/courses-dashboard" className="inline-flex items-center gap-1.5 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-3 py-1.5 font-semibold text-[#1A4602] hover:border-[#587B18]">
                  <BookOpen className="h-3.5 w-3.5" /> {data?.total_courses ?? 0} kursus saya
                </Link>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-3 py-1.5 font-semibold text-[#1A4602]">
                  <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" /> Rating {Number(data?.average_rating ?? 0) > 0 ? Number(data?.average_rating).toFixed(1) : '—'}
                </span>
                <Link
                  to="/enrollment-dashboard"
                  className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 font-semibold hover:border-[#587B18] ${
                    (data?.pending_enrollments ?? 0) > 0 ? 'border-amber-300 bg-amber-50 text-amber-800' : 'border-[#D6DFBD] bg-[#F4F7EA] text-[#1A4602]'
                  }`}
                >
                  <ClipboardList className="h-3.5 w-3.5" /> {data?.pending_enrollments ?? 0} pendaftaran menunggu verifikasi
                </Link>
              </div>
            </section>

            {/* Progres peserta */}
            <section ref={tableRef} id="progres-peserta" className="scroll-mt-24 rounded-2xl border border-[#DDEADD] bg-white shadow-sm" aria-labelledby="learners-title">
              <div className="flex flex-col gap-4 border-b border-[#DDEADD] p-4 sm:p-5">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 id="learners-title" className="font-semibold text-[#1A1F1A]">
                      Detail progres peserta
                    </h2>
                    <p className="text-xs text-[#4A5A4A]">Klik peserta untuk melihat penyelesaian dan waktu di setiap bagian</p>
                  </div>
                  <select
                    value={course}
                    onChange={(e) => setCourse(e.target.value)}
                    aria-label="Pilih kursus"
                    className="h-9 w-full rounded-xl border border-[#DDEADD] bg-white px-2.5 text-sm font-semibold outline-none focus:border-[#587B18] sm:w-72"
                  >
                    <option value="all">Semua kursus ({learning.learners.length} pendaftaran)</option>
                    {learning.courses.map((c) => (
                      <option key={c.course_id} value={c.course_id}>
                        {c.title} ({c.participants ?? 0})
                      </option>
                    ))}
                  </select>
                </div>

                {share.total > 0 && (
                  <div>
                    <div className="flex h-2.5 gap-0.5 overflow-hidden rounded-full" aria-hidden="true">
                      {FUNNEL.map((f) => share[f.key] > 0 && <span key={f.key} className={f.color} style={{ width: `${share[f.key]}%` }} />)}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#4A5A4A]">
                      {FUNNEL.map((f) => (
                        <button key={f.key} type="button" onClick={() => setFilter(filter === f.key ? 'all' : f.key)} className="inline-flex items-center gap-1.5 hover:text-[#1A1F1A]">
                          <span className={`h-2.5 w-2.5 rounded-sm ${f.color}`} aria-hidden="true" />
                          {f.label} <strong className="text-[#1A1F1A]">{counts[f.key]}</strong>
                        </button>
                      ))}
                    </div>
                  </div>
                )}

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
                    <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">{inCourse.length === 0 ? 'Belum ada peserta' : 'Tidak ada peserta yang cocok'}</p>
                    <p className="mt-1 text-xs text-[#4A5A4A]">
                      {inCourse.length === 0 ? 'Peserta muncul di sini setelah pendaftarannya disetujui.' : 'Coba ubah filter atau kata pencarian.'}
                    </p>
                  </div>
                ) : (
                  <>
                    <div className="hidden overflow-x-auto rounded-xl border border-[#DDEADD] lg:block">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#DDEADD] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                            <th className="px-4 py-3">Peserta</th>
                            {course === 'all' && <th className="px-4 py-3">Kursus</th>}
                            <th className="px-4 py-3">Terdaftar</th>
                            <th className="w-48 px-4 py-3">Progres</th>
                            <th className="px-4 py-3">Waktu belajar</th>
                            <th className="px-4 py-3">Terakhir akses</th>
                            <th className="px-4 py-3 text-center">Skor tes</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DDEADD]">
                          {pageRows.map((l) => {
                            const key = learnerKey(l)
                            const inactive = isInactive(l, now)
                            return (
                              <tr
                                key={key}
                                onClick={() => setOpenKey(key)}
                                onKeyDown={(e) => e.key === 'Enter' && setOpenKey(key)}
                                tabIndex={0}
                                className={`cursor-pointer outline-none transition-colors hover:bg-[#F7FAF7] focus-visible:bg-[#F0F7E0] ${openKey === key ? 'bg-[#F0F7E0]' : ''}`}
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2.5">
                                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0F7E0] text-[11px] font-bold text-[#1A4602]">{initials(l.name)}</span>
                                    <div className="min-w-0">
                                      <p className="truncate font-semibold text-[#1A1F1A]">{l.name}</p>
                                      <LearnerStatusBadge status={l.status} />
                                    </div>
                                  </div>
                                </td>
                                {course === 'all' && (
                                  <td className="max-w-[14rem] px-4 py-3">
                                    <p className="line-clamp-2 text-xs text-[#1A1F1A]" title={l.course_title}>
                                      {l.course_title}
                                    </p>
                                  </td>
                                )}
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
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-2 lg:hidden">
                      {pageRows.map((l) => (
                        <li key={learnerKey(l)} className="min-w-0">
                          <button type="button" onClick={() => setOpenKey(learnerKey(l))} className="w-full rounded-xl border border-[#DDEADD] p-3 text-left hover:bg-[#F7FAF7]">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate font-semibold text-[#1A1F1A]">{l.name}</p>
                              <LearnerStatusBadge status={l.status} />
                            </div>
                            {course === 'all' && <p className="truncate text-xs text-[#4A5A4A]">{l.course_title}</p>}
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
                        Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, visible.length)} dari {visible.length} pendaftaran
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

            <div className="grid gap-4 xl:grid-cols-5">
              {/* Performa per kursus */}
              <section className="min-w-0 rounded-2xl border border-[#DDEADD] bg-white p-4 shadow-sm sm:p-5 xl:col-span-3" aria-labelledby="courses-title">
                <div className="flex items-center justify-between">
                  <h2 id="courses-title" className="font-semibold text-[#1A1F1A]">
                    Progres per kursus
                  </h2>
                  <span className="text-xs text-[#4A5A4A]">Klik untuk lihat pesertanya</span>
                </div>
                {learning.courses.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-[#F7FAF7] px-3 py-8 text-center text-sm text-[#4A5A4A]">
                    Belum ada kursus.{' '}
                    <Link to="/courses-dashboard" className="font-semibold text-[#587B18] hover:underline">
                      Buat kursus
                    </Link>
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[#EEF3EE]">
                    {learning.courses.map((c) => (
                      <li key={c.course_id}>
                        <button
                          type="button"
                          onClick={() => showCourse(c.course_id)}
                          className={`grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-3 text-left hover:bg-[#F7FAF7] ${course === c.course_id ? 'bg-[#F4F7EA]' : ''}`}
                        >
                          <span className="min-w-0">
                            <span className="flex items-center gap-2">
                              <span className="truncate text-sm font-semibold text-[#1A1F1A]">{c.title}</span>
                              {!c.is_published && <span className="shrink-0 rounded-full bg-[#F7FAF7] px-2 py-0.5 text-[10px] font-semibold text-[#4A5A4A]">Draft</span>}
                            </span>
                            <span className="mt-1.5 flex items-center gap-2">
                              <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                                <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${c.avg_progress ?? 0}%` }} />
                              </span>
                              <span className="w-24 text-right text-[11px] text-[#4A5A4A]">progres {Math.round(c.avg_progress ?? 0)}%</span>
                            </span>
                            <span className="mt-1 block text-[11px] text-[#4A5A4A]">
                              {c.completed ?? 0} selesai · {formatDuration(c.time_spent ?? 0)} belajar
                              {c.rating ? ` · ★ ${c.rating.toFixed(1)}` : ''}
                            </span>
                          </span>
                          <span className="text-right">
                            <span className="block text-lg font-bold text-[#1A1F1A]">{c.participants ?? 0}</span>
                            <span className="text-[11px] text-[#4A5A4A]">peserta</span>
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </section>

              {/* Pendaftaran per bulan */}
              <section className="min-w-0 rounded-2xl border border-[#DDEADD] bg-white p-4 shadow-sm sm:p-5 xl:col-span-2" aria-labelledby="growth-title">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 id="growth-title" className="font-semibold text-[#1A1F1A]">
                      Pendaftaran per bulan, {year}
                    </h2>
                    <p className="text-sm text-[#4A5A4A]">
                      <strong className="text-[#1A1F1A]">{monthlyTotal}</strong> pendaftaran di {year}
                    </p>
                  </div>
                  <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Tahun" className="h-8 rounded-lg border border-[#DDEADD] bg-white px-2 text-xs font-semibold outline-none focus:border-[#587B18]">
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="mt-4 h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={monthly} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                      <CartesianGrid vertical={false} stroke="#EEF3EE" />
                      <XAxis dataKey="label" {...AXIS} interval={0} fontSize={10} />
                      <YAxis {...AXIS} allowDecimals={false} width={32} />
                      <Tooltip
                        cursor={{ fill: '#F0F7E0' }}
                        contentStyle={{ fontSize: '12px', borderRadius: '10px', borderColor: '#DDEADD' }}
                        formatter={(v) => [`${v} pendaftaran`, 'Pendaftaran']}
                      />
                      <Bar dataKey="value" fill="#587B18" radius={[4, 4, 0, 0]} maxBarSize={28} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </section>
            </div>
          </>
        )}
      </div>

      {openLearner && (
        <LearnerDrawer
          scope="mentor"
          courseId={openLearner.course_id}
          learner={openLearner}
          heading={{ title: openLearner.name, subtitle: openLearner.course_title }}
          position={{ index: Math.max(0, openIndex), total: Math.max(1, visible.length) }}
          onPrev={openIndex > 0 ? () => setOpenKey(learnerKey(visible[openIndex - 1])) : undefined}
          onNext={openIndex >= 0 && openIndex < visible.length - 1 ? () => setOpenKey(learnerKey(visible[openIndex + 1])) : undefined}
          onClose={() => setOpenKey(null)}
        />
      )}
    </DashboardLayout>
  )
}

export default DashboardMentor
