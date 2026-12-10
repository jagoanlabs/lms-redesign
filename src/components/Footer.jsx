import React, { useState, useEffect } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { FiArrowRight } from 'react-icons/fi'
import useScroll from '../context/useScroll'
import logoFooter from '../assets/logo/agtech-white.png'
import { getPublicSystemComponents } from '../utils/api/systemComponents/systemComponentApi'
import { renderSocialIcon } from '../utils/socialIcons'
import { useCourseCategories } from '../hooks/queries/courses'
import { DEFAULT_DESCRIPTION } from '../utils/seo'

const MAX_CATEGORIES = 5

const PARTNERS = 'ACIAR, Kementerian Pertanian, Universitas Brawijaya, dan Beanstalk'

// Bagian di beranda: tautan asli (bisa dirayapi), diklik akan scroll halus
const EXPLORE_LINKS = [
  { label: 'Semua Kursus', to: '/courses' },
  { label: 'Tentang Kami', section: 'about' },
  { label: 'Testimoni', section: 'testimonial' },
  { label: 'Mitra', section: 'partner' },
]

const SUPPORT_LINKS = [
  { label: 'Hubungi Kami', section: 'contact' },
  { label: 'Pertanyaan Umum (FAQ)', section: 'faq' },
  { label: 'Verifikasi Sertifikat', to: '/sertifikat/verifikasi' },
  { label: 'Daftar Akun', to: '/register' },
  { label: 'Masuk', to: '/login' },
]

const linkClass =
  'inline-block py-1 text-white/70 hover:text-[#C9D829] focus-visible:text-[#C9D829] focus:outline-none transition-colors duration-200'

const headingClass = 'text-white font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-[0.08em]'

const Footer = () => {
  const [showScroll, setShowScroll] = useState(false)
  const [socialLinks, setSocialLinks] = useState([])
  const { showScrollToTop } = useScroll()
  const navigate = useNavigate()
  const location = useLocation()
  const categoriesQuery = useCourseCategories()
  const categories = (categoriesQuery.data ?? [])
    .filter((c) => c && c.id != null && c.name)
    .slice(0, MAX_CATEGORIES)

  useEffect(() => {
    let active = true
    getPublicSystemComponents('social_link').then((list) => {
      if (!active) return
      const activeLinks = list
        .filter((i) => i.is_active && i.value)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
      setSocialLinks(activeLinks)
    })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    const handleScroll = () => setShowScroll(window.scrollY > 200)
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Link footer sering diklik dari bawah halaman yang sama (mis. /courses)
  const toTop = () => window.scrollTo({ top: 0 })

  // Scroll halus ke bagian beranda; dari halaman lain pindah ke beranda dulu
  const scrollToSection = (id) => {
    const performScroll = () => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
    // Dari halaman lain, beranda sendiri yang scroll ke hash setelah kontennya tampil
    if (location.pathname !== '/') navigate(`/#${id}`)
    else performScroll()
  }

  const renderLink = (item) =>
    item.to ? (
      <Link to={item.to} onClick={toTop} className={linkClass}>
        {item.label}
      </Link>
    ) : (
      <a
        href={`/#${item.section}`}
        onClick={(e) => {
          e.preventDefault()
          scrollToSection(item.section)
        }}
        className={linkClass}
      >
        {item.label}
      </a>
    )

  const isStartCoursePage = location.pathname.includes('/student/course')
  const year = new Date().getFullYear()

  return (
    <footer id="footer" className="bg-[#081501] text-white pt-12 sm:pt-14 lg:pt-16 pb-0 px-4 sm:px-6 lg:px-8 w-full mt-auto">
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] gap-x-6 gap-y-10 lg:gap-12 border-b border-white/15 pb-10">
          {/* Brand */}
          <div className="col-span-2 lg:col-span-1 max-w-sm">
            <Link to="/" aria-label="Digital Agtech Indonesia, kembali ke beranda" className="inline-block mb-4">
              <img src={logoFooter} alt="Digital Agtech Indonesia" className="h-11 sm:h-12 w-auto object-contain" />
            </Link>
            <p className="text-white/70 text-sm sm:text-[15px] leading-relaxed mb-5">{DEFAULT_DESCRIPTION}</p>
            {socialLinks.length > 0 && (
              <ul className="flex flex-wrap gap-2.5" aria-label="Media sosial">
                {socialLinks.map((item) => (
                  <li key={item.id}>
                    <a
                      href={item.value}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={item.key || 'Media sosial'}
                      title={item.key || undefined}
                      className="w-9 h-9 rounded-[8px] bg-white/10 text-white flex items-center justify-center hover:bg-[#C9D829] hover:text-[#1A4602] transition-colors duration-200"
                    >
                      {renderSocialIcon(item.icon, item.key, 'w-4 h-4')}
                    </a>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Jelajahi */}
          <nav aria-labelledby="footer-explore">
            <h3 id="footer-explore" className={headingClass}>
              Jelajahi
            </h3>
            <ul className="space-y-1.5 text-sm sm:text-[15px]">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>{renderLink(item)}</li>
              ))}
            </ul>
          </nav>

          {/* Kategori: dari data kategori kursus; disembunyikan bila belum ada */}
          {categories.length > 0 && (
            <nav aria-labelledby="footer-categories">
              <h3 id="footer-categories" className={headingClass}>
                Kategori
              </h3>
              <ul className="space-y-1.5 text-sm sm:text-[15px]">
                {categories.map((c) => (
                  <li key={c.id}>
                    <Link to={`/courses?category=${encodeURIComponent(c.name)}`} onClick={toTop} className={linkClass}>
                      {c.name}
                    </Link>
                  </li>
                ))}
                <li>
                  <Link
                    to="/courses"
                    onClick={toTop}
                    className="inline-flex items-center gap-1.5 py-1 font-semibold text-[#C9D829] hover:text-white transition-colors duration-200"
                  >
                    Lihat semua <FiArrowRight size={14} aria-hidden="true" />
                  </Link>
                </li>
              </ul>
            </nav>
          )}

          {/* Bantuan */}
          <nav aria-labelledby="footer-support">
            <h3 id="footer-support" className={headingClass}>
              Bantuan
            </h3>
            <ul className="space-y-1.5 text-sm sm:text-[15px]">
              {SUPPORT_LINKS.map((item) => (
                <li key={item.label}>{renderLink(item)}</li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="py-6 sm:py-7 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-white/55 text-xs sm:text-sm">
          <p>
            &copy; {year} Digital Agtech Indonesia. Hak cipta dilindungi.
          </p>
          <p>Inisiatif kolaborasi {PARTNERS}.</p>
        </div>
      </div>

      {!isStartCoursePage && showScrollToTop && (
        <button
          type="button"
          onClick={scrollToTop}
          className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 transition-all duration-500 focus:outline-none hover:scale-105 hidden md:block
            ${showScroll ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-8 pointer-events-none'}`}
          aria-label="Kembali ke atas"
        >
          <span className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-[#587B18] shadow-[0_12px_40px_rgba(26,70,2,0.16)] hover:bg-[#F0F7E0] transition-all duration-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.2}
              stroke="#587B18"
              className="w-6 h-6 sm:w-7 sm:h-7"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" stroke="#587B18" strokeWidth="2.2" fill="none" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 16V8M12 8l-4 4M12 8l4 4" />
            </svg>
          </span>
        </button>
      )}
    </footer>
  )
}

export default Footer
