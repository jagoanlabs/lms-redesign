/**
 * SUBCATEGORY MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllSubcategories: Ambil semua subkategori kursus
 * - getSubcategoriesByCategory: Ambil subkategori berdasarkan category ID
 * - addSubcategory: Tambah subkategori baru
 * - updateSubcategory: Update data subkategori
 * - deleteSubcategory: Hapus subkategori berdasarkan ID
 */

// API untuk SubCategory (subkategori kursus)
import api from '../config/api'
import { cachedRequest } from '../config/requestCache'

// Ambil semua subkategori
export async function getAllSubcategories() {
  try {
    const resJson = await cachedRequest('/sub-categories', () =>
      api.get('/sub-categories').then((res) => res.data),
    )

    // Pastikan mengembalikan array dari data
    if (resJson.data && Array.isArray(resJson.data)) {
      return resJson.data
    } else if (Array.isArray(resJson)) {
      return resJson
    } else {
      return []
    }
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Hapus banyak subkategori sekaligus
export async function deleteSubcategoriesBulk(ids) {
  try {
    const response = await api.delete('/sub-categories-bulk', {
      data: { ids },
    })

    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Ambil subkategori berdasarkan category ID
export async function getSubcategoriesByCategory(categoryId) {
  try {
    if (!categoryId) {
      throw new Error('Category ID is required')
    }

    let response
    try {
      // Coba endpoint alternatif terlebih dahulu (yang lebih reliable)
      response = await api.get(`/sub-categories/${categoryId}/categories`)
    } catch {
      try {
        // Coba endpoint dengan query parameter sebagai fallback
        response = await api.get(`/sub-categories?category_id=${categoryId}`)
      } catch {
        // Jika kedua endpoint gagal, return array kosong
        return []
      }
    }

    const resJson = response.data

    // Pastikan mengembalikan array dari data
    if (resJson.data && Array.isArray(resJson.data)) {
      return resJson.data
    } else if (Array.isArray(resJson)) {
      return resJson
    } else {
      return []
    }
  } catch (error) {
    // Jika error 500 atau server error, return array kosong
    if (error.response?.status >= 500) {
      return []
    }
    
    if (error.response?.status === 404) {
      return []
    }
    
    if (error.response?.data?.message) {
      return []
    }
    
    if (error.code === 'NETWORK_ERROR' || error.message.includes('Network Error')) {
      return []
    }
    
    // Untuk error lainnya, return array kosong juga
    return []
  }
}

// Tambah subkategori baru
export async function addSubcategory(data) {
  try {
    const response = await api.post('/sub-categories', data)

    const resJson = response.data
    // Return full response sesuai dengan API structure
    return resJson
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Update subkategori
export async function updateSubcategory(id, data) {
  try {
    const response = await api.put(`/sub-categories/${id}`, data)

    const resJson = response.data
    // Return full response sesuai dengan API structure
    return resJson
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}

// Hapus subkategori
export async function deleteSubcategory(id) {
  try {
    const response = await api.delete(`/sub-categories/${id}`)

    const resJson = response.data
    // Return full response sesuai dengan API structure
    return resJson
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    throw error
  }
}
