/**
 * DASHBOARD MENTOR API
 *
 * API ini digunakan untuk mengambil data dashboard khusus mentor dalam sistem LMS.
 * Memberikan overview dan analytics untuk mentor mengelola course dan student mereka.
 *
 * Fungsi yang tersedia:
 * - getDashboardData: Mengambil data dashboard mentor secara umum
 * - getDashboardDataByYear: Mengambil data dashboard dengan filter tahun tertentu
 *
 * Data yang tersedia:
 * - Statistik course yang diajar mentor
 * - Statistik student yang ter-enroll
 * - Progress dan completion rates
 * - Time spent analytics
 * - Performance metrics per course
 *
 * Fitur khusus:
 * - Enhanced error handling dengan status code specific
 * - Detailed logging untuk debugging
 * - Fallback error messages dalam Bahasa Indonesia
 * - Network error detection
 *
 * Digunakan untuk:
 * - Mentor: Monitoring performance course mereka
 * - Student tracking: Melihat progress student
 * - Course improvement: Basis evaluasi course
 * - Performance analytics: Measuring success metrics
 */

import { api } from '../config'

// API service untuk Dashboard Mentor
export const DashboardMentorApi = {
  // Mengambil data dashboard mentor
  getDashboardData: async () => {
    try {
      const response = await api.get('/mentor/dashboard')
      return response
    } catch (error) {
      // Enhanced error handling
      if (error.response) {
        if (error.response.status === 401) {
          throw new Error('Unauthorized - Silakan login kembali')
        } else if (error.response.status === 403) {
          throw new Error('Forbidden - Anda tidak memiliki akses')
        } else if (error.response.status === 404) {
          throw new Error('Dashboard tidak ditemukan')
        } else if (error.response.status === 500) {
          throw new Error('Internal Server Error - Silakan coba lagi nanti')
        } else {
          throw new Error(
            error.response.data?.message || 'Gagal mengambil data dashboard',
          )
        }
      } else if (error.request) {
        throw new Error(
          'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
        )
      } else {
        throw new Error('Terjadi kesalahan yang tidak diketahui')
      }
    }
  },

  // Mengambil data dashboard mentor dengan filter tahun
  getDashboardDataByYear: async (year) => {
    try {
      const response = await api.get(`/mentor/dashboard?year=${year}`)
      return response
    } catch (error) {
      // Enhanced error handling
      if (error.response) {
        if (error.response.status === 401) {
          throw new Error('Unauthorized - Silakan login kembali')
        } else if (error.response.status === 403) {
          throw new Error('Forbidden - Anda tidak memiliki akses')
        } else if (error.response.status === 404) {
          throw new Error('Dashboard tidak ditemukan')
        } else if (error.response.status === 500) {
          throw new Error('Internal Server Error - Silakan coba lagi nanti')
        } else {
          throw new Error(
            error.response.data?.message || 'Gagal mengambil data dashboard',
          )
        }
      } else if (error.request) {
        throw new Error(
          'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
        )
      } else {
        throw new Error('Terjadi kesalahan yang tidak diketahui')
      }
    }
  },
}
