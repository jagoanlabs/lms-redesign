import { QueryClient } from '@tanstack/react-query'
import { onDataMutated } from '../utils/api/config/requestCache'
import { AUTH_CHANGED_EVENT } from '../utils/api/auth/authEvents'

/**
 * QueryClient tunggal untuk seluruh aplikasi.
 *
 * - staleTime 1 menit: sama dengan TTL requestCache, jadi data yang baru dibuka
 *   langsung tampil dari cache lalu diperbarui di belakang layar.
 * - Setiap request POST/PUT/PATCH/DELETE lewat axios menandai semua query basi,
 *   sama seperti requestCache, agar perubahan dari admin langsung terlihat.
 * - Cache dikosongkan setiap login, logout (event auth:changed), dan saat sesi
 *   berakhir, agar data milik user (notifikasi, enrollment) tidak tercampur antar akun.
 *   Login/logout berjalan tanpa reload, jadi setiap jalur login/logout WAJIB memanggil
 *   notifyAuthChanged() (utils/api/auth/authEvents.js).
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
  window.addEventListener(AUTH_CHANGED_EVENT, clear)
  return () => {
    stopMutations()
    window.removeEventListener('auth:session-expired', clear)
    window.removeEventListener(AUTH_CHANGED_EVENT, clear)
  }
}
