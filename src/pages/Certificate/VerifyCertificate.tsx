import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  BadgeCheck,
  BookOpen,
  CalendarCheck,
  Loader2,
  Search,
  ShieldAlert,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { ScaledCertificate } from '../../components/certificate/CertificateDocument'
import { Button } from '../../components/ui/button'
import { useVerifyCertificate } from '../../hooks/queries/certificates'
import {
  formatCertificateDate,
  isValidCertificateNumber,
  normalizeCertificateNumber,
  verificationPath,
} from '../../utils/certificate'

const Fact: React.FC<{ icon: React.ElementType; label: string; value: React.ReactNode }> = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-xl bg-[#F7FAF7] p-3">
    <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#587B18]" aria-hidden="true" />
    <div className="min-w-0">
      <p className="text-xs font-semibold text-[#4A5A4A]">{label}</p>
      <p className="break-words text-sm font-bold text-[#1A1F1A]">{value}</p>
    </div>
  </div>
)

const VerifyCertificate: React.FC = () => {
  const { number: routeNumber } = useParams()
  const navigate = useNavigate()
  const number = routeNumber ? normalizeCertificateNumber(decodeURIComponent(routeNumber)) : undefined
  const [input, setInput] = useState(number ?? '')
  const [inputError, setInputError] = useState('')
  const query = useVerifyCertificate(number && isValidCertificateNumber(number) ? number : undefined)
  const cert = query.data

  useEffect(() => {
    setInput(number ?? '')
  }, [number])

  useEffect(() => {
    document.title = 'Verifikasi Sertifikat | Digital Agtech Indonesia'
  }, [])

  const submit = (event: React.FormEvent) => {
    event.preventDefault()
    const value = normalizeCertificateNumber(input)
    if (!value) {
      setInputError('Masukkan nomor sertifikat.')
      return
    }
    if (!isValidCertificateNumber(value)) {
      setInputError('Nomor hanya berisi huruf, angka, dan tanda hubung. Contoh: DAI-2026-AB12CD34')
      return
    }
    setInputError('')
    navigate(verificationPath(value))
  }

  const invalidFormat = Boolean(number) && !isValidCertificateNumber(number!)

  return (
    <div className="min-h-[70vh] bg-[#F7FAF7] px-4 pb-16 pt-28 sm:pt-32">
      <div className="mx-auto w-full max-w-4xl space-y-8">
        <header className="text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#1A4602] text-[#C9D829]">
            <ShieldCheck className="h-7 w-7" aria-hidden="true" />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-[#1A1F1A] sm:text-3xl">Verifikasi Sertifikat</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-[#4A5A4A] sm:text-base">
            Pastikan keaslian sertifikat Digital Agtech Indonesia. Masukkan nomor yang tercetak di pojok kanan atas sertifikat.
          </p>
        </header>

        <form onSubmit={submit} className="mx-auto max-w-2xl" noValidate>
          <label htmlFor="certificate-number" className="sr-only">
            Nomor sertifikat
          </label>
          <div className="flex flex-col gap-2 rounded-2xl border border-[#DDEADD] bg-white p-2 shadow-[0_4px_20px_rgba(26,70,2,0.06)] sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-[#4A5A4A]" aria-hidden="true" />
              <input
                id="certificate-number"
                value={input}
                onChange={(e) => {
                  setInput(e.target.value.toUpperCase())
                  if (inputError) setInputError('')
                }}
                placeholder="DAI-2026-AB12CD34"
                autoComplete="off"
                spellCheck={false}
                aria-invalid={Boolean(inputError)}
                aria-describedby={inputError ? 'certificate-number-error' : undefined}
                className="h-12 w-full rounded-xl bg-transparent pl-10 pr-3 font-mono text-base font-semibold tracking-wider text-[#1A1F1A] outline-none placeholder:font-normal placeholder:text-[#9AA89A] focus-visible:ring-2 focus-visible:ring-[#587B18]"
              />
            </div>
            <Button type="submit" className="h-12" disabled={query.isFetching}>
              {query.isFetching ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <ShieldCheck className="h-4 w-4" aria-hidden="true" />}
              Verifikasi
            </Button>
          </div>
          {inputError && (
            <p id="certificate-number-error" className="mt-2 text-sm font-medium text-red-600">
              {inputError}
            </p>
          )}
        </form>

        <div aria-live="polite">
          {query.isFetching && !cert ? (
            <div className="flex items-center justify-center gap-2 py-10 text-sm text-[#4A5A4A]">
              <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Memeriksa nomor sertifikat…
            </div>
          ) : cert ? (
            <section className="overflow-hidden rounded-[20px] border border-[#DDEADD] bg-white shadow-[0_10px_40px_rgba(26,70,2,0.10)]">
              <div className="flex items-center gap-3 bg-[#1A4602] px-5 py-4 text-white">
                <BadgeCheck className="h-7 w-7 shrink-0 text-[#C9D829]" aria-hidden="true" />
                <div>
                  <p className="text-base font-bold">Sertifikat valid</p>
                  <p className="text-xs text-white/80">
                    Nomor <span className="font-mono font-bold">{cert.certificate_number}</span> terdaftar resmi di Digital Agtech Indonesia.
                  </p>
                </div>
              </div>
              <div className="grid gap-3 p-5 sm:grid-cols-2">
                <Fact icon={UserRound} label="Diberikan kepada" value={cert.participant_name || '-'} />
                <Fact icon={BookOpen} label="Kursus" value={cert.course_title || '-'} />
                <Fact icon={CalendarCheck} label="Tanggal lulus" value={formatCertificateDate(cert.completion_date)} />
                <Fact icon={ShieldCheck} label="Mentor" value={cert.mentor_name || '-'} />
              </div>
              <div className="border-t border-[#DDEADD] bg-[#F7FAF7] p-4 sm:p-5">
                <div className="overflow-hidden rounded-xl shadow-sm ring-1 ring-[#DDEADD]">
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
              </div>
            </section>
          ) : invalidFormat || query.isError ? (
            <section className="flex flex-col items-center gap-2 rounded-[20px] border border-red-200 bg-red-50 p-6 text-center">
              <ShieldAlert className="h-10 w-10 text-red-600" aria-hidden="true" />
              <p className="text-base font-bold text-red-700">Sertifikat tidak ditemukan</p>
              <p className="max-w-md text-sm text-red-700/90">
                Nomor <span className="font-mono font-bold">{number}</span> tidak terdaftar. Periksa kembali penulisan nomor
                (huruf O dan angka 0 sering tertukar) atau hubungi pemilik sertifikat.
              </p>
            </section>
          ) : (
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { title: 'Temukan nomornya', text: 'Nomor tercetak di pojok kanan atas sertifikat, diawali “DAI-”.' },
                { title: 'Masukkan & verifikasi', text: 'Ketik nomor pada kolom di atas lalu klik Verifikasi.' },
                { title: 'Cocokkan datanya', text: 'Pastikan nama, kursus, dan tanggal sama dengan sertifikat yang Anda terima.' },
              ].map((step, i) => (
                <div key={step.title} className="rounded-2xl border border-[#DDEADD] bg-white p-4">
                  <p className="flex items-center gap-2 text-sm font-bold text-[#1A1F1A]">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#587B18] text-xs text-white">{i + 1}</span>
                    {step.title}
                  </p>
                  <p className="mt-1 text-xs text-[#4A5A4A]">{step.text}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default VerifyCertificate
