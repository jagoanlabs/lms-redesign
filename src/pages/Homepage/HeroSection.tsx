import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiArrowRight, FiBookOpen, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { Button } from '../../components/ui/button'
import {
  getPublicSystemComponents,
  resolveSystemAssetUrl,
} from '../../utils/api/systemComponents/systemComponentApi'

const HERO_BG_URLS = [
  'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1920&q=80',
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=1920&q=80',
]

export interface HeroSlideItem {
  src: string
  title?: string | null
  subtitle?: string | null
  description?: string | null
}

interface HeroSectionProps {
  title?: string
  subtitle?: string
  description?: string
  primaryLabel?: string
  secondaryLabel?: string
  backgroundImage?: string
  backgroundImages?: string[]
  initialSlides?: HeroSlideItem[]
  autoPlayMs?: number
}

const HeroSection: React.FC<HeroSectionProps> = ({
  title = 'Temukan Potensi Anda',
  subtitle = 'di Digital Agtech Indonesia',
  description = 'Belajar langsung dari mentor profesional, bangun portofolio nyata, dan raih karir impian di dunia digital. Semua materi, komunitas, dan dukungan karir tersedia untuk Anda mulai dari sekarang.',
  primaryLabel = 'Mulai Belajar Sekarang',
  secondaryLabel = 'Lihat Kursus',
  backgroundImage,
  backgroundImages = HERO_BG_URLS,
  initialSlides,
  autoPlayMs = 5000,
}) => {
  const navigate = useNavigate()
  const hasPreloaded = initialSlides !== undefined
  const [remoteSlides, setRemoteSlides] = useState<HeroSlideItem[]>(
    () => (hasPreloaded ? initialSlides : []),
  )

  useEffect(() => {
    if (hasPreloaded) return
    let active = true
    getPublicSystemComponents('hero_image').then((list) => {
      if (!active) return
      const activeSlides = list
        .filter((item) => item.is_active && item.value)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((item) => ({
          src: resolveSystemAssetUrl(item.value),
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
        }))
        .filter((s) => Boolean(s.src))
      setRemoteSlides(activeSlides)
    })
    return () => {
      active = false
    }
  }, [hasPreloaded])

  const fallbackUrls =
    backgroundImage && !backgroundImages.includes(backgroundImage)
      ? [backgroundImage, ...backgroundImages]
      : backgroundImages.length > 0
      ? backgroundImages
      : HERO_BG_URLS

  const slides =
    remoteSlides.length > 0
      ? remoteSlides
      : fallbackUrls.map((src) => ({ src, title: null, subtitle: null, description: null }))

  const [activeIndex, setActiveIndex] = useState(0)
  const [failedSlides, setFailedSlides] = useState<Record<number, boolean>>({})

  const currentSlide = slides[activeIndex] || slides[0]
  const displayTitle = currentSlide?.title || title
  const displaySubtitle = currentSlide?.subtitle || subtitle
  const displayDescription = currentSlide?.description || description

  useEffect(() => {
    if (slides.length <= 1) return
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % slides.length)
    }, autoPlayMs)
    return () => window.clearInterval(timer)
  }, [slides.length, autoPlayMs])

  const goPrev = () => {
    setActiveIndex((prev) => (prev - 1 + slides.length) % slides.length)
  }

  const goNext = () => {
    setActiveIndex((prev) => (prev + 1) % slides.length)
  }

  const handlePrimaryClick = () => {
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

  return (
    <section
      className="relative w-full bg-white overflow-hidden"
      aria-label="Bagian Hero Digital Agtech Indonesia"
    >
      <div className="relative w-full min-h-[calc(100svh-72px)] sm:min-h-[calc(100svh-80px)] flex items-center">
        {/* Background Carousel Slides */}
        {slides.map((slide, index) => {
          const isActive = index === activeIndex
          const hasError = failedSlides[index]
          return (
            <div
              key={`${slide.src}-${index}`}
              aria-hidden="true"
              className={`pointer-events-none select-none absolute inset-0 transition-opacity duration-700 ease-in-out ${
                isActive ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {!hasError ? (
                <img
                  src={slide.src}
                  alt=""
                  onError={() =>
                    setFailedSlides((prev) => ({ ...prev, [index]: true }))
                  }
                  className="w-full h-full object-cover object-right"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-r from-white via-[#F0F7E0] to-[#C9D829]/45" />
              )}
            </div>
          )
        })}

        {/* White-from-left gradient overlay agar teks kiri tetap kontras */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.96)_0%,rgba(255,255,255,0.88)_62%,rgba(255,255,255,0.45)_100%)] md:bg-[linear-gradient(90deg,#FFFFFF_0%,rgba(255,255,255,0.96)_36%,rgba(255,255,255,0.75)_54%,rgba(255,255,255,0.15)_76%,transparent_100%)]"
        />

        {/* Konten kiri */}
        <div className="relative z-10 w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-xl text-left">
            <motion.h1
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="text-3xl sm:text-5xl lg:text-[54px] font-bold text-[#1A1F1A] leading-[1.08] tracking-[-0.02em] mb-5"
            >
              <span className="block">{displayTitle}</span>
              <span className="block text-[#587B18] mt-1">{displaySubtitle}</span>
            </motion.h1>
            <h2 className="sr-only">Platform Kursus Online Terbaik Indonesia</h2>

            <motion.p
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
              className="text-sm sm:text-base lg:text-[17px] text-[#4A5A4A] leading-[1.65] mb-8"
            >
              {displayDescription}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
              className="flex flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center"
            >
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
                onClick={() => navigate('/courses')}
                aria-label={secondaryLabel}
                className="w-full sm:w-auto"
              >
                <FiBookOpen className="w-4 h-4" />
                {secondaryLabel}
                <FiArrowRight className="w-4 h-4" />
              </Button>
            </motion.div>
          </div>
        </div>

        {/* Carousel Controls (dots + prev/next) */}
        {slides.length > 1 && (
          <div className="absolute bottom-5 right-4 sm:right-6 lg:right-8 z-20 flex items-center gap-3">
            <div className="flex items-center gap-1.5 bg-white/85 backdrop-blur-sm border border-[#DDEADD] rounded-full px-2.5 py-1.5 shadow-sm">
              {slides.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => setActiveIndex(index)}
                  aria-label={`Slide ${index + 1}`}
                  aria-current={index === activeIndex ? 'true' : undefined}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    index === activeIndex
                      ? 'w-6 bg-[#587B18]'
                      : 'w-2 bg-[#D6DFBD] hover:bg-[#587B18]/60'
                  }`}
                />
              ))}
            </div>

            <div className="hidden sm:flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Slide sebelumnya"
                className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm border border-[#DDEADD] text-[#1A4602] hover:bg-[#F0F7E0] hover:border-[#587B18] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <FiChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Slide berikutnya"
                className="w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm border border-[#DDEADD] text-[#1A4602] hover:bg-[#F0F7E0] hover:border-[#587B18] flex items-center justify-center shadow-sm transition-colors cursor-pointer"
              >
                <FiChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

export default HeroSection
