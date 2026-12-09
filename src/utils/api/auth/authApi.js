/**
 * AUTHENTICATION & USER PROFILE API
 *
 * Fungsi yang tersedia:
 * - register: Register user baru (peserta/mentor)
 * - login: Login user dengan email dan password
 * - getMe: Ambil data user yang sedang login
 * - clearUserData: Clear semua data user dari storage
 * - updateProfileMentor: Update profile mentor dengan file upload
 * - getProfileMentor: Ambil profile mentor
 * - updateProfileParticipant: Update profile participant
 * - requestResetPassword: Request reset password (kirim token ke email)
 * - verifyOtp: Verifikasi OTP untuk reset password
 * - updatePasswordWithOtp: Update password dengan OTP
 */

// API untuk autentikasi dan user profile (register, login, getMe, updateProfileMentor, getProfileMentor)
import api from '../config/api'
import { cachedRequest, userCacheKey } from '../config/requestCache'
import { notifyAuthChanged } from './authEvents'

// Data /auth/me dipakai banyak komponen sekaligus (header, navbar, dashboard, profil).
// Disimpan 30 detik per token; dikosongkan otomatis saat login/logout/update profil.
const ME_CACHE_TTL = 30 * 1000
const fetchMe = () =>
  cachedRequest(userCacheKey('/auth/me'), () => api.get('/auth/me').then((res) => res.data), ME_CACHE_TTL)

// Utility function untuk clear data user
export const clearUserData = () => {
  // Clear localStorage (kecuali token yang akan disimpan ulang)
  localStorage.removeItem("name");
  localStorage.removeItem("email");
  localStorage.removeItem("role");
  localStorage.removeItem("mentor_id");
  
  // Clear sessionStorage (kecuali token yang akan disimpan ulang)
  sessionStorage.removeItem("name");
  sessionStorage.removeItem("email");
  sessionStorage.removeItem("role");
  sessionStorage.removeItem("mentor_id");

  // Dipanggil di setiap login: kosongkan cache data milik user sebelumnya
  notifyAuthChanged();
};

