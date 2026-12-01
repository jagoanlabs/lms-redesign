/**
 * BASE API CONFIGURATION
 *
 * Fungsi yang tersedia:
 * - API_BASE_URL: Base URL untuk semua API endpoints
 * - getToken: Helper untuk mengambil token dari storage
 * - getHeaders: Helper untuk membuat headers dengan token
 */
// Fallback jika environment variable tidak terbaca
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'https://api.jagoanacademy.com'

export const BASE_URL = BACKEND_URL
export const API_BASE_URL = BACKEND_URL + '/api'

export function getToken() {
  return localStorage.getItem('token') || sessionStorage.getItem('token') || ''
}

export function getHeaders(isJson = true) {
  const headers = {
    Accept: 'application/json',
    'X-Requested-With': 'XMLHttpRequest',
  }
  if (isJson) headers['Content-Type'] = 'application/json'
  const token = getToken()
  if (token) headers['Authorization'] = `Bearer ${token}`
  return headers
}