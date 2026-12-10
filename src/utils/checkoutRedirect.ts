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
