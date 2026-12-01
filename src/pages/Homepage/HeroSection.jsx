import React from 'react'
import { FiSend, FiBookOpen } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'

function HeroBackground() {
  return (
    <>
      <div
        className="pointer-events-none select-none absolute -top-16 right-0 w-[300px] h-[300px] sm:w-[400px] sm:h-[400px] rounded-full bg-yellow-100 opacity-40 blur-[100px] z-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none select-none absolute left-4 bottom-40 w-[340px] h-[180px] sm:w-[420px] sm:h-[240px] rounded-full bg-pink-400 opacity-60 blur-[90px] z-0 animate-blurPulse"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none select-none absolute inset-0 z-0"
        style={{
          background:
            'linear-gradient(120deg, rgba(255,255,200,0.10) 0%, rgba(255,255,255,0.8) 50%, rgba(255,192,203,0.08) 100%)',
        }}
        aria-hidden="true"
      />
    </>
  )
}

// Komponen Button reusable
const HeroButton = ({
  onClick,
  children,
  className,
  ariaLabel,
  icon: Icon,
  ...props
}) => (
  <button
    onClick={onClick}
    className={`group w-full sm:w-auto px-7 sm:px-8 py-4 rounded-lg font-semibold shadow-lg transition-all duration-200 text-base flex items-center justify-center gap-2 focus:outline-none focus:ring-2 focus:ring-pink-400 focus:ring-offset-2 ${className}`}
    aria-label={ariaLabel}
    tabIndex={0}
    {...props}
  >
    {Icon && <Icon className="w-5 h-5 mr-2" />}
    {children}
  </button>
)

// HeroSection dengan props
const HeroSection = ({
  title = 'Temukan Potensi Anda',
  subtitle = 'di Jagoan Academy',
  description = 'Belajar langsung dari mentor profesional, bangun portofolio nyata, dan raih karir impian di dunia digital. Semua materi, komunitas, dan dukungan karir tersedia untuk Anda mulai dari sekarang.',
  primaryLabel = 'Mulai Belajar Sekarang',
  secondaryLabel = 'Lihat Kursus',
}) => {
  const navigate = useNavigate()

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
    // Navigate to View All Course page
    navigate('/courses')
  }

  return (
    <section
      className="relative w-full min-h-screen flex flex-col justify-center items-center bg-white overflow-hidden px-4 sm:px-6 lg:px-8"
      aria-label="Bagian Hero Jagoan Academy"
    >
      <HeroBackground />
      <div
        className="relative text-center mt-4 sm:mt-8 lg:mt-12 mb-8 sm:mb-12 max-w-4xl mx-auto animate-fade-in"
        style={{
          animation: 'fadeInUp 1s cubic-bezier(.23,1.02,.32,1) 0s both',
        }}
      >
        <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-4 sm:mb-6">
          <span className="block">{title}</span>
          <span className="text-pink-600 block mt-2">{subtitle}</span>
        </h1>
        <h2 className="sr-only">Platform Kursus Online Terbaik Indonesia</h2>
        <p className="mt-4 sm:mt-6 text-base sm:text-lg md:text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed px-4 sm:px-0">
          {description}
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 sm:gap-5 justify-center items-center px-4 sm:px-0">
          <HeroButton
            onClick={handlePrimaryClick}
            className="bg-pink-600 text-white hover:bg-pink-700 hover:shadow-xl focus:ring-pink-400"
            ariaLabel={primaryLabel}
            icon={FiSend}
          >
            {primaryLabel}
          </HeroButton>
          <HeroButton
            onClick={handleSecondaryClick}
            className="border-2 border-pink-500 text-pink-600 bg-white hover:bg-pink-50 hover:border-pink-600 focus:ring-pink-200"
            ariaLabel={secondaryLabel}
            icon={FiBookOpen}
          >
            {secondaryLabel}
          </HeroButton>
        </div>
      </div>
      <style>
        {`
          @keyframes fadeInUp {
            from {
              opacity: 0;
              transform: translate3d(0, 60px, 0);
            }
            to {
              opacity: 1;
              transform: none;
            }
          }
          .animate-fade-in {
            animation: fadeInUp 1s cubic-bezier(.23,1.02,.32,1) 0s both;
          }
        `}
      </style>
    </section>
  )
}

export default HeroSection
