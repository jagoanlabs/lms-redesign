import { useCallback } from 'react'
import { useBankAccounts, useBanks } from '../../../../hooks/queries/masterData'

/**
 * Rekening bank pengguna dan daftar bank untuk dropdown.
 * Data dari TanStack Query; seperti sebelumnya, error ditampilkan sebagai daftar kosong.
 */
export const useBankData = () => {
  const accountsQuery = useBankAccounts()
  const banksQuery = useBanks()

  const { refetch: refetchAccounts } = accountsQuery
  const { refetch: refetchBanks } = banksQuery
  const loadData = useCallback(async () => {
    await Promise.all([refetchAccounts(), refetchBanks()])
  }, [refetchAccounts, refetchBanks])

  return {
    bankAccounts: accountsQuery.data ?? [],
    banks: banksQuery.data ?? [],
    loading: accountsQuery.isPending || banksQuery.isPending,
    loadData,
  }
}
