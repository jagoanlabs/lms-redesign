import React, { useEffect, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Award,
  ClipboardList,
  Coins,
  FileText,
  Gift,
  Globe,
  Lock,
  Menu,
  Save,
  Star,
  Users,
  X,
  type LucideIcon,
} from 'lucide-react'
import { toast } from 'react-toastify'
import { useSidebar } from '../hooks/useSidebar'
import { setCoursePublished } from '../utils/api/courses/courseApi'
import { Button } from './ui/button'

interface TabSection {
  label: string
  items: {
    label: string
    path: string
    icon: LucideIcon
    description: string
  }[]
}

const TAB_SECTIONS: TabSection[] = [
  {
    label: 'RENCANAKAN KURSUS',
    items: [
      {
        label: 'Target Peserta',
        path: '/plan-course/intended-learners',
        icon: Users,
        description: 'Target peserta',
      },
      {
        label: 'Kurikulum',
        path: '/plan-course/curriculum',
        icon: ClipboardList,
        description: 'Struktur materi',
      },
    ],
  },
  {
    label: 'TERBITKAN KURSUS',
    items: [
      {
        label: 'Kursus',
        path: '/plan-course/landing-page',
        icon: FileText,
        description: 'Detail & landing page',
      },
      {
        label: 'Harga',
        path: '/plan-course/pricing',
        icon: Coins,
        description: 'Harga & diskon',
      },
      {
        label: 'Komentar',
        path: '/plan-course/reviews',
        icon: Star,
        description: 'Ulasan peserta',
      },
      {
        label: 'Sertifikat',
        path: '/plan-course/certificate',
        icon: Award,
        description: 'Syarat & penerima',
      },
      {
        label: 'Kupon',
        path: '/plan-course/coupons',
        icon: Gift,
        description: 'Kode promo',
      },
    ],
  },
]

