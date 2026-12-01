import { useState, useEffect } from 'react'
import { getMentorsPending } from '../utils/api/management/userApi'

/**
 * Hook untuk mendapatkan jumlah mentor pending
 * Digunakan di Sidebar untuk menampilkan badge count
 */
export const useMentorsPendingCount = () => {
  const [count, setCount] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchCount = async () => {
    try {
      setLoading(true)
      const mentors = await getMentorsPending()
      setCount(Array.isArray(mentors) ? mentors.length : 0)
    } catch {
      // Silent error - tidak tampilkan error di sidebar
      setCount(0)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Cek apakah user adalah admin
    const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
    const isAdmin = role === 'admin'

    // Hanya fetch jika admin
    if (isAdmin) {
      fetchCount()

      // Auto-refresh setiap 30 detik
      const interval = setInterval(() => {
        fetchCount()
      }, 30000) // 30 seconds

      return () => clearInterval(interval)
    }
  }, [])

  // Listen for mentor registration events (untuk update count real-time)
  useEffect(() => {
    const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
    const isAdmin = role === 'admin'

    if (!isAdmin) return

    const handleMentorRegistered = () => {
      fetchCount()
    }

    const handleMentorApproved = () => {
      fetchCount()
    }

    const handleMentorRejected = () => {
      fetchCount()
    }

    window.addEventListener('mentorRegistered', handleMentorRegistered)
    window.addEventListener('mentorApproved', handleMentorApproved)
    window.addEventListener('mentorRejected', handleMentorRejected)

    return () => {
      window.removeEventListener('mentorRegistered', handleMentorRegistered)
      window.removeEventListener('mentorApproved', handleMentorApproved)
      window.removeEventListener('mentorRejected', handleMentorRejected)
    }
  }, [])

  return { count, loading }
}

