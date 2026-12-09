import { useCallback } from 'react'
import { useResources } from '../../../../hooks/queries/masterData'

/** Daftar file resource (data dari TanStack Query). */
export const useResourceData = () => {
  const query = useResources()
  const { refetch } = query
  const fetchResources = useCallback(() => refetch(), [refetch])

  return {
    resources: query.data ?? [],
    loading: query.isPending,
    error: query.isError ? query.error?.message || 'Gagal memuat data resources' : null,
    fetchResources,
  }
}
