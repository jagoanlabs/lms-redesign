import React, { useMemo, useState } from 'react'
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom'
import { useQueryClient } from '@tanstack/react-query'
import { toast } from 'react-toastify'
import {
  AlertTriangle,
  ArrowLeft,
  BookOpen,
  Briefcase,
  CalendarCheck,
  Check,
  ChevronRight,
  ExternalLink,
  ImageIcon,
  Loader2,
  LogIn,
  Mail,
  Phone,
  RefreshCw,
  Star,
  TrendingUp,
  Users,
  Wallet,
  X,
} from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { updateMentorStatus } from '../../../utils/api/management/userApi'
import { mentorInsightKeys, useMentorInsightDetail } from '../../../hooks/queries/mentorInsights'
import { formatDate, formatDuration, relativeTime } from '../CourseAdmin/insights/insightUtils'
import StudentAvatar from '../Students/StudentAvatar'
import MentorStatusBadge from './MentorStatusBadge'
import { formatRupiah, formatRupiahShort, monthLabel, type MentorCourseRow } from './mentorUtils'

type Trend = 'enrollments' | 'revenue'

function Stars({ value, size = 'h-3.5 w-3.5' }: { value: number | null; size?: string }) {
  return (
    <span className="inline-flex" aria-hidden="true">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star key={s} className={`${size} ${value !== null && s <= Math.round(value) ? 'fill-amber-400 text-amber-400' : 'text-[#DDEADD]'}`} />
      ))}
    </span>
  )
}

function CourseThumb({ src }: { src?: string | null }) {
  const [failed, setFailed] = useState(false)
  if (src && !failed) return <img src={getAssetUrl(src)} alt="" onError={() => setFailed(true)} className="h-12 w-16 shrink-0 rounded-lg object-cover" />
  return (
    <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
      <ImageIcon className="h-5 w-5" />
    </span>
  )
}

