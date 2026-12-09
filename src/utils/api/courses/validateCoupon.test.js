import { afterEach, describe, expect, it, vi } from 'vitest'
import { applyCoupon, validateCoupon } from './enrollmentApi'

const respond = (status, body) =>
  vi.spyOn(globalThis, 'fetch').mockResolvedValue(
    new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } }),
  )

afterEach(() => vi.restoreAllMocks())

describe('validateCoupon', () => {
  it('memanggil POST /coupons/check dengan kode dan course', async () => {
    const spy = respond(200, { data: { code: 'HEMAT', type: 'percentage', discount_value: 25 } })
    const result = await validateCoupon(' HEMAT ', 'course-1')
    const [url, init] = spy.mock.calls[0]
    expect(String(url)).toMatch(/\/coupons\/check$/)
    expect(init.method).toBe('POST')
    expect(JSON.parse(init.body)).toEqual({ code: 'HEMAT', course_id: 'course-1' })
    expect(result).toMatchObject({ success: true, discount_amount: 25, discount_type: 'percentage' })
  })

  it('meneruskan pesan penolakan dari backend', async () => {
    respond(400, { message: 'Coupon tidak aktif.' })
    expect(await validateCoupon('LAMA', 'course-1')).toEqual({
      success: false,
      error: 'Coupon tidak aktif.',
      status: 400,
    })
  })

  it('mengembalikan pesan koneksi saat request gagal', async () => {
    vi.spyOn(globalThis, 'fetch').mockRejectedValue(new TypeError('Failed to fetch'))
    expect(await validateCoupon('HEMAT', 'course-1')).toMatchObject({ success: false, status: 0 })
  })
})

describe('applyCoupon', () => {
  it('menghitung potongan persen dari harga', async () => {
    respond(200, { data: { code: 'HEMAT', type: 'percentage', discount_value: 25 } })
    expect(await applyCoupon('HEMAT', 'course-1', 200000)).toMatchObject({
      success: true,
      discount_amount: 50000,
      final_amount: 150000,
    })
  })

  it('potongan nominal tidak membuat harga negatif', async () => {
    respond(200, { data: { code: 'POTONG', type: 'fixed', discount_value: 80000 } })
    expect(await applyCoupon('POTONG', 'course-1', 50000)).toMatchObject({
      success: true,
      discount_amount: 50000,
      final_amount: 0,
    })
  })
})
