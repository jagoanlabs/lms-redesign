/**
 * RECOMMENDATION API
 *
 * Fungsi yang tersedia:
 * - getCourseRecommendations: Ambil rekomendasi kursus berbasis Content-Based Filtering
 */

import api from '../config/api'

/**
 * Ambil rekomendasi kursus untuk participant yang sedang login.
 * Endpoint: GET /api/courses/recommendations?limit={limit}
 *
 * @param {number} limit - Jumlah Top-N rekomendasi (default: 5)
 * @returns {Promise<Array>} Array of recommended courses
 */
export const getCourseRecommendations = async (limit = 5) => {
  try {
    const response = await api.get('/courses/recommendations', {
      params: { limit },
      headers: {
        Accept: 'application/json',
      },
    })

    // Response format: { message: "...", data: [...] }
    return response.data?.data || []
  } catch (error) {
    console.error('Error fetching course recommendations:', error)
    throw error
  }
}
