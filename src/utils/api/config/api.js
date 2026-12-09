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

const refreshToken = async () => {
  try {
    // Coba refresh token terlebih dahulu
    const currentToken = getToken()
    if (!currentToken) {
      // Tidak ada token: jangan munculkan alert/redirect, biarkan caller menangani
      return Promise.reject(new Error('No token available for refresh'))
    }

    const response = await api.get('/auth/refresh-token')
    const { access_token } = response.data
    
    if (access_token) {
      // Simpan token baru di KEDUA storage untuk konsistensi
      localStorage.setItem('token', access_token)
      sessionStorage.setItem('token', access_token)
      return access_token
    }
    
    throw new Error('No access token in refresh response')
  } catch (error) {
    // Clear semua token. Jangan munculkan alert agar tidak mengganggu user guest.
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
    localStorage.removeItem('role')
    localStorage.removeItem('name')
    localStorage.removeItem('email')

    // Log non-intrusif; aplikasi dapat menangani redirect jika perlu.
    console.warn('Token refresh failed. User may need to login again.', error)
    return Promise.reject(error)
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config

    if (
      error.response?.status === 401 &&
      originalRequest.url !== '/auth/refresh-token' &&
      getToken()
    ) {
      try {
        const newAccessToken = await refreshToken()

        api.defaults.headers.common['Authorization'] =
          `Bearer ${newAccessToken}`
        originalRequest.headers['Authorization'] = `Bearer ${newAccessToken}`

        return api(originalRequest)
      } catch (refreshError) {
        // Jika refresh gagal, kembalikan error tanpa alert/redirect di sini
        return Promise.reject(refreshError)
      }
    }

    return Promise.reject(error)
  },
)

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
