import React, { useState } from 'react'
import { FaCheckCircle, FaTimesCircle } from 'react-icons/fa'
import { validateCoupon as validateCouponAPI } from '../../../../utils/api/management/coupon'

export interface AppliedCoupon {
  name: string
  discount_value: number
  discount_type: 'percentage' | 'fixed' | string
  end_date: string
  code: string
}

interface ValidateCouponProps {
  onCouponApplied?: (coupon: AppliedCoupon) => void
}

const ValidateCoupon: React.FC<ValidateCouponProps> = ({ onCouponApplied }) => {
  const [couponCode, setCouponCode] = useState('')
  const [couponStatus, setCouponStatus] = useState<'valid' | 'invalid' | 'error' | null>(null)
  const [couponMessage, setCouponMessage] = useState('')
  const [couponData, setCouponData] = useState<AppliedCoupon | null>(null)
  const [isValidating, setIsValidating] = useState(false)

  const validateCoupon = async () => {
    if (!couponCode.trim()) return

    setIsValidating(true)
    setCouponData(null)

    try {
      const response = await validateCouponAPI(couponCode.trim().toUpperCase())

      if (response && response.data) {
        const raw = response.data
        const formattedData: AppliedCoupon = {
          name: raw.name,
          discount_value: parseInt(raw.discount_value, 10) || 0,
          discount_type: raw.type,
          end_date: raw.end_date,
          code: raw.code,
        }

        setCouponStatus('valid')
        setCouponMessage(response.message || 'Kupon berhasil digunakan!')
        setCouponData(formattedData)
        onCouponApplied?.(formattedData)
      } else {
        setCouponStatus('invalid')
        setCouponMessage('Kupon tidak valid atau sudah tidak berlaku')
      }
    } catch (error: any) {
      if (error?.response?.data) {
        setCouponStatus('invalid')
        setCouponMessage(
          error.response.data.message || 'Kupon tidak valid atau sudah tidak berlaku',
        )
      } else {
        setCouponStatus('error')
        setCouponMessage('Terjadi kesalahan saat memvalidasi kupon')
      }
    } finally {
      setIsValidating(false)
    }
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault()
          validateCoupon()
        }}
        className="flex flex-col gap-2 w-full"
      >
        <div className="flex gap-2 w-full">
          <input
            type="text"
            value={couponCode}
            onChange={(e) => setCouponCode(e.target.value)}
            placeholder="Masukkan Kode Kupon"
            className="flex-1 min-w-0 border border-[#DDEADD] bg-[#F7FAF7] focus:bg-white rounded-xl px-3.5 h-11 text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/65 focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50"
            disabled={isValidating}
          />
          <button
            type="submit"
            disabled={isValidating}
            className="bg-[#587B18] text-white px-5 h-11 rounded-xl hover:bg-[#4A6A12] disabled:bg-[#9FB57C] whitespace-nowrap flex items-center justify-center text-sm font-semibold transition-colors cursor-pointer"
          >
            {isValidating ? 'Memvalidasi...' : 'Terapkan'}
          </button>
        </div>
      </form>

      {couponStatus && (
        <div
          className={`mt-2.5 p-3 rounded-xl border text-sm ${
            couponStatus === 'valid'
              ? 'bg-[#F0F7E0] border-[#D6DFBD] text-[#1A4602]'
              : 'bg-red-50 border-red-200 text-red-700'
          }`}
        >
          <div className="flex items-center gap-2">
            {couponStatus === 'valid' ? (
              <FaCheckCircle className="text-green-600" />
            ) : (
              <FaTimesCircle className="text-red-600" />
            )}
            <span>{couponMessage}</span>
          </div>

          {couponStatus === 'valid' && couponData && (
            <div className="mt-2 text-sm">
              <p className="font-semibold">{couponData.name}</p>
              <p>
                Diskon:{' '}
                {couponData.discount_type === 'percentage'
                  ? `${couponData.discount_value}%`
                  : `Rp ${couponData.discount_value.toLocaleString('id-ID')}`}
              </p>
              <p>
                Berlaku hingga:{' '}
                {new Date(couponData.end_date).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ValidateCoupon
