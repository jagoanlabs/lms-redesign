/**
 * REQUEST CACHE (GET publik)
 *
 * Banyak komponen (Home, HeroSection, Navbar, Footer, Testimonial, FAQ, Partner, dst.)
 * memanggil endpoint yang sama saat halaman dibuka. Helper ini:
 * - Menggabungkan request yang sama yang sedang berjalan (1 request ke server, dipakai bersama).
 * - Menyimpan hasilnya sebentar (default 60 detik) agar navigasi antar halaman tidak fetch ulang.
 * - Mengosongkan seluruh cache setiap ada request POST/PUT/PATCH/DELETE, supaya data
 *   yang baru diubah admin/mentor langsung terbaca segar.
 *
 * Request yang gagal tidak disimpan, sehingga pemanggilan berikutnya akan mencoba lagi.
 * Setiap pemanggil mendapat salinan data sendiri, jadi aman jika hasilnya dimodifikasi (sort, map, dll).
 */

import axios from 'axios'
import { getToken } from './baseApi'

export const DEFAULT_CACHE_TTL = 60 * 1000

/**
 * Kunci cache untuk data milik user yang sedang login (mis. /auth/me, notifikasi).
 * Token ikut dalam kunci, jadi data tidak pernah terbagi antar akun/sesi yang berbeda.
 */
export function userCacheKey(path) {
  return `${path}|${getToken() || 'guest'}`
}

const store = new Map()

const clone = (value) => {
  if (value === null || typeof value !== 'object') return value
  try {
    return structuredClone(value)
  } catch {
    return JSON.parse(JSON.stringify(value))
  }
}

/**
 * Jalankan `fetcher` sekali untuk `key`, lalu pakai ulang hasilnya selama `ttl` milidetik.
 * @param {string} key - kunci unik, biasanya path endpoint (mis. '/categories')
 * @param {() => Promise<any>} fetcher - fungsi yang melakukan request dan mengembalikan data
 * @param {number} [ttl]
 */
export function cachedRequest(key, fetcher, ttl = DEFAULT_CACHE_TTL) {
  const now = Date.now()
  const hit = store.get(key)

  if (!hit || hit.expires <= now) {
    const promise = Promise.resolve().then(fetcher)
    store.set(key, { promise, expires: now + ttl })
    promise.catch(() => {
      if (store.get(key)?.promise === promise) store.delete(key)
    })
    return promise.then(clone)
  }

  return hit.promise.then(clone)
}

/** Kosongkan cache: semua, atau hanya key yang diawali `prefix`. */
export function invalidateRequestCache(prefix) {
  if (!prefix) {
    store.clear()
    return
  }
  for (const key of store.keys()) {
    if (key.startsWith(prefix)) store.delete(key)
  }
}

const MUTATING_METHODS = ['post', 'put', 'patch', 'delete']

/** Pasang interceptor yang mengosongkan cache setiap ada request yang mengubah data. */
export function attachCacheInvalidation(instance) {
  instance.interceptors.request.use((config) => {
    if (MUTATING_METHODS.includes(String(config.method || 'get').toLowerCase())) {
      invalidateRequestCache()
    }
    return config
  })
}

// Banyak modul memakai axios global (bukan instance `api`), jadi pasang juga di sana.
attachCacheInvalidation(axios)
