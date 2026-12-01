/**
 * DASHBOARD API INDEX
 *
 * File ini berfungsi sebagai barrel export untuk semua API dashboard.
 * Semua API dashboard di-export dari sini untuk memudahkan import.
 *
 * API yang tersedia:
 *
 * ADMIN DASHBOARD:
 * - DashboardAdminApi: API untuk dashboard admin
 *   * getDashboardData: Data dashboard admin umum
 *   * getDashboardDataByYear: Data dengan filter tahun
 *
 * MENTOR DASHBOARD:
 * - DashboardMentorApi: API untuk dashboard mentor
 *   * getDashboardData: Data dashboard mentor umum
 *   * getDashboardDataByYear: Data dengan filter tahun
 *
 * STUDENT DASHBOARD:
 * - getStudentDashboardProgress: Progress dan analytics student
 *   * Course, chapter, dan sub-chapter progress
 *   * Time spent dan completion rates
 *   * Learning analytics dan metrics
 *
 * Digunakan untuk:
 * - Dashboard components: Import API yang diperlukan
 * - Analytics: Data untuk charts dan graphs
 * - Progress tracking: Monitoring user progress
 * - Performance monitoring: System dan user metrics
 */

export { DashboardAdminApi } from './DashboardAdmin'
export { DashboardMentorApi } from './DashboardMentor'
export { getStudentDashboardProgress } from './DashboardStudentApi'
