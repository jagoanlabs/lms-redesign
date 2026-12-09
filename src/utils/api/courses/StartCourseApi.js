/**
 * COURSE LEARNING & PROGRESS API
 *
 * Fungsi yang tersedia:
 * - getCourseByEnrollment: Ambil course berdasarkan enrollment ID
 * - getCourseContent: Ambil konten course
 * - getCourseReviews: Ambil review course
 * - completeSubChapter: Complete sub-chapter
 * - getCourseProgress: Ambil progress course
 * - getCompletedSubChapters: Ambil sub-chapter yang sudah complete
 * - getUserCourseProgress: Ambil progress user untuk course tertentu
 * - getSubChapterContent: Ambil konten sub-chapter
 * - submitCourseReview: Submit review untuk course
 * - updateTimeSpent: Update waktu belajar
 * - completeSubChapterWithTime: Complete sub-chapter dengan tracking waktu
 * - saveIndividualCompletions: Simpan completion individual
 */
import { API_BASE_URL, getHeaders, getToken } from '../config'
import axios from 'axios'
import { attachAuthRefresh } from '../config/tokenRefresh'
import getAssetUrl from '../../url/getAssetUrl'

const errorThrottle = new Map()
const ERROR_THROTTLE_TIME = 5000 // 5 detik

const shouldLogError = (errorKey) => {
  const now = Date.now()
  const lastLogged = errorThrottle.get(errorKey)
  
  if (!lastLogged || now - lastLogged > ERROR_THROTTLE_TIME) {
    errorThrottle.set(errorKey, now)
    return true
  }
  return false
}

// Konfigurasi axios dengan timeout dan retry
const apiClient = axios.create({
  timeout: 10000, // 10 detik timeout
})

// Refresh token otomatis; dipasang sebelum interceptor header di bawah
attachAuthRefresh(apiClient)

// Interceptor untuk menambahkan headers dinamis
apiClient.interceptors.request.use(
  (config) => {
    // Update headers setiap request untuk memastikan token terbaru
    const headers = getHeaders()
    config.headers = { ...config.headers, ...headers }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Interceptor untuk retry otomatis
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const { config } = error

    // Retry untuk error 5xx (server error) atau network error
    if (
      (error.response?.status >= 500 && error.response?.status < 600) ||
      error.code === 'ECONNABORTED' ||
      error.message.includes('Network Error')
    ) {
      if (!config._retry) {
        config._retry = true

        // Tunggu 1 detik sebelum retry
        await new Promise((resolve) => setTimeout(resolve, 1000))
        return apiClient(config)
      }
    }

    return Promise.reject(error)
  },
)

// Get course content by enrollment ID (SubChapter berhasil ditemukan)
export const getCourseByEnrollment = async (enrollmentId) => {
  const response = await apiClient.get(
    `${API_BASE_URL}/courses/${enrollmentId}/enrollments`,
  )

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  const data = response.data
  return data.data || data
}

