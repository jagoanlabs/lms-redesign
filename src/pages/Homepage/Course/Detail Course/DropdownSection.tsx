import React, { useState, useEffect } from 'react'
import { MdKeyboardArrowDown } from 'react-icons/md'
import { LuMonitorPlay } from 'react-icons/lu'
import { FaPlayCircle } from 'react-icons/fa'
import { FiChevronDown } from 'react-icons/fi'
import { sanitizeHtml } from '../../../../utils/sanitizeHtml'
import Preview from './Preview'

interface SubChapterItem {
  title?: string
  description?: string
  is_preview?: boolean | number | string
  content_link?: string
  video_url?: string
  duration?: string | number
}

interface SectionItem {
  title?: string
  sub_chapters?: SubChapterItem[]
}

interface PreviewData {
  title?: string
  content: string
  videoUrl: string
}

interface DropdownSectionProps {
  section: SectionItem
  expandAll?: boolean
  playIcon?: React.ReactNode
}

const DropdownSection: React.FC<DropdownSectionProps> = ({ section, expandAll }) => {
  const [open, setOpen] = useState(false)
  const [previewData, setPreviewData] = useState<PreviewData | null>(null)
  const [expandedDescriptions, setExpandedDescriptions] = useState<Record<number, boolean>>({})

  useEffect(() => {
    if (typeof expandAll === 'boolean') {
      setOpen(expandAll)
    }
  }, [expandAll])

  const toggleDescription = (subIndex: number) => {
    setExpandedDescriptions((prev) => ({
      ...prev,
      [subIndex]: !prev[subIndex],
    }))
  }

  const hasValidDescription = (sub: SubChapterItem) =>
    Boolean(
      sub.description &&
        sub.description.trim() !== '' &&
        sub.description !== 'Tidak ada deskripsi tersedia' &&
        sub.description.length > 10,
    )

  return (
    <div className="border-b last:border-b-0 border-[#DDEADD]">
      <button
        className="w-full flex items-center justify-between px-4 sm:px-6 py-4 bg-[#F7FAF7] hover:bg-[#F0F7E0] focus:outline-none transition-colors duration-200 cursor-pointer"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-3 flex-1">
          <MdKeyboardArrowDown
            className={`w-5 h-5 text-[#587B18] flex-shrink-0 transform transition-transform duration-200 ${
              open ? 'rotate-180' : ''
            }`}
          />
          <span className="font-semibold text-sm sm:text-base text-[#1A1F1A] text-left break-words">
            {section.title}
          </span>
        </span>
      </button>
      {open && (
        <div className="bg-white px-4 sm:px-6 py-3 text-[#4A5A4A] text-sm border-t border-[#DDEADD]/60">
          <ul className="divide-y divide-[#DDEADD]/50">
            {section.sub_chapters && section.sub_chapters.length > 0 ? (
              section.sub_chapters.map((sub, idx) => (
                <li key={idx} className="py-2.5 group relative">
                  <div className="flex items-center py-1">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <LuMonitorPlay className="text-[#587B18] w-4 h-4 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="break-words text-sm font-medium text-[#1A1F1A]">
                            {sub.title}
                          </span>
                          {hasValidDescription(sub) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                toggleDescription(idx)
                              }}
                              className="flex-shrink-0 p-1 hover:bg-[#F0F7E0] rounded transition-colors duration-200 cursor-pointer"
                              title={
                                expandedDescriptions[idx]
                                  ? 'Sembunyikan deskripsi'
                                  : 'Tampilkan deskripsi'
                              }
                            >
                              <FiChevronDown
                                className={`w-3.5 h-3.5 text-[#587B18] transition-transform duration-200 ${
                                  expandedDescriptions[idx] ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {sub.is_preview && (
                        <button
                          className="flex items-center gap-1.5 font-semibold text-[#587B18] hover:text-[#1A4602] text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 px-2.5 py-1 rounded-full bg-[#F4F7EA] hover:bg-[#F0F7E0] border border-[#D6DFBD] cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation()
                            setPreviewData({
                              title: sub.title,
                              content:
                                sub.description || 'Tidak ada deskripsi tersedia',
                              videoUrl:
                                sub.content_link ||
                                sub.video_url ||
                                'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
                            })
                          }}
                          title="Preview video"
                        >
                          <FaPlayCircle className="w-3.5 h-3.5" />
                          <span>Preview</span>
                        </button>
                      )}
                      {sub.duration && (
                        <span className="text-[#4A5A4A] text-xs sm:text-sm font-normal whitespace-nowrap">
                          {sub.duration}
                        </span>
                      )}
                    </div>
                  </div>

                  {hasValidDescription(sub) && expandedDescriptions[idx] && sub.description && (
                    <div className="ml-7 mt-2">
                      <div
                        className="text-sm text-[#4A5A4A] leading-relaxed prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: sanitizeHtml(sub.description) }}
                      />
                    </div>
                  )}
                </li>
              ))
            ) : (
              <li className="text-[#4A5A4A]/70 italic py-2">
                Belum ada materi pada bab ini.
              </li>
            )}
          </ul>
        </div>
      )}

      {previewData && (
        <Preview
          open={!!previewData}
          onClose={() => setPreviewData(null)}
          title={previewData.title}
          content={previewData.content}
          videoUrl={previewData.videoUrl}
        />
      )}
    </div>
  )
}

export default DropdownSection
