/**
 * PARTNER MANAGEMENT API
 *
 * API ini digunakan untuk mengelola partner/mitra dalam sistem LMS.
 * Partner adalah mitra yang menyediakan course atau konten pembelajaran.
 *
 * Fungsi yang tersedia:
 * - getAllPartners: Mengambil semua data partner
 * - addPartner: Menambahkan partner baru dengan logo
 * - deletePartner: Menghapus partner berdasarkan ID
 * - updatePartner: Mengupdate data partner yang sudah ada
 *
 * Fitur khusus:
 * - Upload logo partner (max 2MB)
 * - Validasi file size
 * - Support FormData untuk upload file
 *
 * Digunakan untuk:
 * - Admin: Mengelola mitra LMS
 * - Mentor: Melihat partner yang tersedia
 * - Sistem: Menampilkan logo dan info partner
 */

// API untuk Partner (mitra LMS)
import { API_BASE_URL, getHeaders, cachedRequest } from '../config'
import axios from 'axios'

// Ambil semua partner
export async function getAllPartners() {
  try {
    const body = await cachedRequest('/partners', () =>
      axios.get(`${API_BASE_URL}/partners`, { headers: getHeaders() }).then((res) => res.data),
    )

    if (body.message && !body.data) {
      throw new Error(body.message)
    }
    return body.data || []
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Tambah partner baru
export async function addPartner(data) {
  try {

    // Validasi file size jika ada file
    if (data instanceof FormData) {
      const logoFile = data.get('logo')
      if (logoFile && logoFile.size > 2 * 1024 * 1024) {
        // 2MB limit
        throw new Error('Logo file size must not be greater than 2MB')
      }
    }

    const headers = getHeaders(false) // false untuk FormData
    const response = await axios.post(`${API_BASE_URL}/partners`, data, {
      headers,
    })

    // PERBAIKAN: Jangan throw error jika ada message sukses
    // Backend mengirim "Data Partner berhasil ditambahkan" sebagai pesan sukses
    if (response.data.success === false || response.data.error) {
      throw new Error(response.data.message || 'Failed to add partner')
    }

    // Jika ada message tapi bukan error, berarti sukses
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.errors) {
      // Handle validation errors
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    } else if (
      error.response &&
      error.response.data &&
      error.response.data.message
    ) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Hapus partner
export async function deletePartner(id) {
  try {
    const headers = getHeaders()
    const response = await axios.delete(`${API_BASE_URL}/partners/${id}`, {
      headers,
    })

    // PERBAIKAN: Jangan throw error jika ada message sukses
    if (response.data.success === false || response.data.error) {
      throw new Error(response.data.message || 'Failed to delete partner')
    }

    return response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Update partner
export async function updatePartner(id, data) {
  try {

    // Validasi file size jika ada file
    if (data instanceof FormData) {
      const logoFile = data.get('logo')
      if (logoFile && logoFile.size > 2 * 1024 * 1024) {
        // 2MB limit
        throw new Error('Logo file size must not be greater than 2MB')
      }
    }

    const headers = getHeaders(false) // false untuk FormData
    const response = await axios.post(`${API_BASE_URL}/partners/${id}`, data, {
      headers,
    })

    // PERBAIKAN: Jangan throw error jika ada message sukses
    if (response.data.success === false || response.data.error) {
      throw new Error(response.data.message || 'Failed to update partner')
    }

    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.errors) {
      // Handle validation errors
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    } else if (
      error.response &&
      error.response.data &&
      error.response.data.message
    ) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}
