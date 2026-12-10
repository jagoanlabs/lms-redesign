import { useCallback, useEffect, useRef } from 'react'
import api from '../utils/api/config/api'
import { API_BASE_URL } from '../utils/api/config/baseApi'

/** Detak dikirim tiap 30 detik selama tab terlihat. Batas server: 300 detik per detak. */
export const HEARTBEAT_MS = 30_000
const MAX_SECONDS = 300

/**
 * Mencatat waktu belajar peserta per kursus dan per materi (sub-bab) untuk
 * "Database Kursus" admin. Waktu hanya dihitung saat tab terlihat; sisa waktu
 * dikirim saat pindah materi, tab disembunyikan, atau halaman ditutup.
 */
export function useLearningHeartbeat(courseId: string | undefined, subChapterId: string | undefined, enabled: boolean) {
  const startedAt = useRef<number | null>(null)
  const current = useRef<{ courseId?: string; subChapterId?: string }>({})

  const take = () => {
    if (startedAt.current === null) return 0
    const seconds = Math.min(MAX_SECONDS, Math.round((Date.now() - startedAt.current) / 1000))
    startedAt.current = document.visibilityState === 'visible' ? Date.now() : null
    return seconds
  }

  const send = useCallback((seconds: number, target: { courseId?: string; subChapterId?: string }, keepalive = false) => {
    if (!target.courseId || seconds < 1) return
    const body = { course_id: target.courseId, sub_chapter_id: target.subChapterId || null, seconds }
    if (keepalive) {
      // Saat halaman ditutup, axios bisa terputus; fetch keepalive tetap terkirim
      const token = localStorage.getItem('token') || sessionStorage.getItem('token') || ''
      fetch(`${API_BASE_URL}/participant/learning-activity`, {
        method: 'POST',
        keepalive: true,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
        body: JSON.stringify(body),
      }).catch(() => {})
      return
    }
    api.post('/participant/learning-activity', body).catch(() => {})
  }, [])

  /** Kirim sisa waktu sekarang (mis. sebelum kembali ke dashboard). */
  const flush = useCallback(
    (keepalive = false) => {
      send(take(), current.current, keepalive)
    },
    [send],
  )

  // Pindah materi: kirim waktu materi sebelumnya, mulai hitung yang baru
  useEffect(() => {
    if (!enabled || !courseId) return
    const previous = current.current
    const seconds = take()
    if (previous.courseId) send(seconds, previous)
    current.current = { courseId, subChapterId }
    startedAt.current = document.visibilityState === 'visible' ? Date.now() : null
  }, [courseId, subChapterId, enabled, send])

  useEffect(() => {
    if (!enabled || !courseId) return
    const tick = setInterval(() => {
      if (document.visibilityState === 'visible') flush()
    }, HEARTBEAT_MS)
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') flush(true)
      else startedAt.current = Date.now()
    }
    const onPageHide = () => flush(true)
    document.addEventListener('visibilitychange', onVisibility)
    window.addEventListener('pagehide', onPageHide)
    return () => {
      clearInterval(tick)
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pagehide', onPageHide)
      flush(true)
      startedAt.current = null
      current.current = {}
    }
  }, [courseId, enabled, flush])

  return { flush }
}
