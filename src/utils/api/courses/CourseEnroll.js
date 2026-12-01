/**
 * COURSE ENROLLMENT API
 *
 * Fungsi yang tersedia:
 * - getCourseEnroll: Ambil data enrollment berdasarkan course ID
 */

import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

// Ambil semua course (untuk homepage)
export async function getCourseEnroll(id) {
  try {
    const headers = getHeaders()
    const response = await axios.get(
      `${API_BASE_URL}/courses/${id}/enrollments`,
      {
        headers: {
          ...headers,
          'Cache-Control': 'no-cache',
          Pragma: 'no-cache',
        },
      },
    )
    const resJson = response.data
    if (response.status !== 200) {
      throw new Error(resJson.message || 'Failed to fetch courses')
    }
    return resJson.data || []
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
