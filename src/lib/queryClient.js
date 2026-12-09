import { QueryClient } from '@tanstack/react-query'
import { onDataMutated } from '../utils/api/config/requestCache'

/**
 * QueryClient tunggal untuk seluruh aplikasi.
 *
 * - staleTime 1 menit: sama dengan TTL requestCache, jadi data yang baru dibuka
 *   langsung tampil dari cache lalu diperbarui di belakang layar.
 * - Setiap request POST/PUT/PATCH/DELETE lewat axios menandai semua query basi,
 *   sama seperti requestCache, agar perubahan dari admin langsung terlihat.
 * - Query yang memuat data milik user WAJIB memasukkan token di queryKey
 *   (lihat userCacheKey di requestCache.js), agar data antar akun tidak tercampur
 *   setelah logout/login. Cache juga dibersihkan saat sesi berakhir.
 */
export function createQueryClient() {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 60 * 1000,
        gcTime: 30 * 60 * 1000,
        retry: 1,
        refetchOnWindowFocus: false,
      },
    },
  })
}

export const queryClient = createQueryClient()

/** Hubungkan QueryClient ke event aplikasi. Mengembalikan fungsi untuk melepas. */
export function connectQueryClient(client = queryClient) {
  const stopMutations = onDataMutated(() => client.invalidateQueries())
  const clear = () => client.clear()
  window.addEventListener('auth:session-expired', clear)
  return () => {
    stopMutations()
    window.removeEventListener('auth:session-expired', clear)
  }
}
