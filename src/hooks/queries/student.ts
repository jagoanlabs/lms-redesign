import { queryOptions, useQuery } from '@tanstack/react-query'
import { getAllEnrollments } from '../../utils/api/courses/enrollmentApi'
import { getCourseRecommendations } from '../../utils/api/courses/recommendationApi'
import { getStudentDashboardProgress } from '../../utils/api/dashboard'

/**
 * Data milik peserta yang sedang login. Cache dikosongkan setiap login/logout
 * (lihat lib/queryClient), jadi key tidak perlu memuat ID user.
 */
export const studentKeys = {
  enrollments: ['enrollments'] as const,
  recommendations: ['courses', 'recommendations'] as const,
  progress: ['student', 'progress'] as const,
}

/** Status enrollment diperiksa ulang tiap 30 detik (mis. pembayaran baru disetujui). */
export const ENROLLMENT_POLL_MS = 30_000

const asArray = (value: unknown): any[] => (Array.isArray(value) ? value : [])

export const enrollmentsQuery = queryOptions({
  queryKey: studentKeys.enrollments,
  queryFn: async () => asArray(await getAllEnrollments()),
})

export function useEnrollments({ poll = false }: { poll?: boolean } = {}) {
  return useQuery({ ...enrollmentsQuery, refetchInterval: poll ? ENROLLMENT_POLL_MS : false })
}

export function useCourseRecommendations({ enabled }: { enabled: boolean }) {
  return useQuery({
    queryKey: studentKeys.recommendations,
    queryFn: async () => asArray(await getCourseRecommendations(5)),
    enabled,
  })
}

export function useStudentProgress() {
  return useQuery({
    queryKey: studentKeys.progress,
    queryFn: () => getStudentDashboardProgress(),
  })
}

interface EnrollmentLike {
  course_id: number | string
  status?: string
}

/** Enrollment paling relevan untuk satu kursus: approved, lalu pending, lalu rejected. */
export function pickEnrollment<T extends EnrollmentLike>(
  enrollments: T[],
  courseId: number | string,
): T | null {
  const matches = enrollments.filter((e) => String(e.course_id) === String(courseId))
  if (matches.length === 0) return null
  return (
    matches.find((e) => e.status === 'approved') ||
    matches.find((e) => e.status === 'pending') ||
    matches.find((e) => e.status === 'rejected') ||
    matches[0]
  )
}
