/** Helper halaman checkout (pembayaran kursus via transfer + unggah bukti). */

export interface CheckoutPricingInput {
  price?: number | string | null
  original_price?: number | string | null
  discount?: number | string | null
}

/** Sama dengan perhitungan backend: harga normal → diskon kursus → potongan kupon. */
export function computeCheckoutPricing(course: CheckoutPricingInput | null | undefined, couponDiscount = 0) {
  const originalPrice = Number(course?.original_price || course?.price || 0)
  const courseDiscountPct = Number(course?.discount || 0)
  const courseDiscountAmount = Math.round((originalPrice * courseDiscountPct) / 100)
  const afterCourseDiscount = Math.max(0, originalPrice - courseDiscountAmount)
  const couponAmount = Math.min(Math.max(0, couponDiscount), afterCourseDiscount)
  const finalAmount = Math.max(0, afterCourseDiscount - couponAmount)
  return {
    originalPrice,
    courseDiscountPct,
    courseDiscountAmount,
    afterCourseDiscount,
    couponAmount,
    finalAmount,
    totalSavings: originalPrice - finalAmount,
  }
}

export type CheckoutStepKey = 'destination' | 'sender' | 'proof'

export interface CheckoutStep {
  key: CheckoutStepKey
  title: string
  done: boolean
}

export function checkoutSteps(state: { destination: boolean; sender: boolean; proof: boolean }): CheckoutStep[] {
  return [
    { key: 'destination', title: 'Transfer ke rekening', done: state.destination },
    { key: 'sender', title: 'Rekening pengirim', done: state.sender },
    { key: 'proof', title: 'Unggah bukti', done: state.proof },
  ]
}

/** Teks tombol kirim sesuai langkah yang belum selesai. */
export function submitLabel(steps: CheckoutStep[], loading: boolean): string {
  if (loading) return 'Mengirim…'
  const remaining = steps.filter((s) => !s.done).length
  if (remaining === 0) return 'Kirim Bukti Pembayaran'
  return `Lengkapi ${remaining} langkah lagi`
}

export const PROOF_MAX_BYTES = 8 * 1024 * 1024
export const PROOF_TYPES = ['image/jpeg', 'image/png', 'image/jpg']

export function validateProofFile(file: { type: string; size: number }): string | null {
  if (!PROOF_TYPES.includes(file.type)) return 'File harus berupa gambar JPG atau PNG.'
  if (file.size > PROOF_MAX_BYTES) return 'Ukuran file maksimal 8 MB.'
  return null
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`
}
