import React, { useState, useEffect } from 'react'
import { NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  FaUsers,
  FaFileAlt,
  FaCoins,
  FaStar,
  FaGift,
  FaArrowLeft,
  FaClipboardList,
} from 'react-icons/fa'
import { setCoursePublished } from '../utils/api/courses/courseApi'
import { toast, ToastContainer } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { useSidebar } from '../hooks/useSidebar'

// CSS untuk animasi hamburger menu dan efek visual
const hamburgerStyles = `
  @keyframes slideIn {
    from {
      transform: translateX(-100%);
    }
    to {
      transform: translateX(0);
    }
  }
  
  @keyframes fadeInUp {
    from {
      opacity: 0;
      transform: translateY(20px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  .hamburger-menu-enter {
    animation: slideIn 0.3s ease-out;
  }
  
  .menu-item-1 { animation: fadeInUp 0.3s ease-out 0.1s both; }
  .menu-item-2 { animation: fadeInUp 0.3s ease-out 0.2s both; }
  .menu-item-3 { animation: fadeInUp 0.3s ease-out 0.3s both; }
  .menu-item-4 { animation: fadeInUp 0.3s ease-out 0.4s both; }
  .menu-item-5 { animation: fadeInUp 0.3s ease-out 0.5s both; }
  .menu-item-6 { animation: fadeInUp 0.3s ease-out 0.6s both; }
  .menu-item-7 { animation: fadeInUp 0.3s ease-out 0.7s both; }
  .menu-item-8 { animation: fadeInUp 0.3s ease-out 0.8s both; }
  
  /* Efek ripple untuk tombol */
  .ripple {
    position: relative;
    overflow: hidden;
  }
  
  .ripple::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 50%;
    width: 0;
    height: 0;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.3);
    transform: translate(-50%, -50%);
    transition: width 0.6s, height 0.6s;
  }
  
  .ripple:active::after {
    width: 300px;
    height: 300px;
  }
`

const tabData = [
  {
    label: 'PLAN YOUR COURSE',
    items: [
      {
        label: 'Intended Learners',
        icon: <FaUsers className="w-5 h-5" />,
        path: '/plan-course/intended-learners',
        description: 'Define your target audience',
      },
      {
        label: 'Kurikulum',
        icon: <FaClipboardList className="w-5 h-5" />,
        path: '/plan-course/curriculum',
        description: 'Structure your course content',
      },
    ],
  },
  {
    label: 'PUBLISH YOUR COURSE',
    items: [
      {
        label: 'Kursus',
        icon: <FaFileAlt className="w-5 h-5" />,
        path: '/plan-course/landing-page',
        description: 'Course information & details',
      },
      {
        label: 'Harga',
        icon: <FaCoins className="w-5 h-5" />,
        path: '/plan-course/pricing',
        description: 'Set your course price',
      },
      {
        label: 'Komentar',
        icon: <FaStar className="w-5 h-5" />,
        path: '/plan-course/reviews',
        description: 'Manage course reviews',
      },
      {
        label: 'Kupon',
        icon: <FaGift className="w-5 h-5" />,
        path: '/plan-course/coupons',
        description: 'Create discount codes',
        isOptional: true,
      },
    ],
  },
]

