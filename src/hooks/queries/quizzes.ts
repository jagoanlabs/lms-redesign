import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../utils/api/config/api'
import type { Answers, ParticipantQuiz, QuizEditorData, RunningAttempt, SubmitResult, toPayload } from '../../components/quiz/quizUtils'

/** Kuis sebagai materi kurikulum. */
export const quizKeys = {
  all: ['quiz'] as const,
  editor: (subChapterId: string) => ['quiz', 'editor', subChapterId] as const,
  participant: (subChapterId: string) => ['quiz', 'participant', subChapterId] as const,
}

type QuizPayload = ReturnType<typeof toPayload>

// ---------------------------------------------------------------- mentor

export function useQuizEditor(subChapterId: string | null | undefined, enabled = true) {
  return useQuery({
    queryKey: quizKeys.editor(subChapterId ?? ''),
    enabled: Boolean(subChapterId) && enabled,
    queryFn: async (): Promise<QuizEditorData> => {
      const res = await api.get(`/sub-chapters/${subChapterId}/quiz`)
      return res.data?.data as QuizEditorData
    },
  })
}

export function useSaveQuiz() {
  const qc = useQueryClient()
  return useMutation({
    mutationFn: async (args: { chapterId?: string; subChapterId?: string; body: QuizPayload }): Promise<QuizEditorData> => {
      const res = args.subChapterId
        ? await api.put(`/sub-chapters/${args.subChapterId}/quiz`, args.body)
        : await api.post(`/chapters/${args.chapterId}/quiz`, args.body)
      return res.data?.data as QuizEditorData
    },
    onSuccess: (data) => {
      qc.setQueryData(quizKeys.editor(data.sub_chapter.id), data)
    },
  })
}

// ---------------------------------------------------------------- peserta

export function useParticipantQuiz(subChapterId: string | null | undefined) {
  return useQuery({
    queryKey: quizKeys.participant(subChapterId ?? ''),
    enabled: Boolean(subChapterId),
    queryFn: async (): Promise<ParticipantQuiz> => {
      const res = await api.get(`/participant/quizzes/${subChapterId}`)
      return res.data?.data as ParticipantQuiz
    },
  })
}

export function useStartQuiz(subChapterId: string) {
  return useMutation({
    mutationFn: async (): Promise<RunningAttempt> => {
      const res = await api.post(`/participant/quizzes/${subChapterId}/start`)
      return res.data?.data as RunningAttempt
    },
  })
}

export function useSubmitQuiz(subChapterId: string) {
  return useMutation({
    mutationFn: async (answers: Answers): Promise<SubmitResult> => {
      const res = await api.post(`/participant/quizzes/${subChapterId}/submit`, { answers })
      return res.data?.data as SubmitResult
    },
  })
}

/** Pesan galat dari respons API (422 validasi atau message). */
export function apiErrorMessage(err: unknown, fallback: string): string {
  const data = (err as { response?: { data?: { message?: string; errors?: Record<string, string[]> } } })?.response?.data
  const first = data?.errors ? Object.values(data.errors)[0]?.[0] : undefined
  return first || data?.message || fallback
}
