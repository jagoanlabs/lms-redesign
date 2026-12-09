// src/utils/api/courses/CoursebyMentorApi.js
// API untuk mengambil semua course berdasarkan nama mentor di field `created_by`

import axios from 'axios'
import { API_BASE_URL, getHeaders } from '../config'
import { attachAuthRefresh } from '../config/tokenRefresh'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: getHeaders(),
  timeout: 10000,
})

// Header di atas dibaca sekali saat modul dimuat; attachAuthRefresh mengganti token lama/kedaluwarsa
attachAuthRefresh(api)

/**
 * Ambil SEMUA course milik mentor yang sedang login (role mentor) via endpoint /courses-mentor
 * - Mengagregasi beberapa halaman (page=1..maxPages)
 */
export async function getCoursesForCurrentMentor(maxPages = 5) {
  try {
    const collected = []
    const seen = new Set()
    for (let page = 1; page <= maxPages; page += 1) {
      const ts = Date.now()
      const res = await api.get(`/courses-mentor?page=${page}&_t=${ts}`)
      const body = res?.data
      const list = body?.data ?? body
      if (!Array.isArray(list) || list.length === 0) break
      list.forEach((c) => {
        const key = String(c?.id ?? `${page}-${Math.random()}`)
        if (!seen.has(key)) {
          seen.add(key)
          collected.push(c)
        }
      })
      if (list.length < 10) break // asumsi page size <= 10
    }
    return collected
  } catch {
    return []
  }
}

/**
 * Ambil kursus publik berdasarkan nama created_by dari endpoint umum /courses
 * Digunakan saat sedang melihat profil mentor lain (bukan yang login),
 * karena /courses-mentor biasanya TERTUJU pada mentor yang sedang login saja.
 */
export async function getPublicCoursesByMentorName(mentorName, altNames = [], maxPages = 5) {
  if (!mentorName || !mentorName.trim()) return []
  const normalize = (s) => String(s || '').trim().toLowerCase()
  const nameSet = new Set([normalize(mentorName), ...altNames.map(normalize)])
  try {
    const collected = []
    const seen = new Set()
    for (let page = 1; page <= maxPages; page += 1) {
      const ts = Date.now()
      const res = await api.get(`/courses?page=${page}&_t=${ts}`)
      const body = res?.data
      const list = body?.data ?? body
      if (!Array.isArray(list) || list.length === 0) break
      list.forEach((c) => {
        const candidates = [
          c?.created_by,
          c?.mentor?.name,
          c?.instructor_name,
          c?.author_name,
          c?.created_by_name,
        ].filter(Boolean).map(normalize)
        if (candidates.some((n) => nameSet.has(n))) {
          const key = String(c?.id ?? `${page}-${Math.random()}`)
          if (!seen.has(key)) {
            seen.add(key)
            collected.push(c)
          }
        }
      })
      if (list.length < 10) break
    }
    return collected
  } catch {
    return []
  }
}

/**
 * Ambil semua course milik mentor tertentu berdasarkan mentorId (bukan nama).
 * - Mencoba beberapa query param umum: mentor_id, instructor_id
 * - Post-filter dengan kandidat field owner yang spesifik mentor.
 */
export async function getCoursesByMentorId(mentorId, maxPages = 5) {
  if (!mentorId) return []
  const idStr = String(mentorId)
  const filterByOwnerId = (list) =>
    (Array.isArray(list) ? list : []).filter((c) => {
      const candidates = [
        c.mentor_id,
        c.instructor_id,
        c.mentor?.id,
        c.mentor?.user_id,
        c.mentor?.user?.id,
      ]
      return candidates.some((v) => v != null && String(v) === idStr)
    })

  const params = [
    `mentor_id=${encodeURIComponent(idStr)}`,
    `instructor_id=${encodeURIComponent(idStr)}`,
  ]

  // Coba query yang disediakan backend lebih dulu
  for (const q of params) {
    try {
      const collected = []
      const seen = new Set()
      for (let page = 1; page <= maxPages; page += 1) {
        const ts = Date.now()
        const res = await api.get(`/courses?${q}&page=${page}&_t=${ts}`)
        const body = res?.data
        const list = body?.data ?? body
        if (!Array.isArray(list) || list.length === 0) break
        const filtered = filterByOwnerId(list)
        filtered.forEach((c) => {
          const key = String(c?.id ?? `${page}-${Math.random()}`)
          if (!seen.has(key)) {
            seen.add(key)
            collected.push(c)
          }
        })
        if (filtered.length < 10) break
      }
      if (collected.length > 0) return collected
    } catch {
      // ignore and continue to next query
    }
  }

  // Fallback: ambil dari /courses-mentor (current mentor) lalu filter id, atau /courses semua page jika perlu
  try {
    const list = await getCoursesForCurrentMentor(maxPages)
    const filtered = filterByOwnerId(list)
    if (filtered.length > 0) return filtered
  } catch {
    // ignore and continue to last fallback
  }

  // Fallback terakhir: ambil semua /courses multi-page lalu filter
  try {
    const collected = []
    const seen = new Set()
    for (let page = 1; page <= maxPages; page += 1) {
      const ts = Date.now()
      const res = await api.get(`/courses?page=${page}&_t=${ts}`)
      const body = res?.data
      const list = body?.data ?? body
      if (!Array.isArray(list) || list.length === 0) break
      const filtered = filterByOwnerId(list)
      filtered.forEach((c) => {
        const key = String(c?.id ?? `${page}-${Math.random()}`)
        if (!seen.has(key)) {
          seen.add(key)
          collected.push(c)
        }
      })
      if (filtered.length < 10) break
    }
    return collected
  } catch {
    return []
  }
}

