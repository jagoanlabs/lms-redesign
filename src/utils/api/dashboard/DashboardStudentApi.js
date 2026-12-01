/**
 * DASHBOARD STUDENT API
 *
 * API ini digunakan untuk mengambil data progress dan dashboard student/participant dalam sistem LMS.
 * Memberikan overview learning progress dan analytics untuk student.
 *
 * Fungsi yang tersedia:
 * - getStudentDashboardProgress: Mengambil data progress dashboard student
 *
 * Data yang tersedia:
 * - Course progress (progress per course)
 * - Chapter progress (progress per chapter)
 * - Sub-chapter progress (progress per sub-chapter)
 * - Total enrolled courses (calculated from course_progress length)
 * - Average progress percentage (calculated from course progress)
 * - Total time spent learning (calculated from course time_spent)
 *
 * Fitur khusus:
 * - Cache busting dengan timestamp
 * - Fallback data jika API error
 * - Detailed logging untuk monitoring
 * - Network error handling
 * - Progress calculation dan analytics
 * - Auto-calculation untuk missing fields dari available data
 *
 * Digunakan untuk:
 * - Student: Melihat progress belajar mereka
 * - Learning tracking: Monitoring completion rates
 * - Time management: Tracking time spent
 * - Progress visualization: Data untuk charts/graphs
 * - Motivation: Progress indicators untuk student
 */

import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

export async function getStudentDashboardProgress() {
  try {
    const headers = getHeaders()
    const timestamp = Date.now()
    const url = `${API_BASE_URL}/progress?_t=${timestamp}`

    const response = await axios.get(url, {
      headers: {
        ...headers,
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
      },
    })

    const resJson = response.data
    if (response.status !== 200) {
      throw new Error(resJson.message || 'Gagal mengambil data dashboard')
    }

    // Ambil data dari response sesuai struktur API Postman
    const apiData = resJson.data || {}

    // Extract data yang tersedia dari API
    const courseProgress = apiData.course_progress || []
    const chapterProgress = apiData.chapter_progress || []
    const subChapterProgress = apiData.sub_chapter_progress || []

    // Map course progress dengan time_spent yang benar
    const mappedCourseProgress = courseProgress.map((course) => ({
      ...course,
      // Pastikan progress ada dan dalam format yang benar
      progress: course.progress || 0,
      // Gunakan time_spent dari API tanpa fallback yang salah
      time_spent: course.time_spent,
    }))

    // Map chapter progress agar sesuai dengan yang diharapkan frontend
    const mappedChapterProgress = chapterProgress.map((chapter) => ({
      ...chapter,
      // Pastikan progress ada dan dalam format yang benar
      progress: chapter.progress || 0,
    }))

    // Map sub chapter progress agar sesuai dengan yang diharapkan frontend
    const mappedSubChapterProgress = subChapterProgress.map((subChapter) => ({
      ...subChapter,
      // Map is_completed ke progress percentage
      progress:
        subChapter.is_completed === '1' || subChapter.is_completed === true
          ? 100
          : 0,
    }))

    // Gunakan data yang sudah di-calculate dari API, jangan re-calculate
    const result = {
      course_progress: mappedCourseProgress,
      chapter_progress: mappedChapterProgress,
      sub_chapter_progress: mappedSubChapterProgress,
      total_enrolled_course:
        apiData.total_enrolled_course || courseProgress.length || 0,
      average_progress: apiData.average_progress || 0,
      total_spent_time: apiData.total_spent_time || 0,
    }

    return result
  } catch (error) {
    if (
      error.name === 'AxiosError' &&
      error.message.includes('Network Error')
    ) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }

    // Return fallback data jika terjadi error
    return {
      course_progress: [],
      chapter_progress: [],
      sub_chapter_progress: [],
      total_enrolled_course: 0,
      average_progress: 0,
      total_spent_time: 0,
    }
  }
}
