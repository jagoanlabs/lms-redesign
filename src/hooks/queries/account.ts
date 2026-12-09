import { useQuery } from '@tanstack/react-query'
import { getMe } from '../../utils/api/auth'
import { DashboardMentorApi } from '../../utils/api/dashboard/DashboardMentor'
import { getCourseReviews } from '../../utils/api/content/reviewApi'
import { getAllStudents } from '../../utils/api/management/studentApi'

/**
 * Data akun yang sedang login dan data dashboard mentor.
 * Cache dikosongkan setiap login/logout (lihat lib/queryClient).
 */
export const accountKeys = {
  me: ['auth', 'me'] as const,
  mentorDashboard: ['mentor', 'dashboard'] as const,
  mentorStudents: ['mentor', 'students'] as const,
  courseReviews: (courseId: string | number) => ['courses', 'reviews', String(courseId)] as const,
}

const asArray = (value: unknown): any[] => (Array.isArray(value) ? value : [])

/** Profil user login (isi `data` dari /auth/me). */
export function useMe() {
  return useQuery({
    queryKey: accountKeys.me,
    queryFn: async () => {
      const res: any = await getMe()
      return (res?.data || res || null) as Record<string, unknown> | null
    },
  })
}

export function useMentorDashboard({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: accountKeys.mentorDashboard,
    enabled,
    queryFn: async () => {
      const response: any = await DashboardMentorApi.getDashboardData()
      return response?.data?.data || response?.data || null
    },
  })
}

export function useMentorStudents() {
  return useQuery({
    queryKey: accountKeys.mentorStudents,
    queryFn: async () => asArray(await getAllStudents()),
  })
}

export function useCourseReviews(courseId: string | number | null | undefined) {
  return useQuery({
    queryKey: accountKeys.courseReviews(courseId ?? ''),
    queryFn: async () => asArray(await getCourseReviews(courseId)),
    enabled: Boolean(courseId),
  })
}
