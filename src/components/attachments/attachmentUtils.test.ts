import { describe, expect, it } from 'vitest'
import { attachmentGroup, attachmentMeta, extOf, formatBytes, titleFromFileName, validateAttachmentFile } from './attachmentUtils'

describe('lampiran materi', () => {
  it('mengenali jenis file', () => {
    expect(extOf('Laporan.Final.XLSX')).toBe('xlsx')
    expect(extOf('tanpa-ekstensi')).toBe('')
    expect(attachmentGroup({ file_type: 'file', file_name: 'a.pdf' })).toBe('pdf')
    expect(attachmentGroup({ file_type: 'file', file_name: 'a.pptx' })).toBe('slide')
    expect(attachmentGroup({ file_type: 'file', file_path: 'x/y.zip' })).toBe('archive')
    expect(attachmentGroup({ file_type: 'link' })).toBe('link')
  })

  it('format ukuran & info', () => {
    expect(formatBytes(512)).toBe('512 B')
    expect(formatBytes(1536)).toBe('1,5 KB')
    expect(formatBytes(12 * 1024 * 1024)).toBe('12 MB')
    expect(formatBytes(0)).toBe('')
    expect(attachmentMeta({ id: '1', title: 't', file_type: 'file', file_name: 'a.docx', file_size: 2048 })).toBe('DOCX · 2,0 KB')
    expect(attachmentMeta({ id: '1', title: 't', file_type: 'link', link: 'https://www.drive.google.com/x' })).toBe('drive.google.com')
  })

  it('validasi sebelum unggah', () => {
    expect(validateAttachmentFile({ name: 'a.pdf', size: 1000 })).toBeNull()
    expect(validateAttachmentFile({ name: 'a.exe', size: 1000 })).toMatch(/tidak didukung/)
    expect(validateAttachmentFile({ name: 'a.zip', size: 51 * 1024 * 1024 })).toMatch(/50 MB/)
    expect(titleFromFileName('Lembar_Kerja Panen.xlsx')).toBe('Lembar Kerja Panen')
  })
})
