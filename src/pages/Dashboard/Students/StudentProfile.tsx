import React, { useMemo, useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowLeft,
  Award,
  BadgeCheck,
  BookOpen,
  Briefcase,
  CalendarCheck,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  History,
  ImageIcon,
  LogIn,
  Mail,
  Phone,
  RefreshCw,
  Timer,
  TrendingUp,
} from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import { useStudentInsightDetail } from '../../../hooks/queries/studentInsights'
import LearnerDrawer from '../CourseAdmin/insights/LearnerDrawer'
import LearnerStatusBadge from '../CourseAdmin/insights/LearnerStatusBadge'
import { STATUS_LABEL, formatDate, formatDuration, isInactive, relativeTime } from '../CourseAdmin/insights/insightUtils'
import StudentAvatar from './StudentAvatar'
import { ENROLLMENT_STATUS_LABEL, type CourseFilter, type StudentCourseRow } from './studentUtils'

const COURSE_FILTERS: CourseFilter[] = ['all', 'in_progress', 'completed', 'not_started']

function CourseThumb({ src }: { src?: string | null }) {
  const [failed, setFailed] = useState(false)
  if (src && !failed) return <img src={getAssetUrl(src)} alt="" onError={() => setFailed(true)} className="h-12 w-16 shrink-0 rounded-lg object-cover sm:h-14 sm:w-20" />
  return (
    <span className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18] sm:h-14 sm:w-20">
      <ImageIcon className="h-5 w-5" />
    </span>
  )
}

