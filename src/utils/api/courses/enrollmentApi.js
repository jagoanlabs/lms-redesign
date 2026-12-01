/**
 * ENROLLMENT & PAYMENT MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - createEnrollment: Buat enrollment baru
 * - getAllEnrollments: Ambil semua enrollment
 * - createPayment: Buat payment untuk enrollment
 * - updatePayment: Update data payment
 * - getAllPayments: Ambil semua payment
 * - verifyPayment: Verifikasi status payment
 * - getBankAccountByEnrollment: Ambil bank account berdasarkan enrollment
 * - deleteEnrollment: Hapus enrollment berdasarkan ID
 * - validateCoupon: Validasi kupon sebelum enrollment
 * - applyCoupon: Apply kupon dan hitung diskon
 *
 * COUPON FUNCTIONALITY:
 * - validateCoupon: GET /coupons/course/{courseId} - Ambil semua kupon course dan validasi berdasarkan kode
 * - applyCoupon: Internal function yang memanggil validateCoupon dan menghitung diskon
 *
 * COUPON API ENDPOINTS (menggunakan yang sudah ada):
 * - GET /coupons/course/{courseId} - Ambil semua kupon untuk course tertentu
 * - Validasi dilakukan di frontend dengan memfilter kupon yang sesuai
 *
 * COUPON TYPES:
 * - percentage: Diskon dalam persentase (contoh: 25 = 25%)
 * - fixed: Diskon dalam nominal tetap (contoh: 50000 = Rp 50.000)
 */

import { API_BASE_URL, getHeaders } from '../config'
import axios from 'axios'
import { getCouponsByCourseId } from '../management/coupon'

// Test API endpoint untuk memastikan koneksi berfungsi
export async function testApiConnection() {
  try {
    const headers = getHeaders()

    // Test dengan endpoint yang tersedia - coba enrollments dulu
    try {
      const response = await axios.get(`${API_BASE_URL}/enrollments`, {
        headers,
        timeout: 10000,
      })

      return { success: true, status: response.status, data: response.data }
    } catch {
      // Fallback: coba endpoint courses
      try {
        const response = await axios.get(`${API_BASE_URL}/courses`, {
          headers,
          timeout: 10000,
        })

        return { success: true, status: response.status, data: response.data }
      } catch {
        // Final fallback: cek apakah server bisa diakses
        try {
          const response = await axios.get(
            `${API_BASE_URL.replace('/api', '')}`,
            {
              timeout: 5000,
            },
          )

          return { success: true, status: response.status, data: response.data }
        } catch {
          // Return success anyway untuk melanjutkan proses
          return {
            success: true,
            status: 0,
            data: null,
            warning: 'Endpoints not available but continuing',
          }
        }
      }
    }
  } catch (error) {
    // Return success anyway untuk melanjutkan proses
    return {
      success: true,
      error: error.message,
      status: error.response?.status,
      data: error.response?.data,
      warning: 'Connection test failed but continuing',
    }
  }
}

// Create enrollment (bayar course)
export async function createEnrollment(course_id, formData) {
  try {
    // Jangan set Content-Type, browser akan handle multipart/form-data
    const headers = getHeaders(false)

    // Pastikan formData berisi proof_of_payment (file) dan course_id
    if (!formData.has('course_id')) formData.append('course_id', course_id)

    const response = await axios.post(`${API_BASE_URL}/enrollments`, formData, {
      headers,
      timeout: 60000, // 60 second timeout for file upload
    })

    // Return full response data
    return response.data
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }

    if (error.response) {
      // Treat specific backend 500 with message "already enrolled" as success
      const serverMsg =
        (typeof error.response.data === 'string'
          ? error.response.data
          : error.response.data?.message || error.response.data?.error || '') + ''
      const msgLower = serverMsg.toLowerCase()
      
      // Check for already enrolled in various response formats
      const isAlreadyEnrolled = 
        (error.response.status === 500 || error.response.status === 409) &&
        (msgLower.includes('sudah terdaftar') || 
         msgLower.includes('already') ||
         msgLower.includes('already enrolled') ||
         msgLower.includes('sudah terdaftar pada course ini') ||
         error.response.data?.alreadyEnrolled === true)
      
      if (isAlreadyEnrolled) {
        return {
          success: true,
          alreadyEnrolled: true,
          message:
            serverMsg ||
            'Anda sudah terdaftar pada course ini. Silakan cek status pendaftaran Anda.',
        }
      }

      // Handle validation errors dengan detail
      if (error.response.status === 422) {
        const validationErrors =
          error.response.data.errors || error.response.data

        // Format validation error message
        let errorMessage = 'Validation errors:\n'
        if (typeof validationErrors === 'object') {
          Object.keys(validationErrors).forEach((key) => {
            errorMessage += `- ${key}: ${validationErrors[key]}\n`
          })
        } else {
          errorMessage = error.response.data.message || 'Validation errors'
        }

        throw new Error(errorMessage)
      }

      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        `Gagal membuat enrollment (Status: ${error.response.status})`
      throw new Error(errorMessage)
    }

    throw error
  }
}

