import { describe, expect, it } from 'vitest'
import {
  authUrl,
  buildAuthRedirect,
  consumeAuthRedirect,
  describeAuthRedirect,
  rememberAuthRedirect,
  resolvePostAuthTarget,
  safeRedirect,
} from './checkoutRedirect'

describe('checkoutRedirect', () => {
  const paid = { id: 'c1', title: 'AgTech Startup', price: 425000, original_price: 500000, discount: 15 }

  it('kursus berbayar diarahkan ke pembayaran dengan data kursus dan kupon', () => {
    const target = buildAuthRedirect(paid, 'HEMAT50K')
    const url = new URL(target, 'http://local')
    expect(url.pathname).toBe('/student/payment/c1')
    expect(JSON.parse(url.searchParams.get('courseData') || '{}').title).toBe('AgTech Startup')
    expect(url.searchParams.get('coupon')).toBe('HEMAT50K')
  })

  it('kursus gratis kembali ke detail kursus', () => {
    expect(buildAuthRedirect({ id: 'c2', price: 0 })).toBe('/course/c2')
  })

  it('membangun URL masuk/daftar yang membawa redirect', () => {
    expect(authUrl('register', '/course/c2')).toBe('/register?redirect=%2Fcourse%2Fc2')
  })

  it('menjelaskan konteks redirect di halaman login', () => {
    const notice = describeAuthRedirect(buildAuthRedirect(paid, 'HEMAT50K'))
    expect(notice?.text).toContain('“AgTech Startup”')
    expect(notice?.text).toContain('Kupon HEMAT50K')
    expect(describeAuthRedirect('/course/c2')?.title).toBe('Masuk untuk mulai belajar')
    expect(describeAuthRedirect('/dashboard')).toBeNull()
    expect(describeAuthRedirect('https://evil.example/x')).toBeNull()
    expect(describeAuthRedirect(null)).toBeNull()
  })
})

describe('tujuan setelah masuk/daftar', () => {
  it('menolak redirect ke situs luar', () => {
    expect(safeRedirect('//evil.com')).toBeNull()
    expect(safeRedirect('https://evil.com')).toBeNull()
    expect(safeRedirect('/\\evil.com')).toBeNull()
    expect(safeRedirect('/course/c1')).toBe('/course/c1')
  })

  it('peserta diteruskan ke pembayaran, mentor/admin diberi alasan', () => {
    expect(resolvePostAuthTarget('/student/payment/c1?x=1', 'participant')).toEqual({
      to: '/student/payment/c1?x=1',
      label: 'Melanjutkan ke pembayaran…',
    })
    const admin = resolvePostAuthTarget('/student/payment/c1', 'admin')
    expect(admin.to).toBe('/dashboard')
    expect(admin.blockedReason).toContain('akun peserta')
    expect(resolvePostAuthTarget(null, 'participant').to).toBe('/dashboard')
    expect(resolvePostAuthTarget('/course/c1', 'mentor').to).toBe('/course/c1')
  })

  it('menyimpan tujuan untuk login Google dan hanya dipakai sekali', () => {
    rememberAuthRedirect('/student/payment/c1')
    expect(consumeAuthRedirect()).toBe('/student/payment/c1')
    expect(consumeAuthRedirect()).toBeNull()
    rememberAuthRedirect('//evil.com')
    expect(consumeAuthRedirect()).toBeNull()
  })
})
