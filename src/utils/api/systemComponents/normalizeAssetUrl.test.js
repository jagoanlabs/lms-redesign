import { describe, expect, it } from 'vitest'
import { normalizeAssetUrl } from './systemComponentApi'

const BASE = 'https://lms-api.jagoan.id'

describe('normalizeAssetUrl', () => {
  it('URL http dari backend sendiri (di belakang proxy) menjadi https baseUrl', () => {
    expect(normalizeAssetUrl('http://lms-api.jagoan.id/storage/system-components/login/a.png', BASE)).toBe(
      `${BASE}/storage/system-components/login/a.png`,
    )
  })

  it('URL localhost karena APP_URL keliru diarahkan ke baseUrl', () => {
    expect(normalizeAssetUrl('http://localhost:8000/storage/hero/b.jpg', BASE)).toBe(`${BASE}/storage/hero/b.jpg`)
  })

  it('path relatif dan path storage dilengkapi baseUrl', () => {
    expect(normalizeAssetUrl('system-components/hero/c.png', BASE)).toBe(`${BASE}/storage/system-components/hero/c.png`)
    expect(normalizeAssetUrl('/storage/x.png', BASE)).toBe(`${BASE}/storage/x.png`)
  })

  it('URL eksternal, data:, blob:, dan kosong tidak diubah', () => {
    expect(normalizeAssetUrl('https://cdn.contoh.test/storage/v1/d.png', BASE)).toBe('https://cdn.contoh.test/storage/v1/d.png')
    expect(normalizeAssetUrl('https://images.contoh.test/e.png', BASE)).toBe('https://images.contoh.test/e.png')
    expect(normalizeAssetUrl('blob:http://localhost:3002/abc', BASE)).toBe('blob:http://localhost:3002/abc')
    expect(normalizeAssetUrl('data:image/png;base64,AAA', BASE)).toBe('data:image/png;base64,AAA')
    expect(normalizeAssetUrl(null, BASE)).toBe('')
  })
})
