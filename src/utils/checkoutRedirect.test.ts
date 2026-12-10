import { describe, expect, it } from 'vitest'
import { authUrl, buildAuthRedirect, describeAuthRedirect } from './checkoutRedirect'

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
