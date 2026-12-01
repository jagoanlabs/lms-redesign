/**
 * LANGUAGE MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllLanguages: Ambil semua bahasa yang tersedia untuk kursus
 */

// API untuk Bahasa (Language) pada kursus
import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

// Ambil semua bahasa
export async function getAllLanguages() {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/languages`, { headers })
    const resJson = response.data
    return resJson.data || []
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to fetch languages',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
