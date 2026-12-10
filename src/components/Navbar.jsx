import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { FiMenu, FiX, FiSearch, FiChevronDown, FiGrid, FiUser, FiLogOut } from 'react-icons/fi'

import { getMe } from '../utils/api/auth' 
import { notifyAuthChanged } from '../utils/api/auth/authEvents'
import { BASE_URL } from '../utils/api/config/baseApi'
import { getAllCategories } from '../utils/api/content/categoryApi'
import { getAllSubcategories } from '../utils/api/content/subCategoryApi'
import { getAllCourses } from '../utils/api/courses/courseApi'

import logoNavbar from '../assets/logo/agtech-black.png'
import PartnerStrip from './PartnerStrip'

// Utility: smooth scroll to in-page section
const scrollToSection = (sectionId) => {
  const element = document.getElementById(sectionId)
  if (element) {
    element.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

// Custom hook: navigate to section (works from other routes too)
const useSectionNavigation = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const isHomePage = location.pathname === '/'

  const navigateToSection = useCallback(
    (sectionId) => {
      if (isHomePage) {
        scrollToSection(sectionId)
      } else {
        navigate(`/#${sectionId}`, { replace: true })
        setTimeout(() => scrollToSection(sectionId), 100)
      }
    },
    [isHomePage, navigate],
  )

  return { isHomePage, navigateToSection }
}

// Kursus membuka halaman katalog; menu lain melompat ke bagian di beranda
const NAV_ITEMS = [
  { key: 'home', label: 'Beranda', section: 'home' },
  { key: 'about', label: 'Tentang', section: 'about' },
  { key: 'courses', label: 'Kursus', to: '/courses' },
  { key: 'faq', label: 'FAQ', section: 'faq' },
]

const ROLE_LABELS = { admin: 'Admin', mentor: 'Mentor', participant: 'Peserta' }

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const [searchTerm, setSearchTerm] = useState('')
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false)
  const [profileImage, setProfileImage] = useState(null)
  const [allKeywords, setAllKeywords] = useState([])
  const [courseThumbByTitle, setCourseThumbByTitle] = useState({})
  const [courseInstructorByTitle, setCourseInstructorByTitle] = useState({})

  // Scroll appearance state (compact when scrolled)
  const [scrolled, setScrolled] = useState(false)
  const scrolledRef = useRef(false)
  const [activeSection, setActiveSection] = useState('')

  // Measure nav height to create spacer so layout doesn't jump (since nav is fixed)
  const navRef = useRef(null)
  const [navHeight, setNavHeight] = useState(0)

  const lastScrollYRef = useRef(0)
  const tickingRef = useRef(false)

  const dropdownRef = useRef(null)
  const searchRef = useRef(null)

  const navigate = useNavigate()
  const location = useLocation()
  const isHomePage = location.pathname === '/'
  const { navigateToSection } = useSectionNavigation()

  // Build keyword suggestions from categories, subcategories, and course titles
  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        const [cats, subs, courses] = await Promise.all([
          getAllCategories().catch(() => []),
          getAllSubcategories().catch(() => []),
          getAllCourses().catch(() => []),
        ])

        const catNames = Array.isArray(cats)
          ? cats.map((c) => c?.name || c?.title || '').filter(Boolean)
          : []
        const subNames = Array.isArray(subs)
          ? subs.map((s) => s?.name || s?.title || '').filter(Boolean)
          : []
        const toCourseThumbUrl = (path) => {
          if (!path || typeof path !== 'string') return ''
          if (path.startsWith('http')) return path
          return `${BASE_URL}/storage/${path.replace(/^\//, '')}`
        }
        const courseTitles = Array.isArray(courses)
          ? courses.map((c) => c?.title || '').filter(Boolean)
          : []
        const titleToThumb = {}
        const titleToInstructor = {}
        if (Array.isArray(courses)) {
          for (const c of courses) {
            const title = c?.title
            const rawThumb = c?.thumbnail || c?.image || c?.cover || c?.banner
            if (title && rawThumb) {
              titleToThumb[title] = toCourseThumbUrl(rawThumb)
            }
            const mentorName =
              c?.instructor ||
              c?.mentor_name ||
              c?.created_by ||
              c?.creator ||
              (typeof c?.user === 'object' ? c?.user?.name : undefined) ||
              'Instruktur'
            if (title && mentorName) {
              titleToInstructor[title] = mentorName
            }
          }
        }

        // unique, trimmed
        const set = new Set(
          [...catNames, ...subNames, ...courseTitles]
            .map((t) => t.toString().trim())
            .filter(Boolean),
        )
        if (isMounted) {
          setAllKeywords(Array.from(set))
          setCourseThumbByTitle(titleToThumb)
          setCourseInstructorByTitle(titleToInstructor)
        }
      } catch {
        if (isMounted) {
          setAllKeywords([])
          setCourseThumbByTitle({})
          setCourseInstructorByTitle({})
        }
      }
    })()
    return () => {
      isMounted = false
    }
  }, [])

  const filteredSuggestions = useMemo(() => {
    if (!searchTerm) return []
    const term = searchTerm.toLowerCase().trim()
    if (!term) return []
    const startsWith = []
    const contains = []
    for (const k of allKeywords) {
      const lower = k.toLowerCase()
      if (lower.startsWith(term)) startsWith.push(k)
      else if (lower.includes(term)) contains.push(k)
      if (startsWith.length >= 8) break
    }
    const combined = [...startsWith, ...contains]
    // Dedup while preserving order
    const seen = new Set()
    const unique = []
    for (const v of combined) {
      if (!seen.has(v) && unique.length < 8) {
        seen.add(v)
        unique.push(v)
      }
      if (unique.length >= 8) break
    }
    return unique
  }, [searchTerm, allKeywords])

  useEffect(() => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token')
    setIsLoggedIn(!!token)
  }, [])

  // Fetch profile photo
  useEffect(() => {
    if (!isLoggedIn) return

    const toStorageUrl = (path) => {
      if (!path) return ''
      if (typeof path !== 'string') return ''
      if (path.startsWith('http')) return path
      return path.startsWith('http') ? path : `${BASE_URL}/storage/${path.replace(/^\//, '')}`
    }

    const resolvePhoto = (data) => {
      let picUrl = ''
      if (
        data?.profile &&
        Array.isArray(data.profile) &&
        data.profile.length > 0
      ) {
        const profileImage = data.profile.find(
          (item) => item.type === 'profile',
        )
        if (profileImage?.path) picUrl = toStorageUrl(profileImage.path)
      } else if (data?.profile_photo) {
        picUrl = toStorageUrl(data.profile_photo)
      } else if (data?.profile && typeof data.profile === 'string') {
        picUrl = toStorageUrl(data.profile)
      } else if (
        data?.profile &&
        typeof data.profile === 'object' &&
        data.profile.path
      ) {
        picUrl = toStorageUrl(data.profile.path)
      } else if (data?.photo) {
        picUrl = toStorageUrl(data.photo)
      } else if (data?.avatar) {
        picUrl = toStorageUrl(data.avatar)
      } else if (data?.image) {
        picUrl = toStorageUrl(data.image)
      }
      return picUrl
    }

    // Coba dari localStorage dulu
    try {
      const stored = localStorage.getItem('user')
      if (stored) {
        const obj = JSON.parse(stored)
        const url = resolvePhoto(obj)
        if (url) {
          setProfileImage(url)
          return
        }
      }
    } catch {
      // ignore
    }

    // Fallback: ambil dari API
    getMe()
      .then((res) => {
        const data = res?.data || res
        const url = resolvePhoto(data)
        if (url) setProfileImage(url)
      })
      .catch(() => {})
  }, [isLoggedIn])

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setShowSearchSuggestions(false)
      }
    }

    if (dropdownOpen || showSearchSuggestions) {
      document.addEventListener('mousedown', handleClickOutside)
    } else {
      document.removeEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [dropdownOpen, showSearchSuggestions])

  // Keep Navbar search in sync when landing on search results page
  useEffect(() => {
    if (location.pathname.startsWith('/courses/search')) {
      const params = new URLSearchParams(location.search)
      const q = params.get('q') || ''
      setSearchTerm(q)
      setShowSearchSuggestions(q.length > 0)
    }
  }, [location.pathname, location.search])

  // Search handlers
  const handleSearchChange = (e) => {
    const value = e.target.value
    setSearchTerm(value)
    setShowSearchSuggestions(value.length > 0)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/courses/search?q=${encodeURIComponent(searchTerm.trim())}`)
      // Keep suggestions visible after navigation
      setShowSearchSuggestions(true)
      setIsMenuOpen(false)
    }
  }

  // Search removed

  const toggleMenu = () => setIsMenuOpen((v) => !v)

  const handleLogout = () => {
    localStorage.removeItem('token')
    sessionStorage.removeItem('token')
    notifyAuthChanged()
    setDropdownOpen(false)
    setIsLoggedIn(false)
    navigate('/login')
  }

  const userName = localStorage.getItem('name') || 'User'
  const userInitials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // --- Always visible; compact on scroll ---
  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY || 0
      if (!tickingRef.current) {
        window.requestAnimationFrame(() => {
          scrolledRef.current = y > 8
          setScrolled(y > 8)
          lastScrollYRef.current = y
          tickingRef.current = false
        })
        tickingRef.current = true
      }
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    onScroll()
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Keep spacer height synced with nav (including when it changes size on scroll)
  useEffect(() => {
    const el = navRef.current
    if (!el) return

    // Spacer memakai tinggi navbar di posisi paling atas. Saat di-scroll navbar sedikit
    // menyusut; spacer tidak ikut mengecil agar konten tidak meloncat.
    // Lompatan ke bagian halaman (#about, #faq, ...) berhenti tepat di bawah navbar,
    // termasuk strip mitra, berapa pun tingginya di desktop maupun mobile.
    const root = document.documentElement
    const syncScrollPadding = () => {
      root.style.scrollPaddingTop = `${el.offsetHeight}px`
    }
    const ro = new ResizeObserver(() => {
      if (!scrolledRef.current) setNavHeight(el.offsetHeight)
      syncScrollPadding()
    })
    ro.observe(el)
    setNavHeight(el.offsetHeight)
    syncScrollPadding()
    return () => {
      ro.disconnect()
      root.style.removeProperty('scroll-padding-top')
    }
  }, [])

  // Pindah halaman menutup menu mobile dan menu akun
  useEffect(() => {
    setIsMenuOpen(false)
    setDropdownOpen(false)
  }, [location.pathname])

  // Escape menutup menu yang sedang terbuka
  useEffect(() => {
    if (!isMenuOpen && !dropdownOpen) return
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setIsMenuOpen(false)
        setDropdownOpen(false)
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [isMenuOpen, dropdownOpen])

  // Menu aktif di beranda: bagian terakhir yang bagian atasnya sudah melewati
  // garis 35% tinggi layar. Bagian hero yang tinggi tetap terhitung "Beranda".
  useEffect(() => {
    if (!isHomePage) {
      setActiveSection('')
      return
    }
    const ids = ['home', 'about', 'courses', 'faq']
    let frame = 0
    const update = () => {
      frame = 0
      const line = window.innerHeight * 0.35
      let current = 'home'
      for (const id of ids) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top <= line) current = id
      }
      setActiveSection(current)
    }
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    update()
    // Bagian beranda dimuat bertahap; hitung ulang setelah konten muncul
    const late = setTimeout(update, 800)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      clearTimeout(late)
      if (frame) cancelAnimationFrame(frame)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
    }
  }, [isHomePage])

  const isCoursesRoute = /^\/courses?(\/|$)/.test(location.pathname)
  const isNavActive = (item) =>
    item.key === 'courses' ? isCoursesRoute || activeSection === 'courses' : activeSection === item.key

  const handleNavClick = (e, item) => {
    setIsMenuOpen(false)
    if (item.section) {
      e.preventDefault()
      navigateToSection(item.section)
    }
  }

  // Pill aktif #F0F7E0 (design.md §6.2), garis bawah halus saat hover
  const navItemClasses = (item) =>
    [
      'relative inline-flex items-center whitespace-nowrap rounded-full px-3 xl:px-4 py-2 text-[15px] transition-colors duration-200',
      'focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D829]',
      isNavActive(item)
        ? 'bg-[#F0F7E0] text-[#587B18] font-semibold'
        : 'text-[#1A1F1A] font-medium hover:bg-[#F7FAF7] hover:text-[#587B18]',
    ].join(' ')

  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const roleLabel = ROLE_LABELS[role] || ''
  const firstName = userName.split(' ')[0]

  const Avatar = () => (
    <span className="w-8 h-8 rounded-full bg-[#587B18] flex items-center justify-center text-white font-semibold text-sm overflow-hidden flex-shrink-0">
      {profileImage ? (
        <img src={profileImage} alt="" className="w-full h-full object-cover" onError={() => setProfileImage(null)} />
      ) : (
        userInitials
      )}
    </span>
  )

  const goTo = (path) => {
    setDropdownOpen(false)
    setIsMenuOpen(false)
    navigate(path)
  }

  const menuItemClass =
    'w-full flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-left transition-colors cursor-pointer'
  const AccountMenuItems = () => (
    <div className="py-1">
      <button type="button" role="menuitem" className={`${menuItemClass} text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602]`} onClick={() => goTo('/dashboard')}>
        <FiGrid size={16} className="text-[#587B18]" /> Dashboard
      </button>
      <button type="button" role="menuitem" className={`${menuItemClass} text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602]`} onClick={() => goTo('/profile')}>
        <FiUser size={16} className="text-[#587B18]" /> Profil Saya
      </button>
      <div className="my-1 border-t border-[#DDEADD]/70" />
      <button type="button" role="menuitem" className={`${menuItemClass} text-[#B42318] hover:bg-[#FEF3F2]`} onClick={handleLogout}>
        <FiLogOut size={16} /> Keluar
      </button>
    </div>
  )

  return (
    <>
      <nav
        ref={navRef}
        className={[
          'w-full fixed top-0 left-0 right-0 z-50',
          'transition-all duration-300 ease-out bg-white/95 backdrop-blur-sm border-b border-[#DDEADD]',
          scrolled ? 'shadow-[0_4px_20px_rgba(26,70,2,0.05)]' : '',
        ].join(' ')}
        role="navigation"
        aria-label="Primary"
      >
        <PartnerStrip />
        <div
          className={[
            'max-w-[1360px] mx-auto flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8',
            'transition-[padding] duration-300 ease-out',
            scrolled ? 'py-2.5' : 'py-3.5 sm:py-4',
          ].join(' ')}
        >
          {/* Logo & Search */}
          <div className="flex items-center gap-3 sm:gap-5 flex-shrink-0">
            <Link
              to="/"
              className="font-extrabold text-xl sm:text-2xl select-none focus:outline-none"
              aria-label="Digital Agtech Indonesia - Home"
            >
              <img
                src={logoNavbar}
                alt="Digital Agtech Indonesia"
                className={[
                  'w-auto object-contain transition-all duration-300',
                  scrolled ? 'h-9' : 'h-10 sm:h-11',
                ].join(' ')}
              />
            </Link>
            {location.pathname !== '/courses' && (
              <div
                className="relative w-[200px] md:w-[240px] lg:w-[200px] xl:w-[280px] 2xl:w-[320px] hidden sm:block"
                ref={searchRef}
              >
                <form onSubmit={handleSearchSubmit}>
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5A4A]">
                    <FiSearch size={17} />
                  </span>
                  <input
                    type="text"
                    placeholder="Cari kursus..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() =>
                      searchTerm.length > 0 && setShowSearchSuggestions(true)
                    }
                    className="w-full pl-10 pr-4 py-2 rounded-full border border-[#DDEADD] bg-[#F7FAF7] focus:bg-white focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 text-[#1A1F1A] placeholder-[#4A5A4A]/70 text-xs sm:text-sm transition"
                    aria-label="Cari kursus"
                  />
                </form>

                {showSearchSuggestions && searchTerm.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-[#DDEADD] rounded-2xl shadow-[0_12px_40px_rgba(26,70,2,0.10)] z-50 mt-2 overflow-hidden">
                    {filteredSuggestions.length > 0 ? (
                      <ul className="max-h-72 overflow-auto py-1">
                        {filteredSuggestions.map((sug) => (
                          <li key={sug}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-2.5 hover:bg-[#F7FAF7] flex items-center gap-2.5 text-sm text-[#1A1F1A]"
                              onClick={() => {
                                setSearchTerm(sug)
                                navigate(`/courses/search?q=${encodeURIComponent(sug)}`)
                                setShowSearchSuggestions(true)
                              }}
                            >
                              {courseThumbByTitle[sug] ? (
                                <img
                                  src={courseThumbByTitle[sug]}
                                  alt="Course"
                                  className="w-6 h-6 rounded-md object-cover flex-shrink-0 border border-[#DDEADD]"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none'
                                  }}
                                />
                              ) : (
                                <FiSearch className="text-[#587B18] flex-shrink-0" />
                              )}
                              {courseThumbByTitle[sug] || courseInstructorByTitle[sug] ? (
                                <span className="flex-1 min-w-0">
                                  <span className="block text-[#1A1F1A] font-semibold truncate">{sug}</span>
                                  <span className="block text-xs text-[#4A5A4A]">
                                    <span className="font-semibold text-[#587B18]">Kursus</span>
                                    <span className="ml-1.5">{courseInstructorByTitle[sug] || 'Instruktur'}</span>
                                  </span>
                                </span>
                              ) : (
                                <span className="truncate">{sug}</span>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-2.5 bg-[#F7FAF7] text-xs text-[#4A5A4A]">
                        Tekan Enter untuk mencari "{searchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Menu */}
          <div className="hidden lg:flex items-center gap-3 xl:gap-6">
            <ul className="flex items-center gap-1" aria-label="Menu utama">
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <Link
                    to={item.to || `/#${item.section}`}
                    onClick={(e) => handleNavClick(e, item)}
                    aria-current={isNavActive(item) ? 'page' : undefined}
                    className={navItemClasses(item)}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>

            <span className="h-6 w-px bg-[#DDEADD]" aria-hidden="true" />

            {!isLoggedIn ? (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="inline-flex items-center justify-center whitespace-nowrap rounded-full px-3 xl:px-4 py-2 text-[15px] font-semibold text-[#1A1F1A] hover:text-[#587B18] hover:bg-[#F7FAF7] transition-colors"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-4 xl:px-5 py-2.5 bg-[#587B18] text-white text-[15px] font-semibold hover:bg-[#4A6A12] active:scale-[0.98] transition shadow-[0_4px_14px_rgba(88,123,24,0.25)]"
                >
                  Daftar Gratis
                </Link>
              </div>
            ) : (
              <div className="relative" ref={dropdownRef}>
                <button
                  type="button"
                  aria-haspopup="menu"
                  aria-expanded={dropdownOpen}
                  aria-label={`Menu akun ${userName}`}
                  className={[
                    'flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 transition cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D829]',
                    dropdownOpen ? 'border-[#587B18] bg-[#F7FAF7]' : 'border-[#DDEADD] hover:border-[#587B18]',
                  ].join(' ')}
                  onClick={() => setDropdownOpen((open) => !open)}
                >
                  <Avatar />
                  <span className="max-w-[120px] truncate text-sm font-semibold text-[#1A1F1A]">
                    {firstName}
                  </span>
                  <FiChevronDown
                    size={16}
                    className={`text-[#4A5A4A] transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                  />
                </button>
                {dropdownOpen && (
                  <div
                    role="menu"
                    className="absolute right-0 top-full mt-2 w-60 bg-white rounded-2xl shadow-[0_12px_40px_rgba(26,70,2,0.12)] border border-[#DDEADD] z-[60] overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-[#F7FAF7] border-b border-[#DDEADD]">
                      <p className="text-sm font-semibold text-[#1A1F1A] truncate">{userName}</p>
                      {roleLabel && <p className="text-xs text-[#4A5A4A]">{roleLabel}</p>}
                    </div>
                    <AccountMenuItems />
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden p-2 rounded-full text-[#1A1F1A] hover:text-[#587B18] hover:bg-[#F0F7E0] transition"
            aria-label={isMenuOpen ? 'Tutup menu' : 'Buka menu'}
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <FiX size={22} />
            ) : (
              <FiMenu size={22} />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden pb-4 px-4 sm:px-6 border-t border-[#DDEADD]">
            {location.pathname !== '/courses' && (
              <div
                className="relative w-full mt-3 mb-3"
                ref={searchRef}
              >
                <form onSubmit={handleSearchSubmit}>
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#4A5A4A]">
                    <FiSearch size={18} />
                  </span>
                  <input
                    type="text"
                    placeholder="Cari kursus..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() =>
                      searchTerm.length > 0 && setShowSearchSuggestions(true)
                    }
                    className="w-full pl-10 pr-4 py-2.5 rounded-full border border-[#DDEADD] bg-[#F7FAF7] focus:bg-white focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50 text-[#1A1F1A] placeholder-[#4A5A4A]/70 text-sm"
                  />
                </form>

                {showSearchSuggestions && searchTerm.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-[#DDEADD] rounded-2xl shadow-lg z-50 mt-2 overflow-hidden">
                    {filteredSuggestions.length > 0 ? (
                      <ul className="max-h-72 overflow-auto py-1">
                        {filteredSuggestions.map((sug) => (
                          <li key={sug}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-2.5 hover:bg-[#F7FAF7] flex items-center gap-2 text-sm text-[#1A1F1A]"
                              onClick={() => {
                                setSearchTerm(sug)
                                navigate(`/courses/search?q=${encodeURIComponent(sug)}`)
                                setShowSearchSuggestions(true)
                              }}
                            >
                              {courseThumbByTitle[sug] ? (
                                <img
                                  src={courseThumbByTitle[sug]}
                                  alt="Course"
                                  className="w-5 h-5 rounded object-cover flex-shrink-0"
                                  onError={(e) => {
                                    e.currentTarget.style.display = 'none'
                                  }}
                                />
                              ) : (
                                <FiSearch className="text-[#587B18] flex-shrink-0" />
                              )}
                              {courseThumbByTitle[sug] || courseInstructorByTitle[sug] ? (
                                <span className="flex-1 min-w-0">
                                  <span className="block text-[#1A1F1A] font-semibold truncate">{sug}</span>
                                  <span className="block text-xs text-[#4A5A4A]">
                                    <span className="font-semibold text-[#587B18]">Kursus</span>
                                    <span className="ml-1">{courseInstructorByTitle[sug] || 'Instruktur'}</span>
                                  </span>
                                </span>
                              ) : (
                                <span className="truncate">{sug}</span>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-2.5 bg-[#F7FAF7] text-xs text-[#4A5A4A]">
                        Tekan Enter untuk mencari "{searchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {/* Mobile Links */}
            <ul className="flex flex-col gap-1 pt-2" aria-label="Menu utama">
              {NAV_ITEMS.map((item) => (
                <li key={item.key}>
                  <Link
                    to={item.to || `/#${item.section}`}
                    onClick={(e) => handleNavClick(e, item)}
                    aria-current={isNavActive(item) ? 'page' : undefined}
                    className={[
                      'flex items-center justify-between rounded-xl px-4 py-3 text-[15px] transition-colors',
                      isNavActive(item)
                        ? 'bg-[#F0F7E0] text-[#587B18] font-semibold'
                        : 'text-[#1A1F1A] font-medium hover:bg-[#F7FAF7]',
                    ].join(' ')}
                  >
                    {item.label}
                    {isNavActive(item) && <span className="h-1.5 w-1.5 rounded-full bg-[#587B18]" aria-hidden="true" />}
                  </Link>
                </li>
              ))}
            </ul>

            {!isLoggedIn ? (
              <div className="grid grid-cols-2 gap-2.5 pt-4 mt-3 border-t border-[#DDEADD]">
                <Link
                  to="/login"
                  className="block text-center border-[1.5px] border-[#587B18] rounded-full px-4 py-2.5 font-semibold text-[#587B18] hover:bg-[#F0F7E0] transition text-sm"
                >
                  Masuk
                </Link>
                <Link
                  to="/register"
                  className="block text-center px-4 py-2.5 rounded-full bg-[#587B18] text-white font-semibold hover:bg-[#4A6A12] transition text-sm"
                >
                  Daftar Gratis
                </Link>
              </div>
            ) : (
              <div className="mt-3 pt-3 border-t border-[#DDEADD]">
                <div className="flex items-center gap-3 px-4 py-2">
                  <Avatar />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#1A1F1A] truncate">{userName}</p>
                    {roleLabel && <p className="text-xs text-[#4A5A4A]">{roleLabel}</p>}
                  </div>
                </div>
                <AccountMenuItems />
              </div>
            )}
          </div>
        )}
      </nav>

      {/* Spacer so content sits below fixed navbar */}
      <div style={{ height: navHeight }} aria-hidden="true" />
    </>
  )
}

export default Navbar