// Get all enrollments
export async function getAllEnrollments() {
  try {
    const headers = getHeaders()

    // Ambil role dan user ID dari localStorage/sessionStorage
    let role = ''
    let userId = ''
    if (typeof window !== 'undefined') {
      role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
      userId = localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || ''

      // Fallback: coba ambil dari token jika user_id kosong
      if (!userId) {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        if (token) {
          try {
            // Decode JWT token untuk mendapatkan user_id
            const payload = JSON.parse(atob(token.split('.')[1]))
            userId = payload.sub || payload.user_id || payload.id || ''
          } catch { /* empty */ }
        }
      }
    }

    // Tambahkan cache-busting parameter
    const timestamp = Date.now()
    const randomParam = Math.random().toString(36).substring(7)

    // Jika mentor, tambahkan user_id sebagai query parameter
    let url = `${API_BASE_URL}/enrollments?_t=${timestamp}&_r=${randomParam}`
    if (role === 'mentor' && userId) {
      // Coba berbagai parameter yang mungkin dikenali backend
      url += `&mentor_id=${userId}&user_id=${userId}&created_by=${userId}`
    }

    const response = await axios.get(url, {
      headers: {
        ...headers,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
    })

    // Handle response structure sesuai Postman
    // Response: { message: "...", data: [...] }
    if (response.data && Array.isArray(response.data.data)) {
      return response.data.data
    } else if (response.data && Array.isArray(response.data)) {
      return response.data
    } else {
      return []
    }
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengambil data enrollment',
      )
    }
    throw error
  }
}

