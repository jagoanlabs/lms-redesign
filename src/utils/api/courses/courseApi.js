/**
 * COURSE MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllCourses: Ambil semua course untuk homepage
 * - getAllCoursesMentor: Ambil course untuk mentor/admin
 * - addCourse: Tambah course baru dengan validasi
 * - updateCourse: Update data course
 * - deleteCourse: Hapus course berdasarkan ID
 * - setCoursePublished: Set publish/unpublish course
 * - getCourseById: Ambil course berdasarkan ID
 * - getMentorById: Ambil data mentor berdasarkan ID
 */

// API untuk Course (kursus)
import api from '../config/api'
import { cachedRequest } from '../config/requestCache'
import { API_BASE_URL } from '../config/baseApi'

// PERBAIKAN: Konstanta untuk validasi level yang konsisten
const VALID_LEVELS = ['beginner', 'intermediate', 'advanced']
const VALID_LANGUAGES = ['Indonesia', 'English', 'Jawa', 'Malay', 'Sunda', 'Bali']

// PERBAIKAN: Helper function untuk normalisasi level
const normalizeLevel = (level) => {
  if (!level || typeof level !== 'string') return 'beginner'

  const levelStr = level.toString().toLowerCase().trim()

  // Mapping dari berbagai format ke format yang konsisten
  switch (levelStr) {
    case 'beginner':
    case 'pemula':
    case 'basic':
    case 'starter':
      return 'beginner'
    case 'intermediate':
    case 'menengah':
    case 'medium':
    case 'middle':
      return 'intermediate'
    case 'advanced':
    case 'lanjutan':
    case 'expert':
    case 'pro':
      return 'advanced'
    default:
      return 'beginner'
  }
}

