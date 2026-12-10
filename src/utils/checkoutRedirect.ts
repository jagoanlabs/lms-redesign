/** Tujuan setelah tamu masuk/daftar dari halaman detail kursus, dan teks konteksnya di halaman login. */

export interface CheckoutCourse {
  id: string | number
  title?: string
  price?: number | string | null
  original_price?: number | string | null
  discount?: number | string | null
  thumbnail?: string | null
}

const isPaid = (course: CheckoutCourse) => Number(course.price) > 0

/** Kursus berbayar → halaman pembayaran (data ringkas kursus + kupon ikut); gratis → kembali ke detail kursus.
 * Hanya field yang dipakai halaman Payment agar URL tetap pendek. */
export function buildAuthRedirect(course: CheckoutCourse, couponCode?: string | null): string {
  if (!isPaid(course)) return `/course/${course.id}`
  const courseData = {
    id: course.id,
    title: course.title,
    price: course.price,
    original_price: course.original_price,
    discount: course.discount,
    thumbnail: course.thumbnail,
  }
  const coupon = couponCode ? `&coupon=${encodeURIComponent(couponCode)}` : ''
  return `/student/payment/${course.id}?courseData=${encodeURIComponent(JSON.stringify(courseData))}${coupon}`
}

export function authUrl(mode: 'login' | 'register', redirect: string): string {
  return `/${mode}?redirect=${encodeURIComponent(redirect)}`
}

export interface AuthContextNotice {
  title: string
  text: string
}

/** Teks konteks untuk halaman Masuk/Daftar berdasarkan parameter redirect. */
export function describeAuthRedirect(redirect: string | null | undefined): AuthContextNotice | null {
  if (!redirect || !redirect.startsWith('/')) return null
  let url: URL
  try {
    url = new URL(redirect, 'http://local')
  } catch {
    return null
  }

  if (url.pathname.startsWith('/student/payment/')) {
    let title = ''
    try {
      title = JSON.parse(url.searchParams.get('courseData') || '{}')?.title || ''
    } catch {
      title = ''
    }
    const coupon = url.searchParams.get('coupon')
    return {
      title: 'Satu langkah lagi untuk membeli kursus',
      text: `Masuk atau daftar gratis untuk melanjutkan pembayaran${title ? ` “${title}”` : ''}.${
        coupon ? ` Kupon ${coupon} tetap terpasang.` : ''
      }`,
    }
  }

  if (url.pathname.startsWith('/course/')) {
    return {
      title: 'Masuk untuk mulai belajar',
      text: 'Setelah masuk, Anda kembali ke halaman kursus dan bisa langsung mendaftar.',
    }
  }

  return null
}

/** Hanya path internal ("/..."); tolak URL luar seperti "//evil.com" atau "https://...". */
export function safeRedirect(raw: string | null | undefined): string | null {
  if (!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.startsWith('/\\')) return null
  return raw
}

const AUTH_REDIRECT_KEY = 'authRedirect'

/** Simpan tujuan sebelum keluar ke Google OAuth (callback-nya tidak membawa ?redirect). */
export function rememberAuthRedirect(redirect: string | null | undefined): void {
  try {
    const safe = safeRedirect(redirect)
    if (safe) sessionStorage.setItem(AUTH_REDIRECT_KEY, safe)
    else sessionStorage.removeItem(AUTH_REDIRECT_KEY)
  } catch {
    // storage tidak tersedia: abaikan
  }
}

export function consumeAuthRedirect(): string | null {
  try {
    const value = sessionStorage.getItem(AUTH_REDIRECT_KEY)
    sessionStorage.removeItem(AUTH_REDIRECT_KEY)
    return safeRedirect(value)
  } catch {
    return null
  }
}

export interface PostAuthTarget {
  to: string
  /** Teks status singkat di layar sukses, mis. "Melanjutkan ke pembayaran…". */
  label: string
  /** Diisi bila tujuan tidak bisa dipakai oleh peran ini (mentor/admin membeli kursus). */
  blockedReason?: string
}

/** Tentukan tujuan setelah masuk/daftar berdasarkan redirect dan peran akun. */
export function resolvePostAuthTarget(
  redirect: string | null | undefined,
  role: string | null | undefined,
  fallback = '/dashboard',
): PostAuthTarget {
  const safe = safeRedirect(redirect)
  const normalizedRole = String(role || '').toLowerCase()
  if (!safe) return { to: fallback, label: 'Mengalihkan ke dashboard…' }

  const isStudentArea = safe.startsWith('/student/')
  if (isStudentArea && (normalizedRole === 'mentor' || normalizedRole === 'admin')) {
    return {
      to: fallback,
      label: 'Mengalihkan ke dashboard…',
      blockedReason: `Akun ${normalizedRole} tidak dapat membeli kursus. Gunakan akun peserta untuk melanjutkan pembayaran.`,
    }
  }

  if (safe.startsWith('/student/payment/')) return { to: safe, label: 'Melanjutkan ke pembayaran…' }
  if (safe.startsWith('/course/')) return { to: safe, label: 'Kembali ke halaman kursus…' }
  return { to: safe, label: 'Mengalihkan…' }
}
