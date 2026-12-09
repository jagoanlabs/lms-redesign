/**
 * TOKEN REFRESH (JWT)
 *
 * Access token dari backend berlaku pendek (default 60 menit). Modul ini menjaga user tetap login:
 * 1. Refresh proaktif: timer memperbarui token ~2 menit sebelum kedaluwarsa (juga saat tab kembali aktif).
 *    Ini juga menutup request yang memakai fetch() langsung.
 * 2. Sebelum request: request axios yang membawa "Authorization: Bearer" dengan token kedaluwarsa
 *    menunggu refresh dulu, lalu dikirim dengan token baru.
 * 3. Saat 401: request di-refresh lalu diulang sekali.
 *
 * Hanya ada satu refresh yang berjalan pada satu waktu (request lain menunggu hasil yang sama), karena
 * backend mem-blacklist token lama setiap refresh.
 *
 * Event window:
 * - 'auth:token-refreshed'  (detail: { token })
 * - 'auth:session-expired'  refresh ditolak server; data login sudah dibersihkan.
 */

import axios from 'axios'
import { API_BASE_URL, getToken } from './baseApi'

const REFRESH_PATH = '/auth/refresh-token'
// Perbarui token sekian ms sebelum benar-benar kedaluwarsa
const REFRESH_BEFORE_EXPIRY_MS = 2 * 60 * 1000
// Anggap token kedaluwarsa sedikit lebih awal untuk menutupi selisih jam client-server
const CLOCK_SKEW_MS = 30 * 1000

// Instance polos tanpa interceptor, supaya refresh tidak memicu dirinya sendiri
const refreshClient = axios.create({ baseURL: API_BASE_URL, timeout: 10000 })

const AUTH_KEYS = ['token', 'role', 'name', 'email', 'mentor_id', 'user']

function setToken(token) {
  localStorage.setItem('token', token)
  sessionStorage.setItem('token', token)

  // Salinan objek user (persistAuthSession) ikut menyimpan token
  try {
    const user = JSON.parse(localStorage.getItem('user') || 'null')
    if (user && typeof user === 'object') {
      localStorage.setItem('user', JSON.stringify({ ...user, token }))
    }
  } catch {
    // abaikan data user yang rusak
  }
}

function clearAuth() {
  AUTH_KEYS.forEach((key) => {
    localStorage.removeItem(key)
    sessionStorage.removeItem(key)
  })
}

/** Waktu kedaluwarsa token (ms epoch), atau null kalau token tidak bisa dibaca. */
export function getTokenExpiry(token) {
  try {
    const payload = token.split('.')[1]
    const json = atob(payload.replace(/-/g, '+').replace(/_/g, '/'))
    const { exp } = JSON.parse(json)
    return typeof exp === 'number' ? exp * 1000 : null
  } catch {
    return null
  }
}

export function isTokenExpired(token, marginMs = CLOCK_SKEW_MS) {
  const expiry = getTokenExpiry(token)
  return expiry !== null && expiry - marginMs <= Date.now()
}

let inflight = null

/** Minta token baru ke backend. Panggilan bersamaan berbagi satu request. */
export function refreshAccessToken() {
  if (inflight) return inflight

  const oldToken = getToken()
  if (!oldToken) return Promise.reject(new Error('Tidak ada token untuk diperbarui'))

  inflight = refreshClient
    .post(REFRESH_PATH, null, {
      headers: { Authorization: `Bearer ${oldToken}`, Accept: 'application/json' },
    })
    .then((response) => {
      const token = response.data?.data?.token || response.data?.access_token
      if (!token) throw new Error('Response refresh tidak berisi token')

      setToken(token)
      scheduleProactiveRefresh()
      window.dispatchEvent(new CustomEvent('auth:token-refreshed', { detail: { token } }))
      return token
    })
    .catch((error) => {
      const status = error.response?.status
      if (status === 401 || status === 403) {
        // Tab lain mungkin sudah memperbarui token lebih dulu
        const current = getToken()
        if (current && current !== oldToken && !isTokenExpired(current)) return current

        clearAuth()
        clearTimeout(timer)
        window.dispatchEvent(new CustomEvent('auth:session-expired'))
      }
      // Error jaringan/5xx: data login tidak dihapus, akan dicoba lagi di request berikutnya
      throw error
    })
    .finally(() => {
      inflight = null
    })

  return inflight
}

