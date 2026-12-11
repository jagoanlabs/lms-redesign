import React, { useEffect, useState } from 'react'
import { IoChevronForward, IoClose } from 'react-icons/io5'
import { FiCheck, FiDownload, FiFileText, FiPlayCircle } from 'react-icons/fi'
import { ClipboardList, ListChecks, Target } from 'lucide-react'
import { CourseLectureItem, CourseSectionItem } from './BottomBar'
import TargetChip from './targets/TargetChip'
import type { TargetChapter } from './targets/targetUtils'

export interface CompletedLectureRef {
  section: number
  lecture: number
}

export interface RightBarCourseProps {
  sections?: CourseSectionItem[]
  activeSection?: number
  setActiveSection: (idx: number) => void
  activeLecture?: number
  setActiveLecture: (idx: number) => void
  completedLectures?: CompletedLectureRef[]
  isSidebarOpen?: boolean
  setIsSidebarOpen: (open: boolean) => void
  onLectureComplete?: (
    sectionIdx: number,
    lectureIdx: number,
    isCompleted: boolean,
    lecture?: CourseLectureItem,
  ) => Promise<void> | void
  /** Target belajar per bagian, kunci = id bab. */
  targets?: Record<string, TargetChapter>
  onOpenTargets?: () => void
}

function resolveFileUrl(path?: string): string {
  if (!path) return ''
  if (/^https?:\/\//i.test(path)) return path
  const clean = path.startsWith('/') ? path : `/${path}`
  const base = import.meta.env.VITE_FILE_BASE_URL || window.location.origin
  return new URL(clean, base).href
}

const RightBarCourse: React.FC<RightBarCourseProps> = ({
  sections = [],
  activeSection = 0,
  setActiveSection,
  activeLecture = 0,
  setActiveLecture,
  completedLectures = [],
  isSidebarOpen = true,
  setIsSidebarOpen,
  onLectureComplete,
  targets,
  onOpenTargets,
}) => {
  const [openSections, setOpenSections] = useState<number[]>([activeSection])
  const [openResourceKey, setOpenResourceKey] = useState<string | null>(null)

  useEffect(() => {
    setOpenSections((prev) =>
      prev.includes(activeSection) ? prev : [...prev, activeSection],
    )
  }, [activeSection])

  const toggleSection = (idx: number) => {
    setOpenSections((prev) =>
      prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx],
    )
  }

  const isCompleted = (sectionIdx: number, lectureIdx: number) =>
    completedLectures.some(
      (c) => c.section === sectionIdx && c.lecture === lectureIdx,
    )

  const handleDownloadResource = (res: Record<string, unknown>) => {
    const rawUrl = String(res.file_url || res.url || res.link || '')
    const url = resolveFileUrl(rawUrl)
    if (!url) return
    window.open(url, '_blank', 'noopener,noreferrer')
  }

  if (!isSidebarOpen) return null

  return (
    <aside className="fixed lg:static inset-y-0 right-0 z-30 w-80 max-w-[85vw] bg-white border-l border-[#DDEADD] flex flex-col h-full lg:h-auto shrink-0">
      <div className="px-4 py-3 border-b border-[#DDEADD] flex items-center justify-between bg-[#F7FAF7]">
        <div>
          <h2 className="text-sm font-bold text-[#1A1F1A]">Konten Kursus</h2>
          <p className="text-[11px] text-[#4A5A4A]">
            {sections.length} Bab Materi
          </p>
        </div>
        {onOpenTargets && (
          <button
            type="button"
            onClick={onOpenTargets}
            className="ml-auto mr-1 inline-flex items-center gap-1 rounded-lg border border-[#D6DFBD] bg-white px-2 py-1 text-[11px] font-semibold text-[#1A4602] hover:bg-[#F0F7E0]"
          >
            <Target className="h-3.5 w-3.5" /> Target belajar
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0]"
          aria-label="Tutup daftar materi"
        >
          <IoClose className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto divide-y divide-[#DDEADD]">
        {sections.map((sec, sIdx) => {
          const isOpen = openSections.includes(sIdx)
          const doneCount = sec.lectures.filter((_, lIdx) =>
            isCompleted(sIdx, lIdx),
          ).length
          const target = targets?.[String(sec.id)]

          return (
            <div key={sec.id || sIdx}>
              <button
                type="button"
                onClick={() => toggleSection(sIdx)}
                className="w-full px-4 py-3 flex items-center justify-between gap-2 text-left bg-white hover:bg-[#F7FAF7] transition-colors"
              >
                <div className="min-w-0">
                  <p className="text-xs font-bold text-[#1A1F1A] truncate">
                    {sIdx + 1}. {sec.title}
                  </p>
                  <p className="text-[11px] text-[#4A5A4A]">
                    {doneCount}/{sec.lectures.length} selesai
                  </p>
                  {target && target.status !== 'no_target' && target.status !== 'done' && (
                    <TargetChip chapter={target} withDate className="mt-1" />
                  )}
                </div>
                <IoChevronForward
                  className={`w-4 h-4 text-[#4A5A4A] shrink-0 transition-transform ${
                    isOpen ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {isOpen && (
                <div className="bg-[#F7FAF7]/60 divide-y divide-[#DDEADD]/60">
                  {sec.lectures.map((lec, lIdx) => {
                    const active = activeSection === sIdx && activeLecture === lIdx
                    const completed = isCompleted(sIdx, lIdx)
                    const resourceKey = `${sIdx}-${lIdx}`
                    const hasResources =
                      Array.isArray(lec.resources) && lec.resources.length > 0

                    return (
                      <div
                        key={lec.id || lIdx}
                        className={`px-4 py-2.5 transition-colors ${
                          active
                            ? 'bg-[#F0F7E0] border-l-4 border-[#587B18]'
                            : 'hover:bg-[#F0F7E0]/50'
                        }`}
                      >
                        <div className="flex items-start gap-2.5">
                          <button
                            type="button"
                            disabled={lec.originalContentType === 'quiz' || lec.originalContentType === 'assignment'}
                            title={
                              lec.originalContentType === 'quiz'
                                ? 'Selesai otomatis setelah lulus kuis'
                                : lec.originalContentType === 'assignment'
                                  ? 'Selesai otomatis setelah tugas dinilai lulus'
                                  : undefined
                            }
                            onClick={() =>
                              onLectureComplete?.(sIdx, lIdx, !completed, lec)
                            }
                            className={`mt-0.5 w-4 h-4 rounded border flex items-center justify-center shrink-0 transition-colors ${
                              completed
                                ? 'bg-[#587B18] border-[#587B18] text-white'
                                : 'bg-white border-[#DDEADD] hover:border-[#587B18]'
                            }`}
                            aria-label="Tandai selesai"
                          >
                            {completed && <FiCheck className="w-3 h-3" />}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveSection(sIdx)
                              setActiveLecture(lIdx)
                            }}
                            className="flex-1 text-left min-w-0"
                          >
                            <p
                              className={`text-xs font-medium leading-snug ${
                                active ? 'text-[#1A4602] font-bold' : 'text-[#1A1F1A]'
                              }`}
                            >
                              {lec.title}
                            </p>
                            <span className="inline-flex items-center gap-1 text-[10px] text-[#4A5A4A] mt-0.5">
                              {lec.originalContentType === 'quiz' ? (
                                <>
                                  <ListChecks className="w-3 h-3 text-[#587B18]" />
                                  <span>Kuis</span>
                                </>
                              ) : lec.originalContentType === 'assignment' ? (
                                <>
                                  <ClipboardList className="w-3 h-3 text-[#587B18]" />
                                  <span>Tugas</span>
                                </>
                              ) : lec.videoUrl ? (
                                <>
                                  <FiPlayCircle className="w-3 h-3 text-[#587B18]" />
                                  <span>Video</span>
                                </>
                              ) : (
                                <>
                                  <FiFileText className="w-3 h-3 text-[#587B18]" />
                                  <span>Materi</span>
                                </>
                              )}
                            </span>
                          </button>
                        </div>

                        {hasResources && (
                          <div className="mt-2 pl-6">
                            <button
                              type="button"
                              onClick={() =>
                                setOpenResourceKey(
                                  openResourceKey === resourceKey ? null : resourceKey,
                                )
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-[#DDEADD] bg-white text-[11px] font-medium text-[#1A4602] hover:bg-[#F0F7E0]"
                            >
                              <FiDownload className="w-3 h-3" />
                              <span>Resource ({lec.resources?.length})</span>
                            </button>

                            {openResourceKey === resourceKey && (
                              <div className="mt-1.5 space-y-1">
                                {lec.resources?.map((res, rIdx) => (
                                  <button
                                    key={rIdx}
                                    type="button"
                                    onClick={() => handleDownloadResource(res)}
                                    className="w-full text-left px-2.5 py-1.5 rounded bg-white border border-[#DDEADD] text-[11px] text-[#1A1F1A] hover:bg-[#F0F7E0] truncate flex items-center justify-between gap-2"
                                  >
                                    <span className="truncate">
                                      {String(res.title || res.file_name || `File ${rIdx + 1}`)}
                                    </span>
                                    <FiDownload className="w-3 h-3 text-[#587B18] shrink-0" />
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
      </div>
    </aside>
  )
}

export default RightBarCourse
