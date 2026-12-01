import React, { useMemo, useCallback } from 'react'
import { IoChevronBack, IoChevronForward } from 'react-icons/io5'

const BottomBar = ({
  sections = [],
  activeSection = 0,
  setActiveSection,
  activeLecture = 0,
  setActiveLecture,
  onAfterNavigate,
  isCourseCompleted = false,
  onCourseComplete,
}) => {
  const currentLectures = useMemo(() => sections?.[activeSection]?.lectures || [], [sections, activeSection])

  const isFirst = activeSection === 0 && activeLecture === 0
  const isLast =
    activeSection === sections.length - 1 &&
    activeLecture === (currentLectures.length || 1) - 1

  const currentTitle = useMemo(
    () => sections?.[activeSection]?.lectures?.[activeLecture]?.title || '',
    [sections, activeSection, activeLecture],
  )

  const prevTitle = useMemo(() => {
    if (isFirst) return ''
    if (activeLecture > 0) {
      return currentLectures?.[activeLecture - 1]?.title || ''
    }
    if (activeSection > 0) {
      const prevLectures = sections?.[activeSection - 1]?.lectures || []
      return prevLectures?.[prevLectures.length - 1]?.title || ''
    }
    return ''
  }, [isFirst, activeLecture, activeSection, currentLectures, sections])

  const nextTitle = useMemo(() => {
    if (isLast) return ''
    if (activeLecture < (currentLectures.length || 0) - 1) {
      return currentLectures?.[activeLecture + 1]?.title || ''
    }
    if (activeSection < sections.length - 1) {
      const nextLectures = sections?.[activeSection + 1]?.lectures || []
      return nextLectures?.[0]?.title || ''
    }
    return ''
  }, [isLast, activeLecture, activeSection, currentLectures, sections])

  const handlePrev = useCallback(() => {
    if (isFirst) return
    if (activeLecture > 0) {
      setActiveLecture(activeLecture - 1)
    } else if (activeSection > 0) {
      const prevLectures = sections?.[activeSection - 1]?.lectures || []
      setActiveSection(activeSection - 1)
      setActiveLecture(Math.max(0, prevLectures.length - 1))
    }
    if (onAfterNavigate) onAfterNavigate('prev')
  }, [
    isFirst,
    activeLecture,
    activeSection,
    sections,
    setActiveLecture,
    setActiveSection,
    onAfterNavigate,
  ])

  const handleNext = useCallback(() => {
    if (isLast) {
      // Jika course completed, trigger review modal
      if (isCourseCompleted && onCourseComplete) {
        onCourseComplete()
      }
      return
    }
    if (activeLecture < (currentLectures.length || 0) - 1) {
      setActiveLecture(activeLecture + 1)
    } else if (activeSection < sections.length - 1) {
      const nextLectures = sections?.[activeSection + 1]?.lectures || []
      setActiveSection(activeSection + 1)
      setActiveLecture(nextLectures.length > 0 ? 0 : -1)
    }
    if (onAfterNavigate) onAfterNavigate('next')
  }, [
    isLast,
    activeLecture,
    activeSection,
    sections,
    setActiveLecture,
    setActiveSection,
    currentLectures.length,
    onAfterNavigate,
    isCourseCompleted,
    onCourseComplete,
  ])

  return (
    <div className="fixed bottom-0 left-0 right-0 z-[55] bg-white/95 backdrop-blur border-t border-[#E5E7EB]">
      {/* Mobile Layout: Simplified single row layout */}
      <div className="block sm:hidden px-2 py-1.5">
        {/* Navigation buttons only - current title moved to top */}
        <div className="flex items-center justify-between">
          {/* Tombol kiri */}
          <button
            onClick={handlePrev}
            disabled={isFirst}
            className={`flex items-center gap-1 px-1.5 py-1 rounded-lg transition-colors text-[10px] font-medium ${
              isFirst
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
            title={isFirst ? 'Tidak ada materi sebelumnya' : 'Sebelumnya'}
            aria-label="Sebelumnya"
          >
            <span
              className={`inline-flex items-center justify-center w-4 h-4 rounded-full border ${
                isFirst ? 'border-gray-200' : 'border-gray-300'
              }`}
            >
              <IoChevronBack size={10} />
            </span>
            <span>Prev</span>
          </button>

          {/* Current title in center */}
          <div className="flex-1 text-center px-1">
            <div className="text-[10px] font-semibold text-gray-700 truncate">
              {currentTitle || '—'}
            </div>
          </div>

          {/* Tombol kanan */}
          <button
            onClick={handleNext}
            disabled={isLast && !isCourseCompleted}
            className={`flex items-center gap-1 px-1.5 py-1 rounded-lg transition-colors text-[10px] font-medium ${
              isLast && !isCourseCompleted
                ? 'text-gray-300 cursor-not-allowed'
                : isLast && isCourseCompleted
                ? 'text-pink-600 hover:text-pink-700 hover:bg-pink-50'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
            title={isLast && !isCourseCompleted ? 'Tidak ada materi selanjutnya' : isLast && isCourseCompleted ? 'Selesaikan kursus' : 'Berikutnya'}
            aria-label={isLast && isCourseCompleted ? 'Selesai' : 'Berikutnya'}
          >
            <span>{isLast && isCourseCompleted ? 'Selesai' : 'Next'}</span>
            {!(isLast && isCourseCompleted) && (
              <span
                className={`inline-flex items-center justify-center w-4 h-4 rounded-full border ${
                  isLast ? 'border-gray-200' : 'border-gray-300'
                }`}
              >
                <IoChevronForward size={10} />
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Tablet and Desktop Layout: Original grid layout with improvements */}
      <div className="hidden sm:grid grid-cols-[1fr_auto_1fr] items-center h-10 md:h-12 lg:h-14 px-3 md:px-4 max-w-7xl mx-auto">
        {/* Tombol kiri */}
        <div className="flex justify-start">
          <button
            onClick={handlePrev}
            disabled={isFirst}
            className={`inline-flex items-center gap-2 transition-colors ${
              isFirst
                ? 'text-gray-300 cursor-not-allowed'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title={isFirst ? 'Tidak ada materi sebelumnya' : 'Sebelumnya'}
            aria-label="Sebelumnya"
          >
            <span
              className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full border ${
                isFirst ? 'border-gray-200' : 'border-gray-300'
              }`}
            >
              <IoChevronBack size={12} className="sm:w-3 sm:h-3 md:w-[18px] md:h-[18px]" />
            </span>
            <span className="text-[10px] sm:text-xs md:text-sm font-medium truncate max-w-[12vw] md:max-w-[20vw] lg:max-w-[25vw]">
              {prevTitle || '—'}
            </span>
          </button>
        </div>

        {/* Judul tengah */}
        <div className="text-xs sm:text-sm md:text-base font-semibold text-gray-700 truncate max-w-[40vw] md:max-w-[35vw] lg:max-w-[30rem] text-center px-1 sm:px-2">
          {currentTitle || '—'}
        </div>

        {/* Tombol kanan */}
        <div className="flex justify-end">
          <button
            onClick={handleNext}
            disabled={isLast && !isCourseCompleted}
            className={`inline-flex items-center gap-2 transition-colors ${
              isLast && !isCourseCompleted
                ? 'text-gray-300 cursor-not-allowed'
                : isLast && isCourseCompleted
                ? 'text-pink-600 hover:text-pink-700'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            title={isLast && !isCourseCompleted ? 'Tidak ada materi selanjutnya' : isLast && isCourseCompleted ? 'Selesaikan kursus' : 'Berikutnya'}
            aria-label={isLast && isCourseCompleted ? 'Selesai' : 'Berikutnya'}
          >
            <span className="text-[10px] sm:text-xs md:text-sm font-medium truncate max-w-[12vw] md:max-w-[20vw] lg:max-w-[25vw] text-right">
              {isLast && isCourseCompleted ? 'Selesai' : (nextTitle || '—')}
            </span>
            {!(isLast && isCourseCompleted) && (
              <span
                className={`inline-flex items-center justify-center w-5 h-5 sm:w-6 sm:h-6 md:w-8 md:h-8 rounded-full border ${
                  isLast ? 'border-gray-200' : 'border-gray-300'
                }`}
              >
                <IoChevronForward size={12} className="sm:w-3 sm:h-3 md:w-[18px] md:h-[18px]" />
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  )
}

export default BottomBar
