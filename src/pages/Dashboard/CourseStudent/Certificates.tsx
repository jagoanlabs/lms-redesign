import React from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  Award,
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  Copy,
  Eye,
  GraduationCap,
  Hourglass,
  Loader2,
  RefreshCw,
  ShieldCheck,
  Target,
} from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import { ScaledCertificate } from '../../../components/certificate/CertificateDocument'
import { RequirementProgress, copyText } from '../../../components/certificate/CertificateUi'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { useClaimCertificate, useMyCertificates } from '../../../hooks/queries/certificates'
import {
  certificateErrorMessage,
  type CertificateData,
  type InProgressCourse,
} from '../../../utils/api/certificates/certificateApi'
import { formatCertificateDate, lessonsRemaining, verificationUrl } from '../../../utils/certificate'

const StatTile: React.FC<{ icon: React.ElementType; label: string; value: number | string; hint: string }> = ({
  icon: Icon,
  label,
  value,
  hint,
}) => (
  <div className="flex items-start gap-3 rounded-2xl border border-[#DDEADD] bg-white p-4">
    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F7EA] text-[#587B18]">
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <p className="text-xs font-semibold text-[#4A5A4A]">{label}</p>
      <p className="text-2xl font-extrabold leading-tight text-[#1A1F1A]">{value}</p>
      <p className="text-xs text-[#4A5A4A]">{hint}</p>
    </div>
  </div>
)

const CertificateCard: React.FC<{ certificate: CertificateData }> = ({ certificate }) => (
  <article className="group flex flex-col overflow-hidden rounded-[20px] border border-[#DDEADD] bg-white shadow-[0_4px_20px_rgba(26,70,2,0.06)] transition hover:-translate-y-0.5 hover:shadow-[0_10px_30px_rgba(26,70,2,0.12)]">
    <Link
      to={`/student/certificates/${certificate.id}`}
      className="block border-b border-[#DDEADD] bg-[#F7FAF7] p-3"
      aria-label={`Lihat sertifikat ${certificate.course_title}`}
    >
      <div className="overflow-hidden rounded-lg shadow-sm ring-1 ring-[#DDEADD]">
        <ScaledCertificate
          participantName={certificate.participant_name || '-'}
          courseTitle={certificate.course_title || '-'}
          completionDate={certificate.completion_date}
          certificateNumber={certificate.certificate_number}
          signerName={certificate.signer_name}
          signerTitle={certificate.signer_title}
          courseLevel={certificate.course_level}
          courseCategory={certificate.course_category}
        />
      </div>
    </Link>
    <div className="flex flex-1 flex-col gap-3 p-4">
      <div>
        <Badge variant="success" className="mb-2">
          <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" /> Terverifikasi
        </Badge>
        <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#1A1F1A]">{certificate.course_title}</h3>
        <p className="mt-1 flex items-center gap-1.5 text-sm text-[#4A5A4A]">
          <CalendarCheck className="h-4 w-4" aria-hidden="true" /> Lulus {formatCertificateDate(certificate.completion_date)}
        </p>
      </div>
      <button
        type="button"
        onClick={() => copyText(certificate.certificate_number, 'Nomor sertifikat disalin')}
        className="flex w-full items-center justify-between rounded-xl border border-dashed border-[#D6DFBD] bg-[#F4F7EA] px-3 py-2 text-left font-mono text-sm font-bold text-[#1A4602] transition hover:bg-[#F0F7E0]"
        title="Salin nomor sertifikat"
      >
        {certificate.certificate_number}
        <Copy className="h-4 w-4 shrink-0" aria-hidden="true" />
      </button>
      <div className="mt-auto flex flex-wrap gap-2">
        <Link
          to={`/student/certificates/${certificate.id}`}
          className="inline-flex h-10 min-w-[8.5rem] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#587B18] px-4 text-sm font-semibold text-white transition hover:bg-[#4A6A12]"
        >
          <Eye className="h-4 w-4" aria-hidden="true" /> Lihat & Unduh
        </Link>
        <button
          type="button"
          onClick={() => copyText(verificationUrl(certificate.certificate_number), 'Tautan verifikasi disalin')}
          className="inline-flex h-10 min-w-[8.5rem] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border-[1.5px] border-[#587B18] bg-white px-3 text-sm font-semibold text-[#587B18] transition hover:bg-[#F0F7E0]"
        >
          <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Salin Tautan
        </button>
      </div>
    </div>
  </article>
)

