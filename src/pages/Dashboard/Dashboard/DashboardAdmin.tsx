import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertCircle,
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  ChevronRight,
  Clock,
  GraduationCap,
  Presentation,
  RefreshCw,
  Star,
  Timer,
  Wallet,
} from 'lucide-react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import DashboardLayout from '../../../components/DashboardLayout'
import { DashboardAdminApi } from '../../../utils/api/dashboard'
import { formatDuration, relativeTime } from '../CourseAdmin/insights/insightUtils'
import StudentAvatar from '../Students/StudentAvatar'
import { formatRupiah, formatRupiahShort } from '../Mentors/mentorUtils'
import NeedsAttentionPanel from './NeedsAttentionPanel'
import { changePct, monthlySeries, shortDate, yearsOf, type AdminOverview, type MonthlyPoint } from './adminOverview'

interface AdminDashboardData {
  total_revenue?: number
  monthly_revenue?: MonthlyPoint[]
  participant_growth?: MonthlyPoint[]
  overview?: AdminOverview
}

type AccessRange = 7 | 30
type Trend = 'growth' | 'revenue'
type TopTab = 'courses' | 'mentors' | 'students'

const AXIS = { fontSize: 11, stroke: '#4A5A4A', tickLine: false, axisLine: false } as const
const TOOLTIP_STYLE = { fontSize: '12px', borderRadius: '10px', borderColor: '#DDEADD', boxShadow: '0 4px 16px rgba(26,31,26,0.08)' }

type BreakdownItem = { label: string; value: number | string; warn?: boolean }

/** Baris rincian di kartu Database Utama. */
function Breakdown({ items, hero = false }: { items: BreakdownItem[]; hero?: boolean }) {
  return (
    <dl className={`mt-3 space-y-1.5 border-t pt-3 text-xs ${hero ? 'border-white/15' : 'border-[#EEF3EE]'}`}>
      {items.map((it) => (
        <div key={it.label} className="flex items-baseline justify-between gap-2">
          <dt className={hero ? 'text-white/80' : 'text-[#4A5A4A]'}>{it.label}</dt>
          <dd className={`whitespace-nowrap font-bold ${it.warn ? (hero ? 'text-[#C9D829]' : 'text-amber-700') : hero ? 'text-white' : 'text-[#1A1F1A]'}`}>{it.value}</dd>
        </div>
      ))}
    </dl>
  )
}

