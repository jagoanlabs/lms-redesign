import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

/** JWT palsu (tanpa tanda tangan valid) dengan exp tertentu, cukup untuk dibaca client. */
function makeToken(expInSeconds, id = Math.random().toString(36).slice(2)) {
  const b64 = (obj) => btoa(JSON.stringify(obj)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
  const exp = Math.floor(Date.now() / 1000) + expInSeconds
  return `${b64({ alg: 'HS256', typ: 'JWT' })}.${b64({ exp, jti: id })}.signature`
}

function response(config, status, data = {}) {
  return { data, status, statusText: String(status), headers: {}, config }
}

/**
 * Muat ulang modul (state single-flight & timer bersih) dengan adapter jaringan palsu.
 * `server(config)` mengembalikan [status, data].
 */
async function load(server) {
  vi.resetModules()
  const axiosModule = await import('axios')
  const axios = axiosModule.default
  const { AxiosError } = axiosModule
  const calls = []

  const adapter = vi.fn(async (config) => {
    calls.push({ url: config.url, auth: config.headers?.Authorization ?? config.headers?.get?.('Authorization') })
    const [status, data] = await server(config)
    const res = response(config, status, data)
    if (status >= 400) throw new AxiosError(`HTTP ${status}`, 'ERR_BAD_RESPONSE', config, null, res)
    return res
  })

  // refreshClient dibuat dengan axios.create saat modul dimuat, jadi adapter harus dipasang sebelum import
  axios.defaults.adapter = adapter
  const mod = await import('./tokenRefresh')
  const instance = axios.create({ adapter })
  mod.attachAuthRefresh(instance)

  return { mod, axios, instance, calls, adapter }
}

const isRefresh = (config) => config.url.includes('/auth/refresh-token')

describe('tokenRefresh', () => {
  beforeEach(() => {
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('membaca waktu kedaluwarsa token', async () => {
    const { mod } = await load(async () => [200, {}])

    expect(mod.isTokenExpired(makeToken(3600))).toBe(false)
    expect(mod.isTokenExpired(makeToken(-10))).toBe(true)
    // Token yang tinggal 10 detik dianggap kedaluwarsa (margin selisih jam client-server 30 detik)
    expect(mod.isTokenExpired(makeToken(10))).toBe(true)
    expect(mod.getTokenExpiry('bukan-jwt')).toBeNull()
  })

  it('refresh bersamaan hanya mengirim satu request dan menyimpan token baru di semua tempat', async () => {
    const fresh = makeToken(3600, 'baru')
    const { mod, calls } = await load(async () => [200, { data: { token: fresh } }])
    localStorage.setItem('token', makeToken(-10))
    localStorage.setItem('user', JSON.stringify({ name: 'Peserta', token: 'lama' }))

    const results = await Promise.all([mod.refreshAccessToken(), mod.refreshAccessToken(), mod.refreshAccessToken()])

    expect(calls.filter((c) => c.url.includes('refresh-token'))).toHaveLength(1)
    expect(results).toEqual([fresh, fresh, fresh])
    expect(localStorage.getItem('token')).toBe(fresh)
    expect(sessionStorage.getItem('token')).toBe(fresh)
    expect(JSON.parse(localStorage.getItem('user')).token).toBe(fresh)
  })

  it('menerima format response lama (access_token di level atas)', async () => {
    const fresh = makeToken(3600)
    const { mod } = await load(async () => [200, { access_token: fresh }])
    localStorage.setItem('token', makeToken(-10))

    await expect(mod.refreshAccessToken()).resolves.toBe(fresh)
  })

  it('refresh ditolak server: data login dihapus dan event session-expired dikirim', async () => {
    const { mod } = await load(async () => [401, { message: 'Sesi berakhir' }])
    localStorage.setItem('token', makeToken(-10))
    localStorage.setItem('role', 'participant')
    localStorage.setItem('name', 'Peserta')
    const expired = vi.fn()
    window.addEventListener('auth:session-expired', expired)

    await expect(mod.refreshAccessToken()).rejects.toBeTruthy()

    expect(localStorage.getItem('token')).toBeNull()
    expect(localStorage.getItem('role')).toBeNull()
    expect(localStorage.getItem('name')).toBeNull()
    expect(expired).toHaveBeenCalledTimes(1)
    window.removeEventListener('auth:session-expired', expired)
  })

  it('error server/jaringan tidak menghapus sesi', async () => {
    const { mod } = await load(async () => [503, {}])
    const token = makeToken(-10)
    localStorage.setItem('token', token)

    await expect(mod.refreshAccessToken()).rejects.toBeTruthy()

    expect(localStorage.getItem('token')).toBe(token)
  })

  it('request dengan token kedaluwarsa menunggu refresh lalu dikirim dengan token baru', async () => {
    const fresh = makeToken(3600, 'baru')
    const old = makeToken(-10, 'lama')
    const { instance, calls } = await load(async (config) =>
      isRefresh(config) ? [200, { data: { token: fresh } }] : [200, { ok: true }],
    )
    localStorage.setItem('token', old)

    await Promise.all(
      ['/enrollments', '/progress', '/auth/me'].map((url) =>
        instance.get(url, { headers: { Authorization: `Bearer ${old}` } }),
      ),
    )

    const apiCalls = calls.filter((c) => !c.url.includes('refresh-token'))
    expect(calls.filter((c) => c.url.includes('refresh-token'))).toHaveLength(1)
    expect(apiCalls).toHaveLength(3)
    apiCalls.forEach((c) => expect(c.auth).toBe(`Bearer ${fresh}`))
  })

  it('401 dari server: refresh lalu ulangi request sekali, tanpa loop', async () => {
    const valid = makeToken(3600, 'awal')
    const fresh = makeToken(3600, 'baru')
    let protectedHits = 0
    const { instance, calls } = await load(async (config) => {
      if (isRefresh(config)) return [200, { data: { token: fresh } }]
      protectedHits += 1
      return [401, { message: 'Token is Expired' }]
    })
    localStorage.setItem('token', valid)

    await expect(instance.get('/payments', { headers: { Authorization: `Bearer ${valid}` } })).rejects.toBeTruthy()

    // 1x request awal + 1x ulang setelah refresh, lalu berhenti
    expect(protectedHits).toBe(2)
    expect(calls.filter((c) => c.url.includes('refresh-token'))).toHaveLength(1)
  })

  it('request tanpa Bearer (publik/pihak ketiga) tidak disentuh', async () => {
    const { instance, calls } = await load(async () => [401, {}])
    localStorage.setItem('token', makeToken(-10))

    await expect(instance.get('/categories')).rejects.toBeTruthy()

    expect(calls).toHaveLength(1)
    expect(calls[0].url).toBe('/categories')
  })

  it('timer memperbarui token sebelum kedaluwarsa', async () => {
    vi.useFakeTimers()
    const fresh = makeToken(7200)
    const { mod, calls } = await load(async () => [200, { data: { token: fresh } }])
    localStorage.setItem('token', makeToken(3600))

    mod.scheduleProactiveRefresh()

    await vi.advanceTimersByTimeAsync(3600 * 1000 - 3 * 60 * 1000)
    expect(calls).toHaveLength(0)

    await vi.advanceTimersByTimeAsync(2 * 60 * 1000)
    expect(calls).toHaveLength(1)
    expect(localStorage.getItem('token')).toBe(fresh)
  })
})
