import React, { useState, useEffect } from 'react'
import { FaInstagram, FaGithub, FaLinkedin, FaEnvelope, FaGlobe } from 'react-icons/fa'
import useScroll from '../context/useScroll'
import logoFooter from '../assets/logo/agtech-white.png'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  getPublicSystemComponents,
  resolveSystemAssetUrl,
} from '../utils/api/systemComponents/systemComponentApi'

const renderFallbackSocialIcon = (key = '') => {
  const k = key.toLowerCase()
  if (k.includes('instagram')) return <FaInstagram />
  if (k.includes('linkedin')) return <FaLinkedin />
  if (k.includes('github')) return <FaGithub />
  if (k.includes('mail') || k.includes('email')) return <FaEnvelope />
  return <FaGlobe />
}

const Footer = () => {
  const [showScroll, setShowScroll] = useState(false)
  const [socialLinks, setSocialLinks] = useState([])
  const { showScrollToTop } = useScroll()
  const navigate = useNavigate()
  const location = useLocation()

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
    const handleScroll = () => {
      if (window.scrollY > 200) {
        setShowScroll(true)
      } else {
        setShowScroll(false)
      }
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Smooth scroll to a section by id. If not on home page, navigate there first.
  const scrollToSection = (id) => {
    const performScroll = () => {
      const el = document.getElementById(id)
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' })
      }
    }

    if (typeof window !== 'undefined' && location.pathname !== '/') {
      navigate('/')
      // Wait a tick for the home page to render, then scroll
      setTimeout(performScroll, 120)
    } else {
      performScroll()
    }
  }

  const isStartCoursePage =
    typeof window !== 'undefined' &&
    window.location.pathname.includes('/student/course')

  return (
    <footer className="bg-[#081501] text-white pt-12 sm:pt-14 lg:pt-16 pb-0 px-4 sm:px-6 lg:px-8 w-full mt-auto">
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12 border-b border-white/15 pb-8 sm:pb-10">
          {/* Brand & Desc */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h2 className="text-white font-extrabold text-xl sm:text-2xl mb-3">
              <img
                src={logoFooter}
                alt="Digital Agtech Indonesia"
                className="h-10 sm:h-12 w-auto object-contain mb-1"
              />
            </h2>
            <p className="text-white/75 mb-5 text-sm sm:text-[15px] leading-relaxed">
              Tingkatkan skill Anda ke level berikutnya.
            </p>
            <div className="flex gap-2.5 text-base">
              {socialLinks.length > 0 ? (
                socialLinks.map((item) => (
                  <a
                    key={item.id}
                    href={item.value}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={item.key || 'Social link'}
                    className="w-9 h-9 rounded-[8px] bg-[#C9D829] text-[#1A4602] flex items-center justify-center hover:bg-[#D4DC0A] transition-colors duration-200 overflow-hidden"
                  >
                    {item.icon ? (
                      <img
                        src={resolveSystemAssetUrl(item.icon)}
                        alt={item.key || 'Social'}
                        className="w-4 h-4 object-contain"
                      />
                    ) : (
                      renderFallbackSocialIcon(item.key || '')
                    )}
                  </a>
                ))
              ) : (
                <>
                  <a
                    href="https://www.instagram.com/jagoanindonesia.id?igsh=dGRqaGdoaTNzd2Jj"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Instagram Jagoan Indonesia"
                    className="w-9 h-9 rounded-[8px] bg-[#C9D829] text-[#1A4602] flex items-center justify-center hover:bg-[#D4DC0A] transition-colors duration-200"
                  >
                    <FaInstagram />
                  </a>
                  <span className="w-9 h-9 rounded-[8px] bg-[#C9D829] text-[#1A4602] flex items-center justify-center cursor-default select-none">
                    <FaGithub />
                  </span>
                  <a
                    href="https://www.linkedin.com/company/jagoan-indonesia/"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="LinkedIn Jagoan Indonesia"
                    className="w-9 h-9 rounded-[8px] bg-[#C9D829] text-[#1A4602] flex items-center justify-center hover:bg-[#D4DC0A] transition-colors duration-200"
                  >
                    <FaLinkedin />
                  </a>
                  <span className="w-9 h-9 rounded-[8px] bg-[#C9D829] text-[#1A4602] flex items-center justify-center cursor-default select-none">
                    <FaEnvelope />
                  </span>
                </>
              )}
            </div>
          </div>
          {/* Jelajahi */}
          <div>
            <h3 className="text-white font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-[0.08em]">
              JELAJAHI
            </h3>
            <ul className="space-y-2 text-sm sm:text-[15px]">
              <li>
                <a
                  href="#courses"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection('courses')
                  }}
                  className="text-white/72 hover:text-[#C9D829] transition-colors duration-200 block py-1"
                >
                  Semua Kursus
                </a>
              </li>
              <li>
                <a
                  href="#testimonial"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection('testimonial')
                  }}
                  className="text-white/72 hover:text-[#C9D829] transition-colors duration-200 block py-1"
                >
                  Testimoni
                </a>
              </li>
              <li>
                <a
                  href="#faq"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection('faq')
                  }}
                  className="text-white/72 hover:text-[#C9D829] transition-colors duration-200 block py-1"
                >
                  FAQ
                </a>
              </li>
              <li>
                <a
                  href="#partner"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection('partner')
                  }}
                  className="text-white/72 hover:text-[#C9D829] transition-colors duration-200 block py-1"
                >
                  Partner
                </a>
              </li>
            </ul>
          </div>
          {/* Kategori */}
          <div>
            <h3 className="text-white font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-[0.08em]">
              KATEGORI
            </h3>
            <ul className="space-y-2 text-sm sm:text-[15px]">
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Web Development
                </span>
              </li>
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Data Science
                </span>
              </li>
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  UI/UX Design
                </span>
              </li>
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Marketing
                </span>
              </li>
            </ul>
          </div>
          {/* Dukungan */}
          <div>
            <h3 className="text-white font-bold mb-3 sm:mb-4 text-xs sm:text-sm uppercase tracking-[0.08em]">
              DUKUNGAN
            </h3>
            <ul className="space-y-2 text-sm sm:text-[15px]">
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Hubungi Kami
                </span>
              </li>
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Pusat Bantuan
                </span>
              </li>
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Syarat & Ketentuan
                </span>
              </li>
              <li>
                <span className="block py-1 text-white/72 cursor-default select-none">
                  Kebijakan Privasi
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="py-6 sm:py-7 text-center sm:text-left text-white/60 text-xs sm:text-sm">
          &copy; 2026 Digital Agtech Indonesia. All rights reserved.
        </div>
      </div>
      {/* Scroll Up Button - Hidden on mobile, shown on md screens and up */}
      {!isStartCoursePage && showScrollToTop && (
        <button
          onClick={scrollToTop}
          className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 transition-all duration-500 focus:outline-none hover:scale-105 hidden md:block
            ${showScroll ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-8 pointer-events-none'}`}
          aria-label="Scroll to top"
        >
          <span className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-2 border-[#587B18] shadow-[0_12px_40px_rgba(26,70,2,0.16)] hover:bg-[#F0F7E0] transition-all duration-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.2}
              stroke="#587B18"
              className="w-6 h-6 sm:w-7 sm:h-7"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="#587B18"
                strokeWidth="2.2"
                fill="none"
              />
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M12 16V8M12 8l-4 4M12 8l4 4"
              />
            </svg>
          </span>
        </button>
      )}
    </footer>
  )
}

export default Footer