const DashboardAdmin: React.FC = () => {
  const [data, setData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loadedAt, setLoadedAt] = useState(() => new Date())
  const [range, setRange] = useState<AccessRange>(30)
  const [trend, setTrend] = useState<Trend>('growth')
  const [top, setTop] = useState<TopTab>('courses')
  const [year, setYear] = useState(() => new Date().getFullYear())

  const load = useCallback(async (initial = false) => {
    if (initial) setLoading(true)
    else setRefreshing(true)
    try {
      setError(null)
      const response = await DashboardAdminApi.getDashboardData()
      setData(response.data)
      setLoadedAt(new Date())
    } catch {
      setError('Data dashboard gagal dimuat.')
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [])

  useEffect(() => {
    load(true)
  }, [load])

  const o = data?.overview
  const years = useMemo(() => yearsOf([data?.participant_growth ?? [], data?.monthly_revenue ?? []]), [data])
  const monthly = useMemo(() => monthlySeries(trend === 'growth' ? data?.participant_growth : data?.monthly_revenue, year), [data, trend, year])
  const monthlyTotal = monthly.reduce((s, p) => s + p.value, 0)

  const daily = useMemo(
    () => (o?.access.daily ?? []).slice(-range).map((d) => ({ ...d, label: shortDate(d.date), minutes: Math.round((d.seconds / 60) * 10) / 10 })),
    [o, range],
  )
  const rangeSeconds = daily.reduce((s, d) => s + d.seconds, 0)
  const accessChange = o ? changePct(o.access.seconds_30d, o.access.seconds_prev_30d) : null
  const maxCourseTime = Math.max(1, ...(o?.access.by_course ?? []).map((c) => c.time_spent))

  const cards: { key: string; Icon: typeof Timer; title: string; value: string; sub: string; to: string; cta: string; items: BreakdownItem[] }[] = o
    ? [
        {
          key: 'participants',
          Icon: GraduationCap,
          title: 'Peserta keseluruhan',
          value: o.participants.total.toLocaleString('id-ID'),
          sub: `+${o.participants.new_30d} bergabung 30 hari terakhir`,
          to: '/students',
          cta: 'Database Siswa',
          items: [
            { label: 'Ikut kursus', value: o.participants.enrolled },
            { label: 'Sedang belajar', value: o.participants.learning },
            { label: 'Tidak aktif 14 hr', value: o.participants.inactive_14d, warn: o.participants.inactive_14d > 0 },
          ],
        },
        {
          key: 'mentors',
          Icon: Presentation,
          title: 'Mentor keseluruhan',
          value: o.mentors.total.toLocaleString('id-ID'),
          sub: `${o.mentors.teaching} aktif mengajar`,
          to: '/mentors',
          cta: 'Database Mentor',
          items: [
            { label: 'Disetujui', value: o.mentors.approved },
            { label: 'Menunggu', value: o.mentors.pending, warn: o.mentors.pending > 0 },
            { label: 'Ditolak', value: o.mentors.rejected },
          ],
        },
        {
          key: 'courses',
          Icon: BookOpen,
          title: 'Kursus keseluruhan',
          value: o.courses.total.toLocaleString('id-ID'),
          sub: `${o.courses.published} terbit · ${o.courses.drafts} draft`,
          to: '/courses-dashboard',
          cta: 'Manajemen Kursus',
          items: [
            { label: 'Pendaftaran', value: o.courses.enrollments },
            { label: 'Penyelesaian', value: `${o.courses.completion_rate}%` },
            { label: `Rating (${o.courses.reviews})`, value: o.courses.rating !== null ? `★ ${o.courses.rating.toFixed(1)}` : '—' },
          ],
        },
        {
          key: 'access',
          Icon: Timer,
          title: 'Total waktu akses',
          value: formatDuration(o.access.total_seconds),
          sub: 'Akumulasi waktu belajar semua peserta',
          to: '#waktu-akses',
          cta: 'Lihat tren',
          items: [
            { label: '30 hari terakhir', value: formatDuration(o.access.seconds_30d) },
            { label: 'Peserta aktif 30 hr', value: o.access.learners_30d },
            { label: 'Rata-rata/peserta', value: formatDuration(o.access.avg_per_learner_30d) },
          ],
        },
      ]
    : []

  return (
    <DashboardLayout title="Dashboard Admin">
      <div className="w-full space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Dashboard Admin</h1>
            <p className="mt-1 text-sm text-[#4A5A4A]">Database utama platform: peserta, mentor, kursus, dan waktu akses belajar.</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-[#4A5A4A] sm:inline">Diperbarui {relativeTime(loadedAt, new Date())}</span>
            <button type="button" onClick={() => load()} disabled={refreshing || loading} className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60">
              <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${refreshing ? 'animate-spin' : ''}`} /> Segarkan
            </button>
          </div>
        </div>

        <NeedsAttentionPanel />

        {error && (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-sm text-amber-900">
            <span className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0" /> {error}
            </span>
            <button type="button" onClick={() => load(!data)} className="rounded-lg border border-amber-300 bg-white px-3 py-1 text-xs font-semibold">
              Coba lagi
            </button>
          </div>
        )}

        {loading ? (
          <div className="space-y-6" aria-busy="true" aria-label="Memuat dashboard">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-48 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : o ? (
          <>
            {/* Database Utama */}
            <section aria-labelledby="db-utama">
              <h2 id="db-utama" className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#4A5A4A]">
                Database utama
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {cards.map(({ key, Icon, title, value, sub, to, cta, items }, i) => {
                  const hero = i === 0
                  const body = (
                    <>
                      <div className="flex items-center justify-between">
                        <span className={`flex h-9 w-9 items-center justify-center rounded-xl ${hero ? 'bg-white/15 text-[#C9D829]' : 'bg-[#F0F7E0] text-[#587B18]'}`}>
                          <Icon className="h-4 w-4" />
                        </span>
                        <span className={`flex items-center gap-1 text-xs font-semibold opacity-80 transition-opacity group-hover:opacity-100 ${hero ? 'text-white' : 'text-[#587B18]'}`}>
                          {cta} <ChevronRight className="h-3.5 w-3.5" />
                        </span>
                      </div>
                      <p className={`mt-4 text-3xl font-bold tracking-tight ${hero ? 'text-white' : 'text-[#1A1F1A]'}`}>{value}</p>
                      <p className={`text-sm font-semibold ${hero ? 'text-white' : 'text-[#1A1F1A]'}`}>{title}</p>
                      <p className={`mt-0.5 text-xs ${hero ? 'text-white/80' : 'text-[#4A5A4A]'}`}>{sub}</p>
                      <Breakdown items={items} hero={hero} />
                    </>
                  )
                  const cls = `group block h-full rounded-2xl p-5 transition-all hover:-translate-y-0.5 hover:shadow-md ${
                    hero ? 'bg-gradient-to-br from-[#1A4602] via-[#2D591C] to-[#587B18] shadow-md' : 'border border-[#DDEADD] bg-white hover:border-[#587B18]/50'
                  }`
                  return to.startsWith('#') ? (
                    <a key={key} href={to} className={cls}>
                      {body}
                    </a>
                  ) : (
                    <Link key={key} to={to} className={cls}>
                      {body}
                    </Link>
                  )
                })}
              </div>
            </section>

            {/* Waktu akses */}
            <section id="waktu-akses" className="scroll-mt-24 grid gap-4 xl:grid-cols-3" aria-labelledby="access-title">
              <div className="min-w-0 rounded-2xl border border-[#DDEADD] bg-white p-4 shadow-sm sm:p-5 xl:col-span-2">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <h2 id="access-title" className="flex items-center gap-2 font-semibold text-[#1A1F1A]">
                      <Clock className="h-4 w-4 text-[#587B18]" /> Waktu akses belajar per hari
                    </h2>
                    <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-[#4A5A4A]">
                      <span>
                        <strong className="text-[#1A1F1A]">{formatDuration(rangeSeconds)}</strong> dalam {range} hari terakhir
                      </span>
                      {range === 30 && accessChange !== null && (
                        <span className={`inline-flex items-center gap-0.5 text-xs font-semibold ${accessChange >= 0 ? 'text-[#587B18]' : 'text-amber-700'}`}>
                          {accessChange >= 0 ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
                          {Math.abs(accessChange)}% dari 30 hari sebelumnya
                        </span>
                      )}
                    </p>
                  </div>
                  <div className="flex self-start rounded-lg bg-[#F7FAF7] p-0.5 text-xs font-semibold" role="tablist" aria-label="Rentang waktu">
                    {([7, 30] as AccessRange[]).map((r) => (
                      <button key={r} type="button" role="tab" aria-selected={range === r} onClick={() => setRange(r)} className={`rounded-md px-3 py-1 ${range === r ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A]'}`}>
                        {r} hari
                      </button>
                    ))}
                  </div>
                </div>
                <div className="mt-4 h-60">
                  {rangeSeconds === 0 ? (
                    <div className="flex h-full flex-col items-center justify-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 text-center">
                      <Clock className="h-7 w-7 text-[#587B18]/60" />
                      <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">Belum ada waktu akses tercatat di rentang ini</p>
                      <p className="mt-1 max-w-sm text-xs text-[#4A5A4A]">
                        Waktu dicatat saat peserta membuka halaman belajar{o.access.tracking_since ? `, sejak ${shortDate(o.access.tracking_since)}` : ''}. Total keseluruhan di atas juga memuat data sebelum pencatatan harian.
                      </p>
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={daily} margin={{ top: 8, right: 4, left: 0, bottom: 0 }} barCategoryGap={range === 7 ? '30%' : '18%'}>
                        <CartesianGrid vertical={false} stroke="#EEF3EE" />
                        <XAxis dataKey="label" {...AXIS} interval={range === 7 ? 0 : 4} />
                        <YAxis {...AXIS} allowDecimals={false} width={56} tickFormatter={(v: number) => (v >= 60 ? (v % 60 ? `${Math.floor(v / 60)}j ${Math.round(v % 60)}m` : `${v / 60} j`) : `${v} m`)} />
                        <Tooltip
                          cursor={{ fill: '#F0F7E0' }}
                          contentStyle={TOOLTIP_STYLE}
                          formatter={(_v, _n, item) => [`${formatDuration(item.payload.seconds)} · ${item.payload.learners} peserta`, 'Waktu belajar']}
                        />
                        <Bar dataKey="minutes" name="Menit belajar" fill="#587B18" radius={[4, 4, 0, 0]} maxBarSize={36} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="min-w-0 rounded-2xl border border-[#DDEADD] bg-white p-4 shadow-sm sm:p-5">
                <h3 className="font-semibold text-[#1A1F1A]">Kursus dengan waktu belajar terbanyak</h3>
                <p className="text-xs text-[#4A5A4A]">Akumulasi seluruh peserta</p>
                {o.access.by_course.length === 0 ? (
                  <p className="mt-4 rounded-xl bg-[#F7FAF7] px-3 py-6 text-center text-xs text-[#4A5A4A]">Belum ada waktu belajar tercatat.</p>
                ) : (
                  <ol className="mt-4 space-y-3">
                    {o.access.by_course.map((c, i) => (
                      <li key={c.course_id}>
                        <Link to={`/courses-dashboard/${c.course_id}`} className="group block">
                          <div className="flex items-baseline justify-between gap-2 text-sm">
                            <span className="truncate text-[#1A1F1A] group-hover:text-[#587B18] group-hover:underline">
                              <span className="mr-1.5 text-xs font-semibold text-[#4A5A4A]">{i + 1}.</span>
                              {c.title}
                            </span>
                            <span className="shrink-0 font-semibold text-[#1A1F1A]">{formatDuration(c.time_spent)}</span>
                          </div>
                          <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#F7FAF7]">
                            <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${(c.time_spent / maxCourseTime) * 100}%` }} />
                          </span>
                          <span className="text-[11px] text-[#4A5A4A]">{c.participants} peserta</span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
              </div>
            </section>

            {/* Tren bulanan */}
            <section className="rounded-2xl border border-[#DDEADD] bg-white p-4 shadow-sm sm:p-5" aria-labelledby="trend-title">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h2 id="trend-title" className="flex items-center gap-2 font-semibold text-[#1A1F1A]">
                    {trend === 'growth' ? <GraduationCap className="h-4 w-4 text-[#587B18]" /> : <Wallet className="h-4 w-4 text-[#587B18]" />}
                    {trend === 'growth' ? `Pendaftaran kursus per bulan, ${year}` : `Pendapatan per bulan, ${year}`}
                  </h2>
                  <p className="mt-1 text-sm text-[#4A5A4A]">
                    {trend === 'growth' ? (
                      <>
                        <strong className="text-[#1A1F1A]">{monthlyTotal.toLocaleString('id-ID')}</strong> pendaftaran di {year}
                      </>
                    ) : (
                      <>
                        <strong className="text-[#1A1F1A]">{formatRupiah(monthlyTotal)}</strong> di {year} · total {formatRupiah(data?.total_revenue ?? 0)} dari pembayaran disetujui
                      </>
                    )}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <div className="flex rounded-lg bg-[#F7FAF7] p-0.5 text-xs font-semibold" role="tablist" aria-label="Data tren">
                    {(['growth', 'revenue'] as Trend[]).map((t) => (
                      <button key={t} type="button" role="tab" aria-selected={trend === t} onClick={() => setTrend(t)} className={`rounded-md px-3 py-1 ${trend === t ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A]'}`}>
                        {t === 'growth' ? 'Pendaftaran' : 'Pendapatan'}
                      </button>
                    ))}
                  </div>
                  <select value={year} onChange={(e) => setYear(Number(e.target.value))} aria-label="Tahun" className="h-8 rounded-lg border border-[#DDEADD] bg-white px-2 text-xs font-semibold outline-none focus:border-[#587B18]">
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              <div className="mt-4 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={monthly} margin={{ top: 8, right: 4, left: 0, bottom: 0 }}>
                    <CartesianGrid vertical={false} stroke="#EEF3EE" />
                    <XAxis dataKey="label" {...AXIS} interval={0} />
                    <YAxis {...AXIS} allowDecimals={false} width={trend === 'revenue' ? 64 : 40} tickFormatter={(v: number) => (trend === 'revenue' ? formatRupiahShort(v) : String(v))} />
                    <Tooltip
                      cursor={{ fill: '#F0F7E0' }}
                      contentStyle={TOOLTIP_STYLE}
                      formatter={(v) => [trend === 'revenue' ? formatRupiah(Number(v)) : `${v} pendaftaran`, trend === 'revenue' ? 'Pendapatan' : 'Pendaftaran']}
                    />
                    <Bar dataKey="value" fill={trend === 'revenue' ? '#1A4602' : '#587B18'} radius={[4, 4, 0, 0]} maxBarSize={40} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </section>

            {/* Teratas */}
            <section className="rounded-2xl border border-[#DDEADD] bg-white shadow-sm" aria-labelledby="top-title">
              <div className="flex flex-col gap-3 border-b border-[#DDEADD] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
                <h2 id="top-title" className="font-semibold text-[#1A1F1A]">
                  Peringkat teratas
                </h2>
                <div className="flex self-start rounded-lg bg-[#F7FAF7] p-0.5 text-xs font-semibold" role="tablist" aria-label="Peringkat">
                  {(
                    [
                      ['courses', 'Kursus'],
                      ['mentors', 'Mentor'],
                      ['students', 'Siswa paling aktif'],
                    ] as [TopTab, string][]
                  ).map(([k, label]) => (
                    <button key={k} type="button" role="tab" aria-selected={top === k} onClick={() => setTop(k)} className={`rounded-md px-3 py-1 ${top === k ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A]'}`}>
                      {label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="p-2 sm:p-3">
                {top === 'courses' && (
                  <ol className="divide-y divide-[#EEF3EE]">
                    {o.top_courses.map((c, i) => (
                      <li key={c.course_id}>
                        <Link to={`/courses-dashboard/${c.course_id}`} className="grid grid-cols-[1.5rem_minmax(0,1fr)_auto] items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-[#F7FAF7] sm:grid-cols-[1.5rem_minmax(0,1fr)_6rem_7rem_5rem]">
                          <span className="text-sm font-bold text-[#4A5A4A]">{i + 1}</span>
                          <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold text-[#1A1F1A]">{c.title}</span>
                            <span className="block truncate text-[11px] text-[#4A5A4A]">{c.mentor ?? '—'}</span>
                          </span>
                          <span className="text-right text-sm font-semibold text-[#1A1F1A]">
                            {c.participants} <span className="text-xs font-normal text-[#4A5A4A]">peserta</span>
                          </span>
                          <span className="hidden items-center gap-1.5 sm:flex">
                            <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                              <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${c.completion_rate}%` }} />
                            </span>
                            <span className="w-10 text-right text-xs text-[#4A5A4A]">{c.completion_rate}%</span>
                          </span>
                          <span className="hidden items-center justify-end gap-1 text-xs text-[#1A1F1A] sm:flex">
                            <Star className="h-3 w-3 fill-amber-400 text-amber-400" aria-hidden="true" />
                            {c.rating !== null ? c.rating.toFixed(1) : '—'}
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ol>
                )}
                {top === 'mentors' &&
                  (o.top_mentors.length === 0 ? (
                    <p className="px-3 py-8 text-center text-sm text-[#4A5A4A]">
                      Belum ada mentor yang disetujui.{' '}
                      <Link to="/mentors" className="font-semibold text-[#587B18] hover:underline">
                        Buka Database Mentor
                      </Link>
                    </p>
                  ) : (
                    <ol className="divide-y divide-[#EEF3EE]">
                      {o.top_mentors.map((m, i) => (
                        <li key={m.mentor_id}>
                          <Link to={`/mentors/${m.mentor_id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-[#F7FAF7]">
                            <span className="w-6 text-sm font-bold text-[#4A5A4A]">{i + 1}</span>
                            <StudentAvatar name={m.name} avatar={m.avatar} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-[#1A1F1A]">{m.name}</span>
                              <span className="block truncate text-[11px] text-[#4A5A4A]">
                                {m.published} kursus · {m.completion_rate}% selesai · ★ {m.rating !== null ? m.rating.toFixed(1) : '—'}
                              </span>
                            </span>
                            <span className="text-right text-sm font-semibold text-[#1A1F1A]">
                              {m.participants} <span className="text-xs font-normal text-[#4A5A4A]">peserta</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  ))}
                {top === 'students' &&
                  (o.top_students.length === 0 ? (
                    <p className="px-3 py-8 text-center text-sm text-[#4A5A4A]">Belum ada waktu belajar tercatat.</p>
                  ) : (
                    <ol className="divide-y divide-[#EEF3EE]">
                      {o.top_students.map((s, i) => (
                        <li key={s.participant_id}>
                          <Link to={`/students/${s.participant_id}`} className="flex items-center gap-3 rounded-xl px-2 py-2.5 hover:bg-[#F7FAF7]">
                            <span className="w-6 text-sm font-bold text-[#4A5A4A]">{i + 1}</span>
                            <StudentAvatar name={s.name} avatar={s.avatar} />
                            <span className="min-w-0 flex-1">
                              <span className="block truncate text-sm font-semibold text-[#1A1F1A]">{s.name}</span>
                              <span className="block truncate text-[11px] text-[#4A5A4A]">
                                {s.courses} kursus · progres {Math.round(s.avg_progress)}% · {relativeTime(s.last_accessed_at, loadedAt)}
                              </span>
                            </span>
                            <span className="text-right text-sm font-semibold text-[#1A1F1A]">{formatDuration(s.time_spent)}</span>
                          </Link>
                        </li>
                      ))}
                    </ol>
                  ))}
              </div>
            </section>
          </>
        ) : null}
      </div>
    </DashboardLayout>
  )
}

export default DashboardAdmin
