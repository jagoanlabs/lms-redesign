/**
 * USER MANAGEMENT API
 *
 * API ini digunakan untuk mengelola user dalam sistem LMS.
 * Mencakup operasi CRUD untuk user dengan berbagai role (admin, mentor, participant).
 *
 * Fungsi yang tersedia:
 * - getAllUsers: Mengambil semua user dalam sistem
 * - getUserDetail: Mengambil detail user berdasarkan ID
 * - createUser: Membuat user baru dalam sistem
 * - updateUser: Mengupdate data user (profile, settings, dll)
 * - deleteUser: Menghapus user berdasarkan ID
 * - deleteUsersBulk: Menghapus user dalam jumlah banyak berdasarkan ID
 * - changeUserRole: Mengubah role user (admin, mentor, participant)
 * - updatePassword: Mengupdate password user
 *
 * Role yang didukung:
 * - Admin: Akses penuh ke semua fitur
 * - Mentor: Akses ke course dan student management
 * - Participant: Akses ke course enrollment dan progress
 *
 * Digunakan untuk:
 * - Admin: Mengelola semua user dalam sistem
 * - Mentor: Update profile dan settings
 * - Participant: Update profile dan password
 * - Sistem: Authentication dan authorization
 */

// API untuk User Management (admin/mentor/participant)
import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

// Ambil semua user
export async function getAllUsers() {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/users`, { headers })
    
    // Backend response: { message: "Data User berhasil ditampilkan", data: [...] }
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    // Return data array langsung sesuai dengan Postman
    return response.data.data || []
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Hapus banyak user sekaligus
export async function deleteUsersBulk(ids) {
  try {
    const headers = getHeaders()
    // Gunakan axios.delete dengan config.data untuk mengirim body JSON
    const response = await axios.delete(`${API_BASE_URL}/users-bulk`, {
      headers,
      data: { ids },
    })

    // Backend response: { message: "Data User berhasil dihapus" }
    if (response.data?.message && response.data.message.includes('berhasil')) {
      return response.data
    }

    if (response.data?.message && !response.data?.data) {
      throw new Error(response.data.message)
    }

    return response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Ambil detail user berdasarkan ID
export async function getUserDetail(id) {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/users/${id}`, { headers })
    
    // Backend response: { message: "Data Participant/Mentor berhasil ditampilkan", data: {...} }
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    // Return data object langsung sesuai dengan Postman
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Buat user baru
export async function createUser(userData) {
  try {
    const headers = getHeaders()
    const response = await axios.post(`${API_BASE_URL}/users`, userData, {
      headers,
    })
    
    // Backend response: { message: "Data User berhasil ditambahkan" }
    if (response.data.message && response.data.message.includes('berhasil')) {
      return response.data
    }
    
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Update user
export async function updateUser(id, data) {
  try {
    const headers = getHeaders()
    const response = await axios.put(`${API_BASE_URL}/users/${id}`, data, {
      headers,
    })
    
    // Backend response: { message: "Data User berhasil diperbarui", data: {...} }
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Hapus user
export async function deleteUser(id) {
  try {
    const headers = getHeaders()
    const response = await axios.delete(`${API_BASE_URL}/users/${id}`, {
      headers,
    })
    
    // Backend response: { message: "Data User berhasil dihapus" }
    if (response.data.message && response.data.message.includes('berhasil')) {
      return response.data
    }
    
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    return response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Ganti role user
export async function changeUserRole(id, role) {
  try {
    const headers = getHeaders()
    const response = await axios.post(
      `${API_BASE_URL}/users/${id}/change-role`,
      { role },
      { headers },
    )
    
    // Backend response: { message: "Role berhasil diubah" }
    if (response.data.message && response.data.message.includes('berhasil')) {
      return response.data
    }
    
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Update password
export async function updatePassword(data) {
  try {
    const headers = getHeaders()
    const response = await axios.put(
      `${API_BASE_URL}/auth/update-password`,
      data,
      { headers },
    )
    
    // Check if response is successful
    if (response.status >= 200 && response.status < 300) {
      return response.data
    } else {
      throw new Error(response.data.message || 'Failed to update password')
    }
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Ambil semua mentor pending (belum di-approve)
export async function getMentorsPending() {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/mentors-pending`, { headers })
    
    // Backend response: { message: "Mentor pending berhasil ditampilkan", data: [...] }
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    // Return data array langsung sesuai dengan Postman
    return response.data.data || []
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Approve mentor berdasarkan ID
export async function approveMentor(id) {
  try {
    const headers = getHeaders()
    const response = await axios.put(`${API_BASE_URL}/mentors/${id}/approve`, {}, { headers })
    
    // Backend response: { message: "Mentor berhasil di-approve" }
    if (response.data.message && response.data.message.includes('berhasil')) {
      return response.data
    }
    
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Reject mentor berdasarkan ID
export async function rejectMentor(id) {
  try {
    const headers = getHeaders()
    const response = await axios.put(`${API_BASE_URL}/mentors/${id}/reject`, {}, { headers })
    
    // Backend response: { message: "Mentor berhasil di-reject" }
    if (response.data.message && response.data.message.includes('berhasil')) {
      return response.data
    }
    
    if (response.data.message && !response.data.data) {
      throw new Error(response.data.message)
    }
    
    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}