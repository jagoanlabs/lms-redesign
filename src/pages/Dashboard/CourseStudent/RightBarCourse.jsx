import React, { useState } from 'react'
import { IoChevronForward, IoClose } from 'react-icons/io5'

// Error throttling untuk mencegah spam error di 
const errorThrottle = new Map()
const ERROR_THROTTLE_TIME = 5000 // 5 detik

const shouldLogError = (errorKey) => {
  const now = Date.now()
  const lastLogged = errorThrottle.get(errorKey)
  
  if (!lastLogged || now - lastLogged > ERROR_THROTTLE_TIME) {
    errorThrottle.set(errorKey, now)
    return true
  }
  return false
}

const resolveFileUrl = (path) => {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path

  let clean = path.startsWith('/') ? path : `/${path}`
  const idx = clean.indexOf('/uploads/')
  if (idx !== -1) {
    clean = clean.slice(idx)
  }

  const base =
    (typeof import.meta !== 'undefined' &&
      import.meta.env &&
      import.meta.env.VITE_FILE_BASE_URL) ||
    window.location.origin

  return new URL(clean, base).href
}

const extFromContentType = (ct = '') => {
  const c = ct.toLowerCase()
  if (c.includes('image/jpeg')) return 'jpg'
  if (c.includes('image/jpg')) return 'jpg'
  if (c.includes('image/png')) return 'png'
  if (c.includes('image/webp')) return 'webp'
  if (c.includes('image/gif')) return 'gif'
  if (c.includes('image/bmp')) return 'bmp'
  if (c.includes('image/svg')) return 'svg'
  if (c.includes('application/pdf')) return 'pdf'
  if (c.includes('application/zip')) return 'zip'
  if (c.includes('application/x-zip-compressed')) return 'zip'
  if (
    c.includes(
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    )
  )
    return 'docx'
  if (c.includes('application/msword')) return 'doc'
  if (
    c.includes(
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    )
  )
    return 'xlsx'
  if (c.includes('text/csv')) return 'csv'
  if (
    c.includes(
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    )
  )
    return 'pptx'
  if (c.includes('video/')) return 'mp4'
  if (c.includes('audio/')) return 'mp3'
  return ''
}

const extFromUrl = (url = '') => {
  try {
    const u = new URL(url, window.location.origin)
    const pathname = u.pathname || ''
    const base = pathname.split('/').pop() || ''
    const pure = base.split('?')[0].split('#')[0]
    const parts = pure.split('.')
    if (parts.length > 1) {
      return parts.pop().toLowerCase()
    }
    return ''
  } catch {
    const pathname = (url || '').split('?')[0].split('#')[0]
    const base = pathname.split('/').pop() || ''
    const parts = base.split('.')
    return parts.length > 1 ? parts.pop().toLowerCase() : ''
  }
}

const enforceExt = (name, ext) => {
  if (!ext) return name
  const lower = name.toLowerCase()
  if (lower.endsWith(`.${ext}`)) return name
  const idx = lower.lastIndexOf('.')
  const safeBase = idx > 0 ? name.slice(0, idx) : name
  return `${safeBase}.${ext}`
}