// Register user baru (peserta/mentor)
export async function register(data) {
  try {
    const response = await api.post(
      `/auth/register`,
      {
        name: data.name,
        email: data.email,
        password: data.password,
        password_confirmation: data.password_confirmation,
        role: data.role || 'participant',
      },
      {},
    )
    const resJson = response.data

    // Return full response untuk konsistensi dengan API response
    return resJson
  } catch (error) {
    if (
      error.response &&
      error.response.status === 422 &&
      error.response.data.errors
    ) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(error.response.data.message || 'Register failed')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Login user
export async function login(data) {
  try {
    const response = await api.post(
      `/auth/login`,
      {
        email: data.email,
        password: data.password,
      },
      {},
    )
    const resJson = response.data

    // Pastikan response memiliki struktur yang konsisten
    const result = {
      token: resJson.token || resJson.data?.token,
      role: resJson.role || resJson.data?.role,
      name: resJson.name || resJson.data?.name,
      email: resJson.email || resJson.data?.email,
      id: resJson.id || resJson.data?.id,
      data: resJson.data || resJson
    }

    return result
  } catch (error) {
    if (
      error.response &&
      error.response.status === 422 &&
      error.response.data.errors
    ) {
      const errorMessages = Object.values(error.response.data.errors)
        .flat()
        .join(', ')
      throw new Error(errorMessages)
    }
    if (error.response) {
      throw new Error(error.response.data.message || 'Login failed')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Ambil data user yang sedang login
export async function getMe() {
  try {
    const resJson = await fetchMe()

    // Pastikan response memiliki struktur yang konsisten
    const result = {
      name: resJson.name || resJson.data?.name,
      email: resJson.email || resJson.data?.email,
      role: resJson.role || resJson.data?.role,
      id: resJson.id || resJson.data?.id,
      data: resJson.data || resJson
    }

    return result
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengambil data user',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update profile mentor
export async function updateProfileMentor(data) {
  try {
    const formData = new FormData()

    // Handle file upload BEFORE other fields
    if (data.profile && data.profile instanceof File) {
      // Validate file
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']
      const maxSize = 2 * 1024 * 1024 // 2MB

      if (!allowedTypes.includes(data.profile.type)) {
        throw new Error('Tipe file tidak didukung. Gunakan JPG, JPEG, atau PNG.')
      }

      if (data.profile.size > maxSize) {
        throw new Error('Ukuran file terlalu besar. Maksimal 2MB.')
      }

      if (data.profile.size === 0) {
        throw new Error('File kosong atau rusak.')
      }

      // Add file to FormData - use proper File API
      formData.append('profile', data.profile, data.profile.name)
    }

    // Add other fields after file
    for (const key in data) {
      if (key === 'profile') continue // Already handled

      if (data[key] !== undefined && data[key] !== null) {
        if (Array.isArray(data[key])) {
          // Handle array fields: skill[], contributions[], achievements[]
          data[key].forEach((val) => {
            if (val && typeof val === 'string' && val.trim()) { 
              formData.append(`${key}[]`, val.trim())
            }
          })
        } else if (typeof data[key] === 'string' && data[key].trim()) {
          // Handle regular string fields
          formData.append(key, data[key].trim())
        } else if (typeof data[key] !== 'string' && key !== 'profile') {
          // Handle non-string fields
          formData.append(key, data[key])
        }
      }
    }

    // Send request using POST with _method: PUT for FormData (sesuai Postman yang berhasil)
    formData.append('_method', 'PUT')
    const response = await api.post(
      `/auth/update-profile`,
      formData,
      {
        timeout: 60000, // 60 detik timeout
        maxBodyLength: Infinity,
        maxContentLength: Infinity,
      },
    )

    const resJson = response.data
    return resJson

  } catch (error) {
    // Handle errors dengan lebih sederhana dan konsisten
    if (error.response) {
      const { status, data } = error.response

      if (status === 422 && data?.errors) {
        const errorMessages = Object.values(data.errors)
          .flat()
          .join(', ')
        throw new Error(`Data tidak valid: ${errorMessages}`)
      } else if (status === 500) {
        throw new Error(`Server error: ${data?.message || 'Internal server error'}`)
      } else if (status === 401) {
        throw new Error('Token tidak valid atau expired. Silakan login ulang.')
      } else if (status === 403) {
        throw new Error('Anda tidak memiliki izin untuk update profile.')
      } else if (status === 413) {
        throw new Error('File terlalu besar. Maksimal 2MB.')
      } else if (status === 415) {
        throw new Error('Tipe file tidak didukung. Gunakan JPG, JPEG, atau PNG.')
      } else {
        throw new Error(data?.message || `Error ${status}: Update profile gagal`)
      }
    } else if (error.request) {
      if (error.code === 'ECONNABORTED') {
        throw new Error('Request timeout. Silakan coba lagi.')
      } else if (error.message.includes('Network Error')) {
        throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.')
      } else {
        throw new Error(`Network error: ${error.message}`)
      }
    } else {
      throw new Error(`Error: ${error.message}`)
    }
  }
}

// Ambil profile mentor (opsional)
export async function getProfileMentor() {
  try {
    const resJson = await fetchMe()

    // Return full response untuk konsistensi dengan API response
    return resJson
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengambil data profile mentor',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update profile participant
export async function updateProfileParticipant(data, token) {
  try {
    // Cek apakah data adalah FormData atau perlu buat FormData baru
    let requestData = data
    let isFormData = data instanceof FormData
    
    // Jika ada file profile di data biasa, buat FormData
    if (!isFormData && data.profile instanceof File) {
      const formData = new FormData()
      
      // Add file first
      formData.append('profile', data.profile)
      
      // Add other fields
      for (const key in data) {
        if (key === 'profile') continue // Already handled
        
        if (data[key] !== undefined && data[key] !== null) {
          formData.append(key, data[key])
        }
      }
      
      requestData = formData
      isFormData = true
    }
    
    const config = {
      timeout: 45000, // 45 detik timeout
      maxBodyLength: Infinity,
      maxContentLength: Infinity,
    }

    // Jika FormData, jangan set Content-Type (akan otomatis set)
    if (!isFormData) {
      config.headers = { 'Content-Type': 'application/json' }
    }

    // Tambahkan token ke headers jika ada
    if (token) {
      config.headers = {
        ...config.headers,
        'Authorization': `Bearer ${token}`
      }
    }

    // Gunakan POST dengan _method: PUT untuk FormData (sesuai Postman yang berhasil)
    const url = `/auth/update-profile`
    
    let response
    if (isFormData) {
      // Untuk FormData, gunakan POST dengan _method: PUT (sesuai Postman)
      requestData.append('_method', 'PUT')
      response = await api.post(url, requestData, config)
    } else {
      // Untuk JSON data, gunakan PUT langsung
      response = await api.put(url, requestData, config)
    }
    const resJson = response.data

    // Return full response untuk konsistensi dengan API response
    return resJson
  } catch (error) {
    if (error.response) {
      const { status, data } = error.response

      if (status === 422 && data?.errors) {
        const errorMessages = Object.values(data.errors)
          .flat()
          .join(', ')
        throw new Error(`Data tidak valid: ${errorMessages}`)
      }
      
      throw new Error(data?.message || 'Update profile gagal')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Request reset password (kirim token ke email)
export async function requestResetPassword(email) {
  try {
    const response = await api.post(
      `/auth/reset-password`,
      { email },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Gagal mengirim token reset password',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Verifikasi OTP
export async function verifyOtp(email, otp) {
  try {
    const response = await api.post(
      `/auth/verify-otp`,
      { email, otp },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'OTP tidak valid atau kadaluarsa',
      )
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}

// Update password dengan OTP
export async function updatePasswordWithOtp(
  email,
  otp,
  password,
  password_confirmation,
) {
  try {
    const response = await api.post(
      `/auth/update-password-with-otp`,
      { email, otp, password, password_confirmation },
      { headers: { 'Content-Type': 'application/json' } },
    )
    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(error.response.data.message || 'Gagal update password')
    } else if (error.request) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    }
    throw error
  }
}