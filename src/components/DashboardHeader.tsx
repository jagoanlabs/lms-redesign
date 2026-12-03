import React, { useCallback, useEffect, useRef, useState } from 'react'
import {
  Bell,
  ChevronDown,
  ExternalLink,
  Home,
  LogOut,
  PanelLeft,
  Settings,
  User,
} from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import { useAuth } from '../hook/useAuth'
import { useSidebar } from '../hooks/useSidebar'
import { getAllNotifications } from '../utils/api/content/Notification'
import { getMe } from '../utils/api/auth'
import { getProfileImageUrl, resolveProfileImage } from '../utils/profileImageHelper'

interface DashboardHeaderProps {
  title?: string
}

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Dashboard',
  '/courses-dashboard': 'Courses',
  '/student/course': 'My Courses',
  '/transaksi': 'Transaksi',
  '/bank': 'Akun Bank',
  '/student-management': 'Daftar Siswa',
  '/categories': 'Categories',
  '/subcategories': 'Sub Categories',
  '/languages': 'Languages',
  '/user-management': 'Manage Users',
  '/resources': 'Resource',
  '/enrollment-dashboard': 'Pendaftaran',
  '/notifications': 'Notifikasi',
  '/profile': 'Profile',
  '/settings': 'Settings',
}

const DashboardHeader: React.FC<DashboardHeaderProps> = ({ title }) => {
  const [dropdownOpen, setDropdownOpen] = useState(false)
  const dropdownRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const { toggleCollapse } = useSidebar()

  const [userName, setUserName] = useState<string>(
    localStorage.getItem('name') || user?.name || 'User',
  )
  const [userRole, setUserRole] = useState<string>(
    localStorage.getItem('role') || user?.role || 'participant',
  )
  const [profilePic, setProfilePic] = useState<string>('')
  const [unreadCount, setUnreadCount] = useState<number>(0)
  const [hasFetched, setHasFetched] = useState<boolean>(false)

  const isAdmin = userRole === 'admin'
  const isMentor = userRole === 'mentor'

  const userInitials = userName
    .split(' ')
    .filter(Boolean)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  const pageTitle =
    title ||
    Object.entries(ROUTE_TITLES).find(
      ([path]) =>
        location.pathname === path || location.pathname.startsWith(`${path}/`),
    )?.[1] ||
    'Dashboard'

  const fetchNotifications = useCallback(
    async (forceRefresh = false) => {
      if (!user || (hasFetched && !forceRefresh)) return

      try {
        const data = await getAllNotifications()
        let filtered = data

        if (isAdmin) {
          filtered = data.filter(
            (n: { type?: string }) =>
              n.type === 'App\\Notifications\\NewMentorRegister' ||
              n.type === 'App\\Notifications\\NewEnrollment',
          )
        } else if (isMentor) {
          filtered = data.filter(
            (n: { type?: string }) => n.type === 'App\\Notifications\\NewEnrollment',
          )
        } else {
          const userId = user?.id || localStorage.getItem('userId')
          filtered = data.filter(
            (n: { type?: string; notifiable_id?: string | number }) =>
              n.type === 'App\\Notifications\\NewEnrollment' &&
              n.notifiable_id === userId,
          )
        }

        setUnreadCount(filtered.filter((n: { read_at?: string | null }) => !n.read_at).length)
        setHasFetched(true)
      } catch (error: unknown) {
        const err = error as { code?: string }
        if (err.code !== 'ERR_CONNECTION_CLOSED' && err.code !== 'ERR_NETWORK') {
          setUnreadCount(0)
          if (!hasFetched) toast.error('Gagal memuat notifikasi')
        }
      }
    },
    [user, isAdmin, isMentor, hasFetched],
  )

  useEffect(() => {
    getProfileImageUrl(getMe)
      .then((url) => {
        if (url) setProfilePic(url)
      })
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!user) return

    fetchNotifications()
    const interval = setInterval(() => {
      if (user && hasFetched) fetchNotifications(true)
    }, 30000)

    const handlePaymentReceived = () => {
      if (isAdmin || isMentor) setUnreadCount((prev) => prev + 1)
      setTimeout(() => {
        if (user && hasFetched) fetchNotifications(true)
      }, 1000)
    }
    const handlePaymentVerified = () => {
      if (user && hasFetched) fetchNotifications(true)
    }
    const handleMentorRegistered = () => {
      if (isAdmin) setUnreadCount((prev) => prev + 1)
    }
    const handleEnrollmentStatusUpdate = () => {
      if (!isAdmin && !isMentor) setUnreadCount((prev) => prev + 1)
    }
    const handleProfileUpdate = (event: Event) => {
      const detail = (event as CustomEvent).detail || {}
      if (detail.name) {
        setUserName(detail.name)
        localStorage.setItem('name', detail.name)
      }
      if (detail.role) {
        setUserRole(detail.role)
        localStorage.setItem('role', detail.role)
      }
      const picUrl = detail.profile ? resolveProfileImage({ profile: detail.profile }) : ''
      setProfilePic(picUrl || '')
    }

    window.addEventListener('paymentReceived', handlePaymentReceived)
    window.addEventListener('paymentVerified', handlePaymentVerified)
    window.addEventListener('mentorRegistered', handleMentorRegistered)
    window.addEventListener('enrollmentStatusUpdate', handleEnrollmentStatusUpdate)
    window.addEventListener('profileUpdated', handleProfileUpdate)

    return () => {
      clearInterval(interval)
      window.removeEventListener('paymentReceived', handlePaymentReceived)
      window.removeEventListener('paymentVerified', handlePaymentVerified)
      window.removeEventListener('mentorRegistered', handleMentorRegistered)
      window.removeEventListener('enrollmentStatusUpdate', handleEnrollmentStatusUpdate)
      window.removeEventListener('profileUpdated', handleProfileUpdate)
    }
  }, [user, fetchNotifications, isAdmin, isMentor, hasFetched])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [dropdownOpen])

  const handleLogout = () => {
    localStorage.clear()
    sessionStorage.clear()
    setDropdownOpen(false)
    navigate('/login')
    toast.success('Logout berhasil')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-[#DDEADD] bg-white/95 backdrop-blur-sm px-4 md:px-6">
      <div className="flex items-center gap-3 min-w-0 pl-10 md:pl-0">
        <button
          type="button"
          onClick={toggleCollapse}
          aria-label="Toggle sidebar"
          className="hidden md:inline-flex items-center justify-center w-8 h-8 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] transition-colors"
        >
          <PanelLeft className="w-4 h-4" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-[#4A5A4A] hidden sm:inline">Dashboard</span>
          <span className="text-[#DDEADD] hidden sm:inline">/</span>
          <h1 className="font-semibold text-[#1A1F1A] truncate">{pageTitle}</h1>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-3 shrink-0">
        <Link
          to="/"
          target="_blank"
          rel="noopener noreferrer"
          className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#F0F7E0] hover:bg-[#DDEADD]/70 text-[#1A4602] px-3 py-1.5 text-xs font-semibold transition-colors"
        >
          <ExternalLink className="w-3.5 h-3.5 text-[#587B18]" />
          <span>Lihat Website</span>
        </Link>

        <button
          type="button"
          onClick={() => navigate('/notifications')}
          aria-label="Notifikasi"
          className="relative inline-flex items-center justify-center w-9 h-9 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] transition-colors"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#587B18] text-white text-[10px] font-bold flex items-center justify-center">
              {unreadCount > 99 ? '99+' : unreadCount}
            </span>
          )}
        </button>

        <div className="relative" ref={dropdownRef}>
          <button
            type="button"
            onClick={() => setDropdownOpen((prev) => !prev)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-[#F7FAF7] transition-colors"
          >
            {profilePic ? (
              <img
                src={profilePic}
                alt={userName}
                className="w-8 h-8 rounded-full object-cover border border-[#DDEADD]"
                onError={() => setProfilePic('')}
              />
            ) : (
              <span className="w-8 h-8 rounded-full bg-[#F0F7E0] border border-[#DDEADD] text-[#1A4602] text-xs font-bold flex items-center justify-center">
                {userInitials || 'U'}
              </span>
            )}
            <div className="hidden md:block text-left leading-tight">
              <p className="text-xs font-semibold text-[#1A1F1A] max-w-[120px] truncate">
                {userName}
              </p>
              <p className="text-[11px] text-[#4A5A4A] capitalize">{userRole}</p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#4A5A4A]" />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl bg-white border border-[#DDEADD] shadow-lg py-1.5 z-50">
              <div className="px-3 py-2 border-b border-[#DDEADD]">
                <p className="text-xs font-semibold text-[#1A1F1A] truncate">{userName}</p>
                <p className="text-[11px] text-[#4A5A4A] capitalize">{userRole}</p>
              </div>
              <Link
                to="/"
                onClick={() => setDropdownOpen(false)}
                className="sm:hidden flex items-center gap-2.5 px-3 py-2 text-xs text-[#1A1F1A] hover:bg-[#F7FAF7]"
              >
                <Home className="w-3.5 h-3.5 text-[#587B18]" />
                <span>Lihat Website</span>
              </Link>
              <Link
                to="/profile"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#1A1F1A] hover:bg-[#F7FAF7]"
              >
                <User className="w-3.5 h-3.5 text-[#587B18]" />
                <span>Profile</span>
              </Link>
              <Link
                to="/settings"
                onClick={() => setDropdownOpen(false)}
                className="flex items-center gap-2.5 px-3 py-2 text-xs text-[#1A1F1A] hover:bg-[#F7FAF7]"
              >
                <Settings className="w-3.5 h-3.5 text-[#587B18]" />
                <span>Settings</span>
              </Link>
              <div className="my-1 border-t border-[#DDEADD]" />
              <button
                type="button"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 px-3 py-2 text-xs text-red-600 hover:bg-red-50 text-left"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

export default DashboardHeader
