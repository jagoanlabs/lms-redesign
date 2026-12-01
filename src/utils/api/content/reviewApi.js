/**
 * REVIEW MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getCourseReviews: Ambil review berdasarkan course ID dengan normalisasi data
 */

// API untuk Reviews (mentor melihat review course)
import api from '../config/api'
import { getToken } from '../config/baseApi'

// Ambil review berdasarkan courseId (sesuai Postman: /courses/{courseId}/reviews)
export async function getCourseReviews(courseId) {
  if (!courseId) throw new Error('courseId wajib diisi')

  try {
    // Periksa apakah user sudah login
    const token = getToken()
    
    // Jika user belum login, langsung kembalikan array kosong tanpa panggil API
    if (!token || token.trim() === '') {
      return []
    }

    // Hanya panggil API jika user sudah login
    const response = await api.get(`/courses/${courseId}/reviews`)

    const resJson = response.data

    // Struktur umum: { message, data: [...] }
    const list = Array.isArray(resJson?.data) ? resJson.data : []
    // Normalisasi rating -> number
    return list.map((r) => ({
      id: r.id,
      rating: Number(r.rating) || 0,
      comment: r.comment ?? '',
      participant: r.participant ?? '-',
      profile: r.profile ?? null,
      course_id: r.course_id ?? courseId,
      created_at: r.created_at ?? null,
    }))
  } catch (error) {
    if (error.response) {
      // Jika 401 (unauthorized) atau 403 (forbidden), kembalikan list kosong
      if (error.response.status === 401 || error.response.status === 403) {
        // Tidak perlu log warning untuk 401/403 - ini normal untuk user yang belum login
        return []
      }
      // Untuk error lain, throw error agar fallback logic bisa digunakan
      throw new Error(
        error.response.data?.message || 'Failed to fetch course reviews',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
