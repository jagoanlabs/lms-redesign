import React from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Lock } from 'lucide-react'
import logoAgtech from '../../assets/logo/agtech-black.png'

interface CheckoutLayoutProps {
  children: React.ReactNode
  /** Tujuan tombol kembali, mis. halaman detail kursus. */
  backTo: string
  backLabel?: string
}

/** Layout checkout yang fokus: tanpa sidebar/menu agar peserta tidak terdistraksi saat membayar. */
const CheckoutLayout: React.FC<CheckoutLayoutProps> = ({ children, backTo, backLabel = 'Kembali ke kursus' }) => {
  const name = localStorage.getItem('name') || sessionStorage.getItem('name') || ''

  return (
    <div className="min-h-screen bg-[#F7FAF7]">
      <header className="sticky top-0 z-40 border-b border-[#DDEADD] bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex min-w-0 items-center gap-3 sm:gap-5">
            <Link to="/" aria-label="Digital Agtech Indonesia, ke beranda" className="shrink-0">
              <img src={logoAgtech} alt="Digital Agtech Indonesia" className="h-9 w-auto object-contain" />
            </Link>
            <span className="hidden h-6 w-px bg-[#DDEADD] sm:block" aria-hidden="true" />
            <Link
              to={backTo}
              className="inline-flex min-w-0 items-center gap-1.5 rounded-full px-2.5 py-1.5 text-sm font-medium text-[#4A5A4A] transition hover:bg-[#F4F7EA] hover:text-[#1A4602]"
            >
              <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span className="truncate">{backLabel}</span>
            </Link>
          </div>
          <div className="flex shrink-0 items-center gap-3">
            <span className="hidden items-center gap-1.5 text-xs font-semibold text-[#587B18] sm:inline-flex">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Checkout
            </span>
            {name && (
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#F0F7E0] text-xs font-bold uppercase text-[#1A4602]" title={name}>
                {name.trim().slice(0, 2)}
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1200px] px-4 pb-32 pt-6 sm:px-6 lg:pb-12 lg:pt-8">{children}</main>
    </div>
  )
}

export default CheckoutLayout