const Tab: React.FC = () => {
  const { isCollapsed } = useSidebar()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [publishLoading, setPublishLoading] = useState(false)
  const [saveLoading, setSaveLoading] = useState(false)
  const [courseId, setCourseId] = useState<string | number | null>(null)
  const [activeCourse, setActiveCourse] = useState<Record<string, unknown> | null>(null)
  const [isPublished, setIsPublished] = useState(false)

  useEffect(() => {
    const stateCourse = (
      location.state as { course?: Record<string, unknown> & { id?: string | number; is_published?: boolean } } | null
    )?.course
    if (stateCourse?.id) {
      localStorage.setItem('lastCourse', JSON.stringify(stateCourse))
      setActiveCourse(stateCourse)
      setCourseId(stateCourse.id)
      setIsPublished(Boolean(stateCourse.is_published))
      return
    }
    const lastCourse = localStorage.getItem('lastCourse')
    if (lastCourse) {
      try {
        const parsed = JSON.parse(lastCourse)
        setActiveCourse(parsed)
        setCourseId(parsed.id || null)
        setIsPublished(Boolean(parsed.is_published))
      } catch {
        // ignore
      }
    }
  }, [location.state])

  const handleSaveCourse = async () => {
    if (!courseId) {
      toast.error('Tidak ada course yang dipilih untuk disimpan!')
      return
    }
    setSaveLoading(true)
    try {
      window.dispatchEvent(
        new CustomEvent('sidebarSaveRequested', {
          detail: { courseId, timestamp: Date.now() },
        }),
      )
      const lastCourse = localStorage.getItem('lastCourse')
      if (lastCourse) {
        const parsed = JSON.parse(lastCourse)
        parsed.lastSaved = Date.now()
        localStorage.setItem('lastCourse', JSON.stringify(parsed))
      }
      toast.success('Perubahan berhasil disimpan!')
      setTimeout(() => navigate('/courses-dashboard'), 900)
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Gagal menyimpan course!')
    } finally {
      setSaveLoading(false)
    }
  }

  const handlePublishCourse = async () => {
    if (!courseId) {
      toast.error('Tidak ada course yang dipilih!')
      return
    }
    const nextStatus = !isPublished
    setPublishLoading(true)
    try {
      await setCoursePublished(courseId, nextStatus)
      setIsPublished(nextStatus)
      const lastCourse = localStorage.getItem('lastCourse')
      if (lastCourse) {
        try {
          const parsed = JSON.parse(lastCourse)
          parsed.is_published = nextStatus
          localStorage.setItem('lastCourse', JSON.stringify(parsed))
        } catch {
          // ignore
        }
      }
      toast.success(`Course berhasil ${nextStatus ? 'dipublish' : 'di-unpublish'}!`)
      setTimeout(() => navigate('/courses-dashboard'), 900)
    } catch (error: unknown) {
      toast.error(error instanceof Error ? error.message : 'Gagal memperbarui status publish')
    } finally {
      setPublishLoading(false)
    }
  }

  const renderContent = (collapsed: boolean, onNav?: () => void) => (
    <>
      <div className="flex-1 overflow-y-auto px-2.5 py-4 space-y-5">
        {TAB_SECTIONS.map((section) => (
          <div key={section.label}>
            {!collapsed && (
              <p className="px-3 mb-2 text-[10px] font-bold uppercase tracking-wider text-[#4A5A4A]">
                {section.label}
              </p>
            )}
            <nav className="space-y-1">
              {section.items.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.path}
                    to={item.path}
                    state={activeCourse ? { course: activeCourse } : undefined}
                    onClick={onNav}
                    title={collapsed ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
                        collapsed ? 'justify-center px-2' : ''
                      } ${
                        isActive
                          ? 'bg-[#F0F7E0] text-[#1A4602] font-semibold'
                          : 'text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] font-medium'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive ? 'text-[#587B18]' : 'text-[#4A5A4A]'
                          }`}
                        />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>
        ))}
      </div>

      {!collapsed && (
        <div className="border-t border-[#DDEADD] p-3 space-y-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={saveLoading}
            onClick={handleSaveCourse}
            className="w-full gap-1.5"
          >
            <Save className="w-3.5 h-3.5 text-[#587B18]" />
            <span>{saveLoading ? 'Menyimpan...' : 'Simpan & Keluar'}</span>
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={publishLoading}
            onClick={handlePublishCourse}
            className="w-full gap-1.5"
          >
            {isPublished ? <Lock className="w-3.5 h-3.5" /> : <Globe className="w-3.5 h-3.5" />}
            <span>
              {publishLoading ? 'Memproses...' : isPublished ? 'Unpublish' : 'Publish Course'}
            </span>
          </Button>
        </div>
      )}
    </>
  )

  return (
    <>
      <aside
        className={`${
          isCollapsed ? 'w-16' : 'w-64'
        } bg-white border-r border-[#DDEADD] text-[#1A1F1A] hidden md:flex flex-col fixed top-0 left-0 h-screen z-30 transition-all duration-300`}
      >
        <div
          className={`h-16 flex items-center border-b border-[#DDEADD] shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'px-4'
          }`}
        >
          <button
            type="button"
            onClick={() => navigate('/courses-dashboard')}
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A1F1A] hover:text-[#587B18] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4 text-[#587B18]" />
            {!isCollapsed && <span>Kembali ke Kursus</span>}
          </button>
        </div>
        {renderContent(isCollapsed)}
      </aside>

      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu kursus"
        className="md:hidden fixed top-3.5 left-3 z-40 p-2 rounded-lg bg-white border border-[#DDEADD] text-[#1A1F1A] shadow-sm hover:bg-[#F7FAF7]"
      >
        <Menu className="w-5 h-5" />
      </button>

      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white border-r border-[#DDEADD] text-[#1A1F1A] flex flex-col h-full shadow-xl z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#DDEADD] shrink-0">
              <button
                type="button"
                onClick={() => {
                  setMobileOpen(false)
                  navigate('/courses-dashboard')
                }}
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#1A1F1A]"
              >
                <ArrowLeft className="w-4 h-4 text-[#587B18]" />
                <span>Kembali ke Kursus</span>
              </button>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderContent(false, () => setMobileOpen(false))}
          </aside>
        </div>
      )}
    </>
  )
}

export default Tab
