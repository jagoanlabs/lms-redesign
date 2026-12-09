/**
 * NOTIFICATION MANAGEMENT API
 *
 * Fungsi yang tersedia:
 * - getAllNotifications: Ambil semua notifikasi (terutama payment)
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

// Ambil semua notifikasi (terutama payment notifications)
export async function getAllNotifications() {
  try {
    // Sesuai Postman: {{Base_url}}/api/notifications
    const resJson = await cachedRequest(
      userCacheKey('/notifications'),
      () => api.get('/notifications').then((res) => res.data),
      NOTIFICATIONS_CACHE_TTL,
    )

    // Handle berbagai format response
    let notifications = []
    if (resJson && resJson.data && Array.isArray(resJson.data)) {
      notifications = resJson.data
    } else if (Array.isArray(resJson)) {
      notifications = resJson
    } else if (
      resJson &&
      resJson.notifications &&
      Array.isArray(resJson.notifications)
    ) {
      notifications = resJson.notifications
    } else {
      return []
    }

    // Transform notification data to match frontend format
    const transformedNotifications = notifications.map((notification) => ({
      id: notification.id,
      title: notification.data?.message || 'Pembayaran Course',
      message:
        notification.data?.message ||
        'Student telah melakukan pembayaran course',
      read_at: notification.read_at,
      created_at: notification.created_at,
      data: notification.data,
      type: notification.type,
      notifiable_type: notification.notifiable_type,
      notifiable_id: notification.notifiable_id,
    }))

    // Sort notifications by created_at (newest first)
    return transformedNotifications.sort(
      (a, b) => new Date(b.created_at) - new Date(a.created_at),
    )
  } catch (error) {
    // Handle specific error types
    if (error.code === 'ERR_CONNECTION_CLOSED' || error.code === 'ERR_NETWORK') {
      // Retry after 3 seconds
      return new Promise((resolve) => {
        setTimeout(async () => {
          try {
            const retryResponse = await api.get('/notifications')
            const retryData = retryResponse.data
            let retryNotifications = []
            
            if (retryData && retryData.data && Array.isArray(retryData.data)) {
              retryNotifications = retryData.data
            } else if (Array.isArray(retryData)) {
              retryNotifications = retryData
            } else if (retryData && retryData.notifications && Array.isArray(retryData.notifications)) {
              retryNotifications = retryData.notifications
            }
            
            const transformed = retryNotifications.map((notification) => ({
              id: notification.id,
              title: notification.data?.message || 'Pembayaran Course',
              message: notification.data?.message || 'Student telah melakukan pembayaran course',
              read_at: notification.read_at,
              created_at: notification.created_at,
              data: notification.data,
              type: notification.type,
              notifiable_type: notification.notifiable_type,
              notifiable_id: notification.notifiable_id,
            }))
            
            resolve(transformed.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)))
          } catch {
            resolve([])
          }
        }, 3000)
      })
    }
    
    // Return empty array for other errors
    return []
  }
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