// Bulk publish courses
export async function bulkPublishCourses(ids) {
  try {
    const response = await api.post('/courses-publish', { ids })
    return handleResponse(response)
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

// Bulk unpublish courses
export async function bulkUnpublishCourses(ids) {
  try {
    const response = await api.post('/courses-unpublish', { ids })
    return handleResponse(response)
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

// Bulk delete courses
export async function deleteCoursesBulk(ids) {
  try {
    const response = await api.delete('/courses-bulk', { data: { ids } })
    return handleResponse(response)
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

// Ambil courses publik berdasarkan mentor/user ID (untuk halaman profil mentor)
export async function getCoursesByMentorPublic(ownerId) {
  try {
    if (!ownerId) return []
    const id = String(ownerId)

    // Coba beberapa varian query param yang umum digunakan backend
    const params = [
      `mentor_id=${encodeURIComponent(id)}`,
      `user_id=${encodeURIComponent(id)}`,
      `created_by=${encodeURIComponent(id)}`,
      `instructor_id=${encodeURIComponent(id)}`,
      `owner_id=${encodeURIComponent(id)}`,
    ]

    const filterByOwnerId = (list) => {
      const idStr = String(id)
      return (Array.isArray(list) ? list : []).filter((c) => {
        const candidates = [
          c.mentor_id,
          c.instructor_id,
          c.mentor?.id,
          c.mentor?.user_id,
          c.mentor?.user?.id,
        ]
        return candidates.some((val) => val != null && String(val) === idStr)
      })
    }

    for (const q of params) {
      try {
        const collected = []
        const seen = new Set()
        for (let page = 1; page <= 5; page += 1) {
          const ts = Date.now()
          const res = await api.get(`/courses?${q}&page=${page}&_t=${ts}`, {
            headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
          })
          const body = res?.data
          const list = body?.data ?? body
          if (!Array.isArray(list) || list.length === 0) {
            break
          }
          const filteredList = filterByOwnerId(list)
          filteredList.forEach((item) => {
            const key = String(item?.id ?? `${page}-${Math.random()}`)
            if (!seen.has(key)) {
              seen.add(key)
              collected.push(item)
            }
          })
          // Jika backend tidak paginasi (mengembalikan semua sekaligus), hentikan
          if (Array.isArray(filteredList) && filteredList.length < 10) {
            // asumsi page size default <= 10
            break
          }
        }
        if (collected.length > 0) return collected
      } catch {
        // Silent fail for individual query attempts
      }
    }

    // Fallback: ambil semua kursus multi-halaman lalu filter di FE
    const allCollected = []
    const seenAll = new Set()
    for (let page = 1; page <= 5; page += 1) {
      const ts = Date.now()
      try {
        const resAll = await api.get(`/courses?page=${page}&_t=${ts}`, {
          headers: { 'Cache-Control': 'no-cache', Pragma: 'no-cache' },
        })
        const bodyAll = resAll?.data
        const listAll = bodyAll?.data ?? bodyAll
        if (!Array.isArray(listAll) || listAll.length === 0) break
        listAll.forEach((item) => {
          const key = String(item?.id ?? `${page}-${Math.random()}`)
          if (!seenAll.has(key)) {
            seenAll.add(key)
            allCollected.push(item)
          }
        })
        if (listAll.length < 10) break
      } catch {
        break
      }
    }
    const filtered = filterByOwnerId(allCollected)
    return filtered
  } catch {
    return []
  }
}

// PERBAIKAN: Helper function untuk validasi level
const validateLevel = (level) => {
  const normalized = normalizeLevel(level)
  return VALID_LEVELS.includes(normalized) ? normalized : 'beginner'
}

// PERBAIKAN: Helper function untuk validasi language
const validateLanguage = (language) => {
  if (!language || typeof language !== 'string') return 'Indonesia'

  const trimmedLanguage = language.trim()

  // PERBAIKAN: Jangan override language yang valid dari user
  if (VALID_LANGUAGES.includes(trimmedLanguage)) {
    return trimmedLanguage
  }

  return 'Indonesia'
}

// PERBAIKAN: Mapping language string ke language_id
const LANGUAGE_TO_ID_MAP = {
  'Indonesia': 1,
  'English': 2,
  'Jawa': 3,
  'Malay': 4,
  'Sunda': 5,
  'Bali': 6,
}

// PERBAIKAN: Mapping category name ke category_id (akan diisi dari API)
let CATEGORY_TO_ID_MAP = {}

// PERBAIKAN: Mapping subcategory name ke sub_category_id (akan diisi dari API)
let SUBCATEGORY_TO_ID_MAP = {}

// PERBAIKAN: Helper function untuk convert language string ke ID
const getLanguageId = (language) => {
  const normalizedLanguage = validateLanguage(language)
  const languageId = LANGUAGE_TO_ID_MAP[normalizedLanguage]

  if (languageId) {
    return languageId
  } else {
    return 1 // Default ke Indonesia
  }
}

// PERBAIKAN: Helper function untuk convert category name ke ID
const getCategoryId = (categoryName, categories = []) => {
  if (!categoryName || !Array.isArray(categories)) {
    return null
  }

  const category = categories.find((cat) => cat.name === categoryName)
  if (category && category.id) {
    return category.id
  } else {
    return null
  }
}

// PERBAIKAN: Helper function untuk convert subcategory name ke ID
const getSubcategoryId = (subcategoryName, subcategories = []) => {
  if (!subcategoryName || !Array.isArray(subcategories)) {
    return null
  }

  const subcategory = subcategories.find((sub) => sub.name === subcategoryName)
  if (subcategory && subcategory.id) {
    return subcategory.id
  } else {
    return null
  }
}

// Handle API responses (Axios-compatible)
const handleResponse = (response) => {
  // Axios returns an object with { status, data, headers, ... }
  // But keep this flexible if a raw body is ever passed in
  const status = typeof response?.status === 'number' ? response.status : 200
  const body = response?.data !== undefined ? response.data : response

  // Explicit 401 handling if backend returns 401 without throwing
  if (status === 401) {
    try {
      localStorage.removeItem('token')
      sessionStorage.removeItem('token')
    } catch {
      // In environments where storage is unavailable, ignore errors
    }
    if (typeof window !== 'undefined') {
      window.location.href = '/login'
    }
    throw new Error('Sesi telah berakhir. Silakan login kembali.')
  }

  // Treat non-2xx as errors when called directly with Axios response
  if (status < 200 || status >= 300) {
    const message = body?.message || 'Terjadi kesalahan pada server'
    throw new Error(message)
  }

  // Many endpoints wrap payload under `data`, others return raw object/array
  return body?.data ?? body
}

// Get mentor by ID
export async function getMentorById(mentorId) {
  const response = await api.get(`/mentors/${mentorId}/detail`)
  return await handleResponse(response)
}

// Ambil semua course (untuk homepage)
export async function getAllCourses() {
  try {
    // Cache-busting ke browser tetap dipakai; deduplikasi antar komponen lewat cachedRequest
    // (cache otomatis dikosongkan setiap ada perubahan data lewat POST/PUT/PATCH/DELETE).
    const resJson = await cachedRequest('/courses?sort_by=created_at&order=desc', async () => {
      const response = await api.get(
        `/courses?sort_by=created_at&order=desc&_t=${Date.now()}`,
        {
          headers: {
            'Cache-Control': 'no-cache',
            Pragma: 'no-cache',
          },
        },
      )
      if (response.status !== 200) {
        throw new Error(response.data?.message || 'Failed to fetch courses')
      }
      return response.data
    })

    // Pastikan mengembalikan array dari data
    if (resJson.data && Array.isArray(resJson.data)) {
      return resJson.data
    } else if (Array.isArray(resJson)) {
      return resJson
    } else {
      return []
    }
  } catch {
    throw new Error('Failed to fetch courses')
  }
}

// Ambil semua course mentor/admin
export async function getAllCoursesMentor() {
  try {
    // Ambil role dan user ID dari localStorage/sessionStorage
    let role = ''
    let userId = ''
    if (typeof window !== 'undefined') {
      role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
      userId =
        localStorage.getItem('user_id') ||
        sessionStorage.getItem('user_id') ||
        ''
    }

    // Tentukan endpoint sesuai role
    const endpoint = role === 'admin' ? 'courses-admin' : 'courses-mentor'

    // Tambahkan cache-busting parameter yang lebih agresif
    const timestamp = Date.now()
    const randomParam = Math.random().toString(36).substring(7)

    // Jika mentor, tambahkan user_id sebagai query parameter
    let url = `/${endpoint}?_t=${timestamp}&_r=${randomParam}`
    if (role === 'mentor' && userId) {
      url += `&user_id=${userId}`
    }

    const response = await api.get(url, {
      headers: {
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    })
    const resJson = response.data

    if (response.status !== 200) {
      throw new Error(resJson.message || 'Failed to fetch courses mentor')
    }

    // Pastikan mengembalikan array dari data
    let coursesData = []
    if (resJson.data && Array.isArray(resJson.data)) {
      coursesData = resJson.data
    } else if (Array.isArray(resJson)) {
      coursesData = resJson
    } else {
      return []
    }

    // PERBAIKAN: Filter courses berdasarkan user ID jika role adalah mentor
    if (role === 'mentor' && userId) {
      coursesData = coursesData.filter((course) => {
        // Check berbagai kemungkinan field untuk user ID
        const courseUserId =
          course.created_by ||
          course.mentor_id ||
          course.user_id ||
          course.instructor_id
        const isOwner = courseUserId == userId // Use == for type coercion
        return isOwner
      })
    }

    // PERBAIKAN: Backend mengirim total_enrollments, bukan students_count
    // Update courses dengan total_enrollments dari backend
    coursesData = coursesData.map((course) => ({
      ...course,
      students_count: course.total_enrollments || 0,
    }))

    return coursesData
  } catch {
    throw new Error('Failed to fetch courses mentor')
  }
}

// Tambah course baru
export async function addCourse(data) {
  try {
    // PERBAIKAN: Ambil user ID dari localStorage untuk auto-assign course
    let currentUserId = ''
    if (typeof window !== 'undefined') {
      currentUserId =
        localStorage.getItem('user_id') ||
        sessionStorage.getItem('user_id') ||
        ''
    }

    // Siapkan FormData untuk add course dengan validasi
    let processedData = data

    // Jika data adalah FormData, validasi level dan language
    if (data instanceof FormData) {
      const validatedFormData = new FormData()

      for (let [key, value] of data.entries()) {
        // PERBAIKAN: Validasi dan transformasi untuk level
        if (key === 'level' && value) {
          const validatedLevel = validateLevel(value)
          validatedFormData.append(key, validatedLevel)
        }
        // PERBAIKAN: Validasi dan transformasi untuk language
        else if (key === 'language' && value) {
          const validatedLanguage = validateLanguage(value)
          const languageId = getLanguageId(validatedLanguage)
          validatedFormData.append('language_id', languageId)
          validatedFormData.append(key, validatedLanguage)
        } else {
          validatedFormData.append(key, value)
        }
      }

      // PERBAIKAN: Tambahkan user ID ke FormData jika belum ada
      if (
        currentUserId &&
        !validatedFormData.has('created_by') &&
        !validatedFormData.has('mentor_id') &&
        !validatedFormData.has('user_id')
      ) {
        validatedFormData.append('created_by', currentUserId)
      }

      processedData = validatedFormData
    } else if (typeof data === 'object') {
      // Jika data adalah object, validasi level dan language
      const validatedData = { ...data }

      // PERBAIKAN: Validasi level untuk object data
      if (validatedData.level) {
        validatedData.level = validateLevel(validatedData.level)
      }

      // PERBAIKAN: Validasi language untuk object data
      if (validatedData.language) {
        validatedData.language = validateLanguage(validatedData.language)
        validatedData.language_id = getLanguageId(validatedData.language)
      }

      // PERBAIKAN: Tambahkan user ID ke object data jika belum ada
      if (
        currentUserId &&
        !validatedData.created_by &&
        !validatedData.mentor_id &&
        !validatedData.user_id
      ) {
        validatedData.created_by = currentUserId
      }

      processedData = validatedData
    }

    // Jika data adalah FormData (ada file upload), jangan set Content-Type
    let requestHeaders = {}
    if (processedData instanceof FormData) {
      // FormData akan otomatis set Content-Type dengan boundary
      requestHeaders = {}
    }

    // Validasi data sebelum dikirim
    if (processedData instanceof FormData) {
      let hasTitle = processedData.has('title')
      let hasDescription = processedData.has('description')
      let hasCategoryId = processedData.has('category_id')
      let hasSubCategoryId = processedData.has('sub_category_id')
      let hasLevel = processedData.has('level')
      let hasLanguage = processedData.has('language')

      if (!hasTitle) throw new Error('Title is required')
      if (!hasDescription) throw new Error('Description is required')
      if (!hasCategoryId) throw new Error('Category is required')
      if (!hasSubCategoryId) throw new Error('Subcategory is required')

      if (!hasLevel) {
        processedData.append('level', 'beginner')
      }

      if (!hasLanguage) {
        processedData.append('language', 'Indonesia')
      }
    } else {
      if (!processedData.title || !processedData.title.trim()) {
        throw new Error('Title is required')
      }
      if (!processedData.description || !processedData.description.trim()) {
        throw new Error('Description is required')
      }
      if (!processedData.category_id) {
        throw new Error('Category is required')
      }
      if (!processedData.sub_category_id) {
        throw new Error('Subcategory is required')
      }
      if (!processedData.level) {
        processedData.level = 'beginner'
      }
      if (!processedData.language) {
        processedData.language = 'Indonesia'
      }
    }

    const response = await api.post(`/courses`, processedData, {
      headers: requestHeaders,
    })

    const resJson = response.data

    if (response.status !== 200 && response.status !== 201) {
      if (response.status === 422 && resJson.errors) {
        throw { errors: resJson.errors, message: resJson.message }
      }
      throw new Error(resJson.message || 'Failed to add course')
    }

    return resJson
  } catch {
    throw new Error('Failed to add course')
  }
}

// PERBAIKAN: Update course dengan validasi level dan language yang lebih baik
export async function updateCourse(id, data, categories = [], subcategories = []) {
  try {
    const formData = new FormData()

    if (data instanceof FormData) {
      for (let [key, value] of data.entries()) {
        if (key === 'level' && value) {
          const validatedLevel = validateLevel(value)
          formData.append(key, validatedLevel)
        } else if (key === 'language' && value) {
          const validatedLanguage = validateLanguage(value)
          const languageId = getLanguageId(validatedLanguage)
          formData.append('language_id', languageId)
          formData.append(key, validatedLanguage)
        } else if (key === 'category' && value) {
          formData.append(key, value)
          const categoryId = getCategoryId(value, categories)
          if (categoryId) {
            formData.append('category_id', categoryId)
          }
        } else if (key === 'sub_category' && value) {
          formData.append(key, value)
          const subcategoryId = getSubcategoryId(value, subcategories)
          if (subcategoryId) {
            formData.append('sub_category_id', subcategoryId)
          }
        } else if (key === 'price' || key === 'original_price' || key === 'discount') {
          // Pastikan data numeric dikirim sebagai string yang valid
          const numericValue = Number(value)
          if (!isNaN(numericValue) && numericValue >= 0) {
            formData.append(key, numericValue.toString())
          } else {
            formData.append(key, '0')
          }
        } else {
          formData.append(key, value)
        }
      }
    } else {
      for (const [key, value] of Object.entries(data)) {
        if (Array.isArray(value)) {
          value.forEach((item) => {
            if (item && item.trim()) {
              formData.append(`${key}[]`, item)
            }
          })
        } else if (value !== null && value !== undefined && value !== '') {
          if (key === 'level') {
            const validatedLevel = validateLevel(value)
            formData.append(key, validatedLevel)
          } else if (key === 'language') {
            const validatedLanguage = validateLanguage(value)
            const languageId = getLanguageId(validatedLanguage)
            formData.append('language_id', languageId)
            formData.append(key, validatedLanguage)
          } else if (key === 'category') {
            formData.append(key, value)
            const categoryId = getCategoryId(value, categories)
            if (categoryId) {
              formData.append('category_id', categoryId)
            }
          } else if (key === 'sub_category') {
            formData.append(key, value)
            const subcategoryId = getSubcategoryId(value, subcategories)
            if (subcategoryId) {
              formData.append('sub_category_id', subcategoryId)
            }
          } else if (key === 'price' || key === 'original_price' || key === 'discount') {
            // Pastikan data numeric dikirim sebagai string yang valid
            const numericValue = Number(value)
            if (!isNaN(numericValue) && numericValue >= 0) {
              formData.append(key, numericValue.toString())
            } else {
              formData.append(key, '0')
            }
          } else if (key === 'category_id' || key === 'sub_category_id') {
            // Pastikan ID dikirim sebagai integer
            const numericValue = parseInt(value)
            if (!isNaN(numericValue) && numericValue > 0) {
              formData.append(key, numericValue.toString())
            }
            // Jangan append jika tidak valid
          } else {
            formData.append(key, value)
          }
        }
      }
    }

    const requestHeaders = {}
    let hasEntries = false
    for (let _ of formData.entries()) {
      hasEntries = true
      break
    }

    if (!hasEntries) {
      throw new Error('FormData is empty - no data to send')
    }

    const finalLevel = formData.get('level')
    if (finalLevel && !VALID_LEVELS.includes(finalLevel)) {
      formData.set('level', 'beginner')
    }

    const finalLanguage = formData.get('language')
    if (finalLanguage && !VALID_LANGUAGES.includes(finalLanguage)) {
      formData.set('language', 'Indonesia')
    }

    if (!formData.get('_method')) {
      formData.append('_method', 'PUT')
    }

    // Log data yang akan dikirim (removed for production)

    const response = await api.post(`/courses/${id}`, formData, {
      headers: requestHeaders,
    })

    const resJson = response.data

    if (response.status !== 200 && response.status !== 201) {
      if (response.status === 422 && resJson.errors) {
        const errorMessages = Object.entries(resJson.errors)
          .map(([field, messages]) => {
            const fieldName =
              field === 'level'
                ? 'Level'
                : field === 'language'
                ? 'Bahasa'
                : field === 'category'
                ? 'Kategori'
                : field === 'title'
                ? 'Judul'
                : field === 'description'
                ? 'Deskripsi'
                : field
            return `${fieldName}: ${
              Array.isArray(messages) ? messages.join(', ') : messages
            }`
          })
          .join('\n')
        throw new Error(`Validation failed:\n${errorMessages}`)
      }
      throw new Error(resJson.message || 'Failed to update course')
    }

    return resJson.data || resJson
  } catch (error) {
    if (error.response && error.response.status === 422) {
      const errorData = error.response.data
      if (errorData.errors) {
        const errorMessages = Object.entries(errorData.errors)
          .map(([field, messages]) => {
            let fieldName = field
            if (field === 'level') fieldName = 'Level'
            else if (field === 'language') fieldName = 'Bahasa'
            else if (field === 'category') fieldName = 'Kategori'
            else if (field === 'title') fieldName = 'Judul'
            else if (field === 'description') fieldName = 'Deskripsi'
            const messageText = Array.isArray(messages)
              ? messages.join(', ')
              : messages
            if (field === 'level') {
              return `${fieldName}: ${messageText}. Valid levels: ${VALID_LEVELS.join(
                ', ',
              )}`
            } else if (field === 'language') {
              return `${fieldName}: ${messageText}. Valid languages: ${VALID_LANGUAGES.join(
                ', ',
              )}`
            }
            return `${fieldName}: ${messageText}`
          })
          .join('\n')
        throw new Error(`Validation failed:\n${errorMessages}`)
      } else if (errorData.message) {
        throw new Error(errorData.message)
      } else {
        throw new Error('Data tidak valid. Mohon periksa kembali input Anda.')
      }
    }
    if (error.name === 'AxiosError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Hapus course
export async function deleteCourse(id) {
  try {
    const response = await api.delete(`/courses/${id}`)
    const resJson = response.data

    if (response.status !== 200 && response.status !== 201) {
      throw new Error(resJson.message || 'Failed to delete course')
    }

    return resJson
  } catch (error) {
    if (error.name === 'AxiosError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Set publish/unpublish status for a single course
export async function setCoursePublished(id, isPublished) {
  try {
    const response = await api.put(`/courses/${id}`, { is_published: isPublished })
    return handleResponse(response)
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

/**
 * Detail kursus untuk halaman publik (tanpa token, agar bisa dibuka pengunjung).
 * Error membawa `status` HTTP supaya pemanggil bisa membedakan 404 dari gangguan jaringan.
 */
export async function getPublicCourseDetail(courseId) {
  const res = await fetch(`${API_BASE_URL}/courses/${encodeURIComponent(courseId)}`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
      'X-Requested-With': 'XMLHttpRequest',
    },
  })
  if (!res.ok) {
    const error = new Error('Gagal mengambil data course')
    error.status = res.status
    throw error
  }
  const json = await res.json()
  return json?.data ?? null
}

// Get a single course by ID
export async function getCourseById(courseId) {
  try {
    const response = await api.get(`/courses/${courseId}`)
    return handleResponse(response)
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message)
  }
}

// PERBAIKAN: Export helper functions untuk digunakan di komponen lain
export {
  normalizeLevel,
  validateLevel,
  validateLanguage,
  getLanguageId,
  getCategoryId,
  getSubcategoryId,
  VALID_LEVELS,
  VALID_LANGUAGES,
  LANGUAGE_TO_ID_MAP,
}