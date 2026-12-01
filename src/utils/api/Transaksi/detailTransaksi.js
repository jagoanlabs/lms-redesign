import api from '../config/api'

/**
 * Mengambil detail transaksi pembayaran berdasarkan ID
 * @param {string} paymentId - ID transaksi pembayaran
 * @returns {Promise<Object>} Response dari API
 */
export const detailTransaksi = async (paymentId) => {
  const response = await api.get(`/payments/${paymentId}`)
  return response.data
}
