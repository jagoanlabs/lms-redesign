/**
 * FAQ MANAGEMENT API
 *
 * API ini digunakan untuk mengelola Frequently Asked Questions (FAQ) dalam sistem LMS.
 *
 * Fungsi yang tersedia:
 * - getAllFAQ: Mengambil semua FAQ yang tersedia
 * - addFAQ: Menambahkan FAQ baru
 * - deleteFAQ: Menghapus FAQ berdasarkan ID
 * - updateFAQ: Mengupdate data FAQ yang sudah ada
 *
 * Digunakan untuk:
 * - Admin: Mengelola FAQ untuk membantu user
 * - Mentor: Melihat FAQ yang relevan dengan course mereka
 * - User: Mencari jawaban untuk pertanyaan umum
 * - Sistem: Menampilkan FAQ di halaman help/support
 */

// API untuk FAQ (Frequently Asked Questions)
import { API_BASE_URL, getHeaders, cachedRequest } from '../config'
import axios from 'axios'

// Ambil semua FAQ
export async function getAllFAQ() {
  try {
    const resJson = await cachedRequest('/faqs', () =>
      axios.get(`${API_BASE_URL}/faqs`, { headers: getHeaders() }).then((res) => res.data),
    )
    // Pastikan mengembalikan array dari data
    return Array.isArray(resJson.data) ? resJson.data : []
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to fetch FAQ')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Tambah FAQ baru
export async function addFAQ(data) {
  try {
    const headers = getHeaders()
    const response = await axios.post(`${API_BASE_URL}/faqs`, data, { headers })

    const resJson = response.data
    return resJson.data || resJson
  } catch (error) {
    if (error.response && error.response.data && error.response.data.errors) {
      // Handle validation errors
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    } else if (error.response) {
      throw new Error(error.response.data.message || 'Failed to add FAQ')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus FAQ
export async function deleteFAQ(id) {
  try {
    const headers = getHeaders()
    const response = await axios.delete(`${API_BASE_URL}/faqs/${id}`, {
      headers,
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to delete FAQ')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update FAQ
export async function updateFAQ(id, data) {
  try {
    const headers = getHeaders()
    const response = await axios.put(`${API_BASE_URL}/faqs/${id}`, data, {
      headers,
    })

    const resJson = response.data
    return resJson.data || resJson
  } catch (error) {
    if (error.response && error.response.data && error.response.data.errors) {
      // Handle validation errors
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    } else if (error.response) {
      throw new Error(error.response.data.message || 'Failed to update FAQ')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