function bearerOf(config) {
  const header = config.headers?.Authorization ?? config.headers?.authorization
  return typeof header === 'string' && header.startsWith('Bearer ') ? header.slice(7) : null
}

function setBearer(config, token) {
  if (typeof config.headers?.set === 'function') {
    config.headers.set('Authorization', `Bearer ${token}`)
  } else {
    config.headers = { ...config.headers, Authorization: `Bearer ${token}` }
  }
}

function isRefreshRequest(config) {
  return typeof config.url === 'string' && config.url.includes(REFRESH_PATH)
}

/**
 * Pasang refresh otomatis ke instance axios. Hanya menyentuh request yang membawa
 * "Authorization: Bearer ..." (request publik/pihak ketiga dibiarkan).
 *
 * Interceptor request yang menambahkan header Authorization harus didaftarkan SETELAH
 * memanggil fungsi ini (axios menjalankan interceptor request dari yang terakhir didaftarkan).
 */
export function attachAuthRefresh(instance) {
  if (instance.__authRefreshAttached) return instance
  instance.__authRefreshAttached = true

  instance.interceptors.request.use(async (config) => {
    const sent = bearerOf(config)
    if (!sent || isRefreshRequest(config)) return config

    // Token di storage bisa lebih baru dari yang ditulis pemanggil (mis. sudah di-refresh tab lain)
    const latest = getToken()
    let token = latest && latest !== sent ? latest : sent

    if (isTokenExpired(token)) {
      try {
        token = await refreshAccessToken()
      } catch {
        // biarkan request jalan; server akan menjawab 401 dan pemanggil menangani seperti biasa
      }
    }
    if (token !== sent) setBearer(config, token)
    // Token baru dari login/Google callback di tab ini: jadwalkan refresh-nya
    if (token !== scheduledFor) scheduleProactiveRefresh()
    return config
  })

  instance.interceptors.response.use(
    (response) => response,
    async (error) => {
      const config = error.config
      if (
        error.response?.status !== 401 ||
        !config ||
        config.__authRetried ||
        isRefreshRequest(config) ||
        !bearerOf(config)
      ) {
        return Promise.reject(error)
      }

      config.__authRetried = true
      try {
        const token = await refreshAccessToken()
        setBearer(config, token)
        return instance(config)
      } catch {
        return Promise.reject(error)
      }
    },
  )

  return instance
}

let timer = null
let scheduledFor = null

/** Jadwalkan refresh berikutnya berdasarkan waktu kedaluwarsa token saat ini. */
export function scheduleProactiveRefresh() {
  clearTimeout(timer)
  const token = getToken()
  scheduledFor = token || null
  const expiry = token && getTokenExpiry(token)
  if (!expiry) return

  const remaining = expiry - Date.now()
  // Untuk token yang umurnya sangat pendek, jangan refresh terus-menerus: sisakan minimal 3/4 umurnya
  const before = Math.min(REFRESH_BEFORE_EXPIRY_MS, remaining / 4)
  const delay = Math.max(remaining - before, 10 * 1000)
  // setTimeout dibatasi ~24,8 hari; token kita jauh di bawah itu
  timer = setTimeout(() => {
    refreshAccessToken().catch(() => {})
  }, delay)
}

let started = false

/** Panggil sekali saat aplikasi mulai. */
export function startAuthRefreshScheduler() {
  if (started) return
  started = true

  scheduleProactiveRefresh()

  // Timer bisa tertunda saat tab di background / laptop sleep
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible') return
    const token = getToken()
    if (token && isTokenExpired(token, REFRESH_BEFORE_EXPIRY_MS)) {
      refreshAccessToken().catch(() => {})
    } else {
      scheduleProactiveRefresh()
    }
  })

  // Login/logout/refresh di tab lain
  window.addEventListener('storage', (event) => {
    if (event.key === 'token' || event.key === null) scheduleProactiveRefresh()
  })
}

// Semua pemanggilan axios langsung (import axios from 'axios') ikut terlindungi
attachAuthRefresh(axios)
