import { describe, expect, it } from 'vitest'
import {
  clampDiscount,
  computeFinalPrice,
  formatThousands,
  parseRupiahInput,
  pricingPayload,
  readSavedPricing,
  validatePricing,
} from './pricing'

describe('pricing utils', () => {
  it('membaca input rupiah dengan pemisah ribuan', () => {
    expect(parseRupiahInput('Rp 1.250.000')).toBe(1250000)
    expect(parseRupiahInput('250000')).toBe(250000)
    expect(parseRupiahInput('1.250.000,50')).toBe(1250000)
    expect(parseRupiahInput('')).toBe(0)
    expect(formatThousands(1250000)).toBe('1.250.000')
    expect(formatThousands(0)).toBe('')
  })

  it('menghitung harga akhir dan membatasi diskon', () => {
    expect(computeFinalPrice(200000, 25)).toBe(150000)
    expect(computeFinalPrice(99999, 33)).toBe(66999)
    expect(clampDiscount(150)).toBe(100)
    expect(clampDiscount(-5)).toBe(0)
    expect(clampDiscount(12.6)).toBe(13)
  })

  it('memvalidasi harga berbayar', () => {
    expect(validatePricing('free', 0, 0)).toBeNull()
    expect(validatePricing('paid', 0, 0)?.field).toBe('price')
    expect(validatePricing('paid', 500, 0)?.message).toContain('minimal')
    expect(validatePricing('paid', 200000, 100)?.field).toBe('discount')
    expect(validatePricing('paid', 200000, 25)).toBeNull()
  })

  it('menyusun payload yang disimpan', () => {
    expect(pricingPayload('free', 200000, 25)).toEqual({ price: 0, original_price: 0, discount: 0 })
    expect(pricingPayload('paid', 200000, 25)).toEqual({ price: 150000, original_price: 200000, discount: 25 })
  })

  it('membaca harga tersimpan, termasuk original_price 0', () => {
    expect(readSavedPricing({ price: 0, original_price: 0 })).toEqual({ type: 'free', original: 0, discount: 0 })
    expect(readSavedPricing({ price: 200000, original_price: 0, discount: 0 })).toEqual({ type: 'paid', original: 200000, discount: 0 })
    expect(readSavedPricing({ price: 150000, original_price: 200000, discount: 25 })).toEqual({ type: 'paid', original: 200000, discount: 25 })
  })
})
