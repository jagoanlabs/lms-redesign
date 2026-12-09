/**
 * API CONFIGURATION & INTERCEPTORS
 *
 * Fungsi yang tersedia:
 * - Axios instance dengan base configuration
 * - Token management (localStorage & sessionStorage)
 * - Automatic token refresh
 * - Request/response interceptors
 * - Error handling untuk 401 unauthorized
 */

import axios from 'axios'
import { API_BASE_URL } from './baseApi'
import { attachCacheInvalidation } from './requestCache'
import { attachAuthRefresh } from './tokenRefresh'

// Buat instance axios
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000, // 10 seconds timeout
  headers: {
    'X-Requested-With': 'XMLHttpRequest',
  },
})

// Kosongkan cache GET publik setiap ada POST/PUT/PATCH/DELETE lewat instance ini
attachCacheInvalidation(api)

const getToken = () => {
  // Cek localStorage terlebih dahulu, lalu sessionStorage
  return localStorage.getItem('token') || sessionStorage.getItem('token') || ''
}

// Refresh token otomatis (sebelum request & saat 401). Harus dipasang sebelum interceptor
// yang menambahkan header Authorization di bawah, lihat tokenRefresh.js.
attachAuthRefresh(api)

api.interceptors.request.use(
  (config) => {
    const token = getToken()
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  },
)

export default api
