import React, { useLayoutEffect, useRef, useState } from 'react'
import { Award, BadgeCheck } from 'lucide-react'
import logo from '../../assets/logo/agtech-black.png'
import { formatCertificateDate, levelLabel, verificationUrl } from '../../utils/certificate'

/** Ukuran desain = A4 landscape pada 96 dpi; dicetak 1:1 (297 × 210 mm). */
export const CERT_WIDTH = 1123
export const CERT_HEIGHT = 794

export interface CertificateDocumentProps {
  participantName: string
  courseTitle: string
  completionDate?: string | null
  certificateNumber?: string | null
  signerName?: string | null
  signerTitle?: string | null
  courseLevel?: string | null
  courseCategory?: string | null
  /** Pratinjau mentor: tampilkan watermark "CONTOH". */
  sample?: boolean
}

/** Dokumen sertifikat ukuran tetap (1123 × 794 px). Bungkus dengan ScaledCertificate untuk layar. */
export const CertificateDocument: React.FC<CertificateDocumentProps> = ({
  participantName,
  courseTitle,
  completionDate,
  certificateNumber,
  signerName,
  signerTitle,
  courseLevel,
  courseCategory,
  sample = false,
}) => {
  const level = levelLabel(courseLevel)
  const meta = [courseCategory, level ? `Tingkat ${level}` : null].filter(Boolean).join(' · ')
  const nameSize = participantName.length > 32 ? 44 : participantName.length > 22 ? 52 : 60
  const titleSize = courseTitle.length > 70 ? 22 : courseTitle.length > 45 ? 26 : 30

  return (
    <div
      className="certificate-document relative overflow-hidden bg-white text-[#1A1F1A]"
      style={{ width: CERT_WIDTH, height: CERT_HEIGHT }}
      role="img"
      aria-label={`Sertifikat ${courseTitle} atas nama ${participantName}`}
    >
      {/* Latar & ornamen */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_85%_15%,#F4F7EA_0,transparent_45%),radial-gradient(circle_at_10%_90%,#F0F7E0_0,transparent_40%)]" />
      <svg className="absolute -left-[150px] -top-[150px] h-[250px] w-[250px] text-[#1A4602]" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="100" fill="currentColor" />
        <circle cx="100" cy="100" r="78" fill="none" stroke="#C9D829" strokeWidth="3" />
      </svg>
      <svg className="absolute -bottom-[150px] -right-[150px] h-[250px] w-[250px]" viewBox="0 0 200 200" aria-hidden="true">
        <circle cx="100" cy="100" r="100" fill="#587B18" />
        <circle cx="100" cy="100" r="74" fill="none" stroke="#C9D829" strokeWidth="3" />
      </svg>
      <div className="absolute inset-[28px] rounded-[18px] border-[3px] border-[#1A4602]" />
      <div className="absolute inset-[40px] rounded-[12px] border border-[#C9D829]" />

      {sample && (
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center text-[150px] font-black tracking-[0.2em] text-[#587B18]/[0.07]"
          style={{ transform: 'rotate(-18deg)' }}
          aria-hidden="true"
        >
          CONTOH
        </div>
      )}

      <div className="relative flex h-full flex-col px-[110px] pb-[78px] pt-[74px]">
        <div className="flex items-start justify-between">
          <img src={logo} alt="Digital Agtech Indonesia" className="h-[46px] w-auto object-contain" />
          <div className="text-right">
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#4A5A4A]">No. Sertifikat</p>
            <p className="mt-1 font-mono text-[15px] font-bold tracking-wider text-[#1A4602]">
              {certificateNumber || 'DAI-XXXX-XXXXXXXX'}
            </p>
          </div>
        </div>

        <div className="mt-[34px] text-center">
          <p className="text-[14px] font-bold uppercase tracking-[0.5em] text-[#587B18]">Sertifikat Kelulusan</p>
          <h1 className="mt-2 text-[54px] font-black uppercase leading-none tracking-[0.12em] text-[#1A4602]">
            Sertifikat
          </h1>
          <p className="mt-6 text-[17px] text-[#4A5A4A]">Dengan bangga diberikan kepada</p>
          <p
            className="mx-auto mt-3 max-w-[860px] font-serif font-bold italic leading-tight text-[#1A1F1A]"
            style={{ fontSize: nameSize }}
          >
            {participantName}
          </p>
          <div className="mx-auto mt-4 h-[3px] w-[420px] rounded-full bg-gradient-to-r from-transparent via-[#C9D829] to-transparent" />
          <p className="mt-5 text-[17px] text-[#4A5A4A]">atas keberhasilannya menyelesaikan seluruh persyaratan kursus</p>
          <p
            className="mx-auto mt-2 max-w-[860px] font-extrabold leading-snug text-[#1A4602]"
            style={{ fontSize: titleSize }}
          >
            {courseTitle}
          </p>
          {meta && <p className="mt-2 text-[14px] font-semibold uppercase tracking-[0.18em] text-[#587B18]">{meta}</p>}
        </div>

        <div className="mt-auto grid grid-cols-3 items-end gap-8">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.25em] text-[#4A5A4A]">Tanggal Lulus</p>
            <p className="mt-1 text-[18px] font-bold">{formatCertificateDate(completionDate)}</p>
          </div>

          <div className="flex flex-col items-center">
            <div className="flex h-[96px] w-[96px] items-center justify-center rounded-full border-[3px] border-[#C9D829] bg-[#1A4602] text-[#C9D829] shadow-[0_0_0_6px_#F4F7EA]">
              <Award className="h-[50px] w-[50px]" strokeWidth={1.6} aria-hidden="true" />
            </div>
          </div>

          <div className="text-center">
            <div className="mx-auto h-[1.5px] w-[230px] bg-[#1A1F1A]" />
            <p className="mt-2 text-[18px] font-bold">{signerName || 'Nama Mentor'}</p>
            <p className="text-[13px] text-[#4A5A4A]">{signerTitle || 'Mentor'}</p>
          </div>
        </div>

        {certificateNumber && (
          <p className="mt-5 flex items-center justify-center gap-1.5 text-[12px] text-[#4A5A4A]">
            <BadgeCheck className="h-[14px] w-[14px] text-[#587B18]" aria-hidden="true" />
            Verifikasi keaslian di {verificationUrl(certificateNumber).replace(/^https?:\/\//, '')}
          </p>
        )}
      </div>
    </div>
  )
}

/** Menskalakan dokumen agar pas lebar wadah; saat dicetak skala dikembalikan 1:1 (lihat index.css). */
export const ScaledCertificate: React.FC<CertificateDocumentProps & { className?: string }> = ({
  className = '',
  ...props
}) => {
  const ref = useRef<HTMLDivElement>(null)
  const [scale, setScale] = useState(1)

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      const width = el.clientWidth
      if (width > 0) setScale(Math.min(1, width / CERT_WIDTH))
    }
    update()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(update)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={`certificate-frame w-full ${className}`}>
      <div
        className="certificate-sizer relative overflow-hidden"
        style={{ height: CERT_HEIGHT * scale }}
      >
        <div
          className="certificate-scale absolute left-0 top-0 origin-top-left"
          style={{ transform: `scale(${scale})` }}
        >
          <CertificateDocument {...props} />
        </div>
      </div>
    </div>
  )
}

export default CertificateDocument
