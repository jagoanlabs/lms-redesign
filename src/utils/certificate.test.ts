import { describe, expect, it } from 'vitest'
import {
  certificateFileName,
  formatCertificateDate,
  isValidCertificateNumber,
  lessonsRemaining,
  levelLabel,
  normalizeCertificateNumber,
  verificationPath,
  verificationUrl,
} from './certificate'

describe('certificate utils', () => {
  it('memformat tanggal dalam Bahasa Indonesia', () => {
    expect(formatCertificateDate('2026-12-10T10:00:00')).toBe('10 Desember 2026')
    expect(formatCertificateDate(null)).toBe('-')
    expect(formatCertificateDate('bukan-tanggal')).toBe('-')
  })

  it('menormalkan dan memvalidasi nomor sertifikat', () => {
    expect(normalizeCertificateNumber('  dai-2026-ab12 cd34 ')).toBe('DAI-2026-AB12CD34')
    expect(isValidCertificateNumber('dai-2026-ab12cd34')).toBe(true)
    expect(isValidCertificateNumber('DAI/2026')).toBe(false)
    expect(isValidCertificateNumber('')).toBe(false)
  })

  it('membangun tautan verifikasi', () => {
    expect(verificationPath('DAI-2026-AB12CD34')).toBe('/sertifikat/verifikasi/DAI-2026-AB12CD34')
    expect(verificationUrl('DAI-1', 'https://contoh.id')).toBe('https://contoh.id/sertifikat/verifikasi/DAI-1')
  })

  it('menghitung sisa materi menuju syarat sertifikat', () => {
    expect(lessonsRemaining(10, 3, 100)).toBe(7)
    expect(lessonsRemaining(10, 3, 75)).toBe(5) // butuh 8 materi
    expect(lessonsRemaining(10, 9, 75)).toBe(0)
    expect(lessonsRemaining(0, 0, 100)).toBe(0)
  })

  it('label tingkat dan nama berkas PDF', () => {
    expect(levelLabel('beginner')).toBe('Pemula')
    expect(levelLabel(null)).toBeNull()
    expect(certificateFileName('Budi / Santoso', 'AgTech: Dasar')).toBe('Sertifikat - AgTech Dasar - Budi Santoso')
  })
})
