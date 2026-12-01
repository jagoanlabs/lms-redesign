import React, { useState } from 'react'
import {
  FiChevronDown,
  FiChevronUp,
  FiSearch,
  FiEye,
  FiX,
  FiCheckCircle,
  FiClock,
  FiBook,
  FiBookOpen,
  FiLayers,
  FiFilter,
  FiDownload,
  FiRefreshCw,
} from 'react-icons/fi'

// Simple Custom CSS
const customStyles = `
  .scrollbar-custom {
    scrollbar-width: thin;
    scrollbar-color: #d1d5db #f9fafb;
  }
  .scrollbar-custom::-webkit-scrollbar {
    width: 6px;
  }
  .scrollbar-custom::-webkit-scrollbar-track {
    background: #f9fafb;
    border-radius: 3px;
  }
  .scrollbar-custom::-webkit-scrollbar-thumb {
    background: #d1d5db;
    border-radius: 3px;
  }
  .scrollbar-custom::-webkit-scrollbar-thumb:hover {
    background: #9ca3af;
  }
`

const MAX_TABLE_HEIGHT = 'max-h-80'

// Enhanced helper function untuk format time_spent


// Enhanced helper function with seconds
const formatTimeSpentWithSeconds = (timeData) => {
  if (!timeData) return '0s'

  if (typeof timeData === 'string' && timeData.includes(':')) {
    const parts = timeData.split(':')
    if (parts.length === 3) {
      const hours = parseInt(parts[0], 10)
      const minutes = parseInt(parts[1], 10)
      const seconds = parseInt(parts[2], 10)

      if (hours > 0) {
        return `${hours}h ${minutes}m ${seconds}s`
      } else if (minutes > 0) {
        return `${minutes}m ${seconds}s`
      } else {
        return `${seconds}s`
      }
    } else if (parts.length === 2) {
      const minutes = parseInt(parts[0], 10)
      const seconds = parseInt(parts[1], 10)
      return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`
    }
  }

  if (typeof timeData === 'number') {
    const hours = Math.floor(timeData / 3600)
    const minutes = Math.floor((timeData % 3600) / 60)
    const seconds = timeData % 60

    if (hours > 0) {
      return `${hours}h ${minutes}m ${seconds}s`
    } else if (minutes > 0) {
      return `${minutes}m ${seconds}s`
    } else {
      return `${seconds}s`
    }
  }

  return '0s'
}

// Simple Tab Button Component
const TabButton = ({ active, onClick, children, badge = null }) => (
  <button
    className={`relative px-2 sm:px-4 py-2 sm:py-3 font-medium text-xs sm:text-sm transition-colors flex items-center gap-1 sm:gap-2 min-w-max border-b-2 cursor-pointer ${
      active
        ? 'text-pink-600 border-pink-600 bg-pink-50'
        : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
    }`}
    onClick={onClick}
    type="button"
  >
    <span className="truncate whitespace-nowrap">{children}</span>
    {badge && (
      <span className="ml-1 text-xs font-medium flex-shrink-0 bg-pink-100 text-pink-600 px-1.5 py-0.5 rounded-md">
        {badge}
      </span>
    )}
  </button>
)

// Simple Collapsible Section Component
const CollapsibleSection = ({
  title,
  children,
  defaultOpen = true,
  icon: Icon,
}) => {
  const [open, setOpen] = useState(defaultOpen)
  return (
    <div className="border border-gray-200 rounded-md bg-white overflow-hidden">
      <button
        className="w-full flex items-center justify-between px-2 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-semibold text-gray-700 bg-gray-50 hover:bg-gray-100 transition-colors cursor-pointer"
        onClick={() => setOpen((v) => !v)}
        type="button"
      >
        <span className="flex items-center gap-1 sm:gap-2 min-w-0 flex-1">
          {Icon && <Icon className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500 flex-shrink-0" />}
          <span className="truncate">{title}</span>
        </span>
        <FiChevronDown className={`w-3 h-3 sm:w-4 sm:h-4 text-gray-500 transition-transform flex-shrink-0 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="p-2 sm:p-4">
          {children}
        </div>
      )}
    </div>
  )
}

