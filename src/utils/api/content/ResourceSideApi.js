/**
 * FILE RESOURCE MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllResources: Ambil semua file resource dengan transformasi data
 * - openFile: Buka file di tab baru untuk preview/download
 * - getImageUrl: Generate URL untuk preview image
 * - addFile: Upload file baru dengan FormData
 * - deleteFile: Hapus file berdasarkan ID
 */

import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'
import { BASE_URL } from '../config/baseApi'
import getAssetUrl from '../../url/getAssetUrl'

// Get all resources
export const getAllResources = async () => {
  try {
    const response = await axios.get(`${API_BASE_URL}/files`, {
      headers: getHeaders(),
    })

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data
    let transformedData = []

    // Handle API response structure
    if (data && data.data && Array.isArray(data.data)) {
      transformedData = data.data.map((item) => {
        const transformedItem = {
          id: item.id,
          id_referensi: item.id_referensi,
          name: item.context || 'Unknown File',
          description: item.context || 'No description',
          type: item.type || 'document',
          // size dihilangkan dari payload frontend
          downloadUrl: item.path || '#',
          path: item.path, // Keep original path
          createdAt: item.created_at || new Date().toISOString(),
          originalName: item.context || 'Unknown File',
        }
        return transformedItem
      })
    } else if (Array.isArray(data)) {
      transformedData = data.map((item) => {
        const transformedItem = {
          id: item.id,
          id_referensi: item.id_referensi,
          name: item.context || 'Unknown File',
          description: item.context || 'No description',
          type: item.type || 'document',
          // size dihilangkan dari payload frontend
          downloadUrl: item.path || '#',
          path: item.path, // Keep original path
          createdAt: item.created_at || new Date().toISOString(),
          originalName: item.context || 'Unknown File',
        }
        return transformedItem
      })
    } else {
      transformedData = []
    }

    return transformedData
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Helper function to format file size
const FORMAT_FILE_SIZE = (bytes) => {
  if (!bytes || bytes === 0) return '0 Bytes'

  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}

// Open file in new tab
export const openFile = async (downloadUrl, fileName, id) => {
  try {
    let url = ''

    // Gunakan API endpoint untuk file uploads/
    if (downloadUrl && downloadUrl.startsWith('uploads/')) {
      url = getAssetUrl(downloadUrl)
    } else {
      // Fallback ke endpoint dengan ID
      url = `${API_BASE_URL}/files/${id}/download`
    }

    // Buka file di tab baru
    window.open(url, '_blank')
    alert(
      `File "${fileName}" dibuka di tab baru. Anda dapat menyimpannya dari browser.`,
    )
  } catch (error) {
    throw new Error('Gagal membuka file: ' + error.message)
  }
}

// Get image URL for preview
export const getImageUrl = (downloadUrl, id) => {
  if (!downloadUrl) return null

  // Jika URL sudah lengkap (http/https), gunakan langsung
  if (downloadUrl.startsWith('http')) {
    return downloadUrl
  }

  // Jika path dimulai dengan uploads/, gunakan API endpoint untuk preview
  if (downloadUrl.startsWith('uploads/')) {
    return getAssetUrl(downloadUrl)
  }

  // Fallback ke endpoint dengan ID
  return `${API_BASE_URL}/files/${id}/download`
}

// Add new resource file
export const addFile = async (formData) => {
  try {
    const headers = getHeaders(false)

    const response = await axios.post(`${API_BASE_URL}/files`, formData, {
      headers,
      timeout: 30000, // 30 detik timeout
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    })

    if (response.status !== 200 && response.status !== 201) {
      const errorData = response.data
      throw new Error(
        `HTTP ${response.status}: ${errorData.message || errorData}`,
      )
    }

    return response.data
  } catch (error) {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response

      if (status === 500) {
        // Cek apakah ada detail error dari backend
        const errorMessage = data?.message || data?.error || 'Gagal menyimpan file'
        const errorDetail = data?.detail || data?.errors || ''

        if (errorDetail) {
          throw new Error(`Server error: ${errorMessage}. Detail: ${JSON.stringify(errorDetail)}`)
        } else {
          throw new Error(`Server error: ${errorMessage}. Silakan coba lagi atau hubungi admin.`)
        }
      } else if (status === 413) {
        throw new Error('File terlalu besar. Maksimal ukuran file adalah 2MB.')
      } else if (status === 415) {
        throw new Error('Tipe file tidak didukung. Gunakan format: PDF, DOC, DOCX, PPT, PPTX, JPG, PNG, GIF.')
      } else if (status === 422) {
        // Validation error - tampilkan detail error
        if (data?.errors) {
          const errorMessages = Object.entries(data.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')
          throw new Error(`Data tidak valid: ${errorMessages}`)
        } else {
          throw new Error(`Data tidak valid: ${data.message || 'Periksa input file dan context'}`)
        }
      } else if (status === 401) {
        throw new Error('Sesi Anda telah berakhir. Silakan login ulang.')
      } else if (status === 403) {
        throw new Error('Anda tidak memiliki izin untuk upload file.')
      } else if (status === 404) {
        throw new Error('Endpoint upload tidak ditemukan. Hubungi administrator.')
      } else {
        throw new Error(data?.message || `Upload gagal (HTTP ${status})`)
      }
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Tidak ada respons dari server. Periksa koneksi internet Anda.')
    } else {
      // Something else happened
      throw new Error(`Error setup request: ${error.message}`)
    }
  }
}

// Delete file
export const deleteFile = async (fileId) => {
  try {
    const response = await axios.delete(`${API_BASE_URL}/files/${fileId}`, {
      headers: getHeaders(),
    })

    if (response.status !== 200) {
      const errorData = response.data
      throw new Error(
        `HTTP ${response.status}: ${errorData.message || errorData}`,
      )
    }

    return response.data
  } catch (error) {
    if (error.response) {
      // Server responded with error status
      const { status, data } = error.response

      if (status === 404) {
        throw new Error('File tidak ditemukan atau sudah dihapus.')
      } else if (status === 403) {
        throw new Error('Anda tidak memiliki izin untuk menghapus file ini.')
      } else if (status === 401) {
        throw new Error('Sesi Anda telah berakhir. Silakan login ulang.')
      } else if (status === 500) {
        throw new Error('Server error: Gagal menghapus file. Silakan coba lagi.')
      } else {
        throw new Error(data?.message || `Gagal menghapus file (HTTP ${status})`)
      }
    } else if (error.request) {
      // Request was made but no response received
      throw new Error('Tidak ada respons dari server. Periksa koneksi internet Anda.')
    } else {
      // Something else happened
      throw new Error(`Error setup request: ${error.message}`)
    }
  }
}
