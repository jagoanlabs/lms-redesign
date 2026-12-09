/**
 * Memetakan hasil callback Google dari backend ke langkah berikutnya di frontend.
 *
 * Backend mengarahkan setiap kegagalan ke /auth/google/callback?status=error&error=<kode>.
 * Kode yang bisa ditindaklanjuti pengguna dikirim kembali ke halaman Masuk/Daftar dengan
 * `google_notice`, supaya pesan tampil di tempat pengguna bisa langsung mencoba lagi.
 */

export type GoogleNoticeCode = 'not_registered' | 'role_conflict' | 'cancelled' | 'mentor_rejected'

export interface GoogleNotice {
  code: GoogleNoticeCode
  tone: 'info' | 'warning' | 'error'
  title: string
  text: string
  email?: string
}

const ROLE_LABELS: Record<string, string> = {
  participant: 'Peserta',
  mentor: 'Mentor',
  admin: 'Admin',
}

export const roleLabel = (role?: string | null): string =>
  (role && ROLE_LABELS[role.toLowerCase()]) || 'peran lain'

/**
 * Tujuan redirect untuk callback yang gagal, atau null bila kegagalannya tidak bisa
 * ditindaklanjuti (tetap tampil di halaman callback dengan pesan umum).
 */
export function googleErrorRedirect(params: URLSearchParams): string | null {
  const code = params.get('error')
  const next = new URLSearchParams()

  switch (code) {
    case 'not_registered': {
      next.set('google_notice', 'not_registered')
      const email = params.get('email')
      if (email) next.set('email', email)
      return `/register?${next.toString()}`
    }
    case 'role_conflict': {
      next.set('google_notice', 'role_conflict')
      const existing = params.get('existing_role')
      if (existing) next.set('existing_role', existing)
      return `/login?${next.toString()}`
    }
    case 'cancelled': {
      next.set('google_notice', 'cancelled')
      // role hanya dikirim pada alur daftar
      return `${params.get('role') ? '/register' : '/login'}?${next.toString()}`
    }
    case 'mentor_rejected':
      next.set('google_notice', 'mentor_rejected')
      return `/login?${next.toString()}`
    default:
      return null
  }
}

/** Pesan umum untuk kegagalan yang tidak bisa ditindaklanjuti. */
export const GOOGLE_FAILED_MESSAGE =
  'Login dengan Google gagal. Silakan coba lagi, atau masuk dengan email dan kata sandi.'

/** Membaca `google_notice` dari query halaman Masuk/Daftar. */
export function readGoogleNotice(search: string): GoogleNotice | null {
  const params = new URLSearchParams(search)
  const code = params.get('google_notice')

  switch (code) {
    case 'not_registered': {
      const email = params.get('email') || undefined
      return {
        code,
        tone: 'info',
        title: 'Email belum terdaftar',
        text: `${email ? `${email} belum punya akun. ` : ''}Pilih peran Anda di bawah, lalu tekan "Daftar dengan Google" lagi.`,
        email,
      }
    }
    case 'role_conflict':
      return {
        code,
        tone: 'warning',
        title: 'Email sudah terdaftar',
        text: `Email Google ini sudah terdaftar sebagai ${roleLabel(params.get('existing_role'))}. Masuk dengan Google di halaman ini.`,
      }
    case 'cancelled':
      return {
        code,
        tone: 'info',
        title: 'Login Google dibatalkan',
        text: 'Anda bisa mencoba lagi kapan saja, atau gunakan email dan kata sandi.',
      }
    case 'mentor_rejected':
      return {
        code,
        tone: 'error',
        title: 'Akun mentor ditolak',
        text: 'Pengajuan mentor Anda ditolak oleh admin. Silakan hubungi admin untuk informasi lebih lanjut.',
      }
    default:
      return null
  }
}
