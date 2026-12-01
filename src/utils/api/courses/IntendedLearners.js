/**
 * COURSE REQUIREMENTS & OBJECTIVES API
 *
 * Fungsi yang tersedia:
 * - updateCourseRequirements: Update requirements dan objectives course
 * - getCourseRequirements: Ambil requirements dan objectives course
 */
import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'

// Update course requirements dan objectives
export async function updateCourseRequirements(
  courseId,
  requirements = [],
  courseObjectives = [],
) {
  try {
    const headers = getHeaders()

    // Siapkan FormData
    const formData = new FormData()
    formData.append('_method', 'PUT')

    // Tambahkan requirements jika ada
    if (requirements && requirements.length > 0) {
      requirements.forEach((requirement) => {
        if (requirement && requirement.trim()) {
          formData.append('requirements[]', requirement.trim())
        }
      })
    }

    // Tambahkan course objectives jika ada
    if (courseObjectives && courseObjectives.length > 0) {
      courseObjectives.forEach((objective) => {
        if (objective && objective.trim()) {
          formData.append('course_objectives[]', objective.trim())
        }
      })
    }

    const response = await axios.post(
      `${API_BASE_URL}/courses/${courseId}`,
      formData,
      {
        headers: { Authorization: headers.Authorization },
      },
    )

    const resJson = response.data

    if (response.status !== 200 && response.status !== 201) {
      throw new Error(resJson.message || 'Failed to update course requirements')
    }

    return resJson.data || resJson
  } catch (error) {
    if (error.name === 'AxiosError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Get course requirements dan objectives
export async function getCourseRequirements(courseId) {
  try {
    const headers = getHeaders()
    const response = await axios.get(`${API_BASE_URL}/courses/${courseId}`, {
      headers,
    })

    const resJson = response.data
    if (response.status !== 200) {
      throw new Error(resJson.message || 'Failed to fetch course requirements')
    }

    return {
      requirements: resJson.data?.requirements || [],
      course_objectives: resJson.data?.course_objectives || [],
    }
  } catch (error) {
    if (error.name === 'AxiosError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}
