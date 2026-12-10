import React, { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  Award,
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  RefreshCw,
  Search,
  Timer,
  TrendingUp,
  Users,
  X,
} from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import { useStudentInsights } from '../../../hooks/queries/studentInsights'
import { formatDate, formatDuration, relativeTime } from '../CourseAdmin/insights/insightUtils'
import StudentAvatar from './StudentAvatar'
import {
  SEGMENT_LABEL,
  countSegments,
  filterStudents,
  isStudentInactive,
  sortStudents,
  studentTotals,
  type StudentRow,
  type StudentSegment,
  type StudentSort,
} from './studentUtils'

const PAGE_SIZE = 10
const SEGMENTS: StudentSegment[] = ['all', 'learning', 'graduated', 'inactive', 'no_course']

const SORTS: { key: StudentSort; label: string }[] = [
  { key: 'recent', label: 'Akses terbaru' },
  { key: 'progress_desc', label: 'Progres tertinggi' },
  { key: 'progress_asc', label: 'Progres terendah' },
  { key: 'time_desc', label: 'Waktu belajar terlama' },
  { key: 'courses_desc', label: 'Kursus terbanyak' },
  { key: 'joined_desc', label: 'Bergabung terbaru' },
  { key: 'name', label: 'Nama (A–Z)' },
]

