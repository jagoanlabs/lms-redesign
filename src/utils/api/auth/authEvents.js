/**
 * Event saat pengguna yang login berganti (login baru atau logout).
 * Dipakai untuk mengosongkan cache data milik user (TanStack Query) karena login/logout
 * berjalan tanpa reload halaman.
 */
export const AUTH_CHANGED_EVENT = 'auth:changed'

export function notifyAuthChanged() {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(AUTH_CHANGED_EVENT))
}
