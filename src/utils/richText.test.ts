import { describe, expect, it } from 'vitest'
import { isHtml, looksLikeStructuredText, normalizeRichText, plainTextToHtml } from './richText'

describe('plainTextToHtml', () => {
  it('memecah paragraf, list bernomor, dan teks tebal Markdown', () => {
    const text =
      'Bangun startup **AgTech**.\n\n**Materi pembelajaran mencakup:**\n1. Ideation – Masalah\n2. Validation – Ide\n\nPenutup.'
    expect(plainTextToHtml(text)).toBe(
      '<p>Bangun startup <strong>AgTech</strong>.</p>' +
        '<p><strong>Materi pembelajaran mencakup:</strong></p>' +
        '<ol><li>Ideation – Masalah</li><li>Validation – Ide</li></ol>' +
        '<p>Penutup.</p>',
    )
  })

  it('mengubah list bullet dan heading, serta meng-escape HTML', () => {
    expect(plainTextToHtml('# Judul\n- satu\n- <b>dua</b>')).toBe(
      '<h3>Judul</h3><ul><li>satu</li><li>&lt;b&gt;dua&lt;/b&gt;</li></ul>',
    )
  })

  it('baris berurutan dalam satu paragraf dipisah <br>', () => {
    expect(plainTextToHtml('baris 1\nbaris 2')).toBe('<p>baris 1<br>baris 2</p>')
  })
})

describe('normalizeRichText', () => {
  it('membiarkan HTML editor apa adanya', () => {
    const html = '<p>Halo <strong>dunia</strong></p><ul><li>a</li></ul>'
    expect(normalizeRichText(html)).toBe(html)
  })

  it('mengubah **tebal** literal di dalam HTML tanpa menyentuh atribut', () => {
    expect(normalizeRichText('<p><a href="x**y**">**Penting:**</a> teks</p>')).toBe(
      '<p><a href="x**y**"><strong>Penting:</strong></a> teks</p>',
    )
  })

  it('mengonversi teks biasa dan mengosongkan nilai kosong', () => {
    expect(normalizeRichText('a\n\nb')).toBe('<p>a</p><p>b</p>')
    expect(normalizeRichText(null)).toBe('')
    expect(normalizeRichText('   ')).toBe('')
  })
})

describe('deteksi', () => {
  it('isHtml & looksLikeStructuredText', () => {
    expect(isHtml('<p>x</p>')).toBe(true)
    expect(isHtml('a < b dan c > d')).toBe(false)
    expect(looksLikeStructuredText('satu baris biasa')).toBe(false)
    expect(looksLikeStructuredText('ada **tebal**')).toBe(true)
    expect(looksLikeStructuredText('a\nb')).toBe(true)
  })
})
