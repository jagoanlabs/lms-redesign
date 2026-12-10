import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import api from '../../../../utils/api/config/api'
import { accountKeys } from '../../../../hooks/queries/account'
import { normalizePayment, type ReviewItem } from '../reviewUtils'

/**
 * Data halaman Pendaftaran mentor. Backend sudah membatasi daftar ke kursus
 * milik mentor yang login, jadi tidak perlu filter tambahan di sini.
 */
export const enrollmentReviewKeys = {
  list: ['mentor', 'payments'] as const,
  detail: (id: string) => ['mentor', 'payments', 'detail', id] as const,
}

/** Daftar disegarkan berkala agar bukti baru muncul tanpa menekan Refresh. */
export const REVIEW_POLL_MS = 60_000

export interface BankAccountInfo {
  bank_name?: string
  account_name?: string
  account_number?: string
}

export interface PaymentDetail {
  course?: { thumbnail?: string; title?: string; level?: string; price?: number | string }
  payment?: {
    payment_code?: string
    original_amount?: number | string
    discount_amount?: number | string
    final_amount?: number | string
    status?: string
    payment_date?: string
    verified_date?: string
    verified_by?: string
    proof_of_payment?: string
  }
  bank_account_mentor?: BankAccountInfo | null
  bank_account_participant?: BankAccountInfo | null
}

const errorMessage = (err: unknown, fallback: string) => {
  const e = err as { response?: { data?: { message?: string } }; message?: string }
  return e?.response?.data?.message || e?.message || fallback
}

export function useMentorPayments() {
  return useQuery({
    queryKey: enrollmentReviewKeys.list,
    queryFn: async (): Promise<ReviewItem[]> => {
      const res = await api.get('/payments', { timeout: 30_000 })
      const rows = Array.isArray(res.data?.data) ? res.data.data : Array.isArray(res.data) ? res.data : []
      return rows.map(normalizePayment).filter((i: ReviewItem) => i.id)
    },
    refetchInterval: REVIEW_POLL_MS,
    refetchOnWindowFocus: true,
  })
}

export function usePaymentDetail(id: string | undefined) {
  return useQuery({
    queryKey: enrollmentReviewKeys.detail(id ?? ''),
    enabled: Boolean(id),
    queryFn: async (): Promise<PaymentDetail> => {
      const res = await api.get(`/payments/${id}/detail`)
      return (res.data?.data ?? {}) as PaymentDetail
    },
  })
}

export function useVerifyPayment() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: async ({ id, status }: { id: string; status: 'approved' | 'rejected' }) => {
      try {
        const res = await api.put(`/payments/${id}/verify`, { status }, { timeout: 30_000 })
        return res.data
      } catch (err) {
        throw new Error(errorMessage(err, 'Gagal memverifikasi pembayaran'))
      }
    },
    onSuccess: (_data, { id, status }) => {
      queryClient.invalidateQueries({ queryKey: enrollmentReviewKeys.list })
      queryClient.invalidateQueries({ queryKey: enrollmentReviewKeys.detail(id) })
      // Badge "Pendaftaran" di sidebar memakai angka dari dashboard mentor
      queryClient.invalidateQueries({ queryKey: accountKeys.mentorDashboard })
      window.dispatchEvent(new CustomEvent('paymentVerified', { detail: { paymentId: id, status } }))
    },
  })
}
