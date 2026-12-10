import React, { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { CreditCard, LogIn, PlayCircle, ShieldCheck, TicketPercent, UserPlus, X } from 'lucide-react'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { authUrl } from '../../../../utils/checkoutRedirect'

interface GuestAuthDialogProps {
  open: boolean
  onClose: () => void
  redirect: string
  isFree: boolean
  title?: string
  thumbnail?: string | null
  priceLabel: string
  strikeLabel?: string | null
  couponCode?: string | null
}

const PAID_STEPS = [
  { icon: LogIn, title: 'Masuk atau daftar gratis', text: 'Hanya perlu email, tidak sampai satu menit.' },
  { icon: CreditCard, title: 'Transfer & unggah bukti', text: 'Rincian rekening tampil di halaman pembayaran.' },
  { icon: ShieldCheck, title: 'Akses dibuka', text: 'Kursus aktif setelah pembayaran diverifikasi mentor.' },
]

const FREE_STEPS = [
  { icon: LogIn, title: 'Masuk atau daftar gratis', text: 'Hanya perlu email, tidak sampai satu menit.' },
  { icon: PlayCircle, title: 'Langsung belajar', text: 'Anda kembali ke kursus ini dan bisa langsung mulai.' },
]

/** Dialog untuk tamu yang menekan Beli/Dapatkan: jelaskan langkahnya sebelum diarahkan ke login. */
const GuestAuthDialog: React.FC<GuestAuthDialogProps> = ({
  open,
  onClose,
  redirect,
  isFree,
  title,
  thumbnail,
  priceLabel,
  strikeLabel,
  couponCode,
}) => {
  const titleId = useId()
  const primaryRef = useRef<HTMLAnchorElement>(null)

  useEffect(() => {
    if (!open) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', onKey)
    const overflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    primaryRef.current?.focus()
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = overflow
      previous?.focus?.()
    }
  }, [open, onClose])

  if (!open) return null
  const steps = isFree ? FREE_STEPS : PAID_STEPS

  return createPortal(
    <div className="fixed inset-0 z-[300] flex items-end justify-center sm:items-center sm:p-4">
      <div className="absolute inset-0 bg-[#1A1F1A]/50 backdrop-blur-[2px]" onClick={onClose} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className="relative max-h-[92vh] w-full overflow-y-auto rounded-t-[24px] bg-white shadow-2xl sm:max-w-[440px] sm:rounded-[24px]"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup"
          className="absolute right-3 top-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 text-[#4A5A4A] shadow-sm transition hover:bg-[#F4F7EA] hover:text-[#1A1F1A]"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>

        <div className="p-6 pb-5">
          <p className="text-xs font-bold uppercase tracking-[0.12em] text-[#587B18]">
            {isFree ? 'Kursus gratis' : 'Satu langkah lagi'}
          </p>
          <h2 id={titleId} className="mt-1 pr-8 text-xl font-bold leading-snug text-[#1A1F1A]">
            {isFree ? 'Masuk untuk mulai belajar' : 'Masuk untuk melanjutkan pembelian'}
          </h2>

          {/* Ringkasan kursus */}
          <div className="mt-4 flex gap-3 rounded-2xl border border-[#DDEADD] bg-[#F7FAF7] p-3">
            <div className="h-14 w-20 shrink-0 overflow-hidden rounded-lg bg-[#F0F7E0]">
              {thumbnail && (
                <img
                  src={getAssetUrl(thumbnail)}
                  alt=""
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none'
                  }}
                />
              )}
            </div>
            <div className="min-w-0">
              <p className="line-clamp-2 text-sm font-semibold text-[#1A1F1A]">{title}</p>
              <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
                <span className="text-base font-bold text-[#1A4602]">{priceLabel}</span>
                {strikeLabel && <span className="text-xs text-[#4A5A4A]/60 line-through">{strikeLabel}</span>}
              </p>
            </div>
          </div>
          {couponCode && (
            <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-[#1A4602]">
              <TicketPercent className="h-3.5 w-3.5" aria-hidden="true" />
              Kupon <strong>{couponCode}</strong> tetap terpasang setelah Anda masuk.
            </p>
          )}

          {/* Langkah */}
          <ol className="mt-5 space-y-3">
            {steps.map((step, i) => (
              <li key={step.title} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F4F7EA] text-[#587B18]">
                  <step.icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="text-sm">
                  <p className="font-semibold text-[#1A1F1A]">
                    {i + 1}. {step.title}
                  </p>
                  <p className="text-xs text-[#4A5A4A]">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-2 border-t border-[#DDEADD] bg-[#F7FAF7] p-4 sm:flex-row-reverse">
          <Link
            ref={primaryRef}
            to={authUrl('login', redirect)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#587B18] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#4A6A12] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D829] focus-visible:ring-offset-2"
          >
            <LogIn className="h-4 w-4" aria-hidden="true" /> Masuk
          </Link>
          <Link
            to={authUrl('register', redirect)}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#587B18] bg-white px-5 py-3 text-sm font-semibold text-[#587B18] transition hover:bg-[#F4F7EA] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D829] focus-visible:ring-offset-2"
          >
            <UserPlus className="h-4 w-4" aria-hidden="true" /> Daftar Gratis
          </Link>
        </div>
      </div>
    </div>,
    document.body,
  )
}

export default GuestAuthDialog
