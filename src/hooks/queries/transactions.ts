import { useQuery } from '@tanstack/react-query'
import { detailTransaksi, viewTransaksi } from '../../utils/api/Transaksi'

/**
 * Transaksi (pembayaran) milik peserta yang sedang login.
 * Cache dikosongkan setiap login/logout (lihat lib/queryClient).
 */
export const transactionKeys = {
  all: ['transactions'] as const,
  detail: (id: string | number) => ['transactions', 'detail', String(id)] as const,
}

export function useTransactions({ enabled = true }: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: transactionKeys.all,
    enabled,
    queryFn: async () => {
      const response = (await viewTransaksi()) as { data?: unknown }
      return (Array.isArray(response?.data) ? response.data : []) as Record<string, unknown>[]
    },
  })
}

export function useTransactionDetail(id: string | number | undefined) {
  return useQuery({
    queryKey: transactionKeys.detail(id ?? ''),
    queryFn: async () => {
      const response = (await detailTransaksi(String(id))) as { data?: Record<string, any> }
      if (!response?.data) throw new Error('Data tidak ditemukan')
      return response.data
    },
    enabled: Boolean(id),
  })
}
