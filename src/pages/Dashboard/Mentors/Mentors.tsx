import React, { useEffect, useMemo, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import {
  AlertTriangle,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Presentation,
  RefreshCw,
  Search,
  Star,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import { useMentorInsights } from '../../../hooks/queries/mentorInsights'
import { formatDate, relativeTime } from '../CourseAdmin/insights/insightUtils'
import StudentAvatar from '../Students/StudentAvatar'
import MentorStatusBadge from './MentorStatusBadge'
import {
  SEGMENT_LABEL,
  countSegments,
  filterMentors,
  formatRupiah,
  formatRupiahShort,
  mentorTotals,
  sortMentors,
  type MentorRow,
  type MentorSegment,
  type MentorSort,
} from './mentorUtils'

const PAGE_SIZE = 10
const SEGMENTS: MentorSegment[] = ['all', 'teaching', 'pending', 'no_course', 'rejected']

const SORTS: { key: MentorSort; label: string }[] = [
  { key: 'participants', label: 'Peserta terbanyak' },
  { key: 'revenue', label: 'Pendapatan tertinggi' },
  { key: 'rating', label: 'Rating tertinggi' },
  { key: 'completion', label: 'Penyelesaian tertinggi' },
  { key: 'courses', label: 'Kursus terbanyak' },
  { key: 'activity', label: 'Aktivitas peserta terbaru' },
  { key: 'joined', label: 'Bergabung terbaru' },
  { key: 'name', label: 'Nama (A–Z)' },
]

function courseLine(m: MentorRow) {
  if (m.courses === 0) return 'Belum ada kursus'
  return [`${m.published} terbit`, m.drafts ? `${m.drafts} draft` : null].filter(Boolean).join(' · ')
}

const Mentors: React.FC = () => {
  const navigate = useNavigate()
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const { data, isLoading, error, refetch, isFetching, dataUpdatedAt } = useMentorInsights()

  const [segment, setSegment] = useState<MentorSegment>('all')
  const [sort, setSort] = useState<MentorSort>('participants')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const now = useMemo(() => (dataUpdatedAt ? new Date(dataUpdatedAt) : new Date()), [dataUpdatedAt])

  const mentors = useMemo(() => data ?? [], [data])
  const totals = useMemo(() => mentorTotals(mentors), [mentors])
  const counts = useMemo(() => countSegments(mentors), [mentors])
  const visible = useMemo(() => sortMentors(filterMentors(mentors, segment, query), sort), [mentors, segment, query, sort])
  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageRows = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)
  useEffect(() => setPage(1), [segment, query, sort])

  if (role !== 'admin') return <Navigate to="/dashboard" replace />

  const open = (m: MentorRow) => navigate(`/mentors/${m.mentor_id}`)

  const kpis = [
    { Icon: Presentation, label: 'Jumlah mentor', value: String(totals.mentors), sub: `${totals.approved} disetujui · ${totals.teaching} aktif mengajar` },
    { Icon: BookOpen, label: 'Kursus terbit', value: String(totals.published), sub: `${totals.participants} peserta · ${totals.completionRate}% selesai` },
    { Icon: Star, label: 'Rating rata-rata', value: totals.rating !== null ? totals.rating.toFixed(1) : '—', sub: totals.reviews ? `Dari ${totals.reviews} ulasan` : 'Belum ada ulasan' },
    { Icon: Wallet, label: 'Total pendapatan', value: formatRupiahShort(totals.revenue), sub: totals.pendingEnrollments ? `${totals.pendingEnrollments} pendaftaran menunggu verifikasi` : 'Dari pembayaran yang disetujui' },
  ]

  return (
    <DashboardLayout title="Mentor">
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-[#1A1F1A]">Database Mentor</h1>
            <p className="mt-1 text-sm text-[#4A5A4A]">Pantau kursus, peserta, rating, dan pendapatan setiap mentor.</p>
          </div>
          <button type="button" onClick={() => refetch()} disabled={isFetching} className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60 sm:self-auto">
            <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${isFetching ? 'animate-spin' : ''}`} /> Segarkan
          </button>
        </div>

        {error ? (
          <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-12 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
            <p className="mt-2 font-semibold text-[#1A1F1A]">Data mentor gagal dimuat</p>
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
                    <p className={`mt-3 text-2xl font-bold ${i === 0 ? 'text-white' : 'text-[#1A1F1A]'}`} title={label === 'Total pendapatan' ? formatRupiah(totals.revenue) : undefined}>
                      {value}
                    </p>
                    <p className={`text-sm font-medium ${i === 0 ? 'text-white' : 'text-[#1A1F1A]'}`}>{label}</p>
                    <p className={`mt-0.5 text-xs ${i === 0 ? 'text-white/80' : 'text-[#4A5A4A]'}`}>{sub}</p>
                  </div>
                ),
              )}
            </div>

            {counts.pending > 0 && segment !== 'pending' && !isLoading && (
              <button
                type="button"
                onClick={() => setSegment('pending')}
                className="flex w-full items-center gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-left text-sm text-amber-900 hover:bg-amber-100"
              >
                <UserCheck className="h-4 w-4 shrink-0" />
                <span>
                  <strong>{counts.pending} mentor</strong> menunggu persetujuan. Tinjau profilnya lalu setujui atau tolak.
                </span>
                <span className="ml-auto shrink-0 font-semibold underline">Tinjau</span>
              </button>
            )}

            <section className="rounded-2xl border border-[#DDEADD] bg-white shadow-sm">
              <div className="flex flex-col gap-3 border-b border-[#DDEADD] p-4 sm:p-5">
                <div className="flex items-center justify-between">
                  <h2 className="font-semibold text-[#1A1F1A]">Daftar mentor</h2>
                  <span className="text-xs text-[#4A5A4A]">Klik mentor untuk melihat performanya</span>
                </div>
                <div className="flex flex-col gap-3 2xl:flex-row 2xl:items-center 2xl:justify-between">
                  <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Segmen mentor">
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
                          <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-[#587B18] text-white' : key === 'pending' && counts.pending ? 'bg-amber-100 text-amber-800' : 'bg-[#F7FAF7]'}`}>{counts[key]}</span>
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
                        placeholder="Cari nama, email, keahlian…"
                        aria-label="Cari mentor"
                        className="h-9 w-full rounded-xl border border-[#DDEADD] pl-9 pr-8 text-sm outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/20"
                      />
                      {query && (
                        <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#4A5A4A]" aria-label="Hapus pencarian">
                          <X className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                    <select value={sort} onChange={(e) => setSort(e.target.value as MentorSort)} aria-label="Urutkan mentor" className="h-9 rounded-xl border border-[#DDEADD] bg-white px-2.5 text-sm outline-none focus:border-[#587B18]">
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
                  <div className="space-y-2" aria-busy="true" aria-label="Memuat mentor">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <div key={i} className="h-14 animate-pulse rounded-xl bg-[#F7FAF7]" />
                    ))}
                  </div>
                ) : pageRows.length === 0 ? (
                  <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-12 text-center">
                    <Users className="h-8 w-8 text-[#587B18]/60" />
                    <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">{mentors.length === 0 ? 'Belum ada mentor' : 'Tidak ada mentor yang cocok'}</p>
                    <p className="mt-1 text-xs text-[#4A5A4A]">{mentors.length === 0 ? 'Mentor muncul di sini setelah mendaftar sebagai mentor.' : 'Coba ubah segmen atau kata pencarian.'}</p>
                  </div>
                ) : (
                  <>
                    <div className="hidden overflow-hidden rounded-xl border border-[#DDEADD] lg:block">
                      <table className="w-full text-left text-sm">
                        <thead>
                          <tr className="border-b border-[#DDEADD] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                            <th className="px-4 py-3">Mentor</th>
                            <th className="px-4 py-3">Kursus</th>
                            <th className="px-4 py-3">Peserta</th>
                            <th className="w-44 px-4 py-3">Penyelesaian</th>
                            <th className="px-4 py-3">Rating</th>
                            <th className="px-4 py-3">Pendapatan</th>
                            <th className="w-8 px-2 py-3" aria-label="Buka" />
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#DDEADD]">
                          {pageRows.map((m) => (
                            <tr
                              key={m.mentor_id}
                              onClick={() => open(m)}
                              onKeyDown={(e) => e.key === 'Enter' && open(m)}
                              tabIndex={0}
                              className="cursor-pointer outline-none transition-colors hover:bg-[#F7FAF7] focus-visible:bg-[#F0F7E0]"
                            >
                              <td className="px-4 py-3">
                                <div className="flex items-center gap-2.5">
                                  <StudentAvatar name={m.name} avatar={m.avatar} />
                                  <div className="min-w-0">
                                    <p className="flex flex-wrap items-center gap-1.5 font-semibold text-[#1A1F1A]">
                                      <span className="truncate">{m.name}</span>
                                      {m.status !== 'approved' && <MentorStatusBadge status={m.status} short />}
                                    </p>
                                    <p className="truncate text-xs text-[#4A5A4A]">{m.job_role || m.email}</p>
                                  </div>
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <p className="text-[#1A1F1A]">{courseLine(m)}</p>
                                <p className="text-[11px] text-[#4A5A4A]">Bergabung {formatDate(m.joined_at)}</p>
                              </td>
                              <td className="px-4 py-3">
                                <p className="font-semibold text-[#1A1F1A]">{m.participants}</p>
                                <p className={`whitespace-nowrap text-[11px] ${m.pending_enrollments ? 'font-semibold text-amber-700' : 'text-[#4A5A4A]'}`}>
                                  {m.pending_enrollments ? `${m.pending_enrollments} menunggu verifikasi` : m.last_activity ? `Aktif ${relativeTime(m.last_activity, now)}` : 'Belum ada aktivitas'}
                                </p>
                              </td>
                              <td className="px-4 py-3">
                                {m.participants > 0 ? (
                                  <>
                                    <div className="flex items-center gap-2">
                                      <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                                        <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${m.completion_rate}%` }} />
                                      </span>
                                      <span className="w-12 text-right text-xs font-semibold text-[#1A1F1A]">{m.completion_rate}%</span>
                                    </div>
                                    <p className="mt-0.5 text-[11px] text-[#4A5A4A]">
                                      {m.completed} selesai · progres {Math.round(m.avg_progress)}%
                                    </p>
                                  </>
                                ) : (
                                  <span className="text-xs text-[#C5D0C5]">—</span>
                                )}
                              </td>
                              <td className="px-4 py-3">
                                {m.rating !== null ? (
                                  <>
                                    <p className="flex items-center gap-1 font-semibold text-[#1A1F1A]">
                                      <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" /> {m.rating.toFixed(1)}
                                    </p>
                                    <p className="whitespace-nowrap text-[11px] text-[#4A5A4A]">{m.reviews} ulasan</p>
                                  </>
                                ) : (
                                  <span className="whitespace-nowrap text-xs text-[#4A5A4A]">Belum dinilai</span>
                                )}
                              </td>
                              <td className="whitespace-nowrap px-4 py-3 font-semibold text-[#1A1F1A]" title={formatRupiah(m.revenue)}>
                                {m.revenue ? formatRupiahShort(m.revenue) : <span className="font-normal text-[#C5D0C5]">—</span>}
                              </td>
                              <td className="px-2 py-3 text-[#4A5A4A]">
                                <ChevronRight className="h-4 w-4" aria-hidden="true" />
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <ul className="grid gap-2 sm:grid-cols-2 lg:hidden">
                      {pageRows.map((m) => (
                        <li key={m.mentor_id}>
                          <button type="button" onClick={() => open(m)} className="w-full rounded-xl border border-[#DDEADD] p-3 text-left hover:bg-[#F7FAF7]">
                            <div className="flex items-center gap-2.5">
                              <StudentAvatar name={m.name} avatar={m.avatar} />
                              <div className="min-w-0 flex-1">
                                <p className="truncate font-semibold text-[#1A1F1A]">{m.name}</p>
                                <p className="truncate text-xs text-[#4A5A4A]">{m.job_role || m.email}</p>
                              </div>
                              {m.status !== 'approved' ? <MentorStatusBadge status={m.status} short /> : <ChevronRight className="h-4 w-4 shrink-0 text-[#4A5A4A]" />}
                            </div>
                            <dl className="mt-3 grid grid-cols-3 gap-2 text-xs">
                              <div>
                                <dt className="text-[#4A5A4A]">Kursus</dt>
                                <dd className="font-semibold text-[#1A1F1A]">{m.published} terbit</dd>
                              </div>
                              <div>
                                <dt className="text-[#4A5A4A]">Peserta</dt>
                                <dd className="font-semibold text-[#1A1F1A]">{m.participants}</dd>
                              </div>
                              <div>
                                <dt className="text-[#4A5A4A]">Rating</dt>
                                <dd className="font-semibold text-[#1A1F1A]">{m.rating !== null ? `★ ${m.rating.toFixed(1)}` : '—'}</dd>
                              </div>
                            </dl>
                          </button>
                        </li>
                      ))}
                    </ul>

                    <div className="flex flex-col items-center justify-between gap-2 pt-4 text-xs text-[#4A5A4A] sm:flex-row">
                      <span>
                        Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, visible.length)} dari {visible.length} mentor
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

export default Mentors