const RightBarCourse = ({
  sections = [],
  activeSection = 0,
  setActiveSection,
  activeLecture = 0,
  setActiveLecture,
  completedLectures = [],
  isLectureRead = false,
  isSidebarOpen = true,
  setIsSidebarOpen,
  colorClass = {},
  onLectureComplete,
}) => {
  const [openSections, setOpenSections] = useState([activeSection])
  const [manuallyClosedSections, setManuallyClosedSections] = useState(
    new Set(),
  )
  const [openResourceDropdowns, setOpenResourceDropdowns] = useState(new Set())

  // Add CSS styles for mobile checkbox
  React.useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      @media (max-width: 640px) {
        .mobile-checkbox {
          width: 12px !important;
          height: 12px !important;
          min-width: 12px !important;
          min-height: 12px !important;
          transform: scale(0.8) !important;
          margin: 0 !important;
        }
      }
      @media (min-width: 641px) {
        .mobile-checkbox {
          width: 16px !important;
          height: 16px !important;
          min-width: 16px !important;
          min-height: 16px !important;
        }
      }
    `
    document.head.appendChild(style)

    return () => {
      document.head.removeChild(style)
    }
  }, [])

  React.useEffect(() => {
    if (
      !openSections.includes(activeSection) &&
      !manuallyClosedSections.has(activeSection)
    ) {
      setOpenSections((prev) => [...prev, activeSection])
    }
  }, [activeSection, openSections, manuallyClosedSections])

  // Auto-complete lecture pertama ketika section baru dibuka
  React.useEffect(() => {
    if (activeSection >= 0 && activeLecture === 0 && onLectureComplete) {
      const isFirstLectureCompleted = completedLectures.some(
        (c) => c.section === activeSection && c.lecture === 0,
      )

      // Jika lecture pertama belum completed dan section ini baru dibuka
      if (!isFirstLectureCompleted && openSections.includes(activeSection)) {

        // Auto-complete lecture pertama setelah delay singkat
        setTimeout(async () => {
          try {
            await onLectureComplete(
              activeSection,
              0,
              true,
              sections[activeSection]?.lectures[0],
            )
          } catch {
            const errorKey = `auto-complete-first-${activeSection}`
            if (shouldLogError(errorKey)) {
              // Failed to auto-complete first lecture
            }
          }
        }, 1000) // Delay 1 detik untuk memastikan user sudah melihat content
      }
    }
  }, [
    activeSection,
    activeLecture,
    openSections,
    completedLectures,
    onLectureComplete,
    sections,
  ])

  // Auto-complete lecture pertama ketika navigate ke section baru (termasuk dari bottom bar)
  React.useEffect(() => {
    if (activeSection >= 0 && onLectureComplete) {
      const currentSection = sections[activeSection]
      if (currentSection && currentSection.lectures.length > 0) {
        const isFirstLectureCompleted = completedLectures.some(
          (c) => c.section === activeSection && c.lecture === 0,
        )

        // Jika lecture pertama belum completed dan ini adalah section baru
        if (!isFirstLectureCompleted) {

          // Auto-complete lecture pertama setelah delay singkat
          setTimeout(async () => {
            try {
              await onLectureComplete(
                activeSection,
                0,
                true,
                currentSection.lectures[0],
              )
            } catch {
              const errorKey = `auto-complete-new-section-${activeSection}`
              if (shouldLogError(errorKey)) {
                // Failed to auto-complete first lecture of new section
              }
            }
          }, 1500) // Delay 1.5 detik untuk memastikan navigation selesai
        }
      }
    }
  }, [activeSection, completedLectures, onLectureComplete, sections])

  // Auto-complete lecture pertama ketika navigate ke lecture pertama dari section manapun
  React.useEffect(() => {
    if (activeSection >= 0 && activeLecture === 0 && onLectureComplete) {
      const currentSection = sections[activeSection]
      if (currentSection && currentSection.lectures.length > 0) {
        const isFirstLectureCompleted = completedLectures.some(
          (c) => c.section === activeSection && c.lecture === 0,
        )

        // Jika lecture pertama belum completed, auto-complete
        if (!isFirstLectureCompleted) {

          // Auto-complete lecture pertama setelah delay singkat
          setTimeout(async () => {
            try {
              await onLectureComplete(
                activeSection,
                0,
                true,
                currentSection.lectures[0],
              )
            } catch {
              const errorKey = `auto-complete-navigate-${activeSection}`
              if (shouldLogError(errorKey)) {
                // Failed to auto-complete first lecture when navigating
              }
            }
          }, 2000) // Delay 2 detik untuk memastikan user sudah melihat content
        }
      }
    }
  }, [
    activeSection,
    activeLecture,
    completedLectures,
    onLectureComplete,
    sections,
  ])

  const activeSectionClass = colorClass.activeSection || 'bg-pink-50'
  const activeLectureClass =
    colorClass.activeLecture || 'text-pink-600 font-bold'
  const accentClass = colorClass.accent || 'accent-pink-600'

  const isLectureEnabled = (i, j) => {
    if (i === 0 && j === 0) return true
    const isCompleted = completedLectures.some(
      (c) => c.section === i && c.lecture === j,
    )
    if (isCompleted) return true

    if (j > 0) {
      if (i === activeSection && j === activeLecture + 1) {
        return (
          completedLectures.some(
            (c) => c.section === i && c.lecture === j - 1,
          ) && isLectureRead
        )
      }
      return completedLectures.some(
        (c) => c.section === i && c.lecture === j - 1,
      )
    } else if (i > 0) {
      const prevSection = i - 1
      const prevLecture = sections[prevSection].lectures.length - 1
      if (i === activeSection + 1 && j === 0) {
        return (
          completedLectures.some(
            (c) => c.section === prevSection && c.lecture === prevLecture,
          ) && isLectureRead
        )
      }
      return completedLectures.some(
        (c) => c.section === prevSection && c.lecture === prevLecture,
      )
    }
    return false
  }

  const getFileMeta = (path = '', title = '') => {
    const abs = resolveFileUrl(path)
    const fallbackName = (title || path.split('/').pop() || 'resource').trim()
    const lower = abs.toLowerCase()

    const type = lower.endsWith('.pdf')
      ? 'pdf'
      : /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(lower)
        ? 'image'
        : /\.(doc|docx)$/.test(lower)
          ? 'doc'
          : /\.(xls|xlsx|csv)$/.test(lower)
            ? 'sheet'
            : /\.(ppt|pptx)$/.test(lower)
              ? 'ppt'
              : /\.(mp4|avi|mov|mkv|webm)$/.test(lower)
                ? 'video'
                : /\.(mp3|wav|ogg|aac|flac)$/.test(lower)
                  ? 'audio'
                  : /\.(zip|rar|7z)$/.test(lower)
                    ? 'archive'
                    : 'other'

    return {
      fallbackName,
      type,
      url: abs,
      isExternal: /^https?:\/\//i.test(abs),
    }
  }

  const handleDownload = async (path, title) => {
    const meta = getFileMeta(path, title)
    try {
      if (meta.isExternal) {
        const a = document.createElement('a')
        a.href = meta.url
        a.target = '_blank'
        a.rel = 'noopener noreferrer'
        a.setAttribute('download', title || meta.fallbackName)
        document.body.appendChild(a)
        a.click()
        a.remove()
        return
      }

      const res = await fetch(meta.url, { credentials: 'include' })
      if (!res.ok)
        throw new Error(`Failed to fetch ${meta.url} (${res.status})`)
      const contentType = res.headers.get('Content-Type') || ''
      const serverExt = extFromContentType(contentType)
      const urlExt = extFromUrl(meta.url)

      const data = await res.arrayBuffer()
      const blob = new Blob([data], {
        type: contentType || 'application/octet-stream',
      })

      let finalExt = serverExt || urlExt
      if (!finalExt) {
        finalExt =
          meta.type === 'pdf'
            ? 'pdf'
            : meta.type === 'image'
              ? 'png'
              : meta.type === 'doc'
                ? 'docx'
                : meta.type === 'sheet'
                  ? 'xlsx'
                  : meta.type === 'ppt'
                    ? 'pptx'
                    : meta.type === 'video'
                      ? 'mp4'
                      : meta.type === 'audio'
                        ? 'mp3'
                        : meta.type === 'archive'
                          ? 'zip'
                          : 'bin'
      }

      const filename = enforceExt(title || meta.fallbackName, finalExt)

      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.setAttribute('download', filename)
      document.body.appendChild(a)
      a.click()
      a.remove()
      window.URL.revokeObjectURL(url)
    } catch {
      window.open(meta.url, '_blank', 'noopener,noreferrer')
    }
  }

  const FileIcon = ({ filePath }) => {
    const lower = resolveFileUrl(filePath).toLowerCase()
    const classBase = 'w-3 h-3 sm:w-4 sm:h-4'
    if (lower.endsWith('.pdf')) {
      return (
        <svg
          className={`${classBase} text-red-500`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M6 2h5l5 5v9a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      )
    }
    if (/\.(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(lower)) {
      return (
        <svg
          className={`${classBase} text-purple-500`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M4 3h12a2 2 0 012 2v10a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2zm0 12l4-6 3 4 2-3 3 5H4z" />
        </svg>
      )
    }
    if (/\.(doc|docx)$/.test(lower)) {
      return (
        <svg
          className={`${classBase} text-blue-500`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M6 2h5l5 5v9a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      )
    }
    if (/\.(xls|xlsx|csv)$/.test(lower)) {
      return (
        <svg
          className={`${classBase} text-green-500`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M6 2h5l5 5v9a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      )
    }
    if (/\.(ppt|pptx)$/.test(lower)) {
      return (
        <svg
          className={`${classBase} text-orange-500`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M6 2h5l5 5v9a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      )
    }
    if (/\.(zip|rar|7z)$/.test(lower)) {
      return (
        <svg
          className={`${classBase} text-yellow-500`}
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path d="M6 2h8a2 2 0 012 2v12a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
        </svg>
      )
    }
    return (
      <svg
        className={`${classBase} text-gray-500`}
        viewBox="0 0 20 20"
        fill="currentColor"
      >
        <path d="M6 2h5l5 5v9a2 2 0 01-2 2H6a2 2 0 01-2-2V4a2 2 0 012-2z" />
      </svg>
    )
  }

  const toggleSection = (sectionIndex) => {
    setOpenSections((prev) => {
      if (prev.includes(sectionIndex)) {
        setManuallyClosedSections((pc) => new Set([...pc, sectionIndex]))
        return prev.filter((s) => s !== sectionIndex)
      } else {
        setManuallyClosedSections((pc) => {
          const next = new Set(pc)
          next.delete(sectionIndex)
          return next
        })
        return [...prev, sectionIndex]
      }
    })
  }

  const toggleSidebar = () =>
    setIsSidebarOpen && setIsSidebarOpen(!isSidebarOpen)

  const toggleResourceDropdown = (sectionIndex, lectureIndex) => {
    const key = `${sectionIndex}-${lectureIndex}`
    setOpenResourceDropdowns(prev => {
      const newSet = new Set(prev)
      if (newSet.has(key)) {
        newSet.delete(key)
      } else {
        newSet.add(key)
      }
      return newSet
    })
  }

  if (!isSidebarOpen) {
    return null
  }

  return (
    <div className="w-full sm:w-80 bg-white border-l border-gray-200 shadow-lg p-0 fixed top-[3.2rem] sm:top-[3.7rem] lg:top-[4.7rem] right-0 h-[calc(100vh-3.2rem)] sm:h-[calc(100vh-3.7rem)] lg:h-[calc(100vh-4.7rem)] overflow-y-auto z-30 transition-all duration-300 ease-in-out">
      {/* Header */}
      <div className="sticky top-0 z-20 bg-white border-b border-gray-200 px-2 sm:px-3 lg:px-6 py-2 sm:py-3 lg:py-4 flex items-center justify-between shadow-sm">
        <span className="font-semibold text-xs sm:text-sm lg:text-base text-gray-900">
          Course content
        </span>
        <div className="flex items-center gap-1 sm:gap-2">
          <button
            className="text-gray-500 hover:text-gray-700 transition-colors duration-200 p-1 sm:p-1.5 lg:p-2 rounded hover:bg-gray-100"
            onClick={toggleSidebar}
            title="Close panel"
          >
            <IoChevronForward
              size={14}
              className="sm:w-4 sm:h-4 lg:w-[18px] lg:h-[18px] rotate-180"
            />
          </button>
        </div>
      </div>

      {/* Sections - Mobile optimized */}
      <div className="divide-y divide-gray-100 pb-16 sm:pb-20 lg:pb-24">
        {sections.map((sec, i) => (
          <div key={i} className="scroll-mb-20 sm:scroll-mb-24">
            {/* Section row - Mobile responsive */}
            <button
              className={`w-full text-left px-2 sm:px-3 lg:px-6 py-2 sm:py-2.5 lg:py-3 font-medium text-gray-800 bg-white hover:bg-gray-50 border-b border-gray-100 flex items-center justify-between transition-colors duration-200 ${i === activeSection ? activeSectionClass : ''}`}
              onClick={() => toggleSection(i)}
            >
              <div className="flex flex-col items-start min-w-0 flex-1">
                <span className="text-[10px] sm:text-xs lg:text-sm font-medium truncate w-full">
                  {sec.title}
                </span>
                <span className="text-[8px] sm:text-[10px] lg:text-xs text-gray-500 font-normal mt-0.5">
                  {`${
                    sec.lectures.filter((_, j) =>
                      completedLectures.some(
                        (c) => c.section === i && c.lecture === j,
                      ),
                    ).length
                  }/${sec.lectures.length}`}
                </span>
              </div>
              <span
                className={`ml-1 sm:ml-2 flex-shrink-0 transition-transform duration-200 ${openSections.includes(i) ? 'rotate-90' : ''}`}
              >
                <IoChevronForward size={12} className="sm:w-3 sm:h-3 lg:w-4 lg:h-4" />
              </span>
            </button>

            {/* Lectures - Mobile optimized */}
            <div
              className={`overflow-hidden transition-all duration-300 ease-in-out ${openSections.includes(i) ? 'max-h-80 sm:max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
            >
              <div className="pl-2 sm:pl-3 lg:pl-6 pr-1 sm:pr-2 lg:pr-3 pb-1 sm:pb-2">
                {sec.lectures.map((lec, j) => {
                  const isCompleted = completedLectures.some(
                    (c) => c.section === i && c.lecture === j,
                  )
                  const enabled = isLectureEnabled(i, j)
                  const isActive = i === activeSection && j === activeLecture
                  const hasResources =
                    Array.isArray(lec.resources) && lec.resources.length > 0

                  return (
                    <div key={j} className="pt-0.5 sm:pt-1">
                      {/* Lecture row - Mobile responsive */}
                      <div
                        className={`flex items-center gap-1.5 sm:gap-2 py-1 sm:py-1.5 lg:py-2 px-1 sm:px-1.5 lg:px-2 cursor-pointer rounded-lg transition-all duration-200 ${
                          isActive ? 'bg-pink-50' : 'hover:bg-gray-50'
                        } ${isActive ? activeLectureClass : 'text-gray-700'} ${!enabled ? 'opacity-50 pointer-events-none' : ''}`}
                        onClick={() =>
                          enabled && (setActiveSection(i), setActiveLecture(j))
                        }
                      >
                        <input
                          type="checkbox"
                          checked={isCompleted}
                          onChange={async (e) => {
                            if (enabled && onLectureComplete) {
                              try {
                                const newCompleted = e.target.checked

                                let retries = 2
                                let success = false

                                while (retries > 0 && !success) {
                                  try {
                                    await onLectureComplete(
                                      i,
                                      j,
                                      newCompleted,
                                      lec,
                                    )
                                    success = true
                                  } catch {
                                    retries--
                                    const errorKey = `checkbox-retry-${i}-${j}-${3 - retries}`
                                    if (shouldLogError(errorKey)) {
                                      // Attempt failed for lecture
                                    }

                                    if (retries > 0) {
                                      await new Promise((resolve) =>
                                        setTimeout(resolve, 500),
                                      )
                                    }
                                  }
                                }

                                if (!success) {
                                  const errorKey = `checkbox-all-retries-failed-${i}-${j}`
                                  if (shouldLogError(errorKey)) {
                                    // All retries failed for lecture
                                  }
                                  e.target.checked = !newCompleted
                                }
                              } catch {
                                const errorKey = `checkbox-toggle-error-${i}-${j}`
                                if (shouldLogError(errorKey)) {
                                  // Failed to toggle completion for lecture
                                }
                                e.target.checked = !e.target.checked
                              }
                            }
                          }}
                          className={`${accentClass} mobile-checkbox flex-shrink-0`}
                          disabled={!enabled}
                        />
                        <span className="flex-1 text-[10px] sm:text-xs lg:text-sm truncate min-w-0">
                          {j + 1}. {lec.title}
                        </span>
                      </div>

                      {/* Resources - Button with Dropdown */}
                      {hasResources && (
                        <div className="ml-3 sm:ml-4 lg:ml-6 mt-1.5 sm:mt-2 mb-2 sm:mb-3">
                          <button
                            onClick={() => toggleResourceDropdown(i, j)}
                            className="flex items-center gap-1 sm:gap-1.5 px-1.5 sm:px-2 py-0.5 sm:py-1 text-[8px] sm:text-[10px] lg:text-xs rounded bg-gray-100 hover:bg-gray-200 text-gray-700 transition-colors"
                            title="Toggle resources"
                          >
                            <span>Resource</span>
                            <span className={`text-[6px] sm:text-[8px] transition-transform ${openResourceDropdowns.has(`${i}-${j}`) ? 'rotate-180' : ''}`}>
                              ▼
                            </span>
                          </button>
                          
                          {/* Resource Dropdown */}
                          {openResourceDropdowns.has(`${i}-${j}`) && (
                            <div className="mt-1.5 sm:mt-2 space-y-1 sm:space-y-1.5">
                              {lec.resources.map((resource, index) => {
                                const meta = getFileMeta(
                                  resource.file_path,
                                  resource.title,
                                )
                                const filename =
                                  resource.title ||
                                  resource.file_path?.split('/').pop() ||
                                  'Resource'
                                const lower = meta.url.toLowerCase()
                                const isPdf = lower.endsWith('.pdf')
                                const isImage =
                                  /\.(jpg|jpeg|png|gif|webp|bmp|svg)$/.test(lower)

                                return (
                                  <div
                                    key={resource.id || index}
                                    className="group flex items-center gap-1.5 sm:gap-2 p-1 sm:p-1.5 rounded-lg border border-gray-200 bg-white hover:border-pink-300 hover:bg-pink-50 transition-all"
                                  >
                                    {/* Icon + name */}
                                    <div className="flex items-center gap-1 sm:gap-1.5 min-w-0 flex-1">
                                      <FileIcon filePath={meta.url} />
                                      <div className="min-w-0 flex-1">
                                        <p className="text-[8px] sm:text-[9px] lg:text-[10px] font-medium text-gray-800 truncate">
                                          {filename}
                                        </p>
                                        <p className="text-[7px] sm:text-[8px] lg:text-[9px] text-gray-500 capitalize truncate">
                                          {isPdf
                                            ? 'pdf'
                                            : isImage
                                              ? 'image'
                                              : meta.isExternal
                                                ? 'external'
                                                : 'file'}
                                        </p>
                                      </div>
                                    </div>

                                    {/* Download Button */}
                                    <button
                                      onClick={() =>
                                        handleDownload(
                                          resource.file_path,
                                          filename,
                                        )
                                      }
                                      className="px-1.5 sm:px-2 py-0.5 sm:py-1 text-[7px] sm:text-[8px] lg:text-[9px] rounded bg-pink-600 text-white hover:bg-pink-700 font-medium transition-colors"
                                      title="Download"
                                    >
                                      Download
                                    </button>
                                  </div>
                                )
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default RightBarCourse