const Tab = () => {
  const { isCollapsed } = useSidebar()
  const navigate = useNavigate()
  const location = useLocation()
  const [publishLoading, setPublishLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [courseId, setCourseId] = useState(null)
  const [courseData, setCourseData] = useState(null)
  const [hoveredItem, setHoveredItem] = useState(null)

  // Inject CSS styles
  React.useEffect(() => {
    const style = document.createElement('style')
    style.textContent = hamburgerStyles
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  // Ambil course ID dan data dari localStorage atau state
  useEffect(() => {
    const lastCourse = localStorage.getItem('lastCourse')
    if (lastCourse) {
      try {
        const courseData = JSON.parse(lastCourse)
        setCourseId(courseData.id)
        setCourseData(courseData)
        // Course data loaded from localStorage
      } catch {
        // Error parsing lastCourse
      }
    }
  }, [])

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/')

  const activeClass =
    'bg-white text-pink-600 font-semibold shadow-md'
  const baseClass =
    'flex items-center gap-3 rounded-md px-4 py-3 transition-all duration-200 group'

  // Fungsi untuk save course (simpan perubahan tanpa publish)
  const handleSaveCourse = async () => {
    if (!courseId) {
      toast.error('Tidak ada course yang dipilih untuk disimpan!')
      return
    }

    // Attempting to save course
    setSaveLoading(true)

    try {
      // Dispatch event ke semua halaman untuk trigger auto-save
      window.dispatchEvent(new CustomEvent('sidebarSaveRequested', {
        detail: { courseId: courseId, timestamp: Date.now() }
      }))

      // Simpan perubahan ke localStorage (atau API jika diperlukan)
      const lastCourse = localStorage.getItem('lastCourse')
      if (lastCourse) {
        const courseData = JSON.parse(lastCourse)
        courseData.lastSaved = Date.now()
        localStorage.setItem('lastCourse', JSON.stringify(courseData))
        // Course data saved to localStorage
      }

      toast.success('Perubahan berhasil disimpan!')

      // Redirect ke halaman courses dashboard
      setTimeout(() => {
        navigate('/courses-dashboard')
      }, 1000)
    } catch (error) {
      // Error saving course
      toast.error(error.message || 'Gagal menyimpan course!')
    } finally {
      setSaveLoading(false)
    }
  }

  // Fungsi untuk toggle publish/unpublish course
  const handlePublishCourse = async () => {
    if (!courseId) {
      toast.error('Tidak ada course yang dipilih!')
      return
    }

    // Tentukan aksi berdasarkan status current course
    const isCurrentlyPublished = courseData?.is_published || false
    const newPublishStatus = !isCurrentlyPublished

    // Attempting to publish/unpublish course
    setPublishLoading(true)

    try {
      await setCoursePublished(courseId, newPublishStatus)
      // Course published/unpublished successfully

      // Update course data di state
      setCourseData(prev => ({
        ...prev,
        is_published: newPublishStatus
      }))

      // Update localStorage juga
      const lastCourse = localStorage.getItem('lastCourse')
      if (lastCourse) {
        try {
          const courseData = JSON.parse(lastCourse)
          courseData.is_published = newPublishStatus
          localStorage.setItem('lastCourse', JSON.stringify(courseData))
        } catch {
          // Error updating localStorage
        }
      }

      const action = newPublishStatus ? 'dipublish' : 'di-unpublish'
      toast.success(`Course berhasil ${action}!`)

      // Redirect ke halaman courses dashboard setelah berhasil
      setTimeout(() => {
        navigate('/courses-dashboard')
      }, 1000)
    } catch (error) {
      // Error publishing/unpublishing course
      const action = newPublishStatus ? 'publish' : 'unpublish'
      toast.error(`Gagal ${action} course: ${error.message || 'Terjadi kesalahan'}`)
    } finally {
      setPublishLoading(false)
    }
  }

  return (
    <aside className={`${isCollapsed ? 'w-16' : 'w-64'} bg-gradient-to-b from-[#b8004c] via-[#d4005a] to-[#e4006d] text-white flex-col min-h-screen h-full shadow-2xl fixed top-0 left-0 z-[40] overflow-hidden hidden md:flex transition-all duration-300`}>
      <div className="relative z-10 flex flex-col h-full">
        {/* Header dengan logo */}
        <div className={`${isCollapsed ? 'p-3' : 'p-6'} border-b border-white/10`}>
          <div className="flex items-center justify-center">
            <button
              onClick={() => navigate('/courses-dashboard')}
              className="p-2 rounded-md hover:bg-white/10 transition-all duration-200 flex-shrink-0 cursor-pointer"
              title="Back to Courses"
            >
              <FaArrowLeft className="w-4 h-4" />
            </button>
            {!isCollapsed && (
              <div className="ml-3">
                <h2 className="text-lg font-bold text-white/90 mb-1">Pembuat Kursus</h2>
                <p className="text-xs text-white/70">Kelola konten kursus Anda</p>
              </div>
            )}
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-4 overflow-y-auto scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent">
          {tabData.map((section) => (
            <div key={section.label} className="space-y-4">
              {/* Section header - dihilangkan */}

              {/* Section items */}
              <div className="space-y-4">
                {section.items.map((item) => (
                  <NavLink
                    key={item.label}
                    to={item.path}
                    className={`${isCollapsed ? 'flex items-center justify-center p-3 rounded-md transition-all duration-200 group relative' : baseClass} ${isActive(item.path) ? activeClass : 'hover:bg-white/10 hover:scale-105'} cursor-pointer`}
                    onMouseEnter={() => setHoveredItem(item.label)}
                    onMouseLeave={() => setHoveredItem(null)}
                    title={isCollapsed ? item.label : ''}
                    onClick={() => {
                      // Dispatch event untuk auto-save saat berpindah tab
                      window.dispatchEvent(new CustomEvent('tabChange', {
                        detail: { 
                          from: location.pathname, 
                          to: item.path, 
                          timestamp: Date.now() 
                        }
                      }))
                    }}
                  >
                    <div
                      className={`w-5 h-5 transition-all duration-200 ${isActive(item.path) ? 'text-pink-600' : 'text-white'} ${hoveredItem === item.label ? 'scale-110' : ''}`}
                    >
                      {item.icon}
                    </div>
                    {!isCollapsed && (
                      <div className="flex-1 min-w-0">
                        <div className="font-medium transition-colors duration-200 whitespace-nowrap flex items-center gap-2">
                          {item.label}
                          {item.isOptional && (
                            <span className="px-2 py-0.5 text-xs font-medium bg-pink-100 text-pink-600 rounded-full">
                              Opsional
                            </span>
                          )}
                        </div>
                      </div>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {/* Action Buttons Section */}
        <div className="px-4 pb-6 space-y-3 border-t border-white/10 pt-4">
          {/* Course Status Indicator */}

          {/* Save Button */}
          <button
            onClick={handleSaveCourse}
            disabled={saveLoading || !courseId}
            className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2 py-3' : 'gap-3 px-4 py-3'} rounded-md text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm transition-all duration-200 ${
              saveLoading || !courseId
                ? 'opacity-50 cursor-not-allowed'
                : 'hover:scale-105 cursor-pointer'
            }`}
            title={isCollapsed ? 'Simpan' : ''}
          >
            {saveLoading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                {!isCollapsed && <span>Saving...</span>}
              </>
            ) : (
              <>
                <svg className="w-4 h-4 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                {!isCollapsed && <span>Simpan</span>}
              </>
            )}
          </button>

          {/* Toggle Publish/Draft Switch */}
          <div className="w-full">
            {!isCollapsed && (
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-white/80">Course Status</span>
                <span className="text-xs text-white/60">
                  {courseData?.is_published ? 'Published' : 'Draft'}
                </span>
              </div>
            )}
            <div className="relative">
              <button
                onClick={handlePublishCourse}
                disabled={publishLoading || !courseId}
                className={`w-full ${isCollapsed ? 'h-10' : 'h-12'} rounded-full transition-all duration-300 ${
                  courseData?.is_published 
                    ? 'bg-gradient-to-r from-green-500 to-green-600' 
                    : 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                } ${
                  publishLoading || !courseId
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:scale-105 active:scale-95 cursor-pointer'
                }`}
                title={isCollapsed ? (courseData?.is_published ? 'Unpublish' : 'Publish') : ''}
              >
                {publishLoading ? (
                  <div className="flex items-center justify-center gap-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span className="text-white font-medium">
                      {courseData?.is_published ? 'Unpublishing...' : 'Publishing...'}
                    </span>
                  </div>
                ) : (
                  <div className={`flex items-center ${isCollapsed ? 'justify-center' : 'justify-between'} px-4`}>
                    {isCollapsed ? (
                      <div className="flex items-center justify-center">
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                    ) : (
                      <>
                        <div className={`flex items-center gap-2 ${courseData?.is_published ? 'opacity-50' : 'opacity-100'}`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <span className="text-white font-medium">Publish</span>
                        </div>
                        <div className={`flex items-center gap-2 ${courseData?.is_published ? 'opacity-100' : 'opacity-50'}`}>
                          <span className="text-white font-medium">Unpublish</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                          </svg>
                        </div>
                      </>
                    )}
                  </div>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}

const MobileTab = ({ open, setOpen }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [publishLoading, setPublishLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [courseId, setCourseId] = useState(null)
  const [courseData, setCourseData] = useState(null)
  const [hoveredItem, setHoveredItem] = useState(null)

  // Inject CSS styles
  React.useEffect(() => {
    const style = document.createElement('style')
    style.textContent = hamburgerStyles
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  // Ambil course ID dan data dari localStorage atau state
  useEffect(() => {
    const lastCourse = localStorage.getItem('lastCourse')
    if (lastCourse) {
      try {
        const courseData = JSON.parse(lastCourse)
        setCourseId(courseData.id)
        setCourseData(courseData)
        // Course data loaded from localStorage
      } catch {
        // Error parsing lastCourse
      }
    }
  }, [])

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/')

  const activeClass =
    'bg-white text-pink-600 font-semibold shadow-md'
  const baseClass =
    'flex items-center gap-3 rounded-md px-4 py-3 transition-all duration-300 group hover:shadow-lg'

  // Fungsi untuk save course (simpan perubahan tanpa publish)
  const handleSaveCourse = async () => {
    if (!courseId) {
      toast.error('Tidak ada course yang dipilih untuk disimpan!')
      return
    }

    // Attempting to save course
    setSaveLoading(true)

    try {
      // Dispatch event ke semua halaman untuk trigger auto-save
      window.dispatchEvent(new CustomEvent('sidebarSaveRequested', {
        detail: { courseId: courseId, timestamp: Date.now() }
      }))

      // Simpan perubahan ke localStorage (atau API jika diperlukan)
      const lastCourse = localStorage.getItem('lastCourse')
      if (lastCourse) {
        const courseData = JSON.parse(lastCourse)
        courseData.lastSaved = Date.now()
        localStorage.setItem('lastCourse', JSON.stringify(courseData))
        // Course data saved to localStorage
      }

      toast.success('Perubahan berhasil disimpan!')

      // Tutup mobile menu dan redirect ke halaman courses dashboard
      setOpen(false)
      setTimeout(() => {
        navigate('/courses-dashboard')
      }, 1000)
    } catch (error) {
      // Error saving course
      toast.error(error.message || 'Gagal menyimpan course!')
    } finally {
      setSaveLoading(false)
    }
  }

  // Fungsi untuk toggle publish/unpublish course
  const handlePublishCourse = async () => {
    if (!courseId) {
      toast.error('Tidak ada course yang dipilih!')
      return
    }

    // Tentukan aksi berdasarkan status current course
    const isCurrentlyPublished = courseData?.is_published || false
    const newPublishStatus = !isCurrentlyPublished

    // Attempting to publish/unpublish course
    setPublishLoading(true)

    try {
      await setCoursePublished(courseId, newPublishStatus)
      // Course published/unpublished successfully

      // Update course data di state
      setCourseData(prev => ({
        ...prev,
        is_published: newPublishStatus
      }))

      // Update localStorage juga
      const lastCourse = localStorage.getItem('lastCourse')
      if (lastCourse) {
        try {
          const courseData = JSON.parse(lastCourse)
          courseData.is_published = newPublishStatus
          localStorage.setItem('lastCourse', JSON.stringify(courseData))
        } catch {
          // Error updating localStorage
        }
      }

      const action = newPublishStatus ? 'dipublish' : 'di-unpublish'
      toast.success(`Course berhasil ${action}!`)

      // Tutup mobile menu dan redirect ke halaman courses dashboard
      setOpen(false)
      setTimeout(() => {
        navigate('/courses-dashboard')
      }, 1000)
    } catch (error) {
      // Error publishing/unpublishing course
      const action = newPublishStatus ? 'publish' : 'unpublish'
      toast.error(`Gagal ${action} course: ${error.message || 'Terjadi kesalahan'}`)
    } finally {
      setPublishLoading(false)
    }
  }

  return (
    <>
      {/* Overlay dan sidebar mobile dengan animasi slide-in yang smooth dari kiri ke kanan */}
      <div
        className={`fixed inset-0 z-[70] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ border: 'none' }}
      >
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 cursor-pointer"
          onClick={() => setOpen(false)}
        ></div>
        <aside
          className={`fixed top-0 left-0 bottom-0 w-72 max-w-full bg-gradient-to-b from-[#b8004c] via-[#d4005a] to-[#e4006d] text-white shadow-2xl flex flex-col h-full z-[80] transform transition-all duration-500 ease-out ${open ? 'translate-x-0' : '-translate-x-full'} ${open ? 'shadow-2xl' : 'shadow-none'} relative overflow-hidden`}
        >
          {/* Background decoration dengan efek parallax */}
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10"></div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
          <div className="relative z-10 flex flex-col h-full">
            {/* Header sidebar dengan tombol close */}
            <div className="px-4 py-4 border-b border-white/10">
              <div className="flex items-center gap-3 mb-3">
                <button
                  onClick={() => {
                    setOpen(false)
                    navigate('/courses-dashboard')
                  }}
                  className="p-2 rounded-md hover:bg-white/10 transition-all duration-200 flex-shrink-0 cursor-pointer"
                  title="Back to Courses"
                >
                  <FaArrowLeft className="w-4 h-4" />
                </button>
                <div className="flex-1">
                  <span className="font-bold text-lg text-white/90">Course Builder</span>
                  <p className="text-xs text-white/70">Manage your course content</p>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  aria-label="Tutup menu"
                  className="p-2 rounded-md hover:bg-white/10 transition-all duration-200 flex-shrink-0 cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
            {/* Area navigasi dengan scroll custom dan smooth animation */}
            <div className="flex-1 overflow-y-auto py-4 px-2 space-y-8 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent scroll-smooth">
              <nav className="space-y-6">
                {tabData.map((section) => (
                  <div key={section.label} className="space-y-3">
                    {/* Section header */}
                    <div className="px-2">
                      <div className="text-xs font-bold text-white/80 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <div className="w-1 h-4 bg-white/40 rounded-full"></div>
                        {section.label}
                      </div>
                    </div>

                    {/* Section items */}
                    <div className="space-y-2">
                      {section.items.map((item, itemIndex) => (
                        <NavLink
                          key={item.label}
                          to={item.path}
                          onClick={() => {
                            setOpen(false)
                            // Dispatch event untuk auto-save saat berpindah tab
                            window.dispatchEvent(new CustomEvent('tabChange', {
                              detail: { 
                                from: location.pathname, 
                                to: item.path, 
                                timestamp: Date.now() 
                              }
                            }))
                          }}
                          className={`${baseClass} ${isActive(item.path) ? activeClass : 'hover:bg-white/10 hover:scale-105'} active:scale-95 ripple menu-item-${itemIndex + 1} group relative cursor-pointer`}
                          onMouseEnter={() => setHoveredItem(item.label)}
                          onMouseLeave={() => setHoveredItem(null)}
                        >
                          <div
                            className={`w-5 h-5 transition-all duration-200 ${isActive(item.path) ? 'text-pink-600' : 'text-white'} ${hoveredItem === item.label ? 'scale-110' : ''}`}
                          >
                            {item.icon}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="font-medium transition-colors duration-200 whitespace-nowrap flex items-center gap-2">
                              {item.label}
                              {item.isOptional && (
                                <span className="px-2 py-0.5 text-xs font-medium bg-pink-100 text-pink-600 rounded-full">
                                  Opsional
                                </span>
                              )}
                            </div>
                          </div>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                ))}
              </nav>
            </div>

            {/* Action Buttons Section */}
            <div className="px-4 pb-6 space-y-3 border-t border-white/10 pt-4">
              {/* Course Status Indicator */}

              {/* Save Button */}
              <button
                onClick={handleSaveCourse}
                disabled={saveLoading || !courseId}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 backdrop-blur-sm transition-all duration-200 ripple ${
                  saveLoading || !courseId
                    ? 'opacity-50 cursor-not-allowed'
                    : 'hover:scale-105 cursor-pointer'
                }`}
              >
                {saveLoading ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4 group-hover:animate-bounce" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3-3m0 0l-3 3m3-3v12" />
                    </svg>
                    <span>Simpan</span>
                  </>
                )}
              </button>

              {/* Toggle Publish/Draft Switch */}
              <div className="w-full">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-white/80">Course Status</span>
                  <span className="text-xs text-white/60">
                    {courseData?.is_published ? 'Published' : 'Draft'}
                  </span>
                </div>
                <div className="relative">
                  <button
                    onClick={handlePublishCourse}
                    disabled={publishLoading || !courseId}
                    className={`w-full h-12 rounded-full transition-all duration-300 ${
                      courseData?.is_published 
                        ? 'bg-gradient-to-r from-green-500 to-green-600' 
                        : 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                    } ${
                      publishLoading || !courseId
                        ? 'opacity-50 cursor-not-allowed'
                        : 'hover:scale-105 active:scale-95 cursor-pointer'
                    } ripple`}
                  >
                    {publishLoading ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        <span className="text-white font-medium">
                          {courseData?.is_published ? 'Unpublishing...' : 'Publishing...'}
                        </span>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between px-4">
                        <div className={`flex items-center gap-2 ${courseData?.is_published ? 'opacity-50' : 'opacity-100'}`}>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                          </svg>
                          <span className="text-white font-medium">Publish</span>
                        </div>
                        <div className={`flex items-center gap-2 ${courseData?.is_published ? 'opacity-100' : 'opacity-50'}`}>
                          <span className="text-white font-medium">Unpublish</span>
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.878 9.878L3 3m6.878 6.878L21 21" />
                          </svg>
                        </div>
                      </div>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}

const TabResponsive = () => {
  const [open, setOpen] = useState(false)

  return (
    <>
      <aside className="hidden md:flex">
        <Tab />
      </aside>
      <div className="md:hidden">
        <MobileTab open={open} setOpen={setOpen} />
      </div>
      <button
        onClick={() => setOpen(true)}
        className={`fixed md:hidden top-6 left-6 z-[60] text-gray-700 hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none cursor-pointer ${open ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
        aria-label="Buka menu course builder"
        title="Buka menu course builder"
      >
        <div className="flex flex-col space-y-1">
          <div className="w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-200"></div>
          <div className="w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-200"></div>
          <div className="w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-200"></div>
        </div>
      </button>
      <ToastContainer
        position="top-right"
        autoClose={3000}
        hideProgressBar={false}
        newestOnTop
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </>
  )
}

export default TabResponsive
