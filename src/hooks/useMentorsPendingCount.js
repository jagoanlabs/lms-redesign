import { useMentorsPendingQuery } from './queries/notifications'

/**
 * Jumlah mentor pending untuk badge di Sidebar (hanya admin).
 * Data dari TanStack Query: diperbarui tiap 30 detik, dan otomatis dimuat ulang setelah
 * admin menyetujui/menolak mentor (setiap mutasi API membatalkan cache query).
 */
export const useMentorsPendingCount = () => {
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const { data, isPending, isError } = useMentorsPendingQuery({ enabled: role === 'admin' })
  return { count: isError ? 0 : (data ?? 0), loading: role === 'admin' && isPending }
}
