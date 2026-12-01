/**
 * REVIEW/ULASAN API
 *
 * API ini digunakan untuk mengelola ulasan/review dalam sistem LMS.
 *
 * Fungsi yang tersedia:
 * - getCourseReviews: Mengambil semua review berdasarkan ID course
 * - createReview: Membuat review baru untuk course
 * - updateReview: Mengupdate review yang sudah ada
 * - deleteReview: Menghapus review berdasarkan ID
 * - likeReview: Memberikan like pada review
 * - dislikeReview: Memberikan dislike pada review
 *
 * Digunakan untuk:
 * - User: Melihat dan memberikan review pada course
 * - Sistem: Menampilkan rating dan feedback course
 */

import api from '../config/api'
// Feature flag: real requests only when explicitly enabled
const ENABLE_REVIEW_REACTIONS = import.meta.env.VITE_ENABLE_REVIEW_REACTIONS === 'true'
const DISABLE_FLAG_KEY = 'disableReviewReactions'

const hasSession = () => typeof window !== 'undefined' && typeof window.sessionStorage !== 'undefined'

const isReactionsDisabled = () => {
  if (!hasSession()) return false
  return window.sessionStorage.getItem(DISABLE_FLAG_KEY) === '1'
}

const disableReactions = () => {
  if (!hasSession()) return
  window.sessionStorage.setItem(DISABLE_FLAG_KEY, '1')
}

// Get all reviews by course ID
export const getCourseReviews = async (courseId) => {
  try {
    const response = await api.get(`/courses/${courseId}/reviews`)
    // Extract reviews from response data
    return response.data.data || []
  } catch (error) {
    // Jika 401 (unauthorized), kembalikan list kosong
    if (error.response?.status === 401) {
      return []
    }
    throw error
  }
}

// Create new review for a course
export const createReview = async (courseId, reviewData) => {
  const response = await api.post(`/courses/${courseId}/reviews`, {
    rating: reviewData.rating,
    comment: reviewData.comment
  })
  return response.data
}

// Update existing review
export const updateReview = async (reviewId, reviewData) => {
  const response = await api.put(`/reviews/${reviewId}`, {
    rating: reviewData.rating,
    comment: reviewData.comment
  })
  return response.data
}

// Delete review
export const deleteReview = async (reviewId) => {
  const response = await api.delete(`/reviews/${reviewId}`)
  return response.data
}

// Like a review
export const likeReview = async (reviewId) => {
  try {
    // Short-circuit if disabled via env or cached flag
    if (!ENABLE_REVIEW_REACTIONS || isReactionsDisabled()) {
      return { ok: true, simulated: true }
    }
    const response = await api.post(`/reviews/${reviewId}/like`)
    return response.data
  } catch (error) {
    // If Not Found, simulate success to avoid noise and UI break
    if (error?.response?.status === 404) {
      disableReactions()
      return { ok: true, simulated: true }
    }
    // For other errors, rethrow without logging here (caller decides)
    throw error
  }
}

// Dislike a review
export const dislikeReview = async (reviewId) => {
  try {
    if (!ENABLE_REVIEW_REACTIONS || isReactionsDisabled()) {
      return { ok: true, simulated: true }
    }
    const response = await api.post(`/reviews/${reviewId}/dislike`)
    return response.data
  } catch (error) {
    if (error?.response?.status === 404) {
      disableReactions()
      return { ok: true, simulated: true }
    }
    throw error
  }
}

// Get course details with reviews (alternative method)
export const getCourseWithReviews = async (courseId) => {
  const response = await api.get(`/courses/${courseId}`)
  return response.data.data
}