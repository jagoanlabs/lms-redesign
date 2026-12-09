/**
 * NOTIFICATION MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllNotifications: Ambil semua notifikasi pengguna yang login
 * - markNotificationAsRead: Mark notifikasi sebagai sudah dibaca
 * - deleteNotification: Hapus notifikasi tunggal
 * - markAllNotificationsAsRead: Mark semua notifikasi sebagai sudah dibaca
 * - clearAllNotifications: Hapus semua notifikasi
 */

// API untuk Notification - Payment Course Notifications
import api from '../config/api'
import { cachedRequest, userCacheKey } from '../config/requestCache'

// TTL pendek: cukup untuk menggabungkan komponen yang memuat bersamaan (header + halaman),
// tetap lebih pendek dari interval polling 30 detik di DashboardHeader.
const NOTIFICATIONS_CACHE_TTL = 2 * 1000

/**
 * Ambil semua notifikasi milik pengguna yang login, terbaru lebih dulu.
 *
 * Error diteruskan ke pemanggil (TanStack Query sudah mencoba ulang sekali). Sebelumnya
 * error diubah menjadi daftar kosong, sehingga gagal memuat tampil sebagai
 * "Tidak ada notifikasi".
 */
export async function getAllNotifications() {
  const resJson = await cachedRequest(
    userCacheKey('/notifications'),
    () => api.get('/notifications').then((res) => res.data),
    NOTIFICATIONS_CACHE_TTL,
  )

  // Backend: { message, data: [...] }
  const notifications = Array.isArray(resJson?.data)
    ? resJson.data
    : Array.isArray(resJson)
      ? resJson
      : Array.isArray(resJson?.notifications)
        ? resJson.notifications
        : []

  return notifications
    .map((notification) => ({
      id: notification.id,
      type: notification.type,
      data: notification.data,
      read_at: notification.read_at,
      created_at: notification.created_at,
      notifiable_type: notification.notifiable_type,
      notifiable_id: notification.notifiable_id,
    }))
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

// Mark notification as read
export async function markNotificationAsRead(notificationId) {
  try {
    // Sesuai Postman: {{Base_url}}/api/notifications/{id}/mark-as-read
    const response = await api.post(`/notifications/${notificationId}/mark-as-read`)

    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to mark notification as read',
      )
    }
    throw new Error('Network error')
  }
}

// Delete single notification
export async function deleteNotification(notificationId) {
  try {
    // Sesuai Postman: {{Base_url}}/api/notifications/{id}
    const response = await api.delete(`/notifications/${notificationId}`)

    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to delete notification',
      )
    }
    throw new Error('Network error')
  }
}

// Mark all notifications as read
export async function markAllNotificationsAsRead() {
  try {
    // Sesuai Postman: {{Base_url}}/api/notifications/mark-all-as-read
    const response = await api.post('/notifications/mark-all-as-read')

    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to mark all notifications as read',
      )
    }
    throw new Error('Network error')
  }
}

// Clear all notifications
export async function clearAllNotifications() {
  try {
    // Sesuai Postman: {{Base_url}}/api/notifications
    const response = await api.delete('/notifications')

    return response.data
  } catch (error) {
    if (error.response) {
      throw new Error(
        error.response.data.message || 'Failed to clear all notifications',
      )
    }
    throw new Error('Network error')
  }
}