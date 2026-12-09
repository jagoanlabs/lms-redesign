/**
 * CATEGORY MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllCategories: Ambil semua kategori kursus
 * - addCategory: Tambah kategori baru
 * - deleteCategory: Hapus kategori berdasarkan ID
 * - updateCategory: Update data kategori
 */

// API untuk Category (kategori kursus)
import api from '../config/api'
import { cachedRequest } from '../config/requestCache'

// Ambil semua kategori
export async function getAllCategories() {
  try {
    const resJson = await cachedRequest('/categories', () =>
      api.get('/categories').then((res) => res.data),
    )

    if (!resJson || typeof resJson !== 'object') {
      throw new Error('Response kategori kosong atau tidak valid')
    }

    // Pastikan mengembalikan array dari data
    if (resJson.data && Array.isArray(resJson.data)) {
      return resJson.data
    } else if (Array.isArray(resJson)) {
      return resJson
    } else {
      return []
    }
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to fetch categories',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus banyak kategori sekaligus
export async function deleteCategoriesBulk(ids) {
  try {
    const response = await api.delete('/categories-bulk', {
      data: { ids },
    })
    const resJson = response.data

    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to bulk delete categories',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Tambah kategori baru
export async function addCategory(data) {
  try {
    const response = await api.post('/categories', data)
    const resJson = response.data

    // Return full response sesuai dengan API structure
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data?.message || 'Failed to add category')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus kategori
export async function deleteCategory(id) {
  try {
    const response = await api.delete(`/categories/${id}`)
    const resJson = response.data

    // Return full response sesuai dengan API structure
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to delete category',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update kategori
export async function updateCategory(id, data) {
  try {
    const response = await api.put(`/categories/${id}`, data)
    const resJson = response.data

    // Return full response sesuai dengan API structure
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data?.message || 'Failed to update category',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
