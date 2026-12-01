import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { FiMenu, FiX, FiSearch } from 'react-icons/fi'

import { getMe } from '../utils/api/auth' 
import { BASE_URL } from '../utils/api/config/baseApi'
import { getAllCategories } from '../utils/api/content/categoryApi'
import { getAllSubcategories } from '../utils/api/content/subCategoryApi'
import { getAllCourses } from '../utils/api/courses/courseApi'

import logoNavbar from '../assets/logo/logo jagoan navbar.png'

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

    const ro = new ResizeObserver(() => setNavHeight(el.offsetHeight))
    ro.observe(el)
    setNavHeight(el.offsetHeight)
    return () => ro.disconnect()
  }, [])

  // Active section highlight (Home/Courses/About/FAQ)
  useEffect(() => {
    if (!isHomePage) {
      setActiveSection('')
      return
    }

    const sections = ['home', 'about', 'courses', 'faq']
      .map((id) => document.getElementById(id))
      .filter(Boolean)

    if (sections.length === 0) return

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0]
        if (visible?.target?.id) setActiveSection(visible.target.id)
      },
      {
        root: null,
        threshold: [0.25, 0.5, 0.75],
        rootMargin: '-20% 0px -45% 0px',
      },
    )

    sections.forEach((sec) => observer.observe(sec))
    return () => observer.disconnect()
  }, [isHomePage])

  // Helpers for nav item styling
  const navItemClasses = (key) =>
    [
      'transition relative group',
      activeSection === key ? 'text-pink-600' : 'hover:text-pink-600',
    ].join(' ')

  const underlineClasses = (key) =>
    [
      'absolute left-0 -bottom-0.5 h-0.5 bg-pink-500 transition-all duration-300',
      activeSection === key ? 'w-full' : 'w-0 group-hover:w-full',
    ].join(' ')

  return (
    <>
      <nav
        ref={navRef}
        className={[
          'w-full fixed top-0 left-0 right-0 z-50 px-3 sm:px-4 lg:px-6 xl:px-8',
          'transition-all duration-300 ease-out',
          // Always visible; compact & frosted when scrolled
          scrolled
            ? 'py-2 bg-white border-b border-gray-200'
            : 'py-3 sm:py-4 bg-white border-b border-gray-200',
        ].join(' ')}
        role="navigation"
        aria-label="Primary"
      >
        <div className="flex items-center justify-between gap-2">
          {/* Logo */}
          <div className="flex items-center gap-2 sm:gap-3 lg:gap-4 flex-shrink-0">
            <Link
              to="/"
              className="font-extrabold text-xl sm:text-2xl select-none focus:outline-none"
              aria-label="Jagoan Academy - Home"
            >
              <img
                src={logoNavbar}
                alt="Jagoan Academy"
                className={[
                  'w-auto transition-all duration-300',
                  scrolled ? 'h-8 scale-[0.98]' : 'h-8 sm:h-10',
                ].join(' ')}
              />
            </Link>
            {location.pathname !== '/courses' && (
              <div
                className="relative w-[140px] sm:w-[180px] md:w-[220px] lg:w-[260px] hidden sm:block"
                ref={searchRef}
              >
                <form onSubmit={handleSearchSubmit}>
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <FiSearch size={20} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() =>
                      searchTerm.length > 0 && setShowSearchSuggestions(true)
                    }
                    className={[
                      'w-full pl-10 pr-3 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-200 text-gray-700 bg-white placeholder-gray-400 text-xs sm:text-sm transition',
                      scrolled ? 'py-1.5' : 'py-1.5',
                    ].join(' ')}
                    aria-label="Search courses"
                  />
                </form>

                {showSearchSuggestions && searchTerm.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 overflow-hidden">
                    {filteredSuggestions.length > 0 ? (
                      <ul className="max-h-72 overflow-auto py-1">
                        {filteredSuggestions.map((sug) => (
                          <li key={sug}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700"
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
                                <FiSearch className="text-gray-400 flex-shrink-0" />
                              )}
                              {courseThumbByTitle[sug] || courseInstructorByTitle[sug] ? (
                                <span className="flex-1 min-w-0">
                                  <span className="block text-gray-900 font-semibold truncate">{sug}</span>
                                  <span className="block text-xs text-gray-500"><span className="font-semibold">Kursus</span><span className="ml-1.5">{courseInstructorByTitle[sug] || 'Instruktur'}</span></span>
                                </span>
                              ) : (
                                <span className="truncate">{sug}</span>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500">
                        Press Enter to search for "{searchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Desktop Menu */}
          <ul className="hidden lg:flex gap-4 xl:gap-7 items-center text-gray-800 font-medium">
            <li>
              <Link
                to="/#home"
                onClick={(e) => {
                  e.preventDefault()
                  navigateToSection('home')
                  setIsMenuOpen(false)
                }}
                className={navItemClasses('home')}
              >
                <span className="pb-1">Home</span>
                <span className={underlineClasses('home')}></span>
              </Link>
            </li>
            <li>
              <Link
                to="/#about"
                onClick={(e) => {
                  e.preventDefault()
                  navigateToSection('about')
                  setIsMenuOpen(false)
                }}
                className={navItemClasses('about')}
              >
                <span className="pb-1">About</span>
                <span className={underlineClasses('about')}></span>
              </Link>
            </li>
            <li>
              <Link
                to="/#courses"
                onClick={(e) => {
                  e.preventDefault()
                  navigateToSection('courses')
                  setIsMenuOpen(false)
                }}
                className={navItemClasses('courses')}
              >
                <span className="pb-1">Courses</span>
                <span className={underlineClasses('courses')}></span>
              </Link>
            </li>
            <li>
              <Link
                to="/#faq"
                onClick={(e) => {
                  e.preventDefault()
                  navigateToSection('faq')
                  setIsMenuOpen(false)
                }}
                className={navItemClasses('faq')}
              >
                <span className="pb-1">FAQ</span>
                <span className={underlineClasses('faq')}></span>
              </Link>
            </li>

            {!isLoggedIn ? (
              <>
                <li>
                  <Link
                    to="/login"
                    className="border-2 border-pink-600 rounded-lg px-2 sm:px-3 lg:px-5 py-1.5 sm:py-2 font-semibold text-pink-600 hover:bg-pink-50 transition text-xs sm:text-sm lg:text-base"
                  >
                    Log in
                  </Link>
                </li>
                <li>
                  <Link
                    to="/register"
                    className="px-3 sm:px-4 lg:px-5 py-1.5 sm:py-2 rounded-lg bg-pink-600 text-white font-semibold shadow hover:bg-pink-700 transition text-xs sm:text-sm lg:text-base"
                  >
                    Sign up
                  </Link>
                </li>
              </>
            ) : (
              <li className="relative" ref={dropdownRef}>
                <button
                  aria-label="Profile menu"
                  className="flex items-center gap-2 p-0 bg-transparent border-none shadow-none focus:outline-none"
                  onClick={() => setDropdownOpen((open) => !open)}
                >
                  <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#dc2a9b] flex items-center justify-center text-white font-semibold text-sm sm:text-base overflow-hidden">
                    {profileImage ? (
                      <img
                        src={profileImage}
                        alt="Profile"
                        className="w-full h-full object-cover"
                        onError={() => setProfileImage(null)}
                      />
                    ) : (
                      userInitials
                    )}
                  </span>
                </button>
                {dropdownOpen && (
                  <div className="absolute right-0 top-full mt-3 w-40 bg-white rounded-lg shadow-lg border border-gray-100 z-[60] animate-fade-in">
                    <button
                      className="w-full text-left px-5 py-3 text-gray-700 hover:bg-pink-50 rounded-t-lg"
                      onClick={() => {
                        setDropdownOpen(false)
                        navigate('/dashboard')
                      }}
                    >
                      Dashboard
                    </button>
                    <button
                      className="w-full text-left px-5 py-3 text-gray-700 hover:bg-pink-50 rounded-b-lg"
                      onClick={handleLogout}
                    >
                      Logout
                    </button>
                  </div>
                )}
              </li>
            )}
          </ul>

          {/* Mobile Menu Button */}
          <button
            onClick={toggleMenu}
            className="lg:hidden p-1.5 sm:p-2 rounded-md text-gray-600 hover:text-pink-600 hover:bg-gray-100 transition"
            aria-label="Toggle menu"
            aria-expanded={isMenuOpen}
          >
            {isMenuOpen ? (
              <FiX size={20} className="sm:w-6 sm:h-6" />
            ) : (
              <FiMenu size={20} className="sm:w-6 sm:h-6" />
            )}
          </button>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="lg:hidden mt-3 sm:mt-4 pb-3 sm:pb-4 border-t border-gray-200">
            {location.pathname !== '/courses' && (
              <div
                className="relative w-full mt-3 sm:mt-4 mb-3 sm:mb-4"
                ref={searchRef}
              >
                <form onSubmit={handleSearchSubmit}>
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                    <FiSearch size={20} />
                  </span>
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    onFocus={() =>
                      searchTerm.length > 0 && setShowSearchSuggestions(true)
                    }
                    className="w-full pl-10 pr-3 py-2 rounded-md border border-gray-300 focus:outline-none focus:ring-2 focus:ring-pink-200 text-gray-700 bg-white placeholder-gray-400 text-sm"
                  />
                </form>

                {showSearchSuggestions && searchTerm.length > 0 && (
                  <div className="absolute top-full left-0 right-0 bg-white border border-gray-200 rounded-lg shadow-lg z-50 mt-1 overflow-hidden">
                    {filteredSuggestions.length > 0 ? (
                      <ul className="max-h-72 overflow-auto py-1">
                        {filteredSuggestions.map((sug) => (
                          <li key={sug}>
                            <button
                              type="button"
                              className="w-full text-left px-4 py-2 hover:bg-gray-50 flex items-center gap-2 text-sm text-gray-700"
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
                                <FiSearch className="text-gray-400 flex-shrink-0" />
                              )}
                              {courseThumbByTitle[sug] || courseInstructorByTitle[sug] ? (
                                <span className="flex-1 min-w-0">
                                  <span className="block text-gray-900 font-semibold truncate">{sug}</span>
                                  <span className="block text-xs text-gray-500"><span className="font-semibold">Kursus</span><span className="ml-1">{courseInstructorByTitle[sug] || 'Instruktur'}</span></span>
                                </span>
                              ) : (
                                <span className="truncate">{sug}</span>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-4 py-2 bg-gray-50 text-xs text-gray-500">
                        Press Enter to search for "{searchTerm}"
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            {/* Mobile Links */}
            <ul className="flex flex-col gap-2 sm:gap-3 text-gray-800 font-medium">
              <li>
                <Link
                  to="/#home"
                  className="block py-2 px-4 hover:bg-gray-100 rounded-lg transition"
                  onClick={(e) => {
                    e.preventDefault()
                    navigateToSection('home')
                    setIsMenuOpen(false)
                  }}
                >
                  Home
                </Link>
              </li>
              <li>
                <Link
                  to="/#courses"
                  className="block py-2 px-4 hover:bg-gray-100 rounded-lg transition"
                  onClick={(e) => {
                    e.preventDefault()
                    navigateToSection('courses')
                    setIsMenuOpen(false)
                  }}
                >
                  Courses
                </Link>
              </li>
              <li>
                <Link
                  to="/#about"
                  className="block py-2 px-4 hover:bg-gray-100 rounded-lg transition"
                  onClick={(e) => {
                    e.preventDefault()
                    navigateToSection('about')
                    setIsMenuOpen(false)
                  }}
                >
                  About
                </Link>
              </li>
              <li>
                <Link
                  to="/#faq"
                  className="block py-2 px-4 hover:bg-gray-100 rounded-lg transition"
                  onClick={(e) => {
                    e.preventDefault()
                    navigateToSection('faq')
                    setIsMenuOpen(false)
                  }}
                >
                  FAQ
                </Link>
              </li>

              {!isLoggedIn ? (
                <>
                  <li className="pt-1 sm:pt-2">
                    <Link
                      to="/login"
                      className="block text-center border-2 border-pink-600 rounded-lg px-3 sm:px-4 py-1.5 sm:py-2 font-semibold text-pink-600 hover:bg-pink-50 transition text-sm sm:text-base"
                    >
                      Log in
                    </Link>
                  </li>
                  <li className="pt-1 sm:pt-2">
                    <Link
                      to="/register"
                      className="block text-center px-3 sm:px-4 py-1.5 sm:py-2 rounded-lg bg-pink-600 text-white font-semibold shadow hover:bg-pink-700 transition text-sm sm:text-base"
                    >
                      Sign up
                    </Link>
                  </li>
                </>
              ) : (
                <li className="relative" ref={dropdownRef}>
                  <button
                    aria-label="Profile menu"
                    className="flex items-center gap-2 p-0 bg-transparent border-none shadow-none focus:outline-none w-full justify-center"
                    onClick={() => setDropdownOpen((open) => !open)}
                  >
                    <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-[#18181b] flex items-center justify-center text-white font-semibold text-sm sm:text-base overflow-hidden">
                      {profileImage ? (
                        <img
                          src={profileImage}
                          alt="Profile"
                          className="w-full h-full object-cover"
                          onError={() => setProfileImage(null)}
                        />
                      ) : (
                        userInitials
                      )}
                    </span>
                  </button>
                  {dropdownOpen && (
                    <div className="flex flex-col gap-0 mt-3 w-full bg-white rounded-lg border border-gray-100 shadow-sm overflow-hidden animate-fade-in">
                      <button
                        className="w-full px-5 py-3 text-gray-700 hover:bg-pink-50 text-left border-b border-gray-100"
                        onClick={() => {
                          setDropdownOpen(false)
                          navigate('/dashboard')
                        }}
                      >
                        Dashboard
                      </button>
                      <button
                        className="w-full px-5 py-3 text-gray-700 hover:bg-pink-50 text-left"
                        onClick={handleLogout}
                      >
                        Logout
                      </button>
                    </div>
                  )}
                </li>
              )}
            </ul>
          </div>
        )}
      </nav>

      {/* Spacer so content sits below fixed navbar */}
      <div style={{ height: navHeight }} aria-hidden="true" />
    </>
  )
}

export default Navbar
