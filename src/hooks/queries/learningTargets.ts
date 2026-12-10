import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../utils/api/config/api'
import type { CourseTargets, UpcomingTargets } from '../../pages/Dashboard/CourseStudent/targets/targetUtils'

/** Target belajar peserta per bagian kursus. */
export const learningTargetKeys = {
  all: ['learning-targets'] as const,
  upcoming: ['learning-targets', 'upcoming'] as const,
  course: (courseId: string) => ['learning-targets', 'course', courseId] as const,
}

export function useCourseTargets(courseId: string | undefined) {
  return useQuery({
    queryKey: learningTargetKeys.course(courseId ?? ''),
    enabled: Boolean(courseId),
    queryFn: async (): Promise<CourseTargets> => {
      const res = await api.get(`/participant/courses/${courseId}/learning-targets`)
      return res.data?.data as CourseTargets
    },
  })
}

export function useUpcomingTargets() {
  return useQuery({
    queryKey: learningTargetKeys.upcoming,
    queryFn: async (): Promise<UpcomingTargets> => {
      const res = await api.get('/participant/learning-targets')
      return res.data?.data as UpcomingTargets
    },
  })
}

export function useSaveTargets(courseId: string | undefined) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (targets: { chapter_id: string; target_date: string | null }[]): Promise<CourseTargets> => {
      const res = await api.put(`/participant/courses/${courseId}/learning-targets`, { targets })
      return res.data?.data as CourseTargets
    },
    onSuccess: (data) => {
      if (courseId) qc.setQueryData(learningTargetKeys.course(courseId), data)
      qc.invalidateQueries({ queryKey: learningTargetKeys.upcoming })
    },
  })
}
