/**
 * COURSE FILTER BY CATEGORY API
 *
 * Fungsi yang tersedia:
 * - getCoursesByCategory(categoryId)
 */

import axios from 'axios'
import { API_BASE_URL, getHeaders } from '../config'

/**
 * Ambil daftar course berdasarkan Category ID
 * Contoh endpoint (berdasarkan dokumentasi/screenshot):
 *   GET /api/courses?category={categoryId}
 */
export async function getCoursesByCategory(categoryId) {
  if (!categoryId) throw new Error('categoryId is required')
  try {
    const headers = getHeaders()
    const timestamp = Date.now()
    const url = `${API_BASE_URL}/courses?category=${encodeURIComponent(
      categoryId,
    )}&_t=${timestamp}`

    const response = await axios.get(url, {
      headers: {
        ...headers,
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    })

    const resJson = response?.data

    if (response.status !== 200) {
      throw new Error(resJson?.message || 'Failed to fetch courses by category')
    }

    // Cari array daftar course dari berbagai struktur umum
    const candidates = [
      resJson?.data, // { data: [...] }
      resJson?.results, // { results: [...] }
      Array.isArray(resJson) ? resJson : undefined, // [...]
    ]
    const found = candidates.find((c) => Array.isArray(c)) || []

    // Normalisasi students_count dari total_enrollments jika tersedia
    const normalized = found.map((course) => ({
      ...course,
      students_count: course?.students_count ?? course?.total_enrollments ?? 0,
    }))

    return normalized
  } catch (error) {
    // Standarisasi pesan error jaringan axios
    if (error?.name === 'AxiosError' && String(error?.message || '').includes('fetch')) {
      throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.')
    }
    throw error
  }
}
