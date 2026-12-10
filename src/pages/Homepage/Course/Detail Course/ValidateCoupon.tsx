import React, { useId, useState } from 'react'
import { BadgeCheck, Loader2, X, XCircle } from 'lucide-react'
import { applyCoupon } from '../../../../utils/api/courses/enrollmentApi'

export interface AppliedCoupon {
  code: string
  name: string | null
  discount_type: 'percentage' | 'fixed' | string
  /** Nilai kupon apa adanya: persen (25) atau nominal rupiah (50000). */
  discount_value: number
  /** Potongan rupiah terhadap harga kursus saat ini. */
  discount_amount: number
  end_date: string | null
}

interface ValidateCouponProps {
  courseId: string
  /** Harga dasar perhitungan kupon, sama dengan halaman pembayaran (course.price). */
  basePrice: number
  appliedCoupon: AppliedCoupon | null
  onChange: (coupon: AppliedCoupon | null) => void
  formatRupiah: (value: number) => string
}

const formatDate = (value: string | null) => {
  if (!value) return null
  const date = new Date(value.replace(' ', 'T'))
  if (Number.isNaN(date.getTime())) return null
  return date.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })
}

/** Kode kupon di kartu detail kursus: divalidasi untuk kursus ini, lalu dibawa ke halaman pembayaran. */
const ValidateCoupon: React.FC<ValidateCouponProps> = ({ courseId, basePrice, appliedCoupon, onChange, formatRupiah }) => {
  const [code, setCode] = useState('')
  const [error, setError] = useState('')
  const [isValidating, setIsValidating] = useState(false)
  const uid = useId()
  const inputId = `${uid}-coupon`
  const errorId = `${uid}-coupon-error`
  const hintId = `${uid}-coupon-hint`

  const submit = async (event: React.FormEvent) => {
    event.preventDefault()
    const value = code.trim().toUpperCase()
    if (!value) {
      setError('Masukkan kode kupon terlebih dahulu.')
      return
    }
    setIsValidating(true)
    setError('')
    try {
      const result = (await applyCoupon(value, courseId, basePrice)) as {
        success: boolean
        error?: string
        discount_amount?: number
        data?: Record<string, any>
      }
      if (!result?.success || !result.data) {
        setError(result?.error || 'Kupon tidak valid atau sudah tidak berlaku.')
        return
      }
      onChange({
        code: String(result.data.code || value).toUpperCase(),
        name: result.data.name ?? null,
        discount_type: result.data.type || result.data.discount_type,
        discount_value: Number(result.data.discount_value) || 0,
        discount_amount: Math.round(Number(result.discount_amount) || 0),
        end_date: result.data.end_date ?? null,
      })
      setCode('')
    } catch {
      setError('Gagal memeriksa kupon. Periksa koneksi Anda lalu coba lagi.')
    } finally {
      setIsValidating(false)
    }
  }

  if (appliedCoupon) {
    const until = formatDate(appliedCoupon.end_date)
    const valueLabel =
      appliedCoupon.discount_type === 'percentage'
        ? `${appliedCoupon.discount_value}%`
        : formatRupiah(appliedCoupon.discount_value)
    return (
      <div className="rounded-xl border border-[#D6DFBD] bg-[#F0F7E0] p-3 text-sm text-[#1A4602]" role="status">
        <div className="flex items-start gap-2.5">
          <BadgeCheck className="mt-0.5 h-5 w-5 shrink-0 text-[#587B18]" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">
              <span className="font-mono font-bold tracking-wide">{appliedCoupon.code}</span> diterapkan
            </p>
            {appliedCoupon.name && <p className="text-xs font-medium text-[#1A4602]/90">{appliedCoupon.name}</p>}
            <p className="text-xs text-[#1A4602]/80">
              Potongan {valueLabel}
              {appliedCoupon.discount_type === 'percentage' && appliedCoupon.discount_amount > 0
                ? ` · hemat ${formatRupiah(appliedCoupon.discount_amount)}`
                : ''}
            </p>
            {until && <p className="text-xs text-[#1A4602]/70">Berlaku hingga {until}</p>}
            <p className="mt-1 text-xs text-[#1A4602]/70">Kupon otomatis terpasang di halaman pembayaran.</p>
          </div>
          <button
            type="button"
            onClick={() => onChange(null)}
            className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-[#1A4602] transition hover:bg-white/70"
            aria-label={`Hapus kupon ${appliedCoupon.code}`}
            title="Hapus kupon"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="w-full">
      <form onSubmit={submit} className="flex w-full gap-2" noValidate>
        <label htmlFor={inputId} className="sr-only">
          Kode kupon
        </label>
        <div className="min-w-0 flex-1">
          <input
            id={inputId}
            type="text"
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase())
              if (error) setError('')
            }}
            placeholder="Kode kupon"
            autoComplete="off"
            spellCheck={false}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : hintId}
            className="h-11 w-full rounded-xl border border-[#DDEADD] bg-[#F7FAF7] px-3.5 font-mono text-sm uppercase tracking-wide text-[#1A1F1A] placeholder:font-sans placeholder:normal-case placeholder:tracking-normal placeholder:text-[#4A5A4A]/65 focus:border-[#587B18] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#C9D829]/50"
            disabled={isValidating}
          />
        </div>
        <button
          type="submit"
          disabled={isValidating}
          className="flex h-11 cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-xl bg-[#587B18] px-5 text-sm font-semibold text-white transition-colors hover:bg-[#4A6A12] disabled:bg-[#9FB57C]"
        >
          {isValidating && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {isValidating ? 'Memeriksa' : 'Terapkan'}
        </button>
      </form>
      {error ? (
        <p id={errorId} className="mt-2 flex items-start gap-1.5 text-xs font-medium text-red-600" role="alert">
          <XCircle className="mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {error}
        </p>
      ) : (
        <p id={hintId} className="mt-2 text-xs text-[#4A5A4A]/80">
          Punya kode promo dari mentor? Masukkan untuk melihat harga setelah potongan.
        </p>
      )}
    </div>
  )
}

export default ValidateCoupon
