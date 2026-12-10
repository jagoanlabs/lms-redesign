import { useQuery } from '@tanstack/react-query'
import api from '../../utils/api/config/api'
import type { MentorDetailData, MentorRow } from '../../pages/Dashboard/Mentors/mentorUtils'

/** Database Mentor (admin): performa mentor dari kursus yang dibuatnya. */
export const mentorInsightKeys = {
  list: ['admin', 'mentor-insights'] as const,
  detail: (mentorId: string) => ['admin', 'mentor-insights', mentorId] as const,
}

export function useMentorInsights() {
  return useQuery({
    queryKey: mentorInsightKeys.list,
    queryFn: async (): Promise<MentorRow[]> => {
      const res = await api.get('/admin/mentor-insights', { timeout: 30_000 })
      return Array.isArray(res.data?.data) ? res.data.data : []
    },
  })
}

export function useMentorInsightDetail(mentorId: string | undefined) {
  return useQuery({
    queryKey: mentorInsightKeys.detail(mentorId ?? ''),
    enabled: Boolean(mentorId),
    queryFn: async (): Promise<MentorDetailData> => {
      const res = await api.get(`/admin/mentor-insights/${mentorId}`, { timeout: 30_000 })
      return res.data?.data as MentorDetailData
    },
  })
}
