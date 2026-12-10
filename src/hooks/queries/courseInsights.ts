import { useQuery } from '@tanstack/react-query'
import api from '../../utils/api/config/api'
import type {
  CourseDetailData,
  CourseInsightRow,
  LearnerDetailData,
} from '../../pages/Dashboard/CourseAdmin/insights/insightUtils'

/** Database Kursus (admin): performa kursus dan peserta. */
export const courseInsightKeys = {
  list: ['admin', 'course-insights'] as const,
  detail: (courseId: string) => ['admin', 'course-insights', courseId] as const,
  learner: (courseId: string, participantId: string) => ['admin', 'course-insights', courseId, 'learner', participantId] as const,
}

export function useCourseInsights({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: courseInsightKeys.list,
    enabled,
    queryFn: async (): Promise<CourseInsightRow[]> => {
      const res = await api.get('/admin/course-insights', { timeout: 30_000 })
      return Array.isArray(res.data?.data) ? res.data.data : []
    },
  })
}

export function useCourseInsightDetail(courseId: string | undefined) {
  return useQuery({
    queryKey: courseInsightKeys.detail(courseId ?? ''),
    enabled: Boolean(courseId),
    queryFn: async (): Promise<CourseDetailData> => {
      const res = await api.get(`/admin/course-insights/${courseId}`, { timeout: 30_000 })
      return res.data?.data as CourseDetailData
    },
  })
}

export function useLearnerDetail(courseId: string | undefined, participantId: string | undefined) {
  return useQuery({
    queryKey: courseInsightKeys.learner(courseId ?? '', participantId ?? ''),
    enabled: Boolean(courseId && participantId),
    queryFn: async (): Promise<LearnerDetailData> => {
      const res = await api.get(`/admin/course-insights/${courseId}/participants/${participantId}`)
      return res.data?.data as LearnerDetailData
    },
  })
}
