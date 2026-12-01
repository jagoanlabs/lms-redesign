import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiSearch } from 'react-icons/fi'
import LearningImg from '../../../../assets/logo/Learning.png'
import { getAllCategories } from '../../../../utils/api/content/categoryApi'
import { getAllSubcategories } from '../../../../utils/api/content/subCategoryApi'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { BASE_URL } from '../../../../utils/api/config/baseApi'

const HeroViewAll = () => {
  const navigate = useNavigate()
  const [q, setQ] = useState('')
  const [focused, setFocused] = useState(false)
  const [allKeywords, setAllKeywords] = useState([])
  const [courseThumbByTitle, setCourseThumbByTitle] = useState({})
  const [courseInstructorByTitle, setCourseInstructorByTitle] = useState({})
  const [activeIndex, setActiveIndex] = useState(-1)

  const toCourseThumbUrl = (path) => {
    if (!path || typeof path !== 'string') return ''
    if (path.startsWith('http')) return path
    return `${BASE_URL}/storage/${path.replace(/^\//, '')}`
  }

  // Load keywords from categories, subcategories, and courses
  useEffect(() => {
    let isMounted = true
    ;(async () => {
      try {
        const [catRes, subRes, courseRes] = await Promise.all([
          getAllCategories(),
          getAllSubcategories(),
          getAllCourses(),
        ])
        // APIs return arrays directly. Normalize defensively.
        const cats = Array.isArray(catRes)
          ? catRes.map((c) => c?.name || c?.title || '').filter(Boolean)
          : []
        const subs = Array.isArray(subRes)
          ? subRes.map((s) => s?.name || s?.title || '').filter(Boolean)
          : []
        const rawCourses = Array.isArray(courseRes) ? courseRes : []
        const courseTitles = rawCourses.map((c) => c?.title || '').filter(Boolean)
        const titleToThumb = {}
        const titleToInstructor = {}
        for (const c of rawCourses) {
          const title = c?.title
          const rawThumb = c?.thumbnail || c?.image || c?.cover || c?.banner
          if (title && rawThumb) titleToThumb[title] = toCourseThumbUrl(rawThumb)
          const mentorName =
            c?.instructor ||
            c?.mentor_name ||
            c?.created_by ||
            c?.creator ||
            (typeof c?.user === 'object' ? c?.user?.name : undefined) ||
            'Instruktur'
          if (title && mentorName) titleToInstructor[title] = mentorName
        }

        const set = new Set([...cats, ...subs, ...courseTitles].map((t) => t.toString().trim()).filter(Boolean))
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

  const suggestions = useMemo(() => {
    const term = q.trim().toLowerCase()
    if (!term) return []
    const starts = []
    const contains = []
    for (const k of allKeywords) {
      const lower = k.toLowerCase()
      if (lower.startsWith(term)) starts.push(k)
      else if (lower.includes(term)) contains.push(k)
      if (starts.length >= 8) break
    }
    const merged = [...starts, ...contains]
    // unique and limit 8
    const uniq = []
    const seen = new Set()
    for (const s of merged) {
      if (!seen.has(s)) {
        uniq.push(s)
        seen.add(s)
      }
      if (uniq.length >= 8) break
    }
    return uniq
  }, [q, allKeywords])

  // Reset active index when suggestions change or focus changes
  useEffect(() => {
    setActiveIndex(-1)
  }, [q, focused])

  const onKeyDown = (e) => {
    if (!focused || suggestions.length === 0) return
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      setActiveIndex((i) => (i + 1) % suggestions.length)
    } else if (e.key === 'ArrowUp') {
      e.preventDefault()
      setActiveIndex((i) => (i <= 0 ? suggestions.length - 1 : i - 1))
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && activeIndex < suggestions.length) {
        e.preventDefault()
        const chosen = suggestions[activeIndex]
        setQ(chosen)
        navigate(`/courses/search?q=${encodeURIComponent(chosen)}`)
      }
    }
  }

  // Simple highlight utility for matched term
  const renderHighlighted = (text) => {
    const term = q.trim()
    if (!term) return text
    const i = text.toLowerCase().indexOf(term.toLowerCase())
    if (i === -1) return text
    const before = text.slice(0, i)
    const match = text.slice(i, i + term.length)
    const after = text.slice(i + term.length)
    return (
      <span className="truncate">
        {before}
        <span className="bg-yellow-100 text-gray-900">{match}</span>
        {after}
      </span>
    )
  }

  const onSearch = (e) => {
    e?.preventDefault?.()
    const query = q.trim()
    if (!query) return
    navigate(`/courses/search?q=${encodeURIComponent(query)}`)
  }

  return (
    <div className="mx-auto w-full px-3 sm:px-4 lg:px-6 xl:px-8 mt-4">
      <div className="rounded-2xl border border-pink-200 bg-pink-50 shadow-sm relative overflow-visible">
        {/* Left: Text + Search (own padding) */}
        <div className="relative z-10">
          <div className="pl-6 sm:pl-8 lg:pl-10 pr-4 sm:pr-5 lg:pr-6 pt-8 sm:pt-10 lg:pt-14 pb-8 sm:pb-10 lg:pb-12 lg:pr-[46%] xl:pr-[42%] 2xl:pr-[40%] ml-1 sm:ml-2 text-center lg:text-left md:mx-auto lg:mx-0">
            <h2 className="text-2xl sm:text-2xl md:text-3xl lg:text-3xl font-bold text-pink-700 mb-9 sm:mb-10 lg:mb-13">
            Jelajahi kursus dari para ahli dunia nyata 
            </h2>

            <form onSubmit={onSearch} className="mt-4 sm:mt-6 lg:mt-8 flex items-stretch gap-3 md:justify-center lg:justify-start">
              <div className="relative flex items-center bg-white rounded-xl shadow-md border border-gray-200 flex-1 md:flex-none md:w-[70%] lg:flex-1 lg:w-auto focus-within:border-pink-300 focus-within:ring-2 focus-within:ring-pink-200">
                <span className="pl-5 pr-1" aria-hidden="true">
                  <FiSearch size={18} className="text-pink-600" />
                </span>
                <input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  onFocus={() => setFocused(true)}
                  onBlur={() => setFocused(false)}
                  onKeyDown={onKeyDown}
                  placeholder="Cari kursus (mis. Frontend, UI/UX, Bisnis)"
                  className="w-full px-2 py-3 rounded-r-xl outline-none bg-transparent text-gray-800 focus:ring-0"
                  required
                  pattern={".*\\S.*"}
                  title="Isi kata kunci pencarian terlebih dahulu"
                  aria-label="Cari kursus"
                />

                {/* Navbar-like dropdown suggestions */}
                {focused && q && (
                  <div className="absolute left-0 right-0 top-full mt-2 z-50">
                    {suggestions.length > 0 ? (
                      <ul className="bg-white rounded-xl border border-gray-200 shadow-md py-1 divide-y divide-gray-100 max-h-80 overflow-y-auto">
                        {suggestions.map((sug, idx) => (
                          <li key={sug} className="px-1">
                            <button
                              type="button"
                              className={`w-full text-left px-3 py-2 flex items-center gap-2 text-sm text-gray-700 ${idx === activeIndex ? 'bg-gray-50' : 'hover:bg-gray-50'}`}
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setQ(sug)
                                navigate(`/courses/search?q=${encodeURIComponent(sug)}`)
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
                                  <span className="block text-gray-900 font-semibold truncate">{renderHighlighted(sug)}</span>
                                  <span className="block text-xs text-gray-500"><span className="font-semibold">Kursus</span><span className="ml-1.5">{courseInstructorByTitle[sug] || 'Instruktur'}</span></span>
                                </span>
                              ) : (
                                <span className="truncate">{renderHighlighted(sug)}</span>
                              )}
                            </button>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <div className="px-3 py-2 bg-gray-50 text-xs text-gray-500 border rounded-xl border-gray-200">
                        Press Enter to search for "{q}"
                      </div>
                    )}
                  </div>
                )}
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-xl bg-pink-600 text-white font-semibold hover:bg-pink-700 transition-colors"
              >
                Cari
              </button>
            </form>

            
          </div>
        </div>

        {/* Right: Image, separated from grid and flush to top/bottom on lg+ */}
        <div className="mt-10 md:-mt-2 lg:mt-6 lg:absolute lg:inset-y-0 lg:right-0 lg:w-1/2 flex items-center md:justify-center lg:justify-end pr-4 sm:pr-6 lg:pr-10 overflow-hidden rounded-r-2xl z-0">
          <img
            src={LearningImg}
            alt="Belajar di Jagoan Academy"
            className="h-auto w-full md:max-w-[75%] lg:max-w-none object-contain object-right py-0 lg:h-full origin-right scale-100 md:scale-90 lg:scale-105 2xl:scale-110"
            loading="eager"
          />
        </div>
      </div>
    </div>
  )
}

export default HeroViewAll