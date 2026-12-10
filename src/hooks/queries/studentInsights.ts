import { useQuery } from '@tanstack/react-query'
import api from '../../utils/api/config/api'
import type { StudentDetailData, StudentRow } from '../../pages/Dashboard/Students/studentUtils'

/** Database Siswa (admin): performa siswa di semua kursus. */
export const studentInsightKeys = {
  list: ['admin', 'student-insights'] as const,
  detail: (participantId: string) => ['admin', 'student-insights', participantId] as const,
}

export function useStudentInsights() {
  return useQuery({
    queryKey: studentInsightKeys.list,
    queryFn: async (): Promise<StudentRow[]> => {
      const res = await api.get('/admin/student-insights', { timeout: 30_000 })
      return Array.isArray(res.data?.data) ? res.data.data : []
    },
  })
}

export function useStudentInsightDetail(participantId: string | undefined) {
  return useQuery({
    queryKey: studentInsightKeys.detail(participantId ?? ''),
    enabled: Boolean(participantId),
    queryFn: async (): Promise<StudentDetailData> => {
      const res = await api.get(`/admin/student-insights/${participantId}`, { timeout: 30_000 })
      return res.data?.data as StudentDetailData
    },
  })
}
