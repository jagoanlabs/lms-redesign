import React from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  BadgeCheck,
  CalendarCheck,
  Copy,
  Download,
  ExternalLink,
  Info,
  Loader2,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import { ScaledCertificate } from '../../../components/certificate/CertificateDocument'
import { copyText } from '../../../components/certificate/CertificateUi'
import { Button } from '../../../components/ui/button'
import { useMyCertificate } from '../../../hooks/queries/certificates'
import { certificateErrorMessage } from '../../../utils/api/certificates/certificateApi'
import {
  certificateFileName,
  formatCertificateDate,
  levelLabel,
  printCertificate,
  verificationPath,
  verificationUrl,
} from '../../../utils/certificate'

const DetailRow: React.FC<{ icon: React.ElementType; label: string; children: React.ReactNode }> = ({
  icon: Icon,
  label,
  children,
}) => (
  <div className="flex items-start gap-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#587B18]" aria-hidden="true" />
    <div className="min-w-0">
      <dt className="text-xs font-semibold text-[#4A5A4A]">{label}</dt>
      <dd className="break-words text-sm font-semibold text-[#1A1F1A]">{children}</dd>
    </div>
  </div>
)

const CertificateDetail: React.FC = () => {
  const { id } = useParams()
  const query = useMyCertificate(id)
  const cert = query.data

  return (
    <DashboardLayout title="Sertifikat">
      <div className="mx-auto w-full max-w-6xl space-y-6">
        <Link
          to="/student/certificates"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#587B18] hover:text-[#1A4602]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Kembali ke Sertifikat Saya
        </Link>

        {query.isPending ? (
          <div className="flex items-center justify-center gap-2 py-20 text-sm text-[#4A5A4A]">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Memuat sertifikat…
          </div>
        ) : query.isError || !cert ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-semibold text-red-700">
              {certificateErrorMessage(query.error, 'Sertifikat tidak ditemukan.')}
            </p>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
            <div className="space-y-3">
              <div className="certificate-print-area overflow-hidden rounded-2xl bg-white shadow-[0_10px_40px_rgba(26,70,2,0.12)] ring-1 ring-[#DDEADD]">
                <ScaledCertificate
                  participantName={cert.participant_name || '-'}
                  courseTitle={cert.course_title || '-'}
                  completionDate={cert.completion_date}
                  certificateNumber={cert.certificate_number}
                  signerName={cert.signer_name}
                  signerTitle={cert.signer_title}
                  courseLevel={cert.course_level}
                  courseCategory={cert.course_category}
                />
              </div>
              <p className="flex items-start gap-2 rounded-xl bg-[#F4F7EA] p-3 text-xs text-[#1A4602]">
                <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                  Klik <strong>Unduh PDF</strong>, lalu pada dialog cetak pilih tujuan <strong>“Simpan sebagai PDF”</strong>,
                  tata letak <strong>Lanskap</strong>, dan aktifkan <strong>Grafik latar belakang</strong> agar warna ikut tersimpan.
                </span>
              </p>
            </div>

            <aside className="space-y-4">
              <div className="space-y-2 rounded-2xl border border-[#DDEADD] bg-white p-4">
                <Button
                  className="w-full"
                  onClick={() => printCertificate(certificateFileName(cert.participant_name, cert.course_title))}
                >
                  <Download className="h-4 w-4" aria-hidden="true" /> Unduh PDF
                </Button>
                <Button
                  className="w-full"
                  variant="outline"
                  onClick={() => copyText(verificationUrl(cert.certificate_number), 'Tautan verifikasi disalin')}
                >
                  <Copy className="h-4 w-4" aria-hidden="true" /> Salin Tautan Verifikasi
                </Button>
                <Link
                  to={verificationPath(cert.certificate_number)}
                  target="_blank"
                  rel="noopener"
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-[#1A4602] hover:bg-[#F0F7E0]"
                >
                  <ExternalLink className="h-4 w-4" aria-hidden="true" /> Buka Halaman Verifikasi
                </Link>
              </div>

              <dl className="space-y-4 rounded-2xl border border-[#DDEADD] bg-white p-4">
                <p className="flex items-center gap-2 text-sm font-bold text-[#1A4602]">
                  <BadgeCheck className="h-5 w-5" aria-hidden="true" /> Sertifikat resmi & terverifikasi
                </p>
                <DetailRow icon={ShieldCheck} label="Nomor sertifikat">
                  <span className="font-mono">{cert.certificate_number}</span>
                </DetailRow>
                <DetailRow icon={CalendarCheck} label="Tanggal lulus">
                  {formatCertificateDate(cert.completion_date)}
                </DetailRow>
                <DetailRow icon={UserRound} label="Mentor">
                  {cert.mentor_name || '-'}
                </DetailRow>
                {(cert.course_category || cert.course_level) && (
                  <DetailRow icon={Info} label="Kategori · Tingkat">
                    {[cert.course_category, levelLabel(cert.course_level)].filter(Boolean).join(' · ')}
                  </DetailRow>
                )}
              </dl>

              {cert.course_id && (
                <Link
                  to={`/student/course/${cert.course_id}`}
                  className="block text-center text-sm font-semibold text-[#587B18] hover:text-[#1A4602]"
                >
                  Buka kembali materi kursus
                </Link>
              )}
            </aside>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default CertificateDetail
