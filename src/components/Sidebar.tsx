import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  BookOpen,
  Receipt,
  Landmark,
  Users,
  FolderTree,
  Layers,
  Globe,
  UserCog,
  FolderOpen,
  ClipboardList,
  User,
  Settings,
  SlidersHorizontal,
  Home,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react'
import logoSidebar from '../assets/logo/agtech-black.png'
import { useSidebar } from '../hooks/useSidebar'
import { useMentorsPendingCount } from '../hooks/useMentorsPendingCount'

interface SidebarProps {
  isCollapsed?: boolean
}

interface NavItem {
  key: string
  label: string
  to: string
  icon: LucideIcon
  badge?: number
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed: collapsedProp }) => {
  const location = useLocation()
  const { isCollapsed: contextCollapsed } = useSidebar()
  const isCollapsed = collapsedProp ?? contextCollapsed
  const [mobileOpen, setMobileOpen] = useState(false)

  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const isMentor = role === 'mentor'
  const isParticipant = role === 'participant'
  const isAdmin = !isMentor && !isParticipant

  const { count: mentorsPendingCount } = useMentorsPendingCount()

  const navItems: NavItem[] = [
    { key: 'dashboard', label: 'Dashboard', to: '/dashboard', icon: LayoutDashboard },
    {
      key: 'courses',
      label: 'Courses',
      to: isParticipant ? '/student/course' : '/courses-dashboard',
      icon: BookOpen,
    },
    ...(isParticipant
      ? [{ key: 'transaksi', label: 'Transaksi', to: '/transaksi', icon: Receipt }]
      : []),
    ...(isMentor
      ? [
          { key: 'bank', label: 'Akun Bank', to: '/bank', icon: Landmark },
          {
            key: 'student-management',
            label: 'Daftar Siswa',
            to: '/student-management',
            icon: Users,
          },
        ]
      : []),
    ...(isAdmin
      ? [
          { key: 'categories', label: 'Categories', to: '/categories', icon: FolderTree },
          {
            key: 'subcategories',
            label: 'Sub Categories',
            to: '/subcategories',
            icon: Layers,
          },
          { key: 'languages', label: 'Languages', to: '/languages', icon: Globe },
          {
            key: 'user-management',
            label: 'Manage Users',
            to: '/user-management',
            icon: UserCog,
            badge: mentorsPendingCount > 0 ? mentorsPendingCount : undefined,
          },
          {
            key: 'system-components',
            label: 'System Components',
            to: '/system-components',
            icon: SlidersHorizontal,
          },
        ]
      : []),
    ...(!isParticipant
      ? [{ key: 'resources', label: 'Resource', to: '/resources', icon: FolderOpen }]
      : []),
    ...(isMentor
      ? [
          {
            key: 'enrollment',
            label: 'Pendaftaran',
            to: '/enrollment-dashboard',
            icon: ClipboardList,
          },
        ]
      : []),
    { key: 'profile', label: 'Profile', to: '/profile', icon: User },
    { key: 'settings', label: 'Settings', to: '/settings', icon: Settings },
  ]

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`)

  const renderNavLinks = (collapsed: boolean, onNavigate?: () => void) => (
    <nav className="flex-1 overflow-y-auto px-2.5 py-4 space-y-1">
      {navItems.map((item) => {
        const Icon = item.icon
        const active = isActive(item.to)
        return (
          <Link
            key={item.key}
            to={item.to}
            onClick={onNavigate}
            title={collapsed ? item.label : undefined}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition-colors ${
              collapsed ? 'justify-center px-2' : ''
            } ${
              active
                ? 'bg-[#F0F7E0] text-[#1A4602] font-semibold'
                : 'text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] font-medium'
            }`}
          >
            <Icon
              className={`w-4 h-4 shrink-0 ${
                active ? 'text-[#587B18]' : 'text-[#4A5A4A]'
              }`}
            />
            {!collapsed && (
              <>
                <span className="truncate flex-1">{item.label}</span>
                {item.badge !== undefined && (
                  <span className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C9D829] text-[#1A4602] text-[11px] font-bold">
                    {item.badge}
                  </span>
                )}
              </>
            )}
          </Link>
        )
      })}
    </nav>
  )

  const renderFooterLink = (collapsed: boolean, onNavigate?: () => void) => (
    <div className="border-t border-[#DDEADD] p-2.5">
      <Link
        to="/"
        onClick={onNavigate}
        title={collapsed ? 'Kunjungi Website' : undefined}
        className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] font-medium transition-colors ${
          collapsed ? 'justify-center px-2' : ''
        }`}
      >
        <Home className="w-4 h-4 shrink-0 text-[#587B18]" />
        {!collapsed && <span className="truncate">Kunjungi Website</span>}
      </Link>
    </div>
  )

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={`${
          isCollapsed ? 'w-16' : 'w-64'
        } bg-white border-r border-[#DDEADD] text-[#1A1F1A] hidden md:flex flex-col fixed top-0 left-0 h-screen z-30 transition-all duration-300`}
      >
        <div
          className={`h-16 flex items-center border-b border-[#DDEADD] shrink-0 ${
            isCollapsed ? 'justify-center px-2' : 'px-5'
          }`}
        >
          <Link to="/dashboard" className="flex items-center gap-2.5 min-w-0">
            {isCollapsed ? (
              <span className="w-9 h-9 rounded-lg bg-[#F0F7E0] border border-[#DDEADD] text-[#1A4602] font-bold text-sm flex items-center justify-center">
                DA
              </span>
            ) : (
              <img
                src={logoSidebar}
                alt="Digital Agtech Indonesia"
                className="h-9 w-auto object-contain"
              />
            )}
          </Link>
        </div>

        {renderNavLinks(isCollapsed)}
        {renderFooterLink(isCollapsed)}
      </aside>

      {/* Mobile Trigger Button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu navigasi"
        className="md:hidden fixed top-3.5 left-3 z-40 p-2 rounded-lg bg-white border border-[#DDEADD] text-[#1A1F1A] shadow-sm hover:bg-[#F7FAF7] transition-colors"
      >
        <Menu className="w-5 h-5" />
      </button>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/40 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative w-64 max-w-[80vw] bg-white border-r border-[#DDEADD] text-[#1A1F1A] flex flex-col h-full shadow-xl z-10">
            <div className="h-16 px-4 flex items-center justify-between border-b border-[#DDEADD] shrink-0">
              <img
                src={logoSidebar}
                alt="Digital Agtech Indonesia"
                className="h-8 w-auto object-contain"
              />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Tutup menu navigasi"
                className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderNavLinks(false, () => setMobileOpen(false))}
            {renderFooterLink(false, () => setMobileOpen(false))}
          </aside>
        </div>
      )}
    </>
  )
}

export default Sidebar
