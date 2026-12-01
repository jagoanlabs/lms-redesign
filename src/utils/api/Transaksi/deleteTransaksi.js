import api from '../config/api'

/**
 * Menghapus transaksi pembayaran berdasarkan ID
 * @param {string} paymentId - ID transaksi pembayaran
 * @returns {Promise<Object>} Response dari API
 */
export const deleteTransaksi = async (paymentId) => {
  const response = await api.delete(`/payments/${paymentId}`)
  return response.data
}
