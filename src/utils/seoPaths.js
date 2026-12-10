// Halaman privat (dashboard, akun, transaksi): tidak dirayapi (robots.txt) dan diberi
// meta noindex. Dipakai bersama oleh plugin build dan aplikasi.
export const PRIVATE_PATHS = [
  '/auth/',
  '/bank',
  '/categories',
  '/courses-dashboard',
  '/dashboard',
  '/enrollment-dashboard',
  '/forget-password',
  '/keranjang',
  '/languages',
  '/notifications',
  '/plan-course',
  '/profile',
  '/resources',
  '/settings',
  '/student',
  '/subcategories',
  '/system-components',
  '/transaksi',
  '/user-management',
  '/404',
]

// Prefix '/student' juga mencakup '/student-management'; '/dashboard' mencakup
// '/dashboard-mentor' dan '/dashboard-student'
export const isPrivatePath = (pathname) => PRIVATE_PATHS.some((p) => pathname.startsWith(p))

// Boleh dirayapi tapi tidak perlu muncul di hasil pencarian
const NOINDEX_ONLY_PATHS = ['/login', '/register']

export const isNoindexPath = (pathname) =>
  isPrivatePath(pathname) || NOINDEX_ONLY_PATHS.some((p) => pathname.startsWith(p))
