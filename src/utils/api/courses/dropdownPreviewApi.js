// Standalone API for Dropdown & Preview data (chapters/sub-chapters)
// This module does NOT depend on StartCourseApi.js

import axios from 'axios'
import { API_BASE_URL, getHeaders } from '../config'
import { attachAuthRefresh } from '../config/tokenRefresh'
import getAssetUrl from '../../url/getAssetUrl'

// Local axios client with basic timeout
const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
})

// Refresh token otomatis; dipasang sebelum interceptor header di bawah
attachAuthRefresh(client)

// Ensure fresh auth headers on every request
client.interceptors.request.use((config) => {
  config.headers = {
    ...(config.headers || {}),
    ...getHeaders(),
  }
  return config
})

// Helper: build asset URL from content_file via centralized resolver
const toStorageUrl = (path) => (path ? getAssetUrl(path) : null)

// Helper: coerce backend boolean flags that may arrive as "0"/"1"/true/false strings
const coerceBooleanFlag = (value) => {
  if (value === true || value === false) return value
  if (typeof value === 'number') return value === 1
  if (typeof value === 'string') {
    const v = value.trim().toLowerCase()
    return v === '1' || v === 'true' || v === 'yes' || v === 'y'
  }
  return false
}

// Normalize and enrich sub-chapter to support preview
export const normalizeSubChapter = (sub, chapter, subIndex, chapterIndex) => {
  const title = sub?.title || ''
  const link = sub?.content_link || null
  const file = sub?.content_file || null
  const type = sub?.content_type || 'text'

  // Derive media URLs
  const isAudioByName = title.toLowerCase().includes('audio')
  const isSlideByName = title.toLowerCase().includes('slide')

  const audioExt = /\.(mp3|wav|ogg|aac|flac|m4a)$/i
  const videoSlideExt = /\.(pdf|ppt|pptx|mp4|avi|mov)$/i

  const audioUrl = (() => {
    if (
      type === 'audio' ||
      isAudioByName ||
      (file && audioExt.test(file)) ||
      (link && audioExt.test(link))
    ) {
      return link || toStorageUrl(file)
    }
    return null
  })()

  const videoUrl = (() => {
    if (
      type === 'video' ||
      type === 'slide' ||
      isSlideByName ||
      (link && (link.includes('youtube.com') || link.includes('drive.google.com'))) ||
      (file && videoSlideExt.test(file))
    ) {
      return link || toStorageUrl(file)
    }
    return null
  })()

  const result = {
    id: sub?.id,
    title,
    description: sub?.description || sub?.content_text || sub?.content || '',
    duration: sub?.duration || null,
    is_preview: coerceBooleanFlag(sub?.is_preview),
    order: sub?.order ?? subIndex,
    content_type: type,
    content_link: link,
    content_file: file,
    audioUrl,
    audio_url: audioUrl, // alias for backward compatibility
    videoUrl,
    video_url: videoUrl, // alias for backward compatibility
    chapter_id: chapter?.id,
    chapter_title: chapter?.title,
    chapter_index: chapterIndex,
    sub_index: subIndex,
  }
  
  // PERBAIKAN: Pastikan content_link di-restore dari localStorage jika ada
  if (typeof window !== 'undefined') {
    try {
      const localData = localStorage.getItem(`curriculum_content_${sub?.id}`)
      if (localData) {
        const parsedData = JSON.parse(localData)
        if (parsedData.content_link) {
          result.content_link = parsedData.content_link
          result.videoUrl = parsedData.content_link
          result.video_url = parsedData.content_link
        }
      }
    } catch {
      // Error parsing localStorage, ignore
    }
  }
  
  
  
  return result
}

// Normalize API response into sections with sub_chapters (for dropdown & preview)
export const normalizeCourseForDropdownPreview = (data) => {
  if (!data) return { sections: [] }

  // Accept both { message, data } and raw data shapes
  const payload = data?.data ?? data
  const chapters = payload?.chapters || payload?.data?.chapters || []

  const sections = chapters.map((chapter, chapterIndex) => {
    const subs = Array.isArray(chapter?.sub_chapters) ? chapter.sub_chapters : []
    const normalizedSubs = subs.map((sub, subIndex) =>
      normalizeSubChapter(sub, chapter, subIndex, chapterIndex),
    )
    return {
      id: chapter?.id,
      title: chapter?.title || `Chapter ${chapterIndex + 1}`,
      order: chapter?.order ?? chapterIndex,
      sub_chapters: normalizedSubs,
    }
  })

  return { sections }
}

// Public API: get dropdown & preview content by enrollment or course ID
// It will try the enrollments endpoint first, then fallback to direct course endpoint
export const getDropdownPreviewContent = async (enrollmentOrCourseId) => {
  // PERBAIKAN: Tambahkan cache busting untuk memastikan data fresh
  const timestamp = Date.now()
  
  
  // Prefer public course endpoint first to avoid 403 when unauthenticated
  let res
  try {
    res = await client.get(`/courses/${enrollmentOrCourseId}?t=${timestamp}`, {
      headers: {
        'Cache-Control': 'no-cache',
        'Pragma': 'no-cache'
      }
    })
  } catch (errCourse) {
    // If direct course access fails, try enrollments (requires auth)
    try {
      res = await client.get(`/courses/${enrollmentOrCourseId}/enrollments?t=${timestamp}`, {
        headers: {
          'Cache-Control': 'no-cache',
          'Pragma': 'no-cache'
        }
      })
    } catch {
      // Re-throw the original error with context
      throw errCourse
    }
  }

  if (res.status !== 200) {
    throw new Error(`HTTP ${res.status}: ${res.statusText}`)
  }

  

  const normalized = normalizeCourseForDropdownPreview(res.data)
  
  return normalized
}
