import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { CertificateDocument } from './CertificateDocument'
import { RequirementProgress } from './CertificateUi'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('CertificateDocument', () => {
  it('menampilkan nama, kursus, nomor, tanggal, dan penanda tangan', () => {
    act(() =>
      root.render(
        <CertificateDocument
          participantName="Siti Rahma"
          courseTitle="AgTech Startup Journey"
          completionDate="2026-12-10T10:00:00"
          certificateNumber="DAI-2026-AB12CD34"
          signerName="Dr. Sari"
          signerTitle="Direktur Program"
          courseLevel="beginner"
          courseCategory="Agribisnis"
        />,
      ),
    )
    const text = container.textContent
    expect(text).toContain('Siti Rahma')
    expect(text).toContain('AgTech Startup Journey')
    expect(text).toContain('DAI-2026-AB12CD34')
    expect(text).toContain('10 Desember 2026')
    expect(text).toContain('Dr. Sari')
    expect(text).toContain('Direktur Program')
    expect(text).toContain('Agribisnis · Tingkat Pemula')
    expect(text).toContain('/sertifikat/verifikasi/DAI-2026-AB12CD34')
    expect(text).not.toContain('CONTOH')
  })

  it('pratinjau mentor memakai watermark dan nilai bawaan', () => {
    act(() => root.render(<CertificateDocument sample participantName="Nama Peserta" courseTitle="Kursus" />))
    expect(container.textContent).toContain('CONTOH')
    expect(container.textContent).toContain('Nama Mentor')
    expect(container.textContent).toContain('DAI-XXXX-XXXXXXXX')
  })
})

describe('RequirementProgress', () => {
  it('menandai batas syarat dan nilai progres', () => {
    act(() => root.render(<RequirementProgress progress={60} minProgress={75} />))
    const bar = container.querySelector('[role="progressbar"]')
    expect(bar.getAttribute('aria-valuenow')).toBe('60')
    expect(bar.getAttribute('aria-label')).toBe('Progres 60%, syarat sertifikat 75%')
    expect(container.querySelector('[title="Syarat sertifikat 75%"]')).not.toBeNull()
  })

  it('tanpa penanda saat syarat 100%', () => {
    act(() => root.render(<RequirementProgress progress={120} minProgress={100} />))
    expect(container.querySelector('[role="progressbar"]').getAttribute('aria-valuenow')).toBe('100')
    expect(container.querySelector('[title^="Syarat"]')).toBeNull()
  })
})
