import axios from 'axios'
import { describe, expect, it, vi } from 'vitest'

// File terpisah: axios global hanya bisa dipasangi interceptor sekali per proses test,
// jadi skenario ini tidak bisa digabung dengan test yang memuat ulang modul.

function makeToken(expInSeconds, id) {
  const b64 = (obj) => btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  return `${b64({ alg: 'HS256' })}.${b64({ exp: Math.floor(Date.now() / 1000) + expInSeconds, jti: id })}.sig`
}

describe('tokenRefresh pada axios global', () => {
  it('request axios langsung dengan token kedaluwarsa ikut diperbarui', async () => {
    const fresh = makeToken(3600, 'baru')
    const old = makeToken(-10, 'lama')
    const sent = []

    axios.defaults.adapter = vi.fn(async (config) => {
      const auth = config.headers?.Authorization ?? config.headers?.get?.('Authorization')
      sent.push({ url: config.url, auth })
      const data = config.url.includes('/auth/refresh-token') ? { data: { token: fresh } } : {}
      const res = { data, status: 200, statusText: 'OK', headers: {}, config }
      return res
    })
    await import('./tokenRefresh')
    localStorage.setItem('token', old)

    await axios.get('/enrollments', { headers: { Authorization: `Bearer ${old}` } })

    expect(sent.map((c) => c.url)).toEqual(['/auth/refresh-token', '/enrollments'])
    expect(sent[1].auth).toBe(`Bearer ${fresh}`)
  })
})
