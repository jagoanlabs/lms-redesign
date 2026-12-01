import axios from 'axios'
import { API_BASE_URL, getHeaders } from '../config'

// Ambil semua pembayaran (Get All Payment) sesuai Postman
export const getAllPendaftaran = async () => {
  try {
    const headers = getHeaders()

    // Ambil role & userId untuk kemungkinan filter mentor
    let role = ''
    let userId = ''
    if (typeof window !== 'undefined') {
      role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
      userId = localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || ''
    }

    const timestamp = Date.now()
    const randomParam = Math.random().toString(36).substring(7)

    let url = `${API_BASE_URL}/payments?_t=${timestamp}&_r=${randomParam}`
    if (role === 'mentor' && userId) {
      url += `&mentor_id=${userId}&user_id=${userId}&created_by=${userId}`
    }

    const response = await axios.get(url, {
      headers: {
        ...headers,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        Pragma: 'no-cache',
        Expires: '0',
      },
      timeout: 30000,
    })

    // Struktur respons: { message, data: [] }
    if (response.data && Array.isArray(response.data.data)) return response.data.data
    if (response.data && Array.isArray(response.data)) return response.data
    return []
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.')
    }
    if (error.response) {
      const msg =
        error.response.data?.message ||
        error.response.data?.error ||
        `Gagal mengambil data pembayaran (Status: ${error.response.status})`
      throw new Error(msg)
    }
    throw error
  }
}


