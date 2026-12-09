import { describe, expect, it } from 'vitest'
import { sanitizeHtml } from './sanitizeHtml'

describe('sanitizeHtml', () => {
  it('membuang script, atribut event, dan URL javascript:', () => {
    const dirty =
      '<p>Halo</p><img src="x" onerror="alert(1)"><script>alert(2)</script>' +
      '<a href="javascript:alert(3)">klik</a><div onclick="alert(4)">x</div>'

    const clean = sanitizeHtml(dirty)

    expect(clean).not.toMatch(/<script/i)
    expect(clean).not.toMatch(/onerror|onclick/i)
    expect(clean).not.toMatch(/javascript:/i)
    expect(clean).toContain('<p>Halo</p>')
  })

  it('mempertahankan format dari editor (tebal, miring, daftar, link)', () => {
    const html =
      '<p><strong>Tebal</strong> <em>miring</em> <u>garis</u></p>' +
      '<ol><li>satu</li></ol><ul><li>dua</li></ul><a href="https://contoh.id">tautan</a>'

    expect(sanitizeHtml(html)).toBe(html)
  })

  it('mengembalikan string kosong untuk nilai kosong', () => {
    expect(sanitizeHtml(undefined)).toBe('')
    expect(sanitizeHtml(null)).toBe('')
    expect(sanitizeHtml('')).toBe('')
  })
})
