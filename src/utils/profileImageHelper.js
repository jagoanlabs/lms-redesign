/**
 * Profile Image Helper
 * Utility functions untuk menangani URL foto profil dengan konsisten
 */

import { BASE_URL } from './api/config/baseApi'

/**
 * Convert path to full storage URL dengan cache busting
 * @param {string} path - Path foto profil
 * @returns {string} Full URL dengan cache busting
 */
export const toStorageUrl = (path) => {
  if (!path) {
    return ''
  }
  if (typeof path !== 'string') {
    return ''
  }
  
  if (path.startsWith('http')) {
    // Add cache busting parameter to force refresh
    const cacheBuster = `?t=${Date.now()}`
    const result = path.includes('?') 
      ? `${path}&t=${Date.now()}`
      : `${path}${cacheBuster}`
    return result
  }
  
  const result = `${BASE_URL}/storage/${path.replace(/^\//, '')}?t=${Date.now()}`
  return result
}

/**
 * Resolve profile image URL dari berbagai format data
 * @param {Object|null|undefined} data - Data user/profile
 * @returns {string} URL foto profil atau empty string
 */
export const resolveProfileImage = (data) => {
  if (!data) {
    return ''
  }
  
  let picUrl = ''
  
  // Handle array format (from API response)
  if (data?.profile && Array.isArray(data.profile) && data.profile.length > 0) {
    const profileImage = data.profile.find((item) => item.type === 'profile')
    if (profileImage?.path) {
      picUrl = toStorageUrl(profileImage.path)
    }
  } 
  // Handle string format (direct URL or path)
  else if (data?.profile && typeof data.profile === 'string') {
    picUrl = toStorageUrl(data.profile)
  } 
  // Handle object format with path property
  else if (data?.profile && typeof data.profile === 'object' && data.profile.path) {
    picUrl = toStorageUrl(data.profile.path)
  } 
  // Handle alternative field names
  else if (data?.profile_photo) {
    picUrl = toStorageUrl(data.profile_photo)
  } else if (data?.photo) {
    picUrl = toStorageUrl(data.photo)
  } else if (data?.avatar) {
    picUrl = toStorageUrl(data.avatar)
  } else if (data?.image) {
    picUrl = toStorageUrl(data.image)
  }
  
  return picUrl
}

/**
 * Get profile image URL from localStorage dengan fallback ke API
 * @param {Function} getMeApi - Function untuk ambil data dari API
 * @returns {Promise<string>} URL foto profil
 */
export const getProfileImageUrl = async (getMeApi) => {
  // Coba dari localStorage dulu (prioritas utama)
  try {
    const stored = localStorage.getItem('user')
    if (stored) {
      const obj = JSON.parse(stored)
      const url = resolveProfileImage(obj)
      if (url) {
        return url
      }
    }
  } catch {
    // ignore localStorage error
  }

  // Fallback: ambil dari API
  try {
    const res = await getMeApi()
    const data = res?.data || res
    return resolveProfileImage(data)
  } catch {
    return ''
  }
}
