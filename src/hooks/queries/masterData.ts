import { queryOptions, useQuery } from '@tanstack/react-query'
import { getAllBankAccounts, getAllBanks } from '../../utils/api/Bank'
import { getAllLanguages } from '../../utils/api/content/languageApi'
import { getAllResources } from '../../utils/api/content/ResourceSideApi'

/**
 * Data master dashboard: bahasa, bank, rekening bank, dan file resource.
 * Jarang berubah, jadi dipakai bersama antarhalaman lewat cache TanStack Query.
 * Mutasi lewat axios membatalkan cache otomatis (lihat lib/queryClient); mutasi lewat
 * fetch biasa harus memanggil invalidateQueries sendiri.
 */
export const masterDataKeys = {
  languages: ['languages'] as const,
  banks: ['banks'] as const,
  bankAccounts: ['bank-accounts'] as const,
  resources: ['resources'] as const,
}

const asArray = (value: unknown): any[] => (Array.isArray(value) ? value : [])

export const languagesQuery = queryOptions({
  queryKey: masterDataKeys.languages,
  queryFn: async () => asArray(await getAllLanguages()),
})

export const banksQuery = queryOptions({
  queryKey: masterDataKeys.banks,
  queryFn: async () => asArray((await getAllBanks())?.data),
})

export const bankAccountsQuery = queryOptions({
  queryKey: masterDataKeys.bankAccounts,
  queryFn: async () => asArray((await getAllBankAccounts())?.data),
})

export const resourcesQuery = queryOptions({
  queryKey: masterDataKeys.resources,
  queryFn: async () => asArray(await getAllResources()),
})

export function useLanguages() {
  return useQuery(languagesQuery)
}

export function useBanks() {
  return useQuery(banksQuery)
}

export function useBankAccounts() {
  return useQuery(bankAccountsQuery)
}

export function useResources() {
  return useQuery(resourcesQuery)
}
