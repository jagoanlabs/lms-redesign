import api from '../config/api'

/**
 * Mengambil daftar semua transaksi pembayaran
 * @returns {Promise<Object>} Response dari API
 */
export const viewTransaksi = async () => {
  const response = await api.get('/payments')
  return response.data
}
