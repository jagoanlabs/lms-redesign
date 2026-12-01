import React, { useState, useEffect } from 'react'
import { FaInstagram, FaGithub, FaLinkedin, FaEnvelope } from 'react-icons/fa'
import useScroll from '../context/useScroll'
import logoFooter from '../assets/logo/logo jagoan footer.png'
import { useLocation, useNavigate } from 'react-router-dom'

const Footer = () => {
  const [showScroll, setShowScroll] = useState(false)
  const { showScrollToTop } = useScroll()
  const navigate = useNavigate()
  const location = useLocation()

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
    <footer className="bg-gradient-to-br from-gray-900 via-gray-900 to-black text-gray-300 pt-8 sm:pt-10 lg:pt-12 pb-0 px-4 sm:px-6 lg:px-8 xl:px-16 w-full mt-auto">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 sm:gap-8 lg:gap-10 border-b border-gray-700 pb-6 sm:pb-8">
          {/* Brand & Desc */}
          <div className="sm:col-span-2 lg:col-span-1">
            <h2 className="text-white font-extrabold text-xl sm:text-2xl mb-2">
                             <img
                 src={logoFooter}
                 alt="Jagoan Academy"
                 className="h-10 sm:h-12 w-auto mb-1"
               />
            </h2>
            <p className="text-gray-400 mb-3 sm:mb-4 text-sm sm:text-base leading-relaxed">
              Tingkatkan skill Anda ke level berikutnya.
            </p>
            <div className="flex gap-3 sm:gap-4 text-lg sm:text-xl mt-2">
              <a
                href="https://www.instagram.com/jagoanindonesia.id?igsh=dGRqaGdoaTNzd2Jj"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram Jagoan Indonesia"
                className="text-gray-300 hover:text-pink-400 transition-colors duration-200"
              >
                <FaInstagram />
              </a>
              <span className="text-gray-300 cursor-default select-none">
                <FaGithub />
              </span>
              <a
                href="https://www.linkedin.com/company/jagoan-indonesia/"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="LinkedIn Jagoan Indonesia"
                className="text-gray-300 hover:text-pink-400 transition-colors duration-200"
              >
                <FaLinkedin />
              </a>
              <span className="text-gray-300 cursor-default select-none">
                <FaEnvelope />
              </span>
            </div>
          </div>
          {/* Jelajahi */}
          <div>
            <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base uppercase tracking-wide">
              JELAJAHI
            </h3>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
              <li>
                <a
                  href="#courses"
                  onClick={(e) => {
                    e.preventDefault()
                    scrollToSection('courses')
                  }}
                  className="hover:text-pink-400 transition-colors duration-200 block py-1"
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
                  className="hover:text-pink-400 transition-colors duration-200 block py-1"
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
                  className="hover:text-pink-400 transition-colors duration-200 block py-1"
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
                  className="hover:text-pink-400 transition-colors duration-200 block py-1"
                >
                  Partner
                </a>
              </li>
            </ul>
          </div>
          {/* Kategori */}
          <div>
            <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base uppercase tracking-wide">
              KATEGORI
            </h3>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Web Development
                </span>
              </li>
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Data Science
                </span>
              </li>
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  UI/UX Design
                </span>
              </li>
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Marketing
                </span>
              </li>
            </ul>
          </div>
          {/* Dukungan */}
          <div>
            <h3 className="text-white font-semibold mb-3 sm:mb-4 text-sm sm:text-base uppercase tracking-wide">
              DUKUNGAN
            </h3>
            <ul className="space-y-2 sm:space-y-3 text-sm sm:text-base">
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Hubungi Kami
                </span>
              </li>
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Pusat Bantuan
                </span>
              </li>
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Syarat & Ketentuan
                </span>
              </li>
              <li>
                <span className="block py-1 text-gray-300 cursor-default select-none">
                  Kebijakan Privasi
                </span>
              </li>
            </ul>
          </div>
        </div>
        <div className="mt-6 sm:mt-8 pt-6 sm:pt-8 pb-6 sm:pb-8 text-center text-gray-500 text-xs sm:text-sm">
          &copy; 2025 Jagoan Academy. All rights reserved.
        </div>
      </div>
      {/* Scroll Up Button - Hidden on mobile, shown on md screens and up */}
      {!isStartCoursePage && showScrollToTop && (
        <button
          onClick={scrollToTop}
          className={`fixed bottom-6 right-6 sm:bottom-8 sm:right-8 z-50 transition-all duration-500 focus:outline-none hover:scale-110 hidden md:block
            ${showScroll ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 translate-y-8 pointer-events-none'}`}
          aria-label="Scroll to top"
        >
          <span className="flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full bg-white border-4 border-pink-500 shadow-lg hover:shadow-xl transition-all duration-200">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth={2.5}
              stroke="#f472b6"
              className="w-6 h-6 sm:w-7 sm:h-7"
            >
              <circle
                cx="12"
                cy="12"
                r="9"
                stroke="#f472b6"
                strokeWidth="2.5"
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