/**
 * Buat course baru oleh mentor yang sedang login.
 * Catatan: backend biasanya otomatis mengisi owner/creator berdasarkan token.
 */
export async function createCourseByMentor(payload) {
  try {
    const res = await api.post('/courses', payload)
    return res?.data
  } catch (err) {
    // propagasi detail error bila tersedia
    throw err?.response?.data || err
  }
}

/**
 * Ambil semua course yang dibuat oleh mentor berdasarkan nama (field `created_by`)
 * - Prioritas: gunakan query created_by jika backend mendukung
 * - Fallback: ambil semua dari /courses-mentor lalu filter di FE
 *
 * @param {string} mentorName - nama mentor persis seperti di field created_by
 * @returns {Promise<Array>} array course
 */
export async function getCoursesByMentorName(mentorName, altNames = []) {
  if (!mentorName || !mentorName.trim()) return []

  const normalize = (s) => String(s || '').trim().toLowerCase()
  const nameSet = new Set([normalize(mentorName), ...altNames.map(normalize)])

  // 1) Coba endpoint dengan query param di role mentor
  try {
    const ts = Date.now()
    const res = await api.get(`/courses-mentor?created_by=${encodeURIComponent(mentorName)}&_t=${ts}`)
    const body = res?.data
    const list = body?.data ?? body
    if (Array.isArray(list)) {
      // Filter ketat berdasarkan nama pada beberapa field
      return list.filter((c) => {
        const candidates = [
          c?.created_by,
          c?.mentor?.name,
          c?.instructor_name,
          c?.author_name,
          c?.created_by_name,
        ].filter(Boolean).map(normalize)
        return candidates.some((n) => nameSet.has(n))
      })
    }
  } catch {
    // lanjut ke fallback
  }

  // 2) Fallback: ambil semua dari /courses-mentor lalu filter di FE
  try {
    const resAll = await api.get(`/courses-mentor`)
    const bodyAll = resAll?.data
    const listAll = bodyAll?.data ?? bodyAll
    if (!Array.isArray(listAll)) return []
    return listAll.filter((c) => {
      const candidates = [
        c?.created_by,
        c?.mentor?.name,
        c?.instructor_name,
        c?.author_name,
        c?.created_by_name,
      ].filter(Boolean).map(normalize)
      return candidates.some((n) => nameSet.has(n))
    })
  } catch {
    return []
  }
}

/**
 * Optional helper untuk menormalkan struktur course agar konsisten dengan UI.
 */
export function normalizeCourseForMentor(course) {
  if (!course || typeof course !== 'object') return null
  return {
    id: course.id,
    title: course.title,
    description: course.description,
    created_by: course.created_by,
    language: course.language,
    level: course.level,
    price: course.price,
    original_price: course.original_price ?? 0,
    discount: course.discount ?? 0,
    thumbnail: course.thumbnail,
    category: course.category,
    sub_category: course.sub_category,
    total_enrollments: course.total_enrollments ?? 0,
    is_published: !!course.is_published,
    rating: typeof course.rating === 'number' ? course.rating : null,
    total_reviews: typeof course.total_reviews === 'number' ? course.total_reviews : null,
    duration: course.duration ?? null,
    requirements: Array.isArray(course.requirements) ? course.requirements : [],
    course_objectives: Array.isArray(course.course_objectives) ? course.course_objectives : [],
  }
}