const InProgressRow: React.FC<{
  course: InProgressCourse
  onClaim: (courseId: string) => void
  claiming: boolean
}> = ({ course, onClaim, claiming }) => {
  const navigate = useNavigate()
  const remaining = lessonsRemaining(course.total_lessons, course.completed_lessons, course.min_progress)
  const eligible = course.certificate_enabled && course.total_lessons > 0 && course.progress >= course.min_progress

  let status: React.ReactNode
  if (!course.certificate_enabled) {
    status = <span className="text-[#4A5A4A]">Mentor tidak menerbitkan sertifikat untuk kursus ini.</span>
  } else if (course.total_lessons === 0) {
    status = <span className="text-[#4A5A4A]">Materi kursus belum tersedia.</span>
  } else if (eligible) {
    status = <span className="font-semibold text-[#1A4602]">Syarat terpenuhi — sertifikat siap diterbitkan.</span>
  } else {
    status = (
      <span className="text-[#4A5A4A]">
        <strong className="text-[#1A1F1A]">{remaining} materi lagi</strong> untuk meraih sertifikat (syarat {course.min_progress}%).
      </span>
    )
  }

  return (
    <li className="flex flex-col gap-4 rounded-2xl border border-[#DDEADD] bg-white p-4 sm:flex-row sm:items-center">
      <div className="h-16 w-full shrink-0 overflow-hidden rounded-xl bg-[#F4F7EA] sm:w-28">
        {course.thumbnail ? (
          <img src={course.thumbnail} alt="" className="h-full w-full object-cover" loading="lazy" />
        ) : (
          <div className="flex h-full items-center justify-center text-[#587B18]">
            <BookOpen className="h-6 w-6" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="truncate font-bold text-[#1A1F1A]">{course.course_title}</h3>
          {!course.certificate_enabled && <Badge variant="neutral">Tanpa sertifikat</Badge>}
        </div>
        {course.mentor_name && <p className="text-xs text-[#4A5A4A]">Mentor: {course.mentor_name}</p>}
        <div className="flex items-center gap-3">
          <RequirementProgress progress={course.progress} minProgress={course.min_progress} size="sm" />
          <span className="w-24 shrink-0 text-right text-xs font-bold text-[#1A1F1A]">
            {course.progress}% · {course.completed_lessons}/{course.total_lessons}
          </span>
        </div>
        <p className="text-sm">{status}</p>
      </div>
      <div className="shrink-0">
        {eligible ? (
          <Button size="sm" onClick={() => onClaim(course.course_id)} disabled={claiming}>
            {claiming ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Award className="h-4 w-4" aria-hidden="true" />}
            Terbitkan Sertifikat
          </Button>
        ) : (
          <Button size="sm" variant="outline" onClick={() => navigate(`/student/course/${course.course_id}`)}>
            Lanjutkan Belajar <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        )}
      </div>
    </li>
  )
}

const EmptyCertificates: React.FC = () => (
  <div className="rounded-[20px] border border-dashed border-[#D6DFBD] bg-white p-6 text-center sm:p-10">
    <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F4F7EA] text-[#587B18]">
      <Award className="h-8 w-8" aria-hidden="true" />
    </span>
    <h3 className="mt-4 text-lg font-bold text-[#1A1F1A]">Belum ada sertifikat</h3>
    <p className="mx-auto mt-1 max-w-md text-sm text-[#4A5A4A]">
      Sertifikat terbit otomatis saat Anda menyelesaikan materi kursus sesuai syarat dari mentor.
    </p>
    <ol className="mx-auto mt-6 grid max-w-2xl gap-3 text-left sm:grid-cols-3">
      {[
        { icon: BookOpen, title: 'Ikuti kursus', text: 'Daftar dan tunggu pendaftaran disetujui.' },
        { icon: Target, title: 'Selesaikan materi', text: 'Tandai setiap materi selesai sampai syarat tercapai.' },
        { icon: GraduationCap, title: 'Unduh sertifikat', text: 'Sertifikat muncul di sini, siap diunduh sebagai PDF.' },
      ].map((step, i) => (
        <li key={step.title} className="rounded-2xl bg-[#F7FAF7] p-4">
          <p className="flex items-center gap-2 text-sm font-bold text-[#1A1F1A]">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#587B18] text-xs text-white">{i + 1}</span>
            {step.title}
          </p>
          <p className="mt-1 text-xs text-[#4A5A4A]">{step.text}</p>
        </li>
      ))}
    </ol>
    <Link
      to="/student/course"
      className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-[#587B18] px-6 text-sm font-semibold text-white hover:bg-[#4A6A12]"
    >
      Ke Kursus Saya <ArrowRight className="h-4 w-4" aria-hidden="true" />
    </Link>
  </div>
)

const Certificates: React.FC = () => {
  const query = useMyCertificates()
  const claim = useClaimCertificate()
  const certificates = query.data?.certificates ?? []
  const inProgress = query.data?.in_progress ?? []
  const nearlyDone = inProgress.filter(
    (c) => c.certificate_enabled && c.total_lessons > 0 && c.progress < c.min_progress && c.min_progress - c.progress <= 25,
  ).length

  const handleClaim = (courseId: string) => {
    claim.mutate(courseId, {
      onSuccess: () => toast.success('Selamat! Sertifikat Anda sudah terbit.'),
      onError: (error) => toast.error(certificateErrorMessage(error, 'Sertifikat belum bisa diterbitkan.')),
    })
  }

  return (
    <DashboardLayout title="Sertifikat Saya">
      <div className="mx-auto w-full max-w-6xl space-y-8">
        <header className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Sertifikat Saya</h2>
            <p className="mt-1 max-w-2xl text-sm text-[#4A5A4A]">
              Bukti kelulusan resmi dari setiap kursus yang Anda selesaikan. Setiap sertifikat memiliki nomor unik yang
              bisa diverifikasi siapa pun.
            </p>
          </div>
          <div className="flex gap-2">
            <Link
              to="/sertifikat/verifikasi"
              className="inline-flex h-9 items-center gap-2 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-4 text-sm font-semibold text-[#1A4602] hover:bg-[#F0F7E0]"
            >
              <ShieldCheck className="h-4 w-4" aria-hidden="true" /> Cek Keaslian
            </Link>
            <Button size="sm" variant="ghost" onClick={() => query.refetch()} disabled={query.isFetching} aria-label="Muat ulang">
              <RefreshCw className={`h-4 w-4 ${query.isFetching ? 'animate-spin' : ''}`} aria-hidden="true" />
            </Button>
          </div>
        </header>

        {query.isPending ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#4A5A4A]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Memuat sertifikat…
          </div>
        ) : query.isError ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-semibold text-red-700">{certificateErrorMessage(query.error, 'Gagal memuat sertifikat.')}</p>
            <Button className="mt-3" size="sm" variant="outline" onClick={() => query.refetch()}>
              Coba lagi
            </Button>
          </div>
        ) : (
          <>
            <div className="grid gap-3 sm:grid-cols-3">
              <StatTile icon={Award} label="Sertifikat diraih" value={certificates.length} hint="Siap diunduh & dibagikan" />
              <StatTile icon={Hourglass} label="Kursus berjalan" value={inProgress.length} hint="Belum memenuhi syarat" />
              <StatTile icon={Target} label="Hampir lulus" value={nearlyDone} hint="Kurang dari 25% lagi" />
            </div>

            <section aria-labelledby="cert-earned" className="space-y-4">
              <h3 id="cert-earned" className="text-lg font-bold text-[#1A1F1A]">
                Sertifikat diraih
              </h3>
              {certificates.length === 0 ? (
                <EmptyCertificates />
              ) : (
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                  {certificates.map((c) => (
                    <CertificateCard key={c.id ?? c.certificate_number} certificate={c} />
                  ))}
                </div>
              )}
            </section>

            {inProgress.length > 0 && (
              <section aria-labelledby="cert-progress" className="space-y-4">
                <div>
                  <h3 id="cert-progress" className="text-lg font-bold text-[#1A1F1A]">
                    Menuju sertifikat berikutnya
                  </h3>
                  <p className="text-sm text-[#4A5A4A]">Garis tegak pada bilah progres menandai syarat sertifikat dari mentor.</p>
                </div>
                <ul className="space-y-3">
                  {inProgress.map((course) => (
                    <InProgressRow
                      key={course.course_id}
                      course={course}
                      onClaim={handleClaim}
                      claiming={claim.isPending && claim.variables === course.course_id}
                    />
                  ))}
                </ul>
              </section>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Certificates
