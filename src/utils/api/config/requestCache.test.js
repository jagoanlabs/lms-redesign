import axios from 'axios'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cachedRequest, invalidateRequestCache, onDataMutated, userCacheKey } from './requestCache'

describe('requestCache', () => {
  beforeEach(() => {
    invalidateRequestCache()
    localStorage.clear()
    sessionStorage.clear()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('menggabungkan request yang sama yang sedang berjalan', async () => {
    const fetcher = vi.fn().mockResolvedValue({ items: [1, 2] })

    const [a, b, c] = await Promise.all([
      cachedRequest('/categories', fetcher),
      cachedRequest('/categories', fetcher),
      cachedRequest('/categories', fetcher),
    ])

    expect(fetcher).toHaveBeenCalledTimes(1)
    expect(a).toEqual({ items: [1, 2] })
    expect(b).toEqual(a)
    expect(c).toEqual(a)
  })

  it('memberi salinan terpisah ke setiap pemanggil', async () => {
    const fetcher = vi.fn().mockResolvedValue({ items: [3, 1, 2] })

    const first = await cachedRequest('/faqs', fetcher)
    first.items.sort()
    const second = await cachedRequest('/faqs', fetcher)

    expect(second.items).toEqual([3, 1, 2])
  })

  it('fetch ulang setelah TTL habis', async () => {
    vi.useFakeTimers()
    const fetcher = vi.fn().mockResolvedValue('data')

    await cachedRequest('/partners', fetcher, 1000)
    vi.advanceTimersByTime(999)
    await cachedRequest('/partners', fetcher, 1000)
    expect(fetcher).toHaveBeenCalledTimes(1)

    vi.advanceTimersByTime(2)
    await cachedRequest('/partners', fetcher, 1000)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('tidak menyimpan request yang gagal', async () => {
    const fetcher = vi.fn().mockRejectedValueOnce(new Error('jaringan')).mockResolvedValueOnce('ok')

    await expect(cachedRequest('/languages', fetcher)).rejects.toThrow('jaringan')
    await expect(cachedRequest('/languages', fetcher)).resolves.toBe('ok')
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('cache dikosongkan saat ada request yang mengubah data lewat axios', async () => {
    const fetcher = vi.fn().mockResolvedValue('lama')
    await cachedRequest('/categories', fetcher)

    // Jalankan interceptor request axios global tanpa benar-benar mengirim request
    const adapter = vi.fn().mockResolvedValue({ data: {}, status: 200, statusText: 'OK', headers: {}, config: {} })
    await axios.post('/categories', { name: 'Baru' }, { adapter })

    await cachedRequest('/categories', fetcher)
    expect(fetcher).toHaveBeenCalledTimes(2)
  })

  it('GET tidak mengosongkan cache', async () => {
    const fetcher = vi.fn().mockResolvedValue('tetap')
    await cachedRequest('/categories', fetcher)

    const adapter = vi.fn().mockResolvedValue({ data: {}, status: 200, statusText: 'OK', headers: {}, config: {} })
    await axios.get('/other', { adapter })

    await cachedRequest('/categories', fetcher)
    expect(fetcher).toHaveBeenCalledTimes(1)
  })

  it('kunci cache user berbeda per token, jadi data akun tidak tercampur', () => {
    expect(userCacheKey('/auth/me')).toBe('/auth/me|guest')

    localStorage.setItem('token', 'token-admin')
    const admin = userCacheKey('/auth/me')
    localStorage.setItem('token', 'token-peserta')
    const peserta = userCacheKey('/auth/me')

    expect(admin).not.toBe(peserta)
  })

  it('memberi tahu listener SETELAH request pengubah data selesai, bukan sebelumnya', async () => {
    const events = []
    const stop = onDataMutated((config) => events.push('mutated ' + config.method))
    const adapter = vi.fn(async (config) => {
      events.push('server ' + config.method)
      return { data: {}, status: 200, statusText: 'OK', headers: {}, config }
    })

    await axios.get('/faqs', { adapter })
    await axios.put('/faqs/1', { question: 'x' }, { adapter })
    stop()
    await axios.delete('/faqs/1', { adapter })

    // GET tidak memicu; PUT memicu setelah server menjawab; setelah stop() tidak dipanggil lagi
    expect(events).toEqual(['server get', 'server put', 'mutated put', 'server delete'])
  })

  it('tetap memberi tahu listener saat request pengubah data gagal', async () => {
    const listener = vi.fn()
    const stop = onDataMutated(listener)
    const adapter = vi.fn(async (config) => {
      const error = new Error('gagal')
      error.config = config
      throw error
    })

    await expect(axios.post('/partners', {}, { adapter })).rejects.toThrow('gagal')
    stop()
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