// Simple Search Bar Component
const SearchBar = ({ value, onChange, placeholder }) => (
  <div className="relative mb-2 sm:mb-4">
    <div className="absolute inset-y-0 left-0 pl-2 sm:pl-3 flex items-center pointer-events-none">
      <FiSearch className="h-3 w-3 sm:h-4 sm:w-4 text-gray-400" />
    </div>
    <input
      className="block w-full pl-7 sm:pl-10 pr-7 sm:pr-10 py-1.5 sm:py-2 border border-gray-300 rounded-md text-xs sm:text-sm placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-pink-500 focus:border-transparent"
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      type="text"
    />
    {value && (
      <button
        onClick={() => onChange('')}
        className="absolute inset-y-0 right-0 pr-2 sm:pr-3 flex items-center text-gray-400 hover:text-gray-600 cursor-pointer"
      >
        <FiX className="w-3 h-3 sm:w-4 sm:h-4" />
      </button>
    )}
  </div>
)

// Simple Table Modal Component
const TableModal = ({ open, onClose, title, children, actions = null }) => {
  if (!open) return null
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-2 sm:p-4">
      <div className="bg-white rounded-md p-3 sm:p-6 max-w-4xl w-full max-h-[95vh] relative shadow-xl overflow-hidden">
        <button
          className="absolute top-2 sm:top-4 right-2 sm:right-4 text-gray-400 hover:text-gray-600 p-1 rounded cursor-pointer"
          onClick={onClose}
          type="button"
        >
          <FiX size={16} className="sm:w-5 sm:h-5" />
        </button>

        <div className="flex items-center justify-between mb-3 sm:mb-4">
          <h3 className="text-base sm:text-lg font-semibold text-gray-900">{title}</h3>
          {actions && <div className="flex items-center gap-1 sm:gap-2">{actions}</div>}
        </div>

        <div className="max-h-[75vh] sm:max-h-[70vh] overflow-y-auto scrollbar-custom">
          {children}
        </div>
      </div>
    </div>
  )
}

// Simple Empty State Component
const EmptyState = ({ title, description, icon: Icon }) => (
  <div className="text-center py-6 sm:py-8">
    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-100 rounded-md flex items-center justify-center mx-auto mb-2 sm:mb-3">
      {Icon && <Icon className="w-5 h-5 sm:w-6 sm:h-6 text-gray-400" />}
    </div>
    <h3 className="text-xs sm:text-sm font-semibold text-gray-900 mb-1">{title}</h3>
    <p className="text-gray-500 text-xs">{description}</p>
  </div>
)

