/**
 * RESOURCE MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllResources: Ambil semua resource/materi pendukung kursus
 * - addResource: Tambah resource baru dengan file upload
 * - deleteResource: Hapus resource berdasarkan ID
 * - updateResource: Update data resource
 * - getResourcesBySubChapterId: Ambil resource berdasarkan sub-chapter ID
 */

// API untuk Resource (materi/file pendukung kursus)
import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

// Ambil semua resource
export async function getAllResources() {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/lecture-resources`, {
      headers,
    })

    // Jika response status 200-299, berarti sukses
    if (response.status >= 200 && response.status < 300) {
      return response.data.data || response.data || []
    }

    // Jika ada error response
    if (response.data && response.data.message) {
      throw new Error(response.data.message)
    }

    return response.data.data || response.data || []
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Tambah resource baru
export async function addResource(formData) {
  try {
    console.log('➕ MENAMBAH RESOURCE:', formData)
    
    // PERBAIKAN: Validasi data input sesuai backend
    if (!formData || !(formData instanceof FormData)) {
      throw new Error('Data harus berupa FormData')
    }
    
    // Validasi required fields
    if (!formData.has('sub_chapter_id')) {
      throw new Error('sub_chapter_id is required')
    }
    if (!formData.has('title')) {
      throw new Error('title is required')
    }
    if (!formData.has('file_type')) {
      throw new Error('file_type is required')
    }
    
    // PERBAIKAN: Validasi file_type sesuai backend validation
    const fileType = formData.get('file_type')
    const validTypes = ['file', 'link']
    if (!validTypes.includes(fileType)) {
      throw new Error(`file_type harus salah satu dari: ${validTypes.join(', ')}`)
    }
    
    // PERBAIKAN: Validasi file jika file_type = 'file'
    if (fileType === 'file' && !formData.has('file_path')) {
      throw new Error('file_path is required when file_type is "file"')
    }
    
    // PERBAIKAN: Validasi link jika file_type = 'link'
    if (fileType === 'link' && !formData.has('link')) {
      throw new Error('link is required when file_type is "link"')
    }
    
    const headers = { ...getHeaders(false) }

    const response = await axios.post(
      `${API_BASE_URL}/lecture-resources`,
      formData,
      {
        headers,
      },
    )
    
    console.log('✅ RESPONSE ADD RESOURCE:', response.data)

    // Jika response status 200-299, berarti sukses
    if (response.status >= 200 && response.status < 300) {
      return response.data.data || response.data
    }

    // Jika ada error response
    if (response.data && response.data.message) {
      throw new Error(response.data.message)
    }

    return response.data.data || response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus resource
export async function deleteResource(id) {
  try {
    console.log('🗑️ MENGHAPUS RESOURCE:', id)
    const headers = getHeaders()

    const response = await axios.delete(
      `${API_BASE_URL}/lecture-resources/${id}`,
      {
        headers,
      },
    )
    
    console.log('✅ RESPONSE DELETE RESOURCE:', response.data)

    // Jika response status 200-299, berarti sukses
    // Message "Resource berhasil dihapus" adalah pesan sukses, bukan error
    if (response.status >= 200 && response.status < 300) {
      return response.data
    }

    // Jika ada error response
    if (response.data && response.data.message) {
      throw new Error(response.data.message)
    }

    return response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update resource
export async function updateResource(id, data) {
  try {
    // PERBAIKAN: Validasi data input sesuai backend
    if (!data) {
      throw new Error('Data is required')
    }
    
    // PERBAIKAN: Validasi file_type jika ada
    if (data.file_type) {
      const validTypes = ['video', 'document'] // Sesuai backend validation
      if (!validTypes.includes(data.file_type)) {
        throw new Error(`file_type harus salah satu dari: ${validTypes.join(', ')}`)
      }
    }
    
    const headers = getHeaders()

    const response = await axios.put(
      `${API_BASE_URL}/lecture-resources/${id}`,
      data,
      {
        headers,
      },
    )

    // Jika response status 200-299, berarti sukses
    if (response.status >= 200 && response.status < 300) {
      return response.data
    }

    // Jika ada error response
    if (response.data && response.data.message) {
      throw new Error(response.data.message)
    }

    return response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil resource berdasarkan sub-chapter ID
export async function getResourcesBySubChapterId(subChapterId) {
  try {
    const headers = getHeaders()

    const response = await axios.get(
      `${API_BASE_URL}/lecture-resources/${subChapterId}/sub-chapters`,
      { headers },
    )

    // Jika response status 200-299, berarti sukses
    if (response.status >= 200 && response.status < 300) {
      return response.data.data || response.data || []
    }

    // Jika ada error response
    if (response.data && response.data.message) {
      throw new Error(response.data.message)
    }

    return response.data.data || response.data || []
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Link resource ke sub-chapter - SESUAI POSTMAN
export async function linkResourceToSubChapter(subChapterId, fileId) {
  try {
    // PERBAIKAN: Validasi input
    if (!subChapterId) {
      throw new Error('sub_chapter_id is required')
    }
    if (!fileId) {
      throw new Error('file_id is required')
    }
    
    const headers = getHeaders()

    const response = await axios.post(
      `${API_BASE_URL}/link-lectureresource`,
      {
        sub_chapter_id: subChapterId,
        file_id: fileId
      },
      { headers },
    )

    // Jika response status 200-299, berarti sukses
    if (response.status >= 200 && response.status < 300) {
      return response.data
    }

    // Jika ada error response
    if (response.data && response.data.message) {
      throw new Error(response.data.message)
    }

    return response.data
  } catch (error) {
    if (error.response && error.response.data && error.response.data.message) {
      throw new Error(error.response.data.message)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}