// Helper function untuk extract data sesuai struktur Postman
export const extractCourseDataFromEnrollment = (enrollmentData) => {
  try {
    if (!enrollmentData || !enrollmentData.data) {
      return null
    }

    const courseData = enrollmentData.data

    // Extract basic course info
    const course = {
      id: courseData.id,
      title: courseData.title || courseData.course_title,
      description: courseData.description,
      thumbnail: courseData.thumbnail,
      category: courseData.category,
      sub_category: courseData.sub_category,
      mentor: courseData.mentor,
      rating: courseData.rating,
      time_spent: courseData.time_spent || 0,
    }

    // Extract chapters dan sub_chapters dengan content transformation yang lebih baik
    const chapters = courseData.chapters || []
    const subchapters = []
    const resources = []

    chapters.forEach((chapter, chapterIndex) => {
      if (chapter.sub_chapters && Array.isArray(chapter.sub_chapters)) {
        chapter.sub_chapters.forEach((subChapter, subIndex) => {
          // Enhanced content transformation untuk audio
          const transformedSubChapter = {
            ...subChapter,
            id: subChapter.id,
            title: subChapter.title,
            description: subChapter.description,
            content_type: subChapter.content_type || 'text',
            content_text: subChapter.content_text || subChapter.content || '',
            content_link: subChapter.content_link || null,
            content_file: subChapter.content_file || null,
            order: subChapter.order || subIndex,
            chapter_id: chapter.id,
            chapter_title: chapter.title,
            chapter_index: chapterIndex,
            sub_index: subIndex,
            // Audio-specific fields
            audioUrl: (() => {
              // Logic khusus untuk audio URL
              if (
                subChapter.content_type === 'audio' ||
                subChapter.title.toLowerCase().includes('audio') ||
                (subChapter.content_file &&
                  subChapter.content_file.match(
                    /\.(mp3|wav|ogg|aac|flac|m4a)$/i,
                  )) ||
                (subChapter.content_link &&
                  subChapter.content_link.match(
                    /\.(mp3|wav|ogg|aac|flac|m4a)$/i,
                  ))
              ) {
                // Prioritaskan content_link, fallback ke content_file
                return (
                  subChapter.content_link ||
                  (subChapter.content_file ? getAssetUrl(subChapter.content_file) : null)
                )
              }
              return null
            })(),
            // Video/slide-specific fields
            videoUrl: (() => {
              if (
                subChapter.content_type === 'video' ||
                subChapter.content_type === 'slide' ||
                subChapter.title.toLowerCase().includes('slide') ||
                (subChapter.content_link &&
                  (subChapter.content_link.includes('youtube.com') ||
                    subChapter.content_link.includes('drive.google.com'))) ||
                (subChapter.content_file &&
                  subChapter.content_file.match(
                    /\.(pdf|ppt|pptx|mp4|avi|mov)$/i,
                  ))
              ) {
                return (
                  subChapter.content_link ||
                  (subChapter.content_file ? getAssetUrl(subChapter.content_file) : null)
                )
              }
              return null
            })(),
          }

          subchapters.push(transformedSubChapter)

          // Extract resources dari sub_chapter
          if (subChapter.content_file && subChapter.content_file !== null) {
            resources.push({
              id: subChapter.id,
              title: subChapter.title,
              file_path: subChapter.content_file,
              content_type: subChapter.content_type,
              chapter_id: chapter.id,
              chapter_title: chapter.title,
              full_url: getAssetUrl(subChapter.content_file),
            })
          }
        })
      }
    })

    // Extract reviews
    const reviews = courseData.reviews || []

    const result = {
      course,
      chapters,
      subchapters,
      resources,
      reviews,
      totalChapters: chapters.length,
      totalSubChapters: subchapters.length,
      totalResources: resources.length,
      totalReviews: reviews.length,
      // ✅ Gunakan course_id untuk save time
      course_id: courseData.id,
      course_title: courseData.title || courseData.course_title,
    }

    return result
  } catch {
    return null
  }
}

// Get course content/SubChapter (view course, chapter, subchapter, resource, audio)
// Mendukung content_type: 'video', 'text', 'audio', 'slide'
export const getCourseContent = async (enrollmentId) => {
  try {
    // Coba endpoint enrollments dulu
    let response
    try {
      response = await apiClient.get(
        `${API_BASE_URL}/courses/${enrollmentId}/enrollments`,
      )
    } catch {
      // Fallback: coba endpoint course langsung
      response = await apiClient.get(`${API_BASE_URL}/courses/${enrollmentId}`)
    }

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data

    // Handle response structure sesuai dengan Postman
    if (data.message === 'Data Course berhasil ditampilkan' && data.data) {
      // Gunakan helper function untuk extract data
      const extractedData = extractCourseDataFromEnrollment(data)
      if (extractedData) {
        return extractedData
      }
    }

    // Fallback untuk struktur lama
    if (data.message === 'SubChapter berhasil ditemukan' && data.data) {
      return {
        course: data.data,
        chapters: data.data.chapters || [],
        subchapters: data.data.sub_chapters || [],
        resources: data.data.resources || [],
      }
    }

    // Fallback terakhir
    return data.data || data
  } catch {
    throw new Error('Failed to get course content')
  }
}

// Get course reviews by course ID
export const getCourseReviews = async (courseId) => {
  try {
    // Coba endpoint reviews terpisah dulu
    try {
      const response = await apiClient.get(
        `${API_BASE_URL}/courses/${courseId}/reviews`,
      )

      if (response.status === 200) {
        const data = response.data

        // Handle response structure
        if (
          data.message === 'Review Sesuai Course Berhasil ditemukan' &&
          data.data
        ) {
          return data.data.map((review) => ({
            id: review.id,
            rating: review.rating,
            comment: review.comment,
            participant: review.participant,
            course_id: review.course_id,
            created_at: review.created_at,
          }))
        }
        return data.data || []
      }
    } catch { /* empty */ }

    // Fallback: ambil dari enrollments endpoint
    const response = await apiClient.get(
      `${API_BASE_URL}/courses/${courseId}/enrollments`,
    )

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data

    // Extract reviews dari course data
    if (
      data.message === 'Data Course berhasil ditampilkan' &&
      data.data &&
      data.data.reviews
    ) {
      return data.data.reviews.map((review) => ({
        id: review.id,
        rating: review.rating,
        comment: review.comment,
        participant: review.participant,
        course_id: review.course_id,
        created_at: review.created_at,
      }))
    }

    return []
  } catch {
    return []
  }
}

