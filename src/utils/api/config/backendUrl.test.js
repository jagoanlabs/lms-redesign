import { describe, expect, it } from 'vitest'
import { LOCAL_BACKEND_URL, resolveBackendUrl } from './backendUrl'

describe('resolveBackendUrl', () => {
  it('memakai nilai env dan membuang garis miring di akhir', () => {
    expect(resolveBackendUrl('https://api.contoh.id/')).toBe('https://api.contoh.id')
    expect(resolveBackendUrl('  http://localhost:8000  ')).toBe('http://localhost:8000')
  })

  it('development tanpa env memakai backend lokal, bukan production', () => {
    expect(resolveBackendUrl(undefined, { dev: true })).toBe(LOCAL_BACKEND_URL)
    expect(resolveBackendUrl('', { dev: true })).toBe(LOCAL_BACKEND_URL)
  })

  it('production tanpa env gagal dengan pesan yang jelas', () => {
    expect(() => resolveBackendUrl(undefined)).toThrow(/VITE_BACKEND_URL belum diisi/)
  })

  it('menolak nilai yang salah format', () => {
    expect(() => resolveBackendUrl('api.contoh.id')).toThrow(/URL lengkap/)
    expect(() => resolveBackendUrl('https://api.contoh.id/api')).toThrow(/tanpa akhiran \/api/)
  })
})
