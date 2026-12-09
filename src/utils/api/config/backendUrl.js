/**
 * Alamat backend diambil dari VITE_BACKEND_URL.
 *
 * Sebelumnya ada fallback ke API production, sehingga development/test tanpa .env
 * diam-diam membaca dan MENULIS data production. Sekarang:
 * - development: fallback ke backend lokal (php artisan serve);
 * - production: wajib diisi (build juga dicek di vite.config.js).
 *
 * File ini juga dipakai vite.config.js, jadi jangan import modul browser di sini.
 */
export const LOCAL_BACKEND_URL = 'http://localhost:8000'

export function resolveBackendUrl(value, { dev = false } = {}) {
  const url = String(value ?? '').trim().replace(/\/+$/, '')
  if (url) {
    if (!/^https?:\/\/[^/]+/i.test(url)) {
      throw new Error(`VITE_BACKEND_URL harus berupa URL lengkap (http/https), dapat: "${value}"`)
    }
    if (/\/api$/i.test(url)) {
      throw new Error('VITE_BACKEND_URL diisi tanpa akhiran /api (contoh: https://api.domain.com)')
    }
    return url
  }
  if (dev) return LOCAL_BACKEND_URL
  throw new Error('VITE_BACKEND_URL belum diisi. Isi di .env atau build argument sebelum build production.')
}