function ProgressBar({ value }: { value: number }) {
  return (
    <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
      <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${Math.min(100, value)}%` }} />
    </span>
  )
}

/** Ringkas status kursus siswa: "2 kursus · 1 selesai". */
function courseLine(s: StudentRow) {
  if (s.courses === 0) return s.pending_enrollments ? `${s.pending_enrollments} menunggu verifikasi` : 'Belum ikut kursus'
  const parts = [`${s.courses} kursus`]
  if (s.completed) parts.push(`${s.completed} selesai`)
  if (s.pending_enrollments) parts.push(`${s.pending_enrollments} menunggu`)
  return parts.join(' · ')
}

const Students: React.FC = () => {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const { data, isLoading, error, refetch, isFetching, dataUpdatedAt } = useStudentInsights()

  const [segment, setSegment] = useState<StudentSegment>('all')
  const [sort, setSort] = useState<StudentSort>('recent')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const now = useMemo(() => (dataUpdatedAt ? new Date(dataUpdatedAt) : new Date()), [dataUpdatedAt])

  const students = useMemo(() => data ?? [], [data])
  const totals = useMemo(() => studentTotals(students, now), [students, now])
  const counts = useMemo(() => countSegments(students, now), [students, now])
  const visible = useMemo(() => sortStudents(filterStudents(students, segment, query, now), sort), [students, segment, query, sort, now])
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  useEffect(() => setPage(1), [segment, query, sort])

  if (role !== 'admin') return <Navigate to="/dashboard" replace />

  const open = (s: StudentRow) => navigate(`/students/${s.participant_id}`)

  const kpis = [
    { Icon: Users, label: 'Jumlah siswa', value: String(totals.students), sub: `${totals.newThisMonth} baru 30 hari terakhir · ${totals.enrolled} ikut kursus` },
    { Icon: TrendingUp, label: 'Rata-rata progres', value: `${totals.avgProgress}%`, sub: `${totals.completions} dari ${totals.enrollments} kursus diselesaikan` },
    { Icon: Timer, label: 'Total waktu belajar', value: formatDuration(totals.timeSpent), sub: `${totals.active7d} siswa belajar 7 hari terakhir` },
    { Icon: Award, label: 'Skor tes rata-rata', value: totals.avgScore !== null ? String(Math.round(totals.avgScore)) : '—', sub: totals.avgScore !== null ? 'Dari skor terbaik tiap siswa' : 'Belum ada tes dikerjakan' },
  ]

  return (
    <DashboardLayout title="Siswa">
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1A1F1A]">Database Siswa</h1>
            <p className="mt-1 text-sm text-[#4A5A4A]">Pantau progres, waktu belajar, dan skor tes setiap siswa di semua kursus.</p>
          </div>
          <button type="button" onClick={() => refetch()} disabled={isFetching} className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60 sm:self-auto">
            <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${isFetching ? 'animate-spin' : ''}`} /> Segarkan
          </button>
        </div>

        {error ? (
          <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-12 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
            <p className="mt-2 font-semibold text-[#1A1F1A]">Data siswa gagal dimuat</p>
            <button type="button" onClick={() => refetch()} className="mt-3 rounded-xl border border-[#DDEADD] bg-white px-3 py-1.5 text-sm font-semibold">
              Coba lagi
            </button>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {kpis.map(({ Icon, label, value, sub }, i) =>
                isLoading ? (
                  <div key={i} className="h-32 animate-pulse rounded-2xl bg-white" />
                ) : (
                  <div key={label} className={`rounded-2xl border p-4 ${i === 0 ? 'border-transparent bg-gradient-to-br from-[#1A4602] to-[#587B18] text-white' : 'border-[#DDEADD] bg-white'}`}>
                    <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${i === 0 ? 'bg-white/15 text-[#C9D829]' : 'bg-[#F0F7E0] text-[#587B18]'}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <p className={`mt-3 text-2xl font-bold ${i === 0 ? 'text-white' : 'text-[#1A1F1A]'}`}>{value}</p>
                    <p className={`text-sm font-medium ${i === 0 ? 'text-white' : 'text-[#1A1F1A]'}`}>{label}</p>
                    <p className={`mt-0.5 text-xs ${i === 0 ? 'text-white/80' : 'text-[#4A5A4A]'}`}>{sub}</p>
                  </div>
                ),
              )}
            </div>

            {counts.inactive > 0 && segment !== 'inactive' && !isLoading && (
              <button
                type="button"
                onClick={() => setSegment('inactive')}
                className="flex w-full items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-left text-sm text-amber-900 hover:bg-amber-100"
              >
                <AlertTriangle className="h-4 w-4 shrink-0" />
                <span>
                  <strong>{counts.inactive} siswa</strong> punya kursus yang belum selesai tetapi tidak belajar lebih dari 14 hari.
                </span>
                <span className="ml-auto shrink-0 font-semibold underline">Lihat</span>
              </button>
            )}

            <section className="rounded-2xl border border-[#DDEADD] bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[#DDEADD] p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-[#1A1F1A]">Daftar siswa</h2>
                  <span className="text-xs text-[#4A5A4A]">Klik siswa untuk melihat performanya</span>
                </div>
                <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
                  <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Segmen siswa">
                    {SEGMENTS.map((key) => {
                      const active = segment === key
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setSegment(key)}
                          className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${active ? 'bg-[#F0F7E0] text-[#1A4602]' : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'}`}
                        >
                          {SEGMENT_LABEL[key]}
                          <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-[#587B18] text-white' : 'bg-[#F7FAF7]'}`}>{counts[key]}</span>
                        </button>
                      )
                    })}
                  </div>
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <div className="relative flex-1 2xl:w-64 2xl:flex-none">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5A4A]" aria-hidden="true" />
                      <input
                        type="search"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Cari nama, email, instansi…"
                        aria-label="Cari siswa"
                        className="h-9 w-full rounded-xl border border-[#DDEADD] pl-9 pr-8 text-sm outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/20"
                      />
                      {query && (
                        <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#4A5A4A]" aria-label="Hapus pencarian">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <select value={sort} onChange={(e) => setSort(e.target.value as StudentSort)} aria-label="Urutkan siswa" className="h-9 rounded-xl border border-[#DDEADD] bg-white px-2.5 text-sm outline-none focus:border-[#587B18]">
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
                {isLoading ? (
                  <div className="space-y-2" aria-busy="true" aria-label="Memuat siswa">
                    {Array.from({ length: 6 }).map((_, i) => (
                      <div key={i} className="h-14 animate-pulse rounded-xl bg-[#F7FAF7]" />
                    ))}
                  </div>
                ) : pageRows.length === 0 ? (
                  <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-12 text-center">
                    <GraduationCap className="h-8 w-8 text-[#587B18]/60" />
                    <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">{students.length === 0 ? 'Belum ada siswa' : 'Tidak ada siswa yang cocok'}</p>
                    <p className="mt-1 text-xs text-[#4A5A4A]">{students.length === 0 ? 'Siswa muncul di sini setelah mendaftar akun.' : 'Coba ubah segmen atau kata pencarian.'}</p>
                  </div>
                ) : (
                  <>
                    <div className="hidden overflow-hidden rounded-xl border border-[#DDEADD] lg:block">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#DDEADD] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                            <th className="px-4 py-3">Siswa</th>
                            <th className="px-4 py-3">Kursus</th>
                            <th className="w-52 px-4 py-3">Rata-rata progres</th>
                            <th className="px-4 py-3">Waktu belajar</th>
                            <th className="px-4 py-3">Terakhir akses</th>
                            <th className="px-4 py-3 text-center">Skor tes</th>
                            <th className="w-8 px-2 py-3" aria-label="Buka" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DDEADD]">
                          {pageRows.map((s) => {
                            const inactive = isStudentInactive(s, now)
                            return (
                              <tr
                                key={s.participant_id}
                                onClick={() => open(s)}
                                onKeyDown={(e) => e.key === 'Enter' && open(s)}
                                tabIndex={0}
                                className="cursor-pointer outline-none transition-colors hover:bg-[#F7FAF7] focus-visible:bg-[#F0F7E0]"
                              >
                                <td className="px-4 py-3">
                                  <div className="flex items-center gap-2.5">
                                    <StudentAvatar name={s.name} avatar={s.avatar} />
                                    <div className="min-w-0">
                                      <p className="flex items-center gap-1.5 truncate font-semibold text-[#1A1F1A]">
                                        {s.name}
                                        {!s.is_active && <span className="rounded-full bg-gray-100 px-1.5 text-[10px] font-semibold text-gray-600">Nonaktif</span>}
                                      </p>
                                      <p className="truncate text-xs text-[#4A5A4A]">{s.email}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="px-4 py-3">
                                  <p className="text-[#1A1F1A]">{courseLine(s)}</p>
                                  <p className="text-[11px] text-[#4A5A4A]">Bergabung {formatDate(s.joined_at)}</p>
                                </td>
                                <td className="px-4 py-3">
                                  {s.courses > 0 ? (
                                    <>
                                      <div className="flex items-center gap-2">
                                        <ProgressBar value={s.avg_progress} />
                                        <span className="w-12 text-right text-xs font-semibold text-[#1A1F1A]">{Math.round(s.avg_progress)}%</span>
                                      </div>
                                      <p className="mt-0.5 text-[11px] text-[#4A5A4A]">
                                        {s.completed_lessons}/{s.total_lessons} materi
                                      </p>
                                    </>
                                  ) : (
                                    <span className="text-xs text-[#C5D0C5]">—</span>
                                  )}
                                </td>
                                <td className="whitespace-nowrap px-4 py-3 text-[#1A1F1A]">{s.courses > 0 ? formatDuration(s.time_spent) : <span className="text-[#C5D0C5]">—</span>}</td>
                                <td className={`whitespace-nowrap px-4 py-3 text-xs ${inactive ? 'font-semibold text-amber-700' : 'text-[#4A5A4A]'}`}>
                                  {inactive && <AlertTriangle className="mr-1 inline h-3 w-3" aria-hidden="true" />}
                                  {s.courses > 0 ? relativeTime(s.last_accessed_at, now) : '—'}
                                </td>
                                <td className="px-4 py-3 text-center font-semibold text-[#1A1F1A]">{s.avg_score !== null ? Math.round(s.avg_score) : <span className="text-[#C5D0C5]">—</span>}</td>
                                <td className="px-2 py-3 text-[#4A5A4A]">
                                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                                </td>
                              </tr>
                            )
                          })}
                        </tbody>
                      </table>
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-2 lg:hidden">
                      {pageRows.map((s) => (
                        <li key={s.participant_id}>
                          <button type="button" onClick={() => open(s)} className="w-full rounded-xl border border-[#DDEADD] p-3 text-left hover:bg-[#F7FAF7]">
                            <div className="flex items-center gap-2.5">
                              <StudentAvatar name={s.name} avatar={s.avatar} />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold text-[#1A1F1A]">{s.name}</p>
                                <p className="truncate text-xs text-[#4A5A4A]">{courseLine(s)}</p>
                              </div>
                              <ChevronRight className="h-4 w-4 shrink-0 text-[#4A5A4A]" />
                            </div>
                            {s.courses > 0 && (
                              <>
                                <div className="mt-2 flex items-center gap-2">
                                  <ProgressBar value={s.avg_progress} />
                                  <span className="text-xs font-semibold">{Math.round(s.avg_progress)}%</span>
                                </div>
                                <p className={`mt-1.5 text-xs ${isStudentInactive(s, now) ? 'text-amber-700' : 'text-[#4A5A4A]'}`}>
                                  {formatDuration(s.time_spent)} · {relativeTime(s.last_accessed_at, now)}
                                  {s.avg_score !== null ? ` · skor ${Math.round(s.avg_score)}` : ''}
                                </p>
                              </>
                            )}
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col items-center justify-between gap-2 pt-4 text-xs text-[#4A5A4A] sm:flex-row">
                      <span>
                        Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, visible.length)} dari {visible.length} siswa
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
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Students
