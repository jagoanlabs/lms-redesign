import { describe, expect, it } from 'vitest'
import { fileExt, isBlockedShortcut, isEditableTarget, lectureKind, maskEmail, nextLecture, toDrivePreview, watermarkText } from './contentProtection'

describe('perlindungan materi', () => {
  it('membolehkan salin hanya di kolom isian', () => {
    const wrap = document.createElement('div')
    wrap.innerHTML = '<p id="p">materi</p><textarea id="t"></textarea><div data-allow-copy><span id="s">x</span></div>'
    document.body.appendChild(wrap)
    expect(isEditableTarget(document.getElementById('p'))).toBe(false)
    expect(isEditableTarget(document.getElementById('t'))).toBe(true)
    expect(isEditableTarget(document.getElementById('s'))).toBe(true)
    expect(isEditableTarget(null)).toBe(false)
    wrap.remove()
  })

  it('memblok pintasan simpan/cetak/sumber', () => {
    expect(isBlockedShortcut({ key: 's', ctrlKey: true, metaKey: false, shiftKey: false })).toBe(true)
    expect(isBlockedShortcut({ key: 'P', ctrlKey: false, metaKey: true, shiftKey: false })).toBe(true)
    expect(isBlockedShortcut({ key: 'c', ctrlKey: true, metaKey: false, shiftKey: false })).toBe(false)
    expect(isBlockedShortcut({ key: 's', ctrlKey: false, metaKey: false, shiftKey: false })).toBe(false)
  })

  it('watermark menyamarkan email', () => {
    expect(maskEmail('participant1@gmail.com')).toBe('par***@gmail.com')
    expect(maskEmail('ab@x.id')).toBe('ab***@x.id')
    expect(watermarkText('Budi', 'budi@x.id', new Date(2026, 11, 11))).toMatch(/^Budi · bud\*\*\*@x\.id · 11 Des 2026$/)
    expect(watermarkText('', null, new Date(2026, 0, 1))).toMatch(/^Peserta · /)
  })

  it('tautan Drive & jenis materi', () => {
    expect(toDrivePreview('https://drive.google.com/file/d/AbC-1/view?usp=sharing')).toBe('https://drive.google.com/file/d/AbC-1/preview')
    expect(toDrivePreview('https://youtube.com/x')).toBe('https://youtube.com/x')
    expect(fileExt('http://h/storage/a/b.PDF?x=1')).toBe('pdf')
    expect(lectureKind({ originalContentType: 'video', videoUrl: 'x' })).toBe('video')
    expect(lectureKind({ originalContentType: 'text' })).toBe('reading')
  })

  it('materi berikutnya melompati bab kosong', () => {
    const sections = [{ lectures: [1, 2] }, { lectures: [] }, { lectures: [3] }]
    expect(nextLecture(sections, 0, 0)).toEqual({ section: 0, lecture: 1 })
    expect(nextLecture(sections, 0, 1)).toEqual({ section: 2, lecture: 0 })
    expect(nextLecture(sections, 2, 0)).toBeNull()
  })
})
