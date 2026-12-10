/** Helper halaman Harga Kursus (Plan Course). Kolom price/original_price/discount di backend bertipe integer. */

export const MIN_PAID_PRICE = 1000
export const MAX_PRICE = 100_000_000
export const LOW_PRICE_WARNING = 10_000

/** "Rp 1.250.000" / "1250000" / "1.250.000,00" → 1250000. Desimal di belakang koma diabaikan. */
export function parseRupiahInput(value: string): number {
  const withoutDecimals = value.replace(/,\d*$/, '')
  const digits = withoutDecimals.replace(/\D/g, '')
  return digits ? Number(digits.slice(0, 12)) : 0
}

/** 1250000 → "1.250.000"; 0 → "" agar kolom tampil kosong. */
export function formatThousands(value: number): string {
  return value > 0 ? Math.round(value).toLocaleString('id-ID') : ''
}

export function formatRupiahPlain(value: number): string {
  return `Rp${Math.max(0, Math.round(value)).toLocaleString('id-ID')}`
}

export function clampDiscount(value: number): number {
  if (!Number.isFinite(value)) return 0
  return Math.min(100, Math.max(0, Math.round(value)))
}

export function computeFinalPrice(original: number, discountPct: number): number {
  const base = Math.max(0, Math.round(original))
  return Math.max(0, Math.round(base - (base * clampDiscount(discountPct)) / 100))
}

export type PriceType = 'free' | 'paid'

export interface PricingIssue {
  field: 'price' | 'discount'
  message: string
}

/** Masalah yang menghalangi penyimpanan (bukan sekadar peringatan). */
export function validatePricing(type: PriceType, original: number, discountPct: number): PricingIssue | null {
  if (type === 'free') return null
  if (original <= 0) return { field: 'price', message: 'Masukkan harga normal kursus.' }
  if (original < MIN_PAID_PRICE) {
    return { field: 'price', message: `Harga minimal ${formatRupiahPlain(MIN_PAID_PRICE)}.` }
  }
  if (original > MAX_PRICE) {
    return { field: 'price', message: `Harga maksimal ${formatRupiahPlain(MAX_PRICE)}.` }
  }
  if (computeFinalPrice(original, discountPct) <= 0) {
    return { field: 'discount', message: 'Diskon 100% membuat harga Rp0. Pilih model Gratis bila ingin kursus tanpa biaya.' }
  }
  return null
}

/** Nilai yang disimpan ke backend. */
export function pricingPayload(type: PriceType, original: number, discountPct: number) {
  if (type === 'free') return { price: 0, original_price: 0, discount: 0 }
  const discount = clampDiscount(discountPct)
  return { price: computeFinalPrice(original, discount), original_price: Math.round(original), discount }
}

/** Baca harga tersimpan dari data kursus (original_price 0 berarti tidak ada harga coret). */
export function readSavedPricing(course: {
  price?: number | string | null
  original_price?: number | string | null
  discount?: number | string | null
} | null | undefined): { type: PriceType; original: number; discount: number } {
  const price = Number(course?.price) || 0
  const listed = Number(course?.original_price) || 0
  if (price <= 0 && listed <= 0) return { type: 'free', original: 0, discount: 0 }
  return {
    type: 'paid',
    original: listed > 0 ? listed : price,
    discount: listed > 0 ? clampDiscount(Number(course?.discount) || 0) : 0,
  }
}