const StudentProfile: React.FC = () => {
  const { participantId } = useParams<{ participantId: string }>()
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const { data, isLoading, error, refetch, isFetching, dataUpdatedAt } = useStudentInsightDetail(participantId)
  const [filter, setFilter] = useState<CourseFilter>('all')
  const [openCourse, setOpenCourse] = useState<string | null>(null)
  const now = useMemo(() => (dataUpdatedAt ? new Date(dataUpdatedAt) : new Date()), [dataUpdatedAt])

  const courses = useMemo(() => data?.courses ?? [], [data])
  const visible = useMemo(() => (filter === 'all' ? courses : courses.filter((c) => c.status === filter)), [courses, filter])
  const maxTime = Math.max(1, ...courses.map((c) => c.time_spent))

  if (role !== 'admin') return <Navigate to="/dashboard" replace />

  const openIndex = openCourse ? visible.findIndex((c) => c.course_id === openCourse) : -1
  const opened: StudentCourseRow | undefined = openIndex >= 0 ? visible[openIndex] : courses.find((c) => c.course_id === openCourse)

  const st = data?.student
  const s = data?.summary

  const kpis = s
    ? [
        { Icon: BookOpen, label: 'Kursus diikuti', value: String(s.courses), sub: `${s.completed} selesai · ${s.in_progress} berjalan · ${s.not_started} belum mulai` },
        { Icon: TrendingUp, label: 'Rata-rata progres', value: `${Math.round(s.avg_progress)}%`, sub: `${s.completed_lessons} dari ${s.total_lessons} materi selesai` },
        { Icon: Timer, label: 'Total waktu belajar', value: formatDuration(s.time_spent), sub: s.courses ? `± ${formatDuration(s.time_spent / s.courses)} per kursus` : '—' },
        { Icon: History, label: 'Terakhir akses kursus', value: relativeTime(s.last_accessed_at, now), sub: s.last_accessed_at ? formatDate(s.last_accessed_at, true) : 'Belum pernah membuka kursus' },
        { Icon: Award, label: 'Skor tes rata-rata', value: s.avg_score !== null ? String(Math.round(s.avg_score)) : '—', sub: s.quiz_attempts ? `${s.quiz_attempts}× percobaan tes` : 'Belum mengerjakan tes' },
      ]
    : []

  return (
    <DashboardLayout title="Siswa">
      <div className="w-full space-y-6">
        <Link to="/students" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:underline">
          <ArrowLeft className="h-4 w-4" /> Semua siswa
        </Link>

        {error ? (
          <div className="flex flex-col items-center rounded-2xl border border-amber-200 bg-amber-50/70 px-4 py-12 text-center">
            <AlertTriangle className="h-8 w-8 text-amber-600" />
            <p className="mt-2 font-semibold text-[#1A1F1A]">Data siswa gagal dimuat</p>
            <button type="button" onClick={() => refetch()} className="mt-3 rounded-xl border border-[#DDEADD] bg-white px-3 py-1.5 text-sm font-semibold">
              Coba lagi
            </button>
          </div>
        ) : isLoading || !data || !st || !s ? (
          <div className="space-y-4" aria-busy="true" aria-label="Memuat data siswa">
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
            {/* Profil */}
            <header className="flex flex-col gap-4 rounded-2xl border border-[#DDEADD] bg-white p-5 sm:flex-row sm:items-center">
              <StudentAvatar name={st.name} avatar={st.avatar} size="lg" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">{st.name}</h1>
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${st.is_active ? 'bg-[#F0F7E0] text-[#1A4602]' : 'bg-gray-100 text-gray-700'}`}>
                    {st.is_active ? 'Akun aktif' : 'Akun nonaktif'}
                  </span>
                </div>
                <ul className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-sm text-[#4A5A4A]">
                  <li className="flex items-center gap-1.5">
                    <Mail className="h-3.5 w-3.5 text-[#587B18]" /> {st.email}
                  </li>
                  {st.phone_number && (
                    <li className="flex items-center gap-1.5">
                      <Phone className="h-3.5 w-3.5 text-[#587B18]" /> {st.phone_number}
                    </li>
                  )}
                  {(st.occupation || st.organization) && (
                    <li className="flex items-center gap-1.5">
                      <Briefcase className="h-3.5 w-3.5 text-[#587B18]" /> {[st.occupation, st.organization].filter(Boolean).join(' · ')}
                    </li>
                  )}
                  <li className="flex items-center gap-1.5">
                    <CalendarCheck className="h-3.5 w-3.5 text-[#587B18]" /> Bergabung {formatDate(st.joined_at)}
                  </li>
                  <li className="flex items-center gap-1.5">
                    <LogIn className="h-3.5 w-3.5 text-[#587B18]" /> Login terakhir {st.last_login_at ? relativeTime(st.last_login_at, now) : 'belum tercatat'}
                  </li>
                </ul>
              </div>
              <button type="button" onClick={() => refetch()} disabled={isFetching} className="inline-flex items-center gap-1.5 self-start rounded-xl border border-[#DDEADD] px-3 py-2 text-sm font-semibold hover:bg-[#F7FAF7] disabled:opacity-60 sm:self-center">
                <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${isFetching ? 'animate-spin' : ''}`} /> Segarkan
              </button>
            </header>

            {/* KPI */}
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {kpis.map(({ Icon, label, value, sub }) => (
                <div key={label} className="rounded-2xl border border-[#DDEADD] bg-white p-4">
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]">
                    <Icon className="h-4 w-4" />
                  </span>
                  <p className="mt-3 text-2xl font-bold text-[#1A1F1A]">{value}</p>
                  <p className="text-sm font-medium text-[#1A1F1A]">{label}</p>
                  <p className="mt-0.5 text-xs text-[#4A5A4A]">{sub}</p>
                </div>
              ))}
            </div>

            <div className="grid gap-4 xl:grid-cols-3">
              {/* Performa per kursus */}
              <section className="min-w-0 rounded-2xl border border-[#DDEADD] bg-white shadow-sm xl:col-span-2" aria-labelledby="courses-title">
                <div className="flex flex-col gap-3 border-b border-[#DDEADD] p-4 sm:p-5 2xl:flex-row 2xl:items-center 2xl:justify-between">
                  <div>
                    <h2 id="courses-title" className="font-semibold text-[#1A1F1A]">
                      Performa per kursus
                    </h2>
                    <p className="text-xs text-[#4A5A4A]">Klik kursus untuk detail penyelesaian & waktu tiap bagian</p>
                  </div>
                  <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter kursus">
                    {COURSE_FILTERS.map((key) => {
                      const active = filter === key
                      const count = key === 'all' ? courses.length : courses.filter((c) => c.status === key).length
                      return (
                        <button
                          key={key}
                          type="button"
                          role="tab"
                          aria-selected={active}
                          onClick={() => setFilter(key)}
                          className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${active ? 'bg-[#F0F7E0] text-[#1A4602]' : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'}`}
                        >
                          {key === 'all' ? 'Semua' : STATUS_LABEL[key]}
                          <span className={`rounded-full px-1.5 text-[10px] ${active ? 'bg-[#587B18] text-white' : 'bg-[#F7FAF7]'}`}>{count}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>

                <div className="p-4 sm:p-5">
                  {visible.length === 0 ? (
                    <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-12 text-center">
                      <BookOpen className="h-8 w-8 text-[#587B18]/60" />
                      <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">{courses.length === 0 ? 'Belum mengikuti kursus' : 'Tidak ada kursus dengan status ini'}</p>
                      <p className="mt-1 text-xs text-[#4A5A4A]">{courses.length === 0 ? 'Kursus muncul di sini setelah pendaftarannya disetujui.' : 'Pilih filter lain.'}</p>
                    </div>
                  ) : (
                    <ul className="space-y-3">
                      {visible.map((c) => {
                        const inactive = isInactive(c, now)
                        return (
                          <li key={c.course_id}>
                            <button
                              type="button"
                              onClick={() => setOpenCourse(c.course_id)}
                              className={`w-full rounded-xl border p-3 text-left transition-colors hover:border-[#D6DFBD] hover:bg-[#FCFDFB] sm:p-4 ${openCourse === c.course_id ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD]'}`}
                            >
                              <div className="flex gap-3">
                                <CourseThumb src={c.course_thumbnail} />
                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-col-reverse items-start gap-1.5 sm:flex-row sm:justify-between sm:gap-2">
                                    <div className="min-w-0">
                                      <p className="line-clamp-2 font-semibold leading-snug text-[#1A1F1A]">{c.course_title}</p>
                                      {c.course_category && <p className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-[#587B18]">{c.course_category}</p>}
                                    </div>
                                    <span className="shrink-0"><LearnerStatusBadge status={c.status} /></span>
                                  </div>
                                  <div className="mt-2 flex items-center gap-2">
                                    <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]" role="progressbar" aria-valuenow={c.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`Progres ${c.course_title}`}>
                                      <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${c.progress}%` }} />
                                    </span>
                                    <span className="w-10 text-right text-sm font-bold text-[#1A1F1A]">{c.progress}%</span>
                                  </div>
                                </div>
                              </div>
                              <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 border-t border-[#EEF3EE] pt-3 text-xs sm:grid-cols-5">
                                <div>
                                  <dt className="text-[#4A5A4A]">Materi selesai</dt>
                                  <dd className="font-semibold text-[#1A1F1A]">
                                    {c.completed_lessons}/{c.total_lessons}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-[#4A5A4A]">Terdaftar</dt>
                                  <dd className="font-semibold text-[#1A1F1A]">{formatDate(c.enrolled_at)}</dd>
                                </div>
                                <div>
                                  <dt className="text-[#4A5A4A]">Waktu belajar</dt>
                                  <dd className="font-semibold text-[#1A1F1A]">{formatDuration(c.time_spent)}</dd>
                                </div>
                                <div>
                                  <dt className="text-[#4A5A4A]">Terakhir akses</dt>
                                  <dd className={`font-semibold ${inactive ? 'text-amber-700' : 'text-[#1A1F1A]'}`}>
                                    {inactive && <AlertTriangle className="mr-1 inline h-3 w-3" aria-hidden="true" />}
                                    {relativeTime(c.last_accessed_at, now)}
                                  </dd>
                                </div>
                                <div>
                                  <dt className="text-[#4A5A4A]">Skor tes</dt>
                                  <dd className="font-semibold text-[#1A1F1A]">{c.best_score !== null ? Math.round(c.best_score) : '—'}</dd>
                                </div>
                              </dl>
                              <span className="mt-2 flex items-center justify-end gap-1 text-xs font-semibold text-[#587B18]">
                                Lihat detail <ChevronRight className="h-3.5 w-3.5" />
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  )}
                </div>
              </section>

              <div className="min-w-0 space-y-4">
                {/* Sebaran waktu belajar */}
                {courses.length > 0 && (
                  <section className="rounded-2xl border border-[#DDEADD] bg-white p-4 sm:p-5" aria-labelledby="time-title">
                    <h2 id="time-title" className="font-semibold text-[#1A1F1A]">
                      Waktu belajar per kursus
                    </h2>
                    <ul className="mt-3 space-y-2.5">
                      {[...courses]
                        .sort((a, b) => b.time_spent - a.time_spent)
                        .map((c) => (
                          <li key={c.course_id}>
                            <button type="button" onClick={() => setOpenCourse(c.course_id)} className="w-full text-left">
                              <div className="flex items-center justify-between gap-2 text-xs">
                                <span className="truncate text-[#1A1F1A]">{c.course_title}</span>
                                <span className="shrink-0 font-semibold text-[#1A1F1A]">{formatDuration(c.time_spent)}</span>
                              </div>
                              <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-[#F7FAF7]">
                                <span className="block h-full rounded-full bg-[#C9D829]" style={{ width: `${(c.time_spent / maxTime) * 100}%` }} />
                              </span>
                            </button>
                          </li>
                        ))}
                    </ul>
                  </section>
                )}

                {/* Aktivitas terbaru */}
                <section className="rounded-2xl border border-[#DDEADD] bg-white p-4 sm:p-5" aria-labelledby="activity-title">
                  <h2 id="activity-title" className="font-semibold text-[#1A1F1A]">
                    Aktivitas terbaru
                  </h2>
                  {data.activity.length === 0 ? (
                    <p className="mt-3 rounded-xl bg-[#F7FAF7] px-3 py-4 text-center text-xs text-[#4A5A4A]">Belum ada materi yang diselesaikan.</p>
                  ) : (
                    <ol className="relative mt-3 space-y-3 border-l border-[#DDEADD] pl-4">
                      {data.activity.map((a, i) => (
                        <li key={i} className="relative">
                          <span className={`absolute -left-[23px] top-0.5 flex h-[14px] w-[14px] items-center justify-center rounded-full ring-2 ring-white ${a.type === 'quiz' ? 'bg-[#C9D829]' : 'bg-[#587B18]'}`} aria-hidden="true" />
                          <p className="text-sm text-[#1A1F1A]">
                            {a.type === 'quiz' ? (
                              <>
                                <ClipboardCheck className="mr-1 inline h-3.5 w-3.5 text-[#587B18]" />
                                {a.title}: <strong>{a.score !== null ? Math.round(a.score) : '—'}</strong>{' '}
                                <span className={a.is_passed ? 'text-[#587B18]' : 'text-red-700'}>({a.is_passed ? 'lulus' : 'belum lulus'})</span>
                              </>
                            ) : (
                              <>
                                <CheckCircle2 className="mr-1 inline h-3.5 w-3.5 text-[#587B18]" />
                                Menyelesaikan “{a.title}”
                              </>
                            )}
                          </p>
                          <p className="text-[11px] text-[#4A5A4A]">
                            {a.course_title} · {relativeTime(a.at, now)}
                          </p>
                        </li>
                      ))}
                    </ol>
                  )}
                </section>

                {/* Sertifikat & pendaftaran lain */}
                {(data.certificates.length > 0 || data.other_enrollments.length > 0) && (
                  <section className="space-y-3 rounded-2xl border border-[#DDEADD] bg-white p-4 sm:p-5">
                    {data.certificates.length > 0 && (
                      <div>
                        <h2 className="font-semibold text-[#1A1F1A]">Sertifikat</h2>
                        <ul className="mt-2 space-y-2">
                          {data.certificates.map((c) => (
                            <li key={c.id} className="flex items-start gap-2 text-sm">
                              <BadgeCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#587B18]" />
                              <span className="min-w-0">
                                <span className="block truncate text-[#1A1F1A]">{c.course_title}</span>
                                <span className="text-[11px] text-[#4A5A4A]">
                                  {c.number} · {formatDate(c.completion_date)}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {data.other_enrollments.length > 0 && (
                      <div>
                        <h2 className="font-semibold text-[#1A1F1A]">Pendaftaran belum aktif</h2>
                        <ul className="mt-2 space-y-2">
                          {data.other_enrollments.map((e) => (
                            <li key={e.course_id + e.status} className="flex items-center justify-between gap-2 text-sm">
                              <span className="truncate text-[#1A1F1A]">{e.title}</span>
                              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[11px] font-semibold ${e.status === 'pending' ? 'bg-amber-50 text-amber-800' : 'bg-red-50 text-red-700'}`}>
                                {ENROLLMENT_STATUS_LABEL[e.status] ?? e.status}
                              </span>
                            </li>
                          ))}
                        </ul>
                        {data.other_enrollments.some((e) => e.status === 'pending') && (
                          <Link to="/enrollment-dashboard" className="mt-2 inline-block text-xs font-semibold text-[#587B18] hover:underline">
                            Buka halaman verifikasi pendaftaran →
                          </Link>
                        )}
                      </div>
                    )}
                  </section>
                )}
              </div>
            </div>
          </>
        )}
      </div>

      {opened && (
        <LearnerDrawer
          courseId={opened.course_id}
          learner={opened}
          heading={{ title: opened.course_title, subtitle: `${st?.name ?? ''} · ${opened.course_category ?? 'Kursus'}` }}
          itemLabel="Kursus"
          position={{ index: Math.max(0, openIndex), total: Math.max(1, visible.length) }}
          onPrev={openIndex > 0 ? () => setOpenCourse(visible[openIndex - 1].course_id) : undefined}
          onNext={openIndex >= 0 && openIndex < visible.length - 1 ? () => setOpenCourse(visible[openIndex + 1].course_id) : undefined}
          onClose={() => setOpenCourse(null)}
        />
      )}
    </DashboardLayout>
  )
}

export default StudentProfile