// Simple Progress Badge Component
const ProgressBadge = ({ progress, size = 'sm' }) => {
  const getColor = () => {
    if (progress >= 80) return 'bg-green-100 text-green-800'
    if (progress >= 60) return 'bg-pink-100 text-pink-800'
    if (progress >= 40) return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  const sizeClasses = size === 'sm' ? 'px-1.5 py-0.5 text-xs whitespace-nowrap' : 'px-2 sm:px-3 py-1 text-xs sm:text-sm'

  return (
    <span
      className={`inline-block ${sizeClasses} rounded-md font-medium ${getColor()} flex-shrink-0`}
    >
      {progress || 0}%
    </span>
  )
}

function filterData(data, search, fields) {
  if (!search) return data
  return data.filter((row) =>
    fields.some((f) =>
      (row[f] || '').toString().toLowerCase().includes(search.toLowerCase()),
    ),
  )
}

const DashboardStudentTabs = ({
  courseProgress,
  chapterProgress = [],
  subChapterProgress = [],
}) => {
  const [tab, setTab] = useState('kursus')
  const [showModal, setShowModal] = useState(null)
  const [search, setSearch] = useState({
    kursus: '',
    chapter: '',
    subchapter: '',
  })

  const filteredKursus = filterData(courseProgress, search.kursus, [
    'course_title',
    'id',
  ])
  const filteredChapter = filterData(chapterProgress, search.chapter, [
    'chapter_title',
  ])
  const filteredSubChapter = filterData(subChapterProgress, search.subchapter, [
    'sub_chapter_title',
  ])




  return (
    <>
      <style>{customStyles}</style>

      {/* Simple Tab Header - Mobile Responsive */}
      <div className="bg-white border-b border-gray-200">
        <div className="flex px-2 sm:px-4 overflow-x-auto scrollbar-none">
          <TabButton
            active={tab === 'kursus'}
            onClick={() => setTab('kursus')}
            badge={courseProgress.length}
          >
            <span className="hidden xs:inline">Kursus Saya</span>
            <span className="xs:hidden">Kursus</span>
          </TabButton>
          <TabButton
            active={tab === 'chapter'}
            onClick={() => setTab('chapter')}
            badge={chapterProgress.length}
          >
            <span className="hidden xs:inline">Progress Chapter</span>
            <span className="xs:hidden">Chapter</span>
          </TabButton>
          <TabButton
            active={tab === 'subchapter'}
            onClick={() => setTab('subchapter')}
            badge={subChapterProgress.length}
          >
            <span className="hidden xs:inline">Progress Sub Chapter</span>
            <span className="xs:hidden">Sub Chapter</span>
          </TabButton>
        </div>
      </div>

      {/* Simple Tab Content */}
      <div className="p-2 sm:p-4 bg-white">
        {tab === 'kursus' && (
          <div>
            <CollapsibleSection title="Kursus Berjalan">
              <SearchBar
                value={search.kursus}
                onChange={(v) => setSearch((s) => ({ ...s, kursus: v }))}
                placeholder="Cari kursus berdasarkan nama..."
              />

              {/* Mobile Course Cards / Desktop Table */}
              <div className="block sm:hidden">
                {/* Mobile: Card Layout */}
                <div className="space-y-3">
                  {filteredKursus.length === 0 ? (
                    <div className="py-8">
                      <EmptyState
                        icon={FiBook}
                        title="Tidak Ada Kursus"
                        description={courseProgress.length === 0 ? "Belum ada kursus yang diikuti" : "Belum ada kursus yang sesuai dengan pencarian Anda"}
                      />
                    </div>
                  ) : (
                    filteredKursus.map((course, idx) => (
                      <div
                        key={course.id}
                        className="bg-white border border-gray-200 rounded-md p-4 hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-start gap-3 mb-3">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 break-words leading-tight mb-1">
                              {course.course_title}
                            </div>
                            <div className="text-xs text-gray-500">
                              #{idx + 1}
                            </div>
                          </div>
                          <ProgressBadge progress={course.progress} size="sm" />
                        </div>
                        <div className="flex items-center gap-1 text-xs text-gray-600">
                          <FiClock className="w-3 h-3 flex-shrink-0" />
                          <span className="truncate">{formatTimeSpentWithSeconds(course.time_spent)}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="hidden sm:block">
                {/* Desktop: Table Layout */}
                <div className="border border-gray-200 rounded-md overflow-hidden">
                  <div className="overflow-x-auto overflow-y-auto max-h-80 scrollbar-custom">
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            No
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Judul Kursus
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Progress
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Waktu
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredKursus.length === 0 ? (
                          <tr>
                            <td colSpan={4} className="px-4 py-6">
                              <EmptyState
                                icon={FiBook}
                                title="Tidak Ada Kursus"
                                description={courseProgress.length === 0 ? "Belum ada kursus yang diikuti" : "Belum ada kursus yang sesuai dengan pencarian Anda"}
                              />
                            </td>
                          </tr>
                        ) : (
                          filteredKursus.map((course, idx) => (
                            <tr
                              key={course.id}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-3 text-sm text-gray-600 text-center">
                                {idx + 1}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-medium text-gray-900 text-sm truncate">
                                  {course.course_title}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <ProgressBadge progress={course.progress} />
                              </td>
                              <td className="px-4 py-3">
                                <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs font-medium">
                                  <FiClock className="w-3 h-3 flex-shrink-0" />
                                  <span className="truncate">{formatTimeSpentWithSeconds(course.time_spent)}</span>
                                </span>
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Modal for All Courses */}
              <TableModal
                open={showModal === 'kursus'}
                onClose={() => setShowModal(null)}
                title="Semua Kursus"
                actions={
                  <>
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded cursor-pointer">
                      <FiDownload className="w-4 h-4" />
                    </button>
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded cursor-pointer">
                      <FiRefreshCw className="w-4 h-4" />
                    </button>
                  </>
                }
              >
                <div className="overflow-y-auto scrollbar-custom">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                          No
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                          Judul Kursus
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                          Progress
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                          Waktu Belajar
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {filteredKursus.length === 0 ? (
                        <tr>
                          <td
                            colSpan={4}
                            className="px-4 py-6 text-center text-gray-400"
                          >
                            Tidak ada data kursus
                          </td>
                        </tr>
                      ) : (
                        filteredKursus.map((course, idx) => (
                          <tr
                            key={course.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-gray-900">
                              {course.course_title}
                            </td>
                            <td className="px-4 py-3">
                              <ProgressBadge progress={course.progress} />
                            </td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1 px-2 py-1 rounded bg-gray-100 text-gray-700 text-xs font-medium">
                                <FiClock className="w-3 h-3" />
                                {formatTimeSpentWithSeconds(course.time_spent)}
                              </span>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </TableModal>
            </CollapsibleSection>
          </div>
        )}

        {tab === 'chapter' && (
          <div className="animate-slideIn">
            <CollapsibleSection title="Progress Chapter">
              <SearchBar
                value={search.chapter}
                onChange={(v) => setSearch((s) => ({ ...s, chapter: v }))}
                placeholder="Cari chapter berdasarkan nama..."
              />

              {/* Mobile Chapter Cards / Desktop Table */}
              <div className="block sm:hidden">
                {/* Mobile: Card Layout */}
                <div className="space-y-3">
                  {filteredChapter.length === 0 ? (
                    <div className="py-8">
                      <EmptyState
                        icon={FiBookOpen}
                        title="Tidak Ada Chapter"
                        description={chapterProgress.length === 0 ? "Belum ada chapter yang tersedia" : "Belum ada chapter yang sesuai dengan pencarian Anda"}
                      />
                    </div>
                  ) : (
                    filteredChapter.map((chapter, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-gray-200 rounded-md p-4 hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 break-words leading-tight mb-1">
                              {chapter.chapter_title}
                            </div>
                            <div className="text-xs text-gray-500">
                              #{idx + 1}
                            </div>
                          </div>
                          <ProgressBadge progress={chapter.progress} size="sm" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="hidden sm:block">
                {/* Desktop: Table Layout */}
                <div className="border border-gray-200 rounded-md overflow-hidden">
                  <div className="overflow-x-auto overflow-y-auto max-h-80 scrollbar-custom">
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            No
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Judul Chapter
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Progress
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredChapter.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-4 py-6">
                              <EmptyState
                                icon={FiBookOpen}
                                title="Tidak Ada Chapter"
                                description={chapterProgress.length === 0 ? "Belum ada chapter yang tersedia" : "Belum ada chapter yang sesuai dengan pencarian Anda"}
                              />
                            </td>
                          </tr>
                        ) : (
                          filteredChapter.map((chapter, idx) => (
                            <tr
                              key={idx}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-3 text-sm text-gray-600 text-center">
                                {idx + 1}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-medium text-gray-900 text-sm truncate">
                                  {chapter.chapter_title}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <ProgressBadge progress={chapter.progress} />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Modal for All Chapters */}
              <TableModal
                open={showModal === 'chapter'}
                onClose={() => setShowModal(null)}
                title="Semua Chapter"
              >
                <div className="overflow-y-auto scrollbar-custom">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">
                          No
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">
                          Judul Chapter
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">
                          Progress
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredChapter.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-4 py-6 text-center text-gray-400"
                          >
                            Tidak ada data chapter
                          </td>
                        </tr>
                      ) : (
                        filteredChapter.map((chapter, idx) => (
                          <tr
                            key={idx}
                            className="hover:bg-pink-50/50 transition-colors"
                          >
                            <td className="px-4 py-3 text-sm font-semibold">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-pink-600">
                              {chapter.chapter_title}
                            </td>
                            <td className="px-4 py-3">
                              <ProgressBadge progress={chapter.progress} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </TableModal>
            </CollapsibleSection>
          </div>
        )}

        {tab === 'subchapter' && (
          <div className="animate-slideIn">
            <CollapsibleSection title="Progress Sub Chapter">
              <SearchBar
                value={search.subchapter}
                onChange={(v) => setSearch((s) => ({ ...s, subchapter: v }))}
                placeholder="Cari sub chapter berdasarkan nama..."
              />

              {/* Mobile Sub Chapter Cards / Desktop Table */}
              <div className="block sm:hidden">
                {/* Mobile: Card Layout */}
                <div className="space-y-3">
                  {filteredSubChapter.length === 0 ? (
                    <div className="py-8">
                      <EmptyState
                        icon={FiLayers}
                        title="Tidak Ada Sub Chapter"
                        description={subChapterProgress.length === 0 ? "Belum ada sub chapter yang tersedia" : "Belum ada sub chapter yang sesuai dengan pencarian Anda"}
                      />
                    </div>
                  ) : (
                    filteredSubChapter.map((sub, idx) => (
                      <div
                        key={idx}
                        className="bg-white border border-gray-200 rounded-md p-4 hover:border-gray-300 transition-colors"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-1 min-w-0">
                            <div className="text-sm font-medium text-gray-900 break-words leading-tight mb-1">
                              {sub.sub_chapter_title}
                            </div>
                            <div className="text-xs text-gray-500">
                              #{idx + 1}
                            </div>
                          </div>
                          <ProgressBadge progress={sub.progress || 0} size="sm" />
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              <div className="hidden sm:block">
                {/* Desktop: Table Layout */}
                <div className="border border-gray-200 rounded-md overflow-hidden">
                  <div className="overflow-x-auto overflow-y-auto max-h-80 scrollbar-custom">
                    <table className="min-w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            No
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Judul Sub Chapter
                          </th>
                          <th className="px-4 py-3 text-left text-sm font-medium text-gray-700">
                            Progress
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {filteredSubChapter.length === 0 ? (
                          <tr>
                            <td colSpan={3} className="px-4 py-6">
                              <EmptyState
                                icon={FiLayers}
                                title="Tidak Ada Sub Chapter"
                                description={subChapterProgress.length === 0 ? "Belum ada sub chapter yang tersedia" : "Belum ada sub chapter yang sesuai dengan pencarian Anda"}
                              />
                            </td>
                          </tr>
                        ) : (
                          filteredSubChapter.map((sub, idx) => (
                            <tr
                              key={idx}
                              className="hover:bg-gray-50 transition-colors"
                            >
                              <td className="px-4 py-3 text-sm text-gray-600 text-center">
                                {idx + 1}
                              </td>
                              <td className="px-4 py-3">
                                <div className="font-medium text-gray-900 text-sm truncate">
                                  {sub.sub_chapter_title}
                                </div>
                              </td>
                              <td className="px-4 py-3">
                                <ProgressBadge progress={sub.progress || 0} />
                              </td>
                            </tr>
                          ))
                        )}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Modal for All Sub Chapters */}
              <TableModal
                open={showModal === 'subchapter'}
                onClose={() => setShowModal(null)}
                title="Semua Sub Chapter"
              >
                <div className="overflow-y-auto scrollbar-custom">
                  <table className="min-w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">
                          No
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">
                          Judul Sub Chapter
                        </th>
                        <th className="px-4 py-3 text-left text-sm font-bold text-gray-700">
                          Progress
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {filteredSubChapter.length === 0 ? (
                        <tr>
                          <td
                            colSpan={3}
                            className="px-4 py-6 text-center text-gray-400"
                          >
                            Tidak ada data sub chapter
                          </td>
                        </tr>
                      ) : (
                        filteredSubChapter.map((sub, idx) => (
                          <tr
                            key={idx}
                            className="hover:bg-purple-50/50 transition-colors"
                          >
                            <td className="px-4 py-3 text-sm font-semibold">
                              {idx + 1}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-purple-600">
                              {sub.sub_chapter_title}
                            </td>
                            <td className="px-4 py-3">
                              <ProgressBadge progress={sub.progress || 0} />
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </TableModal>
            </CollapsibleSection>
          </div>
        )}
      </div>
    </>
  )
}

export default DashboardStudentTabs
