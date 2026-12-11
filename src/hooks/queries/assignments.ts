import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../utils/api/config/api'
import type { AssignmentEditorData, ParticipantAssignment, SubmissionRow, toPayload } from '../../components/assignment/assignmentUtils'

/** Tugas sebagai materi kurikulum. */
export const assignmentKeys = {
  all: ['assignment'] as const,
  editor: (subChapterId: string) => ['assignment', 'editor', subChapterId] as const,
  history: (subChapterId: string, participantId: string) => ['assignment', 'history', subChapterId, participantId] as const,
  participant: (subChapterId: string) => ['assignment', 'participant', subChapterId] as const,
}

// ---------------------------------------------------------------- mentor

export function useAssignmentEditor(subChapterId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: assignmentKeys.editor(subChapterId ?? ''),
    enabled: Boolean(subChapterId) && enabled,
    queryFn: async (): Promise<AssignmentEditorData> => {
      const res = await api.get(`/sub-chapters/${subChapterId}/assignment`)
      return res.data?.data as AssignmentEditorData
    },
  })
}

export function useSaveAssignment() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (args: { chapterId?: string; subChapterId?: string; body: ReturnType<typeof toPayload> }): Promise<AssignmentEditorData> => {
      const res = args.subChapterId
        ? await api.put(`/sub-chapters/${args.subChapterId}/assignment`, args.body)
        : await api.post(`/chapters/${args.chapterId}/assignment`, args.body)
      return res.data?.data as AssignmentEditorData
    },
    onSuccess: (data) => qc.setQueryData(assignmentKeys.editor(data.sub_chapter.id), data),
  })
}

export function useSubmissionHistory(subChapterId: string, participantId: string | null | undefined) {
  return useQuery({
    queryKey: assignmentKeys.history(subChapterId, participantId ?? ''),
    enabled: Boolean(participantId),
    queryFn: async (): Promise<SubmissionRow[]> => {
      const res = await api.get(`/sub-chapters/${subChapterId}/assignment/participants/${participantId}`)
      return res.data?.data as SubmissionRow[]
    },
  })
}

export function useGradeSubmission(subChapterId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (args: {
      submissionId: string
      status: 'graded' | 'revision'
      score?: number | null
      rubric_scores?: number[] | null
      feedback?: string | null
    }): Promise<SubmissionRow> => {
      const { submissionId, ...body } = args
      const res = await api.post(`/assignment-submissions/${submissionId}/grade`, body)
      return res.data?.data as SubmissionRow
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: assignmentKeys.editor(subChapterId) }),
  })
}

// ---------------------------------------------------------------- peserta

export function useParticipantAssignment(subChapterId: string | null | undefined) {
  return useQuery({
    queryKey: assignmentKeys.participant(subChapterId ?? ''),
    enabled: Boolean(subChapterId),
    queryFn: async (): Promise<ParticipantAssignment> => {
      const res = await api.get(`/participant/assignments/${subChapterId}`)
      return res.data?.data as ParticipantAssignment
    },
  })
}

export function useSubmitAssignment(subChapterId: string) {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (args: {
      file?: File | null
      keepFile?: boolean
      link_url?: string
      text_answer?: string
      onProgress?: (pct: number) => void
    }): Promise<ParticipantAssignment> => {
      const form = new FormData()
      if (args.file) form.append('file', args.file)
      if (args.keepFile) form.append('keep_file', '1')
      if (args.link_url !== undefined) form.append('link_url', args.link_url)
      if (args.text_answer !== undefined) form.append('text_answer', args.text_answer)
      const res = await api.post(`/participant/assignments/${subChapterId}/submit`, form, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (e) => {
          if (e.total) args.onProgress?.(Math.round((e.loaded / e.total) * 100))
        },
      })
      return res.data?.data as ParticipantAssignment
    },
    onSuccess: (data) => qc.setQueryData(assignmentKeys.participant(subChapterId), data),
  })
}
