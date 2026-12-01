import React, { useState } from 'react'
import { FiArrowRight, FiBookOpen } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/button'

const HERO_BG_URL =
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80'

// HeroSection dengan props (data & copy LMS tetap dipertahankan)
const HeroSection = ({
  title = 'Temukan Potensi Anda',
  subtitle = 'di Jagoan Academy',
  description = 'Belajar langsung dari mentor profesional, bangun portofolio nyata, dan raih karir impian di dunia digital. Semua materi, komunitas, dan dukungan karir tersedia untuk Anda mulai dari sekarang.',
  primaryLabel = 'Mulai Belajar Sekarang',
  secondaryLabel = 'Lihat Kursus',
  backgroundImage = HERO_BG_URL,
}) => {
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)

  const handlePrimaryClick = () => {
    // Cek token langsung dari storage untuk keandalan
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    const role = localStorage.getItem('role') || sessionStorage.getItem('role')

    if (token) {
      if (role === 'mentor') {
        navigate('/dashboard-mentor')
      } else if (role === 'participant') {
        navigate('/dashboard-student')
      } else {
        navigate('/dashboard')
      }
    } else {
      navigate('/login')
    }
  }

  const handleSecondaryClick = () => {
    navigate('/courses')
  }

  return (
    <section
      className="relative w-full bg-white overflow-hidden"
      aria-label="Bagian Hero Jagoan Academy"
    >
      <div className="relative max-w-[1440px] mx-auto min-h-[480px] sm:min-h-[540px] lg:min-h-[600px] flex items-center">
        {/* Background image (atau fallback gradasi hijau lembut jika offline) */}
        {!imgError ? (
          <img
            src={backgroundImage}
            alt=""
            aria-hidden="true"
            onError={() => setImgError(true)}
            className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-right"
          />
        ) : (
          <div
            aria-hidden="true"
            className="pointer-events-none select-none absolute inset-0 bg-gradient-to-r from-white via-[#F0F7E0] to-[#C9D829]/45"
          />
        )}

        {/* White-from-left gradient overlay agar teks kiri kontras dan terbaca */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.88)_62%,rgba(255,255,255,0.45)_100%)] md:bg-[linear-gradient(90deg,#FFFFFF_0%,rgba(255,255,255,0.96)_36%,rgba(255,255,255,0.75)_54%,rgba(255,255,255,0.15)_76%,transparent_100%)]"
        />

        {/* Konten kiri */}
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24">
          <div className="max-w-xl text-left">
            <h1 className="text-3xl sm:text-5xl lg:text-[54px] font-bold text-[#1A1F1A] leading-[1.08] tracking-[-0.02em] mb-5">
              <span className="block">{title}</span>
              <span className="block text-[#587B18] mt-1">{subtitle}</span>
            </h1>
            <h2 className="sr-only">Platform Kursus Online Terbaik Indonesia</h2>

            <p className="text-sm sm:text-base lg:text-[17px] text-[#4A5A4A] leading-[1.65] mb-8">
              {description}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center">
              <Button
                variant="primary"
                size="lg"
                onClick={handlePrimaryClick}
                aria-label={primaryLabel}
                className="w-full sm:w-auto"
              >
                {primaryLabel}
                <FiArrowRight className="w-4 h-4" />
              </Button>
              <Button
                variant="lime"
                size="lg"
                onClick={handleSecondaryClick}
                aria-label={secondaryLabel}
                className="w-full sm:w-auto"
              >
                <FiBookOpen className="w-4 h-4" />
                {secondaryLabel}
                <FiArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default HeroSection
