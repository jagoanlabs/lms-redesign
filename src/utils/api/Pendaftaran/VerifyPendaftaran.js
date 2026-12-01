import axios from 'axios'
import { API_BASE_URL, getHeaders } from '../config'

// Verifikasi pembayaran (approve/reject) sesuai Postman PUT /api/payments/{id}/verify
export const verifyPendaftaran = async (paymentId, status = 'approved') => {
  try {
    const headers = getHeaders()

    const payload = { status }
    const response = await axios.put(
      `${API_BASE_URL}/payments/${paymentId}/verify`,
      payload,
      { headers, timeout: 30000 },
    )

    return response.data
  } catch (error) {
    if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error('Tidak dapat terhubung ke server. Periksa koneksi internet Anda.')
    }
    if (error.response) {
      // Khusus reject, beberapa backend mengembalikan 422 namun sebenarnya sukses menolak
      if (error.response.status === 422 && status === 'rejected') {
        const message = error.response.data?.message || 'Payment berhasil ditolak'
        return { success: true, message, status: 'rejected' }
      }
      const msg =
        error.response.data?.message ||
        error.response.data?.error ||
        'Gagal memverifikasi pembayaran'
      throw new Error(msg)
    }
    throw error
  }
}


