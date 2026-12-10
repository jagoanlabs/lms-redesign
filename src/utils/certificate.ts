/** Helper tampilan sertifikat (format tanggal, tautan verifikasi, validasi nomor). */

const MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
]

/** "2026-12-10T05:00:00Z" → "10 Desember 2026" (zona waktu lokal). */
export function formatCertificateDate(value?: string | null): string {
  if (!value) return '-'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '-'
  return `${date.getDate()} ${MONTHS[date.getMonth()]} ${date.getFullYear()}`
}

export const LEVEL_LABELS: Record<string, string> = {
  beginner: 'Pemula',
  intermediate: 'Menengah',
  advanced: 'Mahir',
}

export function levelLabel(level?: string | null): string | null {
  if (!level) return null
  return LEVEL_LABELS[level.toLowerCase()] ?? level
}

/** Format nomor sertifikat yang diterbitkan backend: DAI-2026-AB12CD34. */
export const CERTIFICATE_NUMBER_PATTERN = /^[A-Z0-9-]{4,40}$/

export function normalizeCertificateNumber(value: string): string {
  return value.trim().toUpperCase().replace(/\s+/g, '')
}

export function isValidCertificateNumber(value: string): boolean {
  return CERTIFICATE_NUMBER_PATTERN.test(normalizeCertificateNumber(value))
}

export function verificationPath(number: string): string {
  return `/sertifikat/verifikasi/${encodeURIComponent(number)}`
}

export function verificationUrl(number: string, origin = typeof window !== 'undefined' ? window.location.origin : ''): string {
  return `${origin}${verificationPath(number)}`
}

/** Sisa materi yang harus diselesaikan agar memenuhi syarat sertifikat. */
export function lessonsRemaining(totalLessons: number, completedLessons: number, minProgress: number): number {
  if (totalLessons <= 0) return 0
  const needed = Math.ceil((Math.min(100, Math.max(0, minProgress)) / 100) * totalLessons)
  return Math.max(0, needed - completedLessons)
}

/** Nama berkas PDF yang disarankan browser (diambil dari judul dokumen). */
export function certificateFileName(participantName?: string | null, courseTitle?: string | null): string {
  const clean = (value?: string | null) => (value || '').replace(/[\\/:*?"<>|]+/g, '').replace(/\s+/g, ' ').trim()
  return ['Sertifikat', clean(courseTitle), clean(participantName)].filter(Boolean).join(' - ')
}

/**
 * Buka dialog cetak browser hanya untuk area .certificate-print-area (pilih "Simpan sebagai PDF").
 * Judul dokumen diganti sementara agar nama berkas PDF sesuai.
 */
export function printCertificate(fileName: string): void {
  const body = document.body
  const previousTitle = document.title
  body.classList.add('printing-certificate')
  document.title = fileName
  const restore = () => {
    body.classList.remove('printing-certificate')
    document.title = previousTitle
    window.removeEventListener('afterprint', restore)
  }
  window.addEventListener('afterprint', restore)
  window.print()
}