// Complete SubChapter (mark as completed)
export const completeSubChapter = async (subChapterId) => {
  try {
    const url = `${API_BASE_URL}/sub-chapter-progress/${subChapterId}/complete`

    // Backend sudah diperbaiki, gunakan POST dengan empty body {}
    const response = await apiClient.post(url, {})

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data

    return data
  } catch (error) {
    // Log error details untuk debugging
    if (error.response) {
      /* empty */
    }

    throw error
  }
}

// Get course progress/statistics (by course_id sesuai Postman)
export const getCourseProgress = async (courseId) => {
  const response = await apiClient.get(
    `${API_BASE_URL}/participant/course-progress/${courseId}`,
  )

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  const data = response.data
  return data.data || data
}

// Get completed sub-chapters untuk enrollment tertentu
export const getCompletedSubChapters = async (enrollmentId) => {
  try {
    /* empty */
    const response = await apiClient.get(
      `${API_BASE_URL}/enrollments/${enrollmentId}/completed-subchapters`,
    )

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data

    // Jika data kosong atau tidak ada, coba endpoint alternatif
    if (!data.data || data.data.length === 0) {
      try {
        const alternativeResponse = await apiClient.get(
          `${API_BASE_URL}/enrollments/${enrollmentId}/progress`,
        )

        if (alternativeResponse.status === 200) {
          const alternativeData = alternativeResponse.data

          // Extract completed sub-chapters dari progress data
          if (
            alternativeData.data &&
            alternativeData.data.sub_chapter_progress
          ) {
            const completedSubChapters =
              alternativeData.data.sub_chapter_progress
                .filter((progress) => progress.is_completed)
                .map((progress) => ({
                  sub_chapter_id: progress.sub_chapter_id,
                  completed_at:
                    progress.completed_at || new Date().toISOString(),
                }))
            return completedSubChapters
          }
        }
      } catch { /* empty */ }
    }

    return data.data || data
  } catch {

    // Fallback: coba endpoint progress
    try {
      const progressResponse = await apiClient.get(
        `${API_BASE_URL}/enrollments/${enrollmentId}/progress`,
      )

      if (progressResponse.status === 200) {
        const progressData = progressResponse.data

        if (progressData.data && progressData.data.sub_chapter_progress) {
          const completedSubChapters = progressData.data.sub_chapter_progress
            .filter((progress) => progress.is_completed)
            .map((progress) => ({
              sub_chapter_id: progress.sub_chapter_id,
              completed_at: progress.completed_at || new Date().toISOString(),
            }))

          return completedSubChapters
        }
      }
    } catch { /* empty */ }

    // Return empty array jika semua endpoint gagal
    return []
  }
}

// Get user progress untuk course tertentu (fallback jika endpoint di atas tidak ada)
export const getUserCourseProgress = async (courseId) => {
  try {
    const response = await apiClient.get(
      `${API_BASE_URL}/courses/${courseId}/user-progress`,
    )

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data

    return data.data || data
  } catch {
    // Return empty array jika endpoint tidak tersedia
    return []
  }
}

