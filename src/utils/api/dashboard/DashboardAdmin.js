/**
 * DASHBOARD ADMIN API
 *
 * API ini digunakan untuk mengambil data dashboard khusus admin dalam sistem LMS.
 * Memberikan overview dan analytics untuk admin mengelola seluruh sistem.
 *
 * Fungsi yang tersedia:
 * - getDashboardData: Mengambil data dashboard admin secara umum
 * - getDashboardDataByYear: Mengambil data dashboard dengan filter tahun tertentu
 *
 * Data yang tersedia:
 * - Statistik user (admin, mentor, participant)
 * - Statistik course (total, active, completed)
 * - Statistik enrollment dan revenue
 * - Analytics dan trends
 * - System performance metrics
 *
 * Digunakan untuk:
 * - Admin: Monitoring keseluruhan sistem LMS
 * - Analytics: Melihat trends dan performance
 * - Reporting: Data untuk stakeholder
 * - Decision making: Basis pengambilan keputusan
 */

import { api } from '../config'

// API service untuk Dashboard Admin
export const DashboardAdminApi = {
  // Mengambil data dashboard admin
  getDashboardData: async () => {
    const response = await api.get('/admin/dashboard')
    return response.data
  },

  // Mengambil data dashboard dengan filter tahun
  getDashboardDataByYear: async (year) => {
    const response = await api.get(`/admin/dashboard?year=${year}`)
    return response.data
  },
}
