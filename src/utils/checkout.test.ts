import { describe, expect, it } from 'vitest'
import { checkoutSteps, computeCheckoutPricing, formatFileSize, submitLabel, validateProofFile } from './checkout'

describe('checkout utils', () => {
  it('menghitung harga, diskon kursus, dan kupon', () => {
    const p = computeCheckoutPricing({ price: 425000, original_price: 500000, discount: 15 }, 50000)
    expect(p.courseDiscountAmount).toBe(75000)
    expect(p.afterCourseDiscount).toBe(425000)
    expect(p.finalAmount).toBe(375000)
    expect(p.totalSavings).toBe(125000)
  })

  it('kupon tidak membuat total negatif', () => {
    const p = computeCheckoutPricing({ price: 30000 }, 50000)
    expect(p.couponAmount).toBe(30000)
    expect(p.finalAmount).toBe(0)
  })

  it('label tombol mengikuti langkah yang tersisa', () => {
    const steps = checkoutSteps({ destination: true, sender: false, proof: false })
    expect(submitLabel(steps, false)).toBe('Lengkapi 2 langkah lagi')
    expect(submitLabel(checkoutSteps({ destination: true, sender: true, proof: true }), false)).toBe('Kirim Bukti Pembayaran')
    expect(submitLabel(steps, true)).toBe('Mengirim…')
  })

  it('memvalidasi file bukti', () => {
    expect(validateProofFile({ type: 'image/png', size: 1000 })).toBeNull()
    expect(validateProofFile({ type: 'application/pdf', size: 1000 })).toContain('JPG atau PNG')
    expect(validateProofFile({ type: 'image/jpeg', size: 9 * 1024 * 1024 })).toContain('8 MB')
    expect(formatFileSize(2048)).toBe('2 KB')
    expect(formatFileSize(1.5 * 1024 * 1024)).toBe('1,5 MB')
  })
})
