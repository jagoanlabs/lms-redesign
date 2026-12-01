import React, { useState } from 'react'
import { MdKeyboardArrowDown } from 'react-icons/md'
import { LuMonitorPlay } from 'react-icons/lu'
import { FaPlayCircle } from 'react-icons/fa'
import { FiChevronDown } from 'react-icons/fi'
import Preview from './Preview'

function DropdownSection({ section, expandAll }) {
  const [open, setOpen] = useState(false)
  const [previewData, setPreviewData] = useState(null)
  const [expandedDescriptions, setExpandedDescriptions] = useState({})


  React.useEffect(() => {
    if (typeof expandAll === 'boolean') {
      setOpen(expandAll)
    }
  }, [expandAll])

  // Toggle deskripsi untuk sub-bab tertentu
  const toggleDescription = (subIndex) => {
    setExpandedDescriptions(prev => ({
      ...prev,
      [subIndex]: !prev[subIndex]
    }))
  }

  // Cek apakah sub-bab memiliki deskripsi yang valid
  const hasValidDescription = (sub) => {
    return sub.description && 
           sub.description.trim() !== '' && 
           sub.description !== 'Tidak ada deskripsi tersedia' &&
           sub.description.length > 10
  }
  return (
    <div className="border-b last:border-b-0 border-gray-200">
      <button
        className="w-full flex items-center justify-between px-4 sm:px-6 md:px-8 py-4 bg-gray-50 hover:bg-gray-100 focus:outline-none transition-colors duration-200"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span className="flex items-center gap-3 flex-1">
          <MdKeyboardArrowDown
            className={`w-5 h-5 text-gray-500 flex-shrink-0 transform transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          />
          <span className="font-semibold text-sm sm:text-base text-gray-900 text-left break-words">
            {section.title}
          </span>
        </span>
      </button>
      {open && (
        <div className="bg-white px-4 sm:px-6 md:px-8 py-4 text-gray-700 text-sm border-t border-gray-100">
          <ul className="space-y-3">
            {section.sub_chapters && section.sub_chapters.length > 0 ? (
              section.sub_chapters.map((sub, idx) => (
                <li
                  key={idx}
                  className="py-2 group relative"
                >
                  <div className="flex items-center py-2">
                    <div className="flex items-center gap-3 flex-1 min-w-0">
                      <LuMonitorPlay className="text-gray-700 w-4 h-4 flex-shrink-0" />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="break-words text-sm font-medium text-gray-900">{sub.title}</span>
                          {/* Dropdown icon untuk deskripsi */}
                          {hasValidDescription(sub) && (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleDescription(idx);
                              }}
                              className="flex-shrink-0 p-1 hover:bg-gray-100 rounded transition-colors duration-200"
                              title={expandedDescriptions[idx] ? 'Sembunyikan deskripsi' : 'Tampilkan deskripsi'}
                            >
                              <FiChevronDown 
                                className={`w-3 h-3 text-gray-500 transition-transform duration-200 ${
                                  expandedDescriptions[idx] ? 'rotate-180' : ''
                                }`} 
                              />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      {/* Show preview button only for items with is_preview: true */}
                      {sub.is_preview && (
                        <button 
                          className="flex items-center gap-1 font-semibold text-blue-600 hover:text-blue-700 text-xs sm:text-sm whitespace-nowrap transition-colors duration-200 px-2 py-1 rounded hover:bg-blue-50"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewData({
                              title: sub.title,
                              content: sub.description || 'Tidak ada deskripsi tersedia',
                              videoUrl: sub.content_link || sub.video_url || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4' // Sample video for testing
                            });
                          }}
                          title="Preview video"
                        >
                          <FaPlayCircle className="w-4 h-4" />
                          <span>Preview</span>
                        </button>
                      )}
                      {sub.duration && (
                        <span className="text-gray-500 text-xs sm:text-sm font-normal whitespace-nowrap">
                          {sub.duration}
                        </span>
                      )}
                    </div>
                  </div>
                  
                  {/* Deskripsi yang bisa di-expand */}
                  {hasValidDescription(sub) && expandedDescriptions[idx] && (
                    <div className="ml-7 mt-2">
                      <div 
                        className="text-sm text-gray-600 leading-relaxed prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ 
                          __html: sub.description 
                        }}
                      />
                    </div>
                  )}
                </li>
              ))
            ) : (
              <li className="text-gray-400 italic py-2">
                Belum ada materi pada bab ini.
              </li>
            )}
          </ul>
        </div>
      )}
      
      {/* Preview Modal */}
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
