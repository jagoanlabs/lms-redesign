import React, { useCallback, useMemo } from 'react'
import { IoChevronBack, IoChevronForward } from 'react-icons/io5'

export interface CourseLectureItem {
  id: number | string
  title: string
  content?: string
  videoUrl?: string | null
  slideUrl?: string | null
  audioUrl?: string | null
  contentText?: string | null
  description?: string | null
  resources?: Array<Record<string, unknown>>
  order?: number
  originalContentType?: string | null
  originalContentFile?: string | null
  originalContentLink?: string | null
}

export interface CourseSectionItem {
  id: number | string
  title: string
  lectures: CourseLectureItem[]
}

export interface BottomBarProps {
  sections?: CourseSectionItem[]
  activeSection?: number
  setActiveSection: (idx: number) => void
  activeLecture?: number
  setActiveLecture: (idx: number) => void
  onAfterNavigate?: (dir: 'prev' | 'next') => void
  isCourseCompleted?: boolean
  onCourseComplete?: () => void
}

const BottomBar: React.FC<BottomBarProps> = ({
  sections = [],
  activeSection = 0,
  setActiveSection,
  activeLecture = 0,
  setActiveLecture,
  onAfterNavigate,
  isCourseCompleted = false,
  onCourseComplete,
}) => {
  const currentLectures = useMemo(
    () => sections?.[activeSection]?.lectures || [],
    [sections, activeSection],
  )

  const isFirst = activeSection === 0 && activeLecture === 0
  const isLast =
    sections.length === 0 ||
    (activeSection === sections.length - 1 &&
      activeLecture === Math.max(0, currentLectures.length - 1))

  const currentTitle = useMemo(
    () => sections?.[activeSection]?.lectures?.[activeLecture]?.title || '',
    [sections, activeSection, activeLecture],
  )

  const prevTitle = useMemo(() => {
    if (isFirst) return ''
    if (activeLecture > 0) return currentLectures?.[activeLecture - 1]?.title || ''
    if (activeSection > 0) {
      const prevLectures = sections?.[activeSection - 1]?.lectures || []
      return prevLectures?.[prevLectures.length - 1]?.title || ''
    }
    return ''
  }, [isFirst, activeLecture, activeSection, currentLectures, sections])

  const nextTitle = useMemo(() => {
    if (isLast) return ''
    if (activeLecture < currentLectures.length - 1) {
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
    onAfterNavigate?.('prev')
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
      if (isCourseCompleted && onCourseComplete) {
        onCourseComplete()
      }
      return
    }
    if (activeLecture < currentLectures.length - 1) {
      setActiveLecture(activeLecture + 1)
    } else if (activeSection < sections.length - 1) {
      const nextLectures = sections?.[activeSection + 1]?.lectures || []
      setActiveSection(activeSection + 1)
      setActiveLecture(nextLectures.length > 0 ? 0 : -1)
    }
    onAfterNavigate?.('next')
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
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-[#DDEADD]">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2.5 flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={handlePrev}
          disabled={isFirst}
          className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg border border-[#DDEADD] bg-white text-xs sm:text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors disabled:opacity-40 disabled:cursor-not-allowed max-w-[40%]"
        >
          <IoChevronBack className="w-4 h-4 shrink-0" />
          <span className="truncate hidden sm:inline">
            {prevTitle || 'Sebelumnya'}
          </span>
          <span className="sm:hidden">Sebelumnya</span>
        </button>

        <div className="hidden md:block flex-1 text-center min-w-0 px-2">
          <p className="text-xs font-semibold text-[#1A1F1A] truncate">
            {currentTitle}
          </p>
        </div>

        <button
          type="button"
          onClick={handleNext}
          disabled={isLast && !isCourseCompleted}
          className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-xs sm:text-sm font-semibold transition-colors disabled:opacity-40 disabled:cursor-not-allowed max-w-[40%]"
        >
          <span className="truncate hidden sm:inline">
            {isLast
              ? isCourseCompleted
                ? 'Selesai & Beri Ulasan'
                : 'Materi Terakhir'
              : nextTitle || 'Berikutnya'}
          </span>
          <span className="sm:hidden">
            {isLast && isCourseCompleted ? 'Ulasan' : 'Berikutnya'}
          </span>
          <IoChevronForward className="w-4 h-4 shrink-0" />
        </button>
      </div>
    </div>
  )
}

export default BottomBar