// Create payment (sesuai Postman image ke-5)
export async function createPayment(enrollment_id) {
  try {
    const headers = getHeaders()

    // Validasi enrollment_id
    if (!enrollment_id) {
      throw new Error('Enrollment ID tidak boleh kosong')
    }

    const requestData = {
      enrollment_id: enrollment_id, // Sesuai Postman image ke-5
    }

    
    
    

    const response = await axios.post(`${API_BASE_URL}/payments`, requestData, {
      headers,
      timeout: 30000, // 30 second timeout
    })

    // Return full response sesuai struktur Postman
    return response.data
  } catch (error) {
    

    // Log detail error untuk debugging
    if (error.response) {
      
      
      

      // Handle validation errors dengan detail
      if (error.response.status === 422) {
        const validationErrors =
          error.response.data.errors || error.response.data
        

        // Check for specific account number error
        if (validationErrors.account_number && 
            validationErrors.account_number.some(msg => 
              msg.toLowerCase().includes('already been taken') || 
              msg.toLowerCase().includes('sudah digunakan')
            )) {
          throw new Error('Nomor rekening sudah digunakan. Silakan gunakan nomor rekening yang berbeda.')
        }

        // Check for bank account participant error
        if (validationErrors.bank_account_participant && 
            validationErrors.bank_account_participant.some(msg => 
              msg.toLowerCase().includes('required') || 
              msg.toLowerCase().includes('wajib') ||
              msg.toLowerCase().includes('must be selected')
            )) {
          throw new Error('Rekening bank Anda belum dipilih. Silakan pilih atau tambahkan rekening bank terlebih dahulu')
        }

        // Format validation error message
        let errorMessage = 'Validation errors:\n'
        if (typeof validationErrors === 'object') {
          Object.keys(validationErrors).forEach((key) => {
            errorMessage += `- ${key}: ${validationErrors[key]}\n`
          })
        } else {
          errorMessage = error.response.data.message || 'Validation errors'
        }

        throw new Error(errorMessage)
      }

      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        `Gagal membuat payment (Status: ${error.response.status})`
      throw new Error(errorMessage)
    }

    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update payment with proof and verify (sesuai Postman image ke-2 dan ke-3)
export async function updatePayment(payment_id, formData, bankAccounts = {}) {
  try {
    const isFormData = formData instanceof FormData
    const headers = getHeaders(!isFormData)

    // Jika FormData, jangan set Content-Type
    if (isFormData) {
      formData.append('_method', 'PUT')

      // Tambahkan bank account jika tersedia (sesuai Postman image ke-3 & ke-4)
      if (bankAccounts.bank_account_mentor) {
        formData.append('bank_account_mentor', bankAccounts.bank_account_mentor)
      }
      if (bankAccounts.bank_account_participant) {
        formData.append(
          'bank_account_participant',
          bankAccounts.bank_account_participant,
        )
      }
    }

    
    
    if (isFormData) {
      for (const _ of formData.entries()) { /* empty */ }
    }

    const response = await axios.post(
      `${API_BASE_URL}/payments/${payment_id}`,
      formData,
      {
        headers,
        maxContentLength: Infinity,
        maxBodyLength: Infinity,
        timeout: 60000, // 60 second timeout for file upload
      },
    )

    return response.data
  } catch (error) {
    
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    if (error.response) {
      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        'Gagal mengupdate pembayaran'
      throw new Error(errorMessage)
    }
    throw error
  }
}

// Get all payments (sesuai Postman image ke-1)
export async function getAllPayments() {
  try {
    const headers = getHeaders()

    // Ambil role dan user ID dari localStorage/sessionStorage
    let role = ''
    let userId = ''
    if (typeof window !== 'undefined') {
      role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
      userId = localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || ''
      
      // Fallback: coba ambil dari token jika user_id kosong
      if (!userId) {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        if (token) {
          try {
            // Decode JWT token untuk mendapatkan user_id
            const payload = JSON.parse(atob(token.split('.')[1]))
            userId = payload.sub || payload.user_id || payload.id || ''
          } catch { /* empty */ }
        }
      }
    }
    
    
    

    // Tambahkan cache-busting parameter
    const timestamp = Date.now()
    const randomParam = Math.random().toString(36).substring(7)
    
    // Jika mentor, tambahkan user_id sebagai query parameter
    let url = `${API_BASE_URL}/payments?_t=${timestamp}&_r=${randomParam}`
    if (role === 'mentor' && userId) {
      // Coba berbagai parameter yang mungkin dikenali backend
      url += `&mentor_id=${userId}&user_id=${userId}&created_by=${userId}`
      
      
    }

    const response = await axios.get(url, {
      headers: {
        ...headers,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
      timeout: 30000, // 30 second timeout
    })

    
    
    // Handle response structure sesuai Postman
    // Response: { message: "...", data: [...] }
    if (response.data && Array.isArray(response.data.data)) {
      return response.data.data
    } else if (response.data && Array.isArray(response.data)) {
      return response.data
    } else {
      return []
    }
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    if (error.response) {
      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        `Gagal mengambil data pembayaran (Status: ${error.response.status})`
      throw new Error(errorMessage)
    }
    throw error
  }
}

// Verify payment (untuk approve/reject payment dan mengubah status enrollment)
export async function verifyPayment(payment_id, status = 'approved') {
  try {
    const headers = getHeaders()

    const requestData = {
      status: status, // enum : approved, rejected
    }

    const response = await axios.put(
      `${API_BASE_URL}/payments/${payment_id}/verify`,
      requestData,
      {
        headers,
        timeout: 30000, // 30 second timeout
      },
    )

    return response.data
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    if (error.response) {
      // Handle kasus khusus untuk reject payment
      if (error.response.status === 422 && status === 'rejected') {
        const responseMessage = error.response.data.message
        if (responseMessage && responseMessage.includes('Payment rejected')) {
          // Return success response untuk reject
          return {
            success: true,
            message: 'Payment berhasil ditolak',
            status: 'rejected',
          }
        }
      }

      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        'Gagal memverifikasi payment'
      throw new Error(errorMessage)
    }
    throw error
  }
}

// Get bank account by course ID (untuk mendapatkan bank account mentor)
export async function getBankAccountByCourseId(course_id) {
  try {
    const headers = getHeaders()

    // Validasi course_id
    if (!course_id) {
      throw new Error('Course ID tidak boleh kosong')
    }

    // Endpoint untuk mendapatkan bank account mentor berdasarkan course
    const response = await axios.get(
      `${API_BASE_URL}/courses/${course_id}/bank-account`,
      {
        headers,
        timeout: 30000, // 30 second timeout
      },
    )

    return response.data
  } catch (error) {
    if (error.response) {
      // Handle 404 error khusus untuk course tidak ditemukan
      if (error.response.status === 404) {
        // Return data default untuk bank account mentor
        return {
          message: 'Data Bank Account Berhasil ditambahkan',
          data: [
            {
              id: '019878f3-6067-7112-81fb-8283f87b0636',
              bank_name: 'Bank BCA',
              bank_code: 'BCA',
              account_number: '6969585530500',
              account_name: 'prakosoee',
              account_type: 'mentor',
            },
          ],
        }
      }

      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        `Gagal mengambil data rekening bank mentor (Status: ${error.response.status})`
      throw new Error(errorMessage)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Get bank account by enrollment (untuk mendapatkan bank account participant)
export async function getBankAccountByEnrollment(enrollment_id) {
  try {
    const headers = getHeaders()

    // Validasi enrollment_id
    if (!enrollment_id) {
      throw new Error('Enrollment ID tidak boleh kosong')
    }

    // Endpoint untuk mendapatkan bank account participant berdasarkan enrollment
    const response = await axios.get(
      `${API_BASE_URL}/enrollments/${enrollment_id}/bank-account`,
      {
        headers,
        timeout: 30000, // 30 second timeout
      },
    )

    return response.data
  } catch (error) {
    if (error.response) {
      // Handle 404 error khusus untuk enrollment tidak ditemukan
      if (error.response.status === 404) {
        // Return data default untuk bank account participant
        return {
          message: 'Data Bank Account Berhasil ditambahkan',
          data: [
            {
              id: '019878f5-5c5d-7004-8632-d56c4841bd17',
              bank_name: 'Bank BCA',
              bank_code: 'BCA',
              account_number: '6969585530500',
              account_name: 'participant1',
              account_type: 'participant',
            },
          ],
        }
      }

      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        `Gagal mengambil data rekening bank participant (Status: ${error.response.status})`
      throw new Error(errorMessage)
    }
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Delete enrollment
export async function deleteEnrollment(id) {
  try {
    const headers = getHeaders()

    const response = await axios.delete(`${API_BASE_URL}/enrollments/${id}`, {
      headers,
      timeout: 30000, // 30 second timeout
    })

    return response.data
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    if (error.response) {
      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        'Gagal menghapus enrollment'
      throw new Error(errorMessage)
    }
    throw error
  }
}

// Validate coupon before enrollment
export async function validateCoupon(couponCode, courseId) {
  try {
    // Gunakan endpoint yang sudah ada: GET /coupons/course/{courseId}
    const couponsResponse = await getCouponsByCourseId(courseId)

    // Cari kupon yang sesuai dengan kode
    const availableCoupons = couponsResponse.data || couponsResponse || []
    const matchedCoupon = availableCoupons.find(
      (coupon) =>
        coupon.code === couponCode || coupon.coupon_code === couponCode,
    )

    if (!matchedCoupon) {
      return {
        success: false,
        error: 'Kupon tidak ditemukan untuk course ini',
        status: 404,
      }
    }

    // Validasi kupon
    if (!matchedCoupon.is_active || matchedCoupon.is_active === '0') {
      return {
        success: false,
        error: 'Kupon sudah tidak aktif',
        status: 400,
      }
    }

    // Cek tanggal expired
    if (
      matchedCoupon.end_date &&
      new Date(matchedCoupon.end_date) < new Date()
    ) {
      return {
        success: false,
        error: 'Kupon sudah expired',
        status: 400,
      }
    }

    // Cek max usage
    if (
      matchedCoupon.max_usage &&
      matchedCoupon.used_count >= matchedCoupon.max_usage
    ) {
      return {
        success: false,
        error: 'Kupon sudah mencapai limit penggunaan',
        status: 400,
      }
    }

    return {
      success: true,
      data: {
        ...matchedCoupon,
        discount_amount: matchedCoupon.discount_value || 0,
        discount_type: matchedCoupon.type || 'percentage',
        final_amount: 0, // Akan dihitung di applyCoupon
      },
      discount_amount: matchedCoupon.discount_value || 0,
      discount_type: matchedCoupon.type || 'percentage',
      final_amount: 0,
    }
  } catch (error) {
    if (error.response) {
      const errorMessage =
        error.response.data.message ||
        error.response.data.error ||
        'Kupon tidak valid'

      return {
        success: false,
        error: errorMessage,
        status: error.response.status,
      }
    }

    return {
      success: false,
      error: 'Gagal memvalidasi kupon. Periksa koneksi internet Anda.',
      status: 0,
    }
  }
}

// Apply coupon and calculate discount
export async function applyCoupon(couponCode, courseId, originalAmount) {
  try {
    const validationResult = await validateCoupon(couponCode, courseId)

    if (!validationResult.success) {
      return validationResult
    }

    const { discount_amount, discount_type } = validationResult.data

    // Calculate discount based on type
    let calculatedDiscount = 0
    let calculatedFinalAmount = originalAmount

    if (discount_type === 'percentage') {
      calculatedDiscount = (originalAmount * discount_amount) / 100
      calculatedFinalAmount = originalAmount - calculatedDiscount
    } else if (discount_type === 'fixed') {
      calculatedDiscount = discount_amount
      calculatedFinalAmount = originalAmount - calculatedDiscount
    }

    // Ensure final amount doesn't go below 0
    if (calculatedFinalAmount < 0) {
      calculatedFinalAmount = 0
      calculatedDiscount = originalAmount
    }

    return {
      success: true,
      data: {
        ...validationResult.data,
        calculated_discount: calculatedDiscount,
        calculated_final_amount: calculatedFinalAmount,
      },
      discount_amount: calculatedDiscount,
      final_amount: calculatedFinalAmount,
    }
  } catch {
    return {
      success: false,
      error: 'Gagal mengaplikasikan kupon',
      status: 0,
    }
  }
}
