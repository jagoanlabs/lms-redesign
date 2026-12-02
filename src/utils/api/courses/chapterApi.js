/**
 * CHAPTER & SUB-CHAPTER MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllChapters: Mengambil semua chapter
 * - addChapter: Menambah chapter baru
 * - updateChapter: Update data chapter
 * - deleteChapter: Hapus chapter berdasarkan ID
 * - getChaptersByCourseId: Ambil chapter berdasarkan course ID
 * - getAllSubChapters: Ambil semua sub-chapter
 * - getSubChapterById: Ambil sub-chapter berdasarkan ID
 * - addSubChapter: Tambah sub-chapter baru
 * - updateSubChapter: Update data sub-chapter
 * - deleteSubChapter: Hapus sub-chapter berdasarkan ID
 * - updateSubChapterOrder: Update urutan sub-chapter
 * - updateSubChapterPreview: Update status preview sub-chapter
 * - linkResourceToSubChapter: Link resource ke sub-chapter
 */

// API untuk Chapter & Sub-Chapter (section, item, curriculum)
import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

// Ambil semua chapter
export async function getAllChapters() {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/chapters`, { headers })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to fetch chapters')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Tambah chapter baru
export async function addChapter(data) {
  try {
    // PERBAIKAN: Backend expects JSON, bukan FormData untuk chapter
    const requestData = {
      course_id: data.course_id,
      title: data.title,
      order: data.order,
      description: data.description || null
    }
    
    const headers = getHeaders() // Gunakan headers JSON
    const response = await axios.post(`${API_BASE_URL}/chapters`, requestData, {
      headers,
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to add chapter')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update chapter
export async function updateChapter(id, data) {
  try {
    const headers = getHeaders()
    const response = await axios.put(`${API_BASE_URL}/chapters/${id}`, data, {
      headers,
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to update chapter')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus chapter
export async function deleteChapter(id) {
  try {
    const headers = getHeaders()
    const response = await axios.delete(`${API_BASE_URL}/chapters/${id}`, {
      headers,
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Failed to delete chapter')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update chapter order (untuk sections) - SESUAI POSTMAN
export async function updateChapterOrder(orderPayload) {
  try {
    // Validasi payload
    if (!Array.isArray(orderPayload) || orderPayload.length === 0) {
      throw new Error('Invalid order payload: must be a non-empty array')
    }

    // Pastikan setiap item memiliki id yang valid dan order yang benar
    const validatedPayload = orderPayload.map((item, index) => {
      if (!item.id) {
        throw new Error(`Item at index ${index} missing id`)
      }
      if (typeof item.order !== 'number' || item.order <= 0) {
        throw new Error(`Item at index ${index} has invalid order`)
      }
      return {
        id: item.id,
        order: parseInt(item.order) // Pastikan order adalah integer
      }
    })

    // Format payload sesuai Postman: { "orders": { "id": order } }
    const ordersObject = {}
    validatedPayload.forEach(item => {
      ordersObject[item.id] = item.order
    })

    const finalPayload = {
      orders: ordersObject
    }

    const headers = getHeaders()

    // Gunakan endpoint sesuai Postman
    const response = await axios.put(`${API_BASE_URL}/chapters/update-orders`, finalPayload, { headers })

    return response.data
  } catch (error) {
    if (error.response) {
      // Handle validation errors specifically
      if (error.response.status === 422) {
        const errorData = error.response.data
        if (errorData.errors && Object.keys(errorData.errors).length > 0) {
          // Format validation errors into readable message
          const validationMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')

          throw new Error(`Validation errors: ${validationMessages}`)
        } else if (errorData.message) {
          throw new Error(errorData.message)
        } else {
          throw new Error('Data tidak valid. Silakan periksa input Anda.')
        }
      } else {
        // Berikan error message yang lebih user-friendly
        let userMessage = 'Gagal mengubah urutan chapter'

        if (error.response.data?.message) {
          if (error.response.data.message.includes('uuid')) {
            userMessage = 'Format data tidak valid - hubungi administrator'
          } else if (error.response.data.message.includes('SQL')) {
            userMessage = 'Database error - hubungi administrator'
          } else {
            userMessage = error.response.data.message
          }
        }

        throw new Error(userMessage)
      }
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update chapter order dengan endpoint yang berbeda (untuk chapter reorder)
export async function updateChapterReorder(chapterId, subChapterIds) {
  try {
    // Validasi payload
    if (!chapterId) {
      throw new Error('Chapter ID is required')
    }
    if (!Array.isArray(subChapterIds) || subChapterIds.length === 0) {
      throw new Error('Sub-chapter IDs array is required')
    }

    const headers = getHeaders()

    // Sesuai dengan Postman, gunakan PUT method dengan body JSON
    const response = await axios.put(
      `${API_BASE_URL}/chapters/${chapterId}/sub-chapters/reorder`,
      { sub_chapter_ids: subChapterIds },
      { headers },
    )

    return response.data
  } catch (error) {
    if (error.response) {
      // Handle validation errors specifically
      if (error.response.status === 422) {
        const errorData = error.response.data
        if (errorData.errors && Object.keys(errorData.errors).length > 0) {
          const validationMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')

          throw new Error(`Validation errors: ${validationMessages}`)
        } else if (errorData.message) {
          throw new Error(errorData.message)
        } else {
          throw new Error('Data tidak valid. Silakan periksa input Anda.')
        }
      } else {
        throw new Error(
          error.response.data.message || 'Failed to reorder chapters',
        )
      }
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update urutan sub-chapter - menggunakan endpoint update-orders
export async function updateSubChapterOrder(orderPayload) {
  try {
    // Validasi payload
    if (!Array.isArray(orderPayload) || orderPayload.length === 0) {
      throw new Error('Invalid order payload: must be a non-empty array')
    }

    // Filter dan validasi payload - hanya ambil item yang valid
    const validItems = orderPayload.filter((item) => {
      if (!item || !item.id) {
        return false
      }
      if (typeof item.order !== 'number' || item.order < 0) {
        return false
      }
      return true
    })

    if (validItems.length === 0) {
      throw new Error('Tidak ada item valid untuk diupdate order')
    }

    // Format payload sesuai dengan Postman yang berhasil
    const orders = {}
    validItems.forEach((item) => {
      orders[item.id] = parseInt(item.order) // Format: { "id": order }
    })

    const headers = getHeaders()

    // Coba beberapa format payload yang mungkin diterima backend
    let response
    let firstError
    try {
      // Format 1: { orders: { id: order } }
      response = await axios.put(
        `${API_BASE_URL}/sub-chapters/update-orders`,
        { orders },
        { headers },
      )
    } catch (e1) {
      firstError = e1
      try {
        // Format 2: Array of objects { id, order }
        const arrayFormat = validItems.map(item => ({ id: item.id, order: item.order }))
        response = await axios.put(
          `${API_BASE_URL}/sub-chapters/update-orders`,
          arrayFormat,
          { headers },
        )
      } catch {
        try {
          // Format 3: Direct orders object
          response = await axios.put(
            `${API_BASE_URL}/sub-chapters/update-orders`,
            orders,
            { headers },
          )
        } catch {
          // Semua format gagal, throw error yang paling informatif
          throw firstError // Gunakan error pertama sebagai fallback
        }
      }
    }

    return response.data
  } catch (error) {
    if (error.response) {
      // Handle validation errors specifically
      if (error.response.status === 422) {
        const errorData = error.response.data
        if (errorData.errors && Object.keys(errorData.errors).length > 0) {
          // Format validation errors into readable message
          const validationMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')

          throw new Error(`Validation errors: ${validationMessages}`)
        } else if (errorData.message) {
          throw new Error(errorData.message)
        } else {
          throw new Error('Data tidak valid. Silakan periksa input Anda.')
        }
      } else if (error.response.status === 500) {
        // Handle server error lebih spesifik
        const errorMessage = error.response.data?.message || 'Server error saat mengupdate order'
        throw new Error(`Gagal mengupdate order SubChapter: ${errorMessage}`)
      } else {
        throw new Error(
          error.response.data?.message || 'Gagal mengupdate order SubChapter',
        )
      }
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil semua chapter berdasarkan courseId
export async function getChaptersByCourseId(courseId) {
  try {
    console.log('🔄 Fetching chapters for course:', courseId)
    const headers = getHeaders()
    
    // Try the original endpoint that was working before
    console.log('🔄 Calling endpoint:', `${API_BASE_URL}/chapters/${courseId}/courses`)
    const response = await axios.get(
      `${API_BASE_URL}/chapters/${courseId}/courses`,
      { headers },
    )
    
    console.log('📥 Response status:', response.status)
    console.log('📥 Response data structure:', {
      hasData: !!response.data,
      hasMessage: !!response.data?.message,
      dataType: typeof response.data?.data,
      dataIsArray: Array.isArray(response.data?.data),
      dataLength: response.data?.data?.length
    })

    console.log('📥 Raw response from getChaptersByCourseId:', response.data)
    console.log('📥 Response status:', response.status)
    console.log('📥 Response headers:', response.headers)

    const resJson = response.data
    console.log('📥 Returning data:', resJson)
    return resJson
  } catch (error) {
    console.error('❌ Error fetching chapters by course:', error)
    
    // If the first endpoint fails, try alternative endpoints
    if (error.response && error.response.status === 404) {
      console.log('🔄 Trying alternative endpoint: /chapters?course_id={courseId}')
      try {
        const altResponse = await axios.get(
          `${API_BASE_URL}/chapters?course_id=${courseId}`,
          { headers: getHeaders() },
        )
        console.log('📥 Alternative endpoint response:', altResponse.data)
        return altResponse.data
      } catch (altError) {
        console.error('❌ Alternative endpoint also failed:', altError)
        
        // Try another alternative: /courses/{courseId}/chapters
        console.log('🔄 Trying third endpoint: /courses/{courseId}/chapters')
        try {
          const thirdResponse = await axios.get(
            `${API_BASE_URL}/courses/${courseId}/chapters`,
            { headers: getHeaders() },
          )
          console.log('📥 Third endpoint response:', thirdResponse.data)
          return thirdResponse.data
        } catch (thirdError) {
          console.error('❌ Third endpoint also failed:', thirdError)
        }
      }
    }
    
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to fetch chapters by course',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus sub-chapter
export async function deleteSubChapter(id) {
  try {
    const headers = getHeaders()
    const endpoint = `${API_BASE_URL}/sub-chapters/${id}`
    const response = await axios.delete(endpoint, { headers })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to delete sub-chapter',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Tambah sub-chapter baru - SESUAI POSTMAN
export async function addSubChapter(data) {
  try {
    // PERBAIKAN: Validasi data input
    if (!data || !(data instanceof FormData)) {
      throw new Error('Data harus berupa FormData')
    }
    
    // Validasi required fields
    if (!data.has('chapter_id')) {
      throw new Error('chapter_id is required')
    }
    if (!data.has('title')) {
      throw new Error('title is required')
    }
    
    // PERBAIKAN: Validasi content_type sesuai backend validation
    if (data.has('content_type')) {
      const contentType = data.get('content_type')
      const validTypes = ['audio', 'video', 'text', 'slide']
      if (!validTypes.includes(contentType)) {
        throw new Error(`content_type harus salah satu dari: ${validTypes.join(', ')}`)
      }
    }
    
    // Debug FormData before sending
    console.log('📤 Sending FormData to backend:')
    for (let [key, value] of data.entries()) {
      console.log(`  ${key}: ${value}`)
    }
    
    const headers = { ...getHeaders(false) } // Tanpa Content-Type untuk FormData

    // Check if it's a PDF file upload for longer timeout
    const isPdfUpload = data.has('content_file') && data.get('content_type') === 'slide'
    const timeoutDuration = isPdfUpload ? 60000 : 30000 // 60 detik untuk PDF, 30 detik untuk lainnya
    
    console.log(`⏱️ Setting timeout: ${timeoutDuration}ms for ${isPdfUpload ? 'PDF upload' : 'regular upload'}`)
    
    const response = await axios.post(`${API_BASE_URL}/sub-chapters`, data, {
      headers,
      timeout: timeoutDuration,
      maxContentLength: Infinity,
      maxBodyLength: Infinity,
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total)
        console.log(`📤 Upload progress: ${percentCompleted}%`)
      }
    })

    console.log('✅ Backend response received:', {
      status: response.status,
      statusText: response.statusText,
      dataKeys: Object.keys(response.data || {}),
      responseTime: Date.now()
    })
    
    return response.data
  } catch (error) {
    if (error.response) {
      const { status, data } = error.response
      console.error(`API Error ${status}:`, data)
      
      // Handle validation errors
      if (status === 422) {
        const errorData = data
        if (errorData.errors && Object.keys(errorData.errors).length > 0) {
          const validationMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')

          throw new Error(`Validation errors: ${validationMessages}`)
        } else if (errorData.message) {
          throw new Error(errorData.message)
        }
      } else if (status === 500) {
        // Handle 500 Internal Server Error specifically
        console.error('🚨 Server Error 500:', data)
        console.error('🚨 Server Error Details:', {
          status: status,
          data: data,
          message: data?.message,
          errors: data?.errors
        })
        
        // Check if it's a file upload error
        if (data?.message && data.message.includes('file')) {
          throw new Error('Error upload file. Pastikan file valid dan tidak terlalu besar.')
        } else if (data?.message && data.message.includes('validation')) {
          throw new Error('Data tidak valid. Periksa kembali form yang diisi.')
        } else if (data?.message && data.message.includes('size')) {
          throw new Error('File terlalu besar. Maksimal 5MB untuk PDF, 50MB untuk Audio.')
        } else if (data?.message && data.message.includes('type')) {
          throw new Error('Tipe file tidak didukung. Periksa tipe file yang diizinkan.')
        } else {
          throw new Error(`Server error: ${data?.message || 'Unknown error'}. Silakan coba lagi atau hubungi administrator.`)
        }
      } else if (status === 401) {
        throw new Error('Token tidak valid atau expired. Silakan login ulang.')
      } else if (status === 403) {
        throw new Error('Anda tidak memiliki izin untuk membuat subchapter.')
      } else if (status === 404) {
        throw new Error('Chapter tidak ditemukan.')
      }
      
      throw new Error(
        data?.message || `Error ${status}: Failed to add sub-chapter`,
      )
    } else if (error.request) {
      console.error('❌ Network Error Details:', {
        code: error.code,
        message: error.message,
        name: error.name,
        request: error.request
      })
      
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout. File mungkin terlalu besar atau koneksi lambat. Coba lagi dengan file yang lebih kecil.')
      } else if (error.code === 'ERR_NETWORK') {
        throw new Error('Network error. Periksa koneksi internet Anda dan coba lagi.')
      } else if (error.code === 'ERR_FAILED') {
        throw new Error('Upload gagal. Server mungkin sibuk atau file terlalu besar. Coba lagi nanti.')
      } else {
        throw new Error(`Network error: ${error.message}. Periksa koneksi internet Anda.`)
      }
    }
    throw error
  }
}

// Update sub-chapter - PERBAIKAN SESUAI BACKEND
export async function updateSubChapter(id, data) {
  try {
    let headers, requestData

    if (data instanceof FormData) {
      // PHP/Laravel ignores $_FILES on PUT multipart requests; spoof PUT over POST
      if (!data.get('_method')) {
        data.append('_method', 'PUT')
      }
      headers = { ...getHeaders(false) } // Tanpa Content-Type untuk FormData
      requestData = data
      
      console.log('📤 MENGIRIM FORMDATA KE BACKEND:', {
        id,
        formDataEntries: Array.from(data.entries())
      })
      
      const response = await axios.post(
        `${API_BASE_URL}/sub-chapters/${id}`,
        requestData,
        { headers },
      )
      console.log('📤 RESPONSE DARI BACKEND (FormData):', response.data)
      return response.data
    } else {
      // Jika JSON, gunakan PUT method
      headers = getHeaders()
      requestData = data
      
      console.log('📤 MENGIRIM JSON KE BACKEND:', {
        id,
        data: requestData
      })
      
      const response = await axios.put(
        `${API_BASE_URL}/sub-chapters/${id}`,
        requestData,
        { headers },
      )
      console.log('📤 RESPONSE DARI BACKEND (JSON):', response.data)
      return response.data
    }
  } catch (error) {
    console.error('❌ ERROR UPDATE SUBCHAPTER:', error)
    
    if (error.response) {
      // Handle validation errors specifically
      if (error.response.status === 422) {
        const errorData = error.response.data
        if (errorData.errors && Object.keys(errorData.errors).length > 0) {
          // Format validation errors into readable message
          const validationMessages = Object.entries(errorData.errors)
            .map(([field, messages]) => `${field}: ${Array.isArray(messages) ? messages.join(', ') : messages}`)
            .join('; ')

          throw new Error(`Validation errors: ${validationMessages}`)
        } else if (errorData.message) {
          throw new Error(errorData.message)
        } else {
          throw new Error('Data tidak valid. Silakan periksa input Anda.')
        }
      } else {
        const errorMessage = error.response.data?.message || 'Failed to update sub-chapter'
        console.error('❌ BACKEND ERROR:', errorMessage)
        throw new Error(errorMessage)
      }
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update sub-chapter preview status - PERBAIKAN SESUAI POSTMAN
export async function updateSubChapterPreview(id, isPreview) {
  try {
    // PERBAIKAN: Gunakan PUT method langsung untuk consistency
    const requestData = {
      is_preview: isPreview
    }

    const headers = getHeaders() // Gunakan headers JSON

    console.log('📤 MENGIRIM PREVIEW UPDATE KE BACKEND:', {
      id,
      isPreview,
      requestData
    })

    const response = await axios.put(
      `${API_BASE_URL}/sub-chapters/${id}`,
      requestData,
      { headers },
    )

    console.log('📤 RESPONSE PREVIEW DARI BACKEND:', response.data)
    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to update sub-chapter preview',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil semua sub-chapter
export async function getAllSubChapters() {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/sub-chapters`, {
      headers,
    })
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to fetch sub-chapters',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil sub-chapter berdasarkan ID
export async function getSubChapterById(id) {
  try {
    const headers = getHeaders()
    const response = await axios.get(
      `${API_BASE_URL}/sub-chapters/${id}`,
      { headers },
    )
    const resJson = response.data
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to fetch sub-chapter by ID',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Link resource ke sub-chapter - PERBAIKAN SESUAI POSTMAN
export async function linkResourceToSubChapter(subChapterId, fileId) {
  try {
    const headers = getHeaders()
    const response = await axios.post(
      `${API_BASE_URL}/link-subchapter`,
      {
        sub_chapter_id: subChapterId,
        file_id: fileId
      },
      { headers },
    )

    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to link resource to sub-chapter',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