/** Tautan profil hanya bila berupa URL http(s). */
const safeUrl = (v?: string | null) => (v && /^https?:\/\//i.test(v.trim()) ? v.trim() : null)

const MentorProfile: React.FC = () => {
  const { mentorId } = useParams<{ mentorId: string }>()
  const navigate = useNavigate()
  const queryClient = useQueryClient()
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const { data, isLoading, error, refetch, isFetching, dataUpdatedAt } = useMentorInsightDetail(mentorId)
  const now = useMemo(() => (dataUpdatedAt ? new Date(dataUpdatedAt) : new Date()), [dataUpdatedAt])

  const [trend, setTrend] = useState<Trend>('enrollments')
  const [rejecting, setRejecting] = useState(false)
  const [reason, setReason] = useState('')
  const [saving, setSaving] = useState<'approved' | 'rejected' | null>(null)
  const [bioOpen, setBioOpen] = useState(false)

  if (role !== 'admin') return <Navigate to="/dashboard" replace />

  const m = data?.mentor
  const s = data?.summary

  const decide = async (status: 'approved' | 'rejected') => {
    if (!m) return
    setSaving(status)
    try {
      await updateMentorStatus(m.mentor_id, status, status === 'rejected' ? reason : undefined)
      toast.success(status === 'approved' ? `${m.name} disetujui sebagai mentor` : `Pendaftaran mentor ${m.name} ditolak`)
      setRejecting(false)
      setReason('')
      await queryClient.invalidateQueries({ queryKey: mentorInsightKeys.list })
      await refetch()
    } catch (e) {
      toast.error(e instanceof Error ? e.message : 'Status mentor gagal diperbarui')
    } finally {
      setSaving(null)
    }
  }

  const monthly = data?.monthly ?? []
  const maxTrend = Math.max(1, ...monthly.map((p) => p[trend]))
  const totalRatings = s ? Object.values(s.rating_distribution).reduce((a, b) => a + b, 0) : 0
  const links = m
    ? [
        { label: 'LinkedIn', href: safeUrl(m.linkedin) },
        { label: 'YouTube', href: safeUrl(m.youtube) },
      ].filter((l) => l.href)
    : []

  const kpis = s
    ? [
        { Icon: BookOpen, label: 'Kursus', value: String(s.published), sub: `terbit · ${s.drafts} draft` },
        { Icon: Users, label: 'Peserta', value: String(s.participants), sub: s.pending_enrollments ? `${s.pending_enrollments} menunggu verifikasi` : `${s.completed} sudah selesai`, warn: s.pending_enrollments > 0 },
        { Icon: TrendingUp, label: 'Penyelesaian', value: `${s.completion_rate}%`, sub: `Rata-rata progres ${Math.round(s.avg_progress)}%` },
        { Icon: Star, label: 'Rating', value: s.rating !== null ? s.rating.toFixed(1) : '—', sub: s.reviews ? `${s.reviews} ulasan` : 'Belum ada ulasan', stars: s.rating },
        { Icon: Wallet, label: 'Pendapatan', value: formatRupiahShort(s.revenue), sub: `Waktu belajar peserta ${formatDuration(s.time_spent)}`, title: formatRupiah(s.revenue) },
      ]
    : []

  const openCourse = (c: MentorCourseRow) => navigate(`/courses-dashboard/${c.course_id}`)

  return (
    <DashboardLayout title="Mentor">
      <div className="w-full space-y-6">
        <Link to="/mentors" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Semua mentor
        </Link>

        {error ? (
          <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-12 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
            <p className="mt-2 font-semibold text-[#1A1F1A]">Data mentor gagal dimuat</p>
            <button type="button" onClick={() => refetch()} className="mt-3 rounded-xl border border-[#DDEADD] bg-white px-3 py-1.5 text-sm font-semibold">
              Coba lagi
            </button>
          </div>
        ) : isLoading || !data || !m || !s ? (
          <div className="space-y-4" aria-busy="true" aria-label="Memuat data mentor">
            <div className="h-36 animate-pulse rounded-2xl bg-white" />
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-28 animate-pulse rounded-2xl bg-white" />
              ))}
            </div>
            <div className="h-80 animate-pulse rounded-2xl bg-white" />
          </div>
        ) : (
          <>
            {/* Profil */}
            <header className="rounded-2xl border border-[#DDEADD] bg-white p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                <StudentAvatar name={m.name} avatar={m.avatar} size="lg" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">{m.name}</h1>
                    <MentorStatusBadge status={m.status} />
                    {!m.is_active && <span className="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-700">Akun nonaktif</span>}
                  </div>
                  {m.job_role && <p className="mt-0.5 font-medium text-[#4A5A4A]">{m.job_role}</p>}
                  <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#4A5A4A]">
                    <li className="flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5 text-[#587B18]" /> {m.email}
                    </li>
                    {m.phone_number && (
                      <li className="flex items-center gap-1.5">
                        <Phone className="h-3.5 w-3.5 text-[#587B18]" /> {m.phone_number}
                      </li>
                    )}
                    {m.affiliate && (
                      <li className="flex items-center gap-1.5">
                        <Briefcase className="h-3.5 w-3.5 text-[#587B18]" /> {m.affiliate}
                      </li>
                    )}
                    <li className="flex items-center gap-1.5">
                      <CalendarCheck className="h-3.5 w-3.5 text-[#587B18]" /> Bergabung {formatDate(m.joined_at)}
                    </li>
                    <li className="flex items-center gap-1.5">
                      <LogIn className="h-3.5 w-3.5 text-[#587B18]" /> Login terakhir {m.last_login_at ? relativeTime(m.last_login_at, now) : 'belum tercatat'}
                    </li>
                    {m.status === 'approved' && (
                      <li>
                        <a href={`/mentor/${m.mentor_id}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#587B18] hover:underline">
                          Profil publik <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    )}
                    {links.map((l) => (
                      <li key={l.label}>
                        <a href={l.href!} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-[#587B18] hover:underline">
                          {l.label} <ExternalLink className="h-3 w-3" />
                        </a>
                      </li>
                    ))}
                  </ul>
                  {m.skills.length > 0 && (
                    <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Keahlian">
                      {m.skills.map((sk) => (
                        <li key={sk} className="rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-2.5 py-0.5 text-xs font-medium text-[#1A4602]">
                          {sk}
                        </li>
                      ))}
                    </ul>
                  )}
                  {(m.bio || m.experience) && (
                    <div className="mt-3 max-w-3xl text-sm text-[#1A1F1A]">
                      <p className={bioOpen ? 'whitespace-pre-line' : 'line-clamp-2'}>{[m.bio, m.experience].filter(Boolean).join('\n\n')}</p>
                      <button type="button" onClick={() => setBioOpen((v) => !v)} className="mt-1 text-xs font-semibold text-[#587B18] hover:underline">
                        {bioOpen ? 'Ringkas' : 'Baca selengkapnya'}
                      </button>
                    </div>
                  )}
                </div>
                <button type="button" onClick={() => refetch()} disabled={isFetching} className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DDEADD] px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60">
                  <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${isFetching ? 'animate-spin' : ''}`} /> Segarkan
                </button>
              </div>

              {/* Keputusan pendaftaran mentor */}
              {m.status !== 'approved' && (
                <div className={`mt-4 rounded-xl border p-4 ${m.status === 'pending' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50/60'}`}>
                  <p className="text-sm font-semibold text-[#1A1F1A]">
                    {m.status === 'pending' ? 'Mentor ini menunggu persetujuan' : 'Pendaftaran mentor ini ditolak'}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5A4A]">
                    {m.status === 'pending'
                      ? 'Setelah disetujui, mentor bisa menerbitkan kursus dan memverifikasi pembayaran peserta. Mentor menerima email pemberitahuan.'
                      : m.rejection_reason
                        ? `Catatan penolakan: “${m.rejection_reason}”`
                        : 'Tidak ada catatan penolakan.'}
                  </p>
                  {rejecting ? (
                    <div className="mt-3 space-y-2">
                      <label htmlFor="reject-reason" className="text-xs font-semibold text-[#1A1F1A]">
                        Catatan untuk mentor (opsional, dikirim lewat email)
                      </label>
                      <textarea
                        id="reject-reason"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        maxLength={1000}
                        rows={3}
                        placeholder="Mis. lengkapi pengalaman mengajar dan contoh materi."
                        className="w-full rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/20"
                      />
                      <div className="flex flex-wrap gap-2">
                        <button type="button" onClick={() => decide('rejected')} disabled={saving !== null} className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-3 py-2 text-sm font-semibold text-white hover:bg-red-700 disabled:opacity-60">
                          {saving === 'rejected' ? <Loader2 className="h-4 w-4 animate-spin" /> : <X className="h-4 w-4" />} Tolak pendaftaran
                        </button>
                        <button type="button" onClick={() => setRejecting(false)} disabled={saving !== null} className="rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm font-semibold">
                          Batal
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      <button type="button" onClick={() => decide('approved')} disabled={saving !== null} className="inline-flex items-center gap-1.5 rounded-xl bg-[#587B18] px-3 py-2 text-sm font-semibold text-white hover:bg-[#1A4602] disabled:opacity-60">
                        {saving === 'approved' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Setujui mentor
                      </button>
                      {m.status === 'pending' && (
                        <button type="button" onClick={() => setRejecting(true)} disabled={saving !== null} className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
                          <X className="h-4 w-4" /> Tolak
                        </button>
                      )}
                    </div>
                  )}
                </div>
              )}
            </header>

            {/* KPI */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {kpis.map(({ Icon, label, value, sub, stars, warn, title }) => (
                <div key={label} className="rounded-2xl border border-[#DDEADD] bg-white p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 flex items-center gap-2 text-2xl font-bold text-[#1A1F1A]" title={title}>
                    {value} {stars !== undefined && <Stars value={stars} />}
                  </p>
                  <p className="text-sm font-medium text-[#1A1F1A]">{label}</p>
                  {warn ? (
                    <Link to="/enrollment-dashboard" className="mt-0.5 inline-block text-xs font-semibold text-amber-700 hover:underline">
                      {sub} →
                    </Link>
                  ) : (
                    <p className="mt-0.5 text-xs text-[#4A5A4A]">{sub}</p>
                  )}
                </div>
              ))}
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              {/* Kursus mentor */}
              <section className="min-w-0 rounded-2xl border border-[#DDEADD] bg-white shadow-sm xl:col-span-2" aria-labelledby="mentor-courses">
                <div className="flex items-center justify-between border-b border-[#DDEADD] p-4 sm:p-5">
                  <div>
                    <h2 id="mentor-courses" className="font-semibold text-[#1A1F1A]">
                      Kursus & performanya
                    </h2>
                    <p className="text-xs text-[#4A5A4A]">Klik kursus untuk membuka Database Kursus</p>
                  </div>
                  <span className="text-xs text-[#4A5A4A]">{data.courses.length} kursus</span>
                </div>
                <div className="p-4 sm:p-5">
                  {data.courses.length === 0 ? (
                    <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-12 text-center">
                      <BookOpen className="h-8 w-8 text-[#587B18]/60" />
                      <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">Belum membuat kursus</p>
                    </div>
                  ) : (
                    <ul className="space-y-2">
                      {data.courses.map((c) => (
                        <li key={c.course_id}>
                          <button type="button" onClick={() => openCourse(c)} className="w-full rounded-xl border border-[#DDEADD] p-3 text-left transition-colors hover:border-[#D6DFBD] hover:bg-[#FCFDFB]">
                            <div className="flex gap-3">
                              <CourseThumb src={c.thumbnail} />
                              <div className="min-w-0 flex-1">
                                <div className="flex flex-col-reverse items-start gap-1 sm:flex-row sm:justify-between sm:gap-2">
                                  <p className="line-clamp-2 font-semibold leading-snug text-[#1A1F1A]">{c.title}</p>
                                  <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${c.is_published ? 'bg-[#F0F7E0] text-[#1A4602]' : 'bg-gray-100 text-gray-700'}`}>
                                    {c.is_published ? 'Published' : 'Draft'}
                                  </span>
                                </div>
                                <p className="mt-0.5 text-[11px] text-[#4A5A4A]">
                                  {[c.category, c.price > 0 ? formatRupiah(c.price) : 'Gratis', `${c.lessons} materi`].filter(Boolean).join(' · ')}
                                </p>
                              </div>
                            </div>
                            <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#EEF3EE] pt-3 text-xs sm:grid-cols-4">
                              <div>
                                <dt className="text-[#4A5A4A]">Peserta</dt>
                                <dd className="font-semibold text-[#1A1F1A]">
                                  {c.participants}
                                  {c.last_activity && <span className="font-normal text-[#4A5A4A]"> · aktif {relativeTime(c.last_activity, now)}</span>}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#4A5A4A]">Penyelesaian</dt>
                                <dd className="flex items-center gap-1.5 font-semibold text-[#1A1F1A]">
                                  <span className="h-1.5 w-12 overflow-hidden rounded-full bg-[#F7FAF7]" aria-hidden="true">
                                    <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${c.completion_rate}%` }} />
                                  </span>
                                  {c.participants ? `${c.completion_rate}%` : '—'}
                                </dd>
                              </div>
                              <div>
                                <dt className="text-[#4A5A4A]">Rating</dt>
                                <dd className="font-semibold text-[#1A1F1A]">{c.rating !== null ? `★ ${c.rating.toFixed(1)} (${c.reviews})` : '—'}</dd>
                              </div>
                              <div>
                                <dt className="text-[#4A5A4A]">Waktu belajar</dt>
                                <dd className="font-semibold text-[#1A1F1A]">{c.time_spent ? formatDuration(c.time_spent) : '—'}</dd>
                              </div>
                            </dl>
                            <span className="mt-2 flex items-center justify-end gap-1 text-xs font-semibold text-[#587B18]">
                              Lihat performa kursus <ChevronRight className="h-3.5 w-3.5" />
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </section>

              <div className="min-w-0 space-y-4">
                {/* Tren 6 bulan */}
                <section className="rounded-2xl border border-[#DDEADD] bg-white p-4 sm:p-5" aria-labelledby="trend-title">
                  <div className="flex items-center justify-between gap-2">
                    <h2 id="trend-title" className="font-semibold text-[#1A1F1A]">
                      6 bulan terakhir
                    </h2>
                    <div className="flex rounded-lg bg-[#F7FAF7] p-0.5 text-xs font-semibold" role="tablist" aria-label="Pilih data tren">
                      {(['enrollments', 'revenue'] as Trend[]).map((t) => (
                        <button
                          key={t}
                          type="button"
                          role="tab"
                          aria-selected={trend === t}
                          onClick={() => setTrend(t)}
                          className={`rounded-md px-2.5 py-1 ${trend === t ? 'bg-white text-[#1A4602] shadow-sm' : 'text-[#4A5A4A]'}`}
                        >
                          {t === 'enrollments' ? 'Peserta baru' : 'Pendapatan'}
                        </button>
                      ))}
                    </div>
                  </div>
                  <ol className="mt-4 flex h-40 items-end gap-2" aria-label={trend === 'enrollments' ? 'Peserta baru per bulan' : 'Pendapatan per bulan'}>
                    {monthly.map((p) => {
                      const v = p[trend]
                      const label = trend === 'revenue' ? formatRupiahShort(v) : String(v)
                      return (
                        <li key={p.month} className="flex h-full flex-1 flex-col items-center justify-end gap-1" title={`${monthLabel(p.month)}: ${trend === 'revenue' ? formatRupiah(v) : `${v} peserta`}`}>
                          <span className="text-[10px] font-semibold text-[#1A1F1A]">{v ? label : ''}</span>
                          <span className="w-full max-w-[28px] rounded-t-md bg-[#587B18] transition-all" style={{ height: `${v ? Math.max(4, (v / maxTrend) * 100) : 2}%`, opacity: v ? 1 : 0.25 }} />
                          <span className="text-[10px] text-[#4A5A4A]">{monthLabel(p.month)}</span>
                        </li>
                      )
                    })}
                  </ol>
                </section>

                {/* Sebaran rating */}
                <section className="rounded-2xl border border-[#DDEADD] bg-white p-4 sm:p-5" aria-labelledby="rating-title">
                  <h2 id="rating-title" className="font-semibold text-[#1A1F1A]">
                    Rating dari peserta
                  </h2>
                  <div className="mt-2 flex items-center gap-3">
                    <p className="text-3xl font-bold text-[#1A1F1A]">{s.rating !== null ? s.rating.toFixed(1) : '—'}</p>
                    <div>
                      <Stars value={s.rating} size="h-4 w-4" />
                      <p className="text-xs text-[#4A5A4A]">{s.reviews} ulasan</p>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-1.5">
                    {[5, 4, 3, 2, 1].map((star) => {
                      const n = s.rating_distribution[String(star)] ?? 0
                      return (
                        <li key={star} className="flex items-center gap-2 text-xs">
                          <span className="w-6 text-[#4A5A4A]">{star}★</span>
                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]">
                            <span className="block h-full rounded-full bg-amber-400" style={{ width: `${totalRatings ? (n / totalRatings) * 100 : 0}%` }} />
                          </span>
                          <span className="w-6 text-right text-[#4A5A4A]">{n}</span>
                        </li>
                      )
                    })}
                  </ul>
                </section>

                {/* Ulasan terbaru */}
                <section className="rounded-2xl border border-[#DDEADD] bg-white p-4 sm:p-5" aria-labelledby="reviews-title">
                  <h2 id="reviews-title" className="font-semibold text-[#1A1F1A]">
                    Ulasan terbaru
                  </h2>
                  {data.reviews.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-[#F7FAF7] px-3 py-4 text-center text-xs text-[#4A5A4A]">Belum ada ulasan.</p>
                  ) : (
                    <ul className="mt-3 divide-y divide-[#EEF3EE]">
                      {data.reviews.map((r) => (
                        <li key={r.id} className="py-2.5 first:pt-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-sm font-semibold text-[#1A1F1A]">{r.name}</span>
                            <Stars value={r.rating} size="h-3 w-3" />
                          </div>
                          {r.comment && <p className="mt-0.5 line-clamp-3 text-sm text-[#1A1F1A]">“{r.comment}”</p>}
                          <p className="mt-0.5 truncate text-[11px] text-[#4A5A4A]">
                            {r.course_title} · {relativeTime(r.created_at, now)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default MentorProfile
