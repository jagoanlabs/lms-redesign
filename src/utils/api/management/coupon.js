/**
 * COUPON MANAGEMENT API
 *
 * API ini digunakan untuk mengelola kupon/coupon dalam sistem LMS.
 *
 * Fungsi yang tersedia:
 * - getCouponsByCourseId: Mengambil semua kupon berdasarkan ID course
 * - createCoupon: Membuat kupon baru
 * - updateCoupon: Mengupdate data kupon yang sudah ada
 * - deleteCoupon: Menghapus kupon berdasarkan ID
 *
 * Digunakan untuk:
 * - Admin: Mengelola kupon untuk promosi course
 * - Mentor: Melihat kupon yang tersedia untuk course mereka
 * - Sistem: Validasi kupon saat enrollment
 */

import api from '../config/api'

// Get all coupons by course ID
export const getCouponsByCourseId = async (courseId) => {
      const response = await api.get(`/coupons/course/${courseId}`)
    return response.data
}

// Create new coupon
export const createCoupon = async (couponData) => {
  // Convert to form-data format as per Postman API
  const formData = new FormData()
  formData.append('course_id', couponData.course_id)
  formData.append('name', couponData.name)
  formData.append('description', couponData.description)
  formData.append('code', couponData.code)
  formData.append('type', couponData.type)
  formData.append('discount_value', couponData.discount_value)
  formData.append('start_date', couponData.start_date)
  formData.append('end_date', couponData.end_date)
  formData.append('max_usage', couponData.max_usage)
  formData.append('is_active', couponData.is_active)

  const response = await api.post('/coupons', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
  return response.data
}

// Update coupon
export const updateCoupon = async (couponId, couponData) => {
  // Convert to x-www-form-urlencoded format as per Postman API
  const params = new URLSearchParams()
  params.append('course_id', couponData.course_id)
  params.append('name', couponData.name)
  params.append('description', couponData.description)
  params.append('code', couponData.code)
  params.append('type', couponData.type)
  params.append('discount_value', couponData.discount_value)
  params.append('start_date', couponData.start_date)
  params.append('end_date', couponData.end_date)
  params.append('max_usage', couponData.max_usage)
  params.append('is_active', couponData.is_active)

  const response = await api.put(`/coupons/${couponId}`, params, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded'
    }
  })
  return response.data
}

// Delete coupon
export const deleteCoupon = async (couponId) => {
      const response = await api.delete(`/coupons/${couponId}`)
    return response.data
}

// Validate/Check coupon
export const validateCoupon = async (couponCode) => {
      const response = await api.post('/coupons/check', {
      code: couponCode
    })
    return response.data
}
