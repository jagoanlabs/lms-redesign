/**
 * COURSE FILTER BY SUB CATEGORY API
 *
 * Fungsi yang tersedia:
 * - getCoursesBySubCategory(subCategoryId)
 */

import axios from 'axios'
import { API_BASE_URL, getHeaders } from '../config'

/**
 * Ambil daftar course berdasarkan Sub Category ID
 * Contoh endpoint (berdasarkan dokumentasi/screenshot):
 *   GET /api/courses?subCategory={subCategoryId}
 */
export async function getCoursesBySubCategory(subCategoryId) {
  if (!subCategoryId) throw new Error('subCategoryId is required')
  try {
    const headers = getHeaders()
    const timestamp = Date.now()
    const url = `${API_BASE_URL}/courses?subCategory=${encodeURIComponent(
      subCategoryId,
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
      throw new Error(
        resJson?.message || 'Failed to fetch courses by sub category',
      )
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
    if (error?.name === 'AxiosError' && String(error?.message || '').includes('fetch')) {
      throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.')
    }
    throw error
  }
}