// Get specific subchapter content
export const getSubChapterContent = async (subChapterId) => {
  const response = await apiClient.get(
    `${API_BASE_URL}/subchapters/${subChapterId}`,
  )

  if (response.status !== 200) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`)
  }

  const data = response.data
  return data.data || data
}

// Submit course review
export const submitCourseReview = async (courseId, reviewData) => {
  try {
    const response = await apiClient.post(`${API_BASE_URL}/reviews/${courseId}`, {
      rating: reviewData.rating,
      comment: reviewData.comment,
    })

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data
    return data.data || data
  } catch (error) {
    // Log error details untuk debugging
    if (error.response) {
      /* empty */
    }
    
    throw error
  }
}

// Update time spent untuk course (menggunakan course_id seperti di Postman)
export const updateTimeSpent = async (courseId, timeSpent) => {
  try {
    

    // Validasi token sebelum request
    const token = getToken()
    if (!token) {
      return { success: false, error: 'Authentication token not found' }
    }

    // Gunakan endpoint yang sama dengan Postman: participant/course-progress/{course_id}/time-spent
    const url = `${API_BASE_URL}/participant/course-progress/${courseId}/time-spent`
    const response = await apiClient.put(url, { time_spent: timeSpent })

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data
    return data.data || data
  } catch (error) {
    const errorKey = `updateTimeSpent-${courseId}-${error.response?.status || 'network'}`
    
    if (shouldLogError(errorKey)) {
      /* empty */
    }
    
    // Handle specific error cases
    if (error.response) {
      if (error.response.status === 403) {
        if (shouldLogError(`403-timeSpent-${courseId}`)) { /* empty */ }
        return { success: false, error: 'Permission denied', status: 403 }
      } else if (error.response.status === 401) {
        if (shouldLogError(`401-timeSpent-${courseId}`)) { /* empty */ }
        return { success: false, error: 'Authentication failed', status: 401 }
      } else if (error.response.status === 404) {
        if (shouldLogError(`404-timeSpent-${courseId}`)) { /* empty */ }
        return { success: false, error: 'Course progress not found', status: 404 }
      }
    }
    
    // For other errors, still throw to maintain existing behavior
    throw error
  }
}

// Complete SubChapter dengan time spent tracking
// Complete sub-chapter with time tracking (mendukung video, text, audio, slide)
export const completeSubChapterWithTime = async (subChapterId) => {
  try {
    

    // Validasi token sebelum request
    const token = getToken()
    if (!token) {
      throw new Error('Authentication token not found')
    }

    const url = `${API_BASE_URL}/sub-chapter-progress/${subChapterId}/complete`
    

    // Backend sudah diperbaiki, gunakan POST dengan empty body {}
    const response = await apiClient.post(url, {})

    if (response.status !== 200) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = response.data
    return data
  } catch (error) {
    const errorKey = `completeSubChapter-${subChapterId}-${error.response?.status || 'network'}`
    
    if (shouldLogError(errorKey)) {
      /* empty */
      // Log error details untuk debugging
      if (error.response) {
        /* empty */
      }
    }
    
    // Handle specific error cases
    if (error.response) {
      if (error.response.status === 403) {
        if (shouldLogError(`403-${subChapterId}`)) { /* empty */ }
        return { success: false, error: 'Permission denied', status: 403 }
      } else if (error.response.status === 401) {
        if (shouldLogError(`401-${subChapterId}`)) { /* empty */ }
        return { success: false, error: 'Authentication failed', status: 401 }
      } else if (error.response.status === 404) {
        if (shouldLogError(`404-${subChapterId}`)) { /* empty */ }
        return { success: false, error: 'Subchapter not found', status: 404 }
      }
    }

    // For other errors, still throw to maintain existing behavior
    throw error
  }
}

// Fungsi untuk save completion individual (menggantikan batch)
export const saveIndividualCompletions = async (completions) => {
  try {
    

    // Validasi token sebelum request
    const token = getToken()
    if (!token) {
      return { success: false, error: 'Authentication token not found', results: [] }
    }

    // Save satu per satu untuk menghindari error batch endpoint
    const results = []
    const errors = []
    
    for (const completion of completions) {
      try {
        const result = await completeSubChapterWithTime(
          completion.sub_chapter_id,
          completion.time_spent,
        )
        
        // Check if result indicates success or failure
        if (result && result.success === false) {
          const errorKey = `completion-failed-${completion.sub_chapter_id}`
          if (shouldLogError(errorKey)) { /* empty */ }
          errors.push({ sub_chapter_id: completion.sub_chapter_id, error: result.error, status: result.status })
        } else {
          results.push(result)
        }
      } catch (error) {
        const errorKey = `completion-error-${completion.sub_chapter_id}`
        if (shouldLogError(errorKey)) { /* empty */ }
        errors.push({ sub_chapter_id: completion.sub_chapter_id, error: error.message })
        // Lanjutkan dengan completion berikutnya meskipun ada error
      }
    }

    return { success: true, results, errors }
  } catch (error) {
    return { success: false, error: error.message, results: [], errors: [] }
  }
}

// Test function untuk debugging API endpoint
export const testCompleteSubChapter = async (subChapterId) => {
  /* empty */

  const url = `${API_BASE_URL}/sub-chapter-progress/${subChapterId}/complete`
  

  // Test dengan axios langsung untuk debugging
  const response = await axios.post(
    url,
    {},
    {
      headers: getHeaders(),
      timeout: 15000,
    },
  )

  return response.data
}

export const debugCompleteSubChapter = async (subChapterId) => {
  /* empty */

  try {
    const result = await testCompleteSubChapter(subChapterId)
    return result
  } catch {
    return null
  }
}

// Function khusus untuk debug audio content
export const debugAudioContent = async (enrollmentId) => {
  try {
    /* empty */

    const courseData = await getCourseContent(enrollmentId)

    if (courseData && courseData.subchapters) {
      const audioSubChapters = courseData.subchapters.filter((s) => s.audioUrl)
      audioSubChapters.forEach(() => { /* iterate for debug */ })
    }

    return courseData
  } catch {
    return null
  }
}

// Function untuk test audio URL accessibility
export const testAudioUrlAccessibility = async (audioUrl) => {
  try {
    

    if (!audioUrl) {
      return false
    }

    // Test dengan fetch untuk cek accessibility
    const response = await fetch(audioUrl, { method: 'HEAD' })

    return response.ok
  } catch {
    return false
  }
}
