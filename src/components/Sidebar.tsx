import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  LayoutDashboard,
  Award,
  BookOpen,
  Receipt,
  Landmark,
  Users,
  FolderTree,
  Layers,
  Globe,
  UserCog,
  GraduationCap,
  Presentation,
  FolderOpen,
  ClipboardList,
  User,
  Settings,
  SlidersHorizontal,
  Home,
  ArrowUpRight,
  Menu,
  X,
  type LucideIcon,
} from 'lucide-react'
import logoSidebar from '../assets/logo/agtech-black.png'
import { useSidebar } from '../hooks/useSidebar'
import { useMentorsPendingCount } from '../hooks/useMentorsPendingCount'
import { useMentorDashboard } from '../hooks/queries/account'
import { useTransactions } from '../hooks/queries/transactions'

interface SidebarProps {
  isCollapsed?: boolean
}

interface NavItem {
  key: string
  label: string
  to: string
  icon: LucideIcon
  /** Keterangan singkat; tampil di tooltip saat sidebar diciutkan. */
  hint: string
  /** Jumlah hal yang menunggu tindakan; badge hanya muncul bila > 0. */
  badge?: number
  /** Arti badge, dibacakan pembaca layar dan tampil saat kursor di atasnya. */
  badgeLabel?: (count: number) => string
}

interface NavGroup {
  key: string
  /** Tanpa judul untuk grup pertama (Dashboard). */
  title?: string
  items: NavItem[]
}

/** Jumlah transaksi peserta yang belum disetujui/ditolak (masih perlu dipantau). */
function countOpenTransactions(list: Record<string, unknown>[] | undefined) {
  if (!list) return 0
  return list.filter((item) => {
    const status = String(item.payment_status || '').toLowerCase()
    return status !== 'approved' && status !== 'rejected'
  }).length
}

const Sidebar: React.FC<SidebarProps> = ({ isCollapsed: collapsedProp }) => {
  const location = useLocation()
  const { isCollapsed: contextCollapsed } = useSidebar()
  const isCollapsed = collapsedProp ?? contextCollapsed
  const [mobileOpen, setMobileOpen] = useState(false)
  // Tooltip untuk mode ciut: posisi fixed agar tidak terpotong area nav yang bisa di-scroll
  const [tooltip, setTooltip] = useState<{ item: NavItem; top: number } | null>(null)

  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const isMentor = role === 'mentor'
  const isParticipant = role === 'participant'
  // Role lain (termasuk admin) memakai menu admin, seperti sebelumnya

  // Badge "perlu tindakan" per role; semuanya memakai cache query yang sama dengan halamannya
  const { count: mentorsPendingCount } = useMentorsPendingCount()
  const { data: mentorDashboard } = useMentorDashboard({ enabled: isMentor })
  const { data: transactions } = useTransactions({ enabled: isParticipant })
  const pendingEnrollments = Number(mentorDashboard?.pending_enrollments) || 0
  const openTransactions = countOpenTransactions(transactions)

  const dashboardGroup: NavGroup = {
    key: 'main',
    items: [
      {
        key: 'dashboard',
        label: 'Dashboard',
        to: '/dashboard',
        icon: LayoutDashboard,
        hint: 'Ringkasan aktivitas',
      },
    ],
  }
  const accountGroup: NavGroup = {
    key: 'account',
    title: 'Akun',
    items: [
      { key: 'profile', label: 'Profil', to: '/profile', icon: User, hint: 'Data diri dan foto profil' },
      { key: 'settings', label: 'Pengaturan', to: '/settings', icon: Settings, hint: 'Kata sandi dan preferensi' },
    ],
  }

  const navGroups: NavGroup[] = isParticipant
    ? [
        dashboardGroup,
        {
          key: 'learning',
          title: 'Belajar',
          items: [
            { key: 'courses', label: 'Kursus Saya', to: '/student/course', icon: BookOpen, hint: 'Kursus yang Anda ikuti' },
            {
              key: 'transaksi',
              label: 'Transaksi',
              to: '/transaksi',
              icon: Receipt,
              hint: 'Status pembayaran kursus',
              badge: openTransactions,
              badgeLabel: (n) => `${n} pembayaran masih diproses`,
            },
            { key: 'certificates', label: 'Sertifikat', to: '/student/certificates', icon: Award, hint: 'Sertifikat kelulusan Anda' },
          ],
        },
        accountGroup,
      ]
    : isMentor
      ? [
          dashboardGroup,
          {
            key: 'teaching',
            title: 'Mengajar',
            items: [
              { key: 'courses', label: 'Kursus', to: '/courses-dashboard', icon: BookOpen, hint: 'Kelola kursus Anda' },
              { key: 'resources', label: 'Materi Pendukung', to: '/resources', icon: FolderOpen, hint: 'Berkas dan materi pendukung' },
              { key: 'student-management', label: 'Daftar Siswa', to: '/student-management', icon: Users, hint: 'Peserta di kursus Anda' },
              {
                key: 'enrollment',
                label: 'Pendaftaran',
                to: '/enrollment-dashboard',
                icon: ClipboardList,
                hint: 'Verifikasi pendaftaran dan pembayaran',
                badge: pendingEnrollments,
                badgeLabel: (n) => `${n} pendaftaran menunggu verifikasi`,
              },
            ],
          },
          {
            key: 'finance',
            title: 'Keuangan',
            items: [
              { key: 'bank', label: 'Akun Bank', to: '/bank', icon: Landmark, hint: 'Rekening penerima pembayaran' },
            ],
          },
          accountGroup,
        ]
      : [
          dashboardGroup,
          {
            key: 'content',
            title: 'Konten Kursus',
            items: [
              { key: 'courses', label: 'Kursus', to: '/courses-dashboard', icon: BookOpen, hint: 'Semua kursus di platform' },
              { key: 'categories', label: 'Kategori', to: '/categories', icon: FolderTree, hint: 'Kategori kursus' },
              { key: 'subcategories', label: 'Subkategori', to: '/subcategories', icon: Layers, hint: 'Subkategori di bawah kategori' },
              { key: 'languages', label: 'Bahasa', to: '/languages', icon: Globe, hint: 'Bahasa pengantar kursus' },
              { key: 'resources', label: 'Materi Pendukung', to: '/resources', icon: FolderOpen, hint: 'Berkas dan materi pendukung' },
            ],
          },
          {
            key: 'people',
            title: 'Pengguna',
            items: [
              { key: 'students', label: 'Siswa', to: '/students', icon: GraduationCap, hint: 'Progres dan performa belajar siswa' },
              { key: 'mentors', label: 'Mentor', to: '/mentors', icon: Presentation, hint: 'Kursus, peserta, rating, dan pendapatan mentor' },
              {
                key: 'user-management',
                label: 'Kelola Pengguna',
                to: '/user-management',
                icon: UserCog,
                hint: 'Akun, role, dan persetujuan mentor',
                badge: mentorsPendingCount,
                badgeLabel: (n) => `${n} mentor menunggu persetujuan`,
              },
            ],
          },
          {
            key: 'site',
            title: 'Tampilan Situs',
            items: [
              {
                key: 'system-components',
                label: 'Komponen Situs',
                to: '/system-components',
                icon: SlidersHorizontal,
                hint: 'Hero, gambar login, dan media sosial',
              },
            ],
          },
          accountGroup,
        ]

  const isActive = (path: string) =>
    location.pathname === path || location.pathname.startsWith(`${path}/`)

  // Drawer mobile: tutup saat pindah halaman atau menekan Escape, kunci scroll halaman saat terbuka
  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!mobileOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileOpen(false)
    }
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [mobileOpen])

  // Tooltip hanya relevan saat diciutkan
  useEffect(() => {
    if (!isCollapsed) setTooltip(null)
  }, [isCollapsed])

  const showTooltip = (item: NavItem, el: HTMLElement) => {
    const rect = el.getBoundingClientRect()
    setTooltip({ item, top: rect.top + rect.height / 2 })
  }

  const renderItem = (item: NavItem, collapsed: boolean) => {
    const Icon = item.icon
    const active = isActive(item.to)
    const badge = item.badge && item.badge > 0 ? item.badge : 0
    const badgeText = badge > 99 ? '99+' : String(badge)
    const badgeLabel = badge ? item.badgeLabel?.(badge) : undefined

    return (
      <Link
        key={item.key}
        to={item.to}
        aria-current={active ? 'page' : undefined}
        aria-label={collapsed ? [item.label, badgeLabel].filter(Boolean).join(', ') : undefined}
        onMouseEnter={collapsed ? (e) => showTooltip(item, e.currentTarget) : undefined}
        onFocus={collapsed ? (e) => showTooltip(item, e.currentTarget) : undefined}
        onMouseLeave={collapsed ? () => setTooltip(null) : undefined}
        onBlur={collapsed ? () => setTooltip(null) : undefined}
        className={`group relative flex items-center gap-3 rounded-lg text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 ${
          collapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-2'
        } ${
          active
            ? 'bg-[#F0F7E0] text-[#1A4602] font-semibold'
            : 'text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] font-medium'
        }`}
      >
        {/* Penanda halaman aktif */}
        {active && !collapsed && (
          <span aria-hidden className="absolute left-0 top-1/2 -translate-y-1/2 h-5 w-1 rounded-r-full bg-[#587B18]" />
        )}
        <Icon
          className={`w-4 h-4 shrink-0 transition-transform duration-150 ${
            active ? 'text-[#587B18]' : 'text-[#4A5A4A] group-hover:text-[#1A1F1A] group-hover:scale-110'
          }`}
        />
        {collapsed ? (
          badge > 0 && (
            <span
              aria-hidden
              className="absolute -top-0.5 -right-0.5 inline-flex items-center justify-center min-w-[16px] h-4 px-1 rounded-full bg-[#C9D829] text-[#1A4602] text-[10px] font-bold ring-2 ring-white"
            >
              {badgeText}
            </span>
          )
        ) : (
          <>
            <span className="truncate flex-1">{item.label}</span>
            {badge > 0 && (
              <span
                title={badgeLabel}
                aria-label={badgeLabel}
                className="ml-auto inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full bg-[#C9D829] text-[#1A4602] text-[11px] font-bold"
              >
                {badgeText}
              </span>
            )}
          </>
        )}
      </Link>
    )
  }

  const renderNav = (collapsed: boolean) => (
    <nav aria-label="Menu utama" className={`flex-1 overflow-y-auto py-3 ${collapsed ? 'px-2' : 'px-3'}`}>
      {navGroups.map((group, index) => (
        <div key={group.key} className={index > 0 ? (collapsed ? 'mt-2' : 'mt-5') : ''}>
          {group.title &&
            (collapsed ? (
              <div aria-hidden className="mx-auto mb-2 h-px w-6 bg-[#DDEADD]" />
            ) : (
              <p className="px-3 mb-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-[#5E6E5E]">
                {group.title}
              </p>
            ))}
          <div className="space-y-0.5">{group.items.map((item) => renderItem(item, collapsed))}</div>
        </div>
      ))}
    </nav>
  )

  const renderFooterLink = (collapsed: boolean) => (
    <div className="border-t border-[#DDEADD] p-2.5">
      <Link
        to="/"
        aria-label={collapsed ? 'Kunjungi Website' : undefined}
        onMouseEnter={
          collapsed
            ? (e) =>
                showTooltip(
                  { key: 'home', label: 'Kunjungi Website', to: '/', icon: Home, hint: 'Buka halaman publik' },
                  e.currentTarget,
                )
            : undefined
        }
        onMouseLeave={collapsed ? () => setTooltip(null) : undefined}
        className={`group flex items-center gap-3 rounded-lg text-sm text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50 ${
          collapsed ? 'justify-center h-10 w-10 mx-auto' : 'px-3 py-2'
        }`}
      >
        <Home className="w-4 h-4 shrink-0 text-[#587B18]" />
        {!collapsed && (
          <>
            <span className="truncate flex-1">Kunjungi Website</span>
            <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[#4A5A4A] transition-transform duration-150 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </>
        )}
      </Link>
    </div>
  )

  const tooltipBadge = tooltip?.item.badge && tooltip.item.badge > 0 ? tooltip.item.badge : 0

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
          <Link
            to="/dashboard"
            aria-label="Digital Agtech Indonesia, ke Dashboard"
            className="flex items-center gap-2.5 min-w-0 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/50"
          >
            {isCollapsed ? (
              <span className="w-9 h-9 rounded-lg bg-[#F0F7E0] border border-[#DDEADD] text-[#1A4602] font-bold text-sm flex items-center justify-center">
                DA
              </span>
            ) : (
              <img src={logoSidebar} alt="Digital Agtech Indonesia" className="h-9 w-auto object-contain" />
            )}
          </Link>
        </div>

        {renderNav(isCollapsed)}
        {renderFooterLink(isCollapsed)}
      </aside>

      {/* Tooltip mode ciut */}
      {isCollapsed && tooltip && (
        <div
          role="tooltip"
          style={{ top: tooltip.top }}
          className="hidden md:block fixed left-[72px] z-50 -translate-y-1/2 pointer-events-none rounded-lg bg-[#1A1F1A] px-3 py-2 shadow-lg max-w-[240px]"
        >
          <span aria-hidden className="absolute -left-1 top-1/2 -translate-y-1/2 w-2 h-2 rotate-45 bg-[#1A1F1A]" />
          <p className="text-[13px] font-semibold text-white leading-tight">{tooltip.item.label}</p>
          <p className="mt-0.5 text-xs text-white/70 leading-snug">{tooltip.item.hint}</p>
          {tooltipBadge > 0 && (
            <p className="mt-1.5 text-xs font-semibold text-[#C9D829] leading-snug">
              {tooltip.item.badgeLabel?.(tooltipBadge)}
            </p>
          )}
        </div>
      )}

      {/* Mobile Trigger Button */}
      <button
        type="button"
        onClick={() => setMobileOpen(true)}
        aria-label="Buka menu navigasi"
        aria-expanded={mobileOpen}
        className="md:hidden fixed top-3.5 left-3 z-40 p-2 rounded-lg bg-white border border-[#DDEADD] text-[#1A1F1A] shadow-sm hover:bg-[#F7FAF7] transition-colors"
      >
        <Menu className="w-5 h-5" />
        {/* Titik penanda bila ada yang perlu ditindaklanjuti */}
        {navGroups.some((g) => g.items.some((i) => (i.badge ?? 0) > 0)) && (
          <span aria-hidden className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#C9D829] ring-2 ring-white" />
        )}
      </button>

      {/* Mobile Drawer: tetap terpasang agar bisa beranimasi; tak terlihat dan tak bisa difokus saat tertutup */}
      <div
        className={`md:hidden fixed inset-0 z-50 ${mobileOpen ? 'visible' : 'invisible'}`}
        style={{ transition: `visibility 0s linear ${mobileOpen ? '0ms' : '200ms'}` }}
        aria-hidden={!mobileOpen}
      >
        <div
          className={`absolute inset-0 bg-black/40 backdrop-blur-[1px] transition-opacity duration-200 ${
            mobileOpen ? 'opacity-100' : 'opacity-0'
          }`}
          onClick={() => setMobileOpen(false)}
        />
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Menu navigasi"
          className={`relative w-72 max-w-[85vw] bg-white border-r border-[#DDEADD] text-[#1A1F1A] flex flex-col h-full shadow-xl transition-transform duration-200 ease-out ${
            mobileOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#DDEADD] shrink-0">
            <img src={logoSidebar} alt="Digital Agtech Indonesia" className="h-8 w-auto object-contain" />
            <button
              type="button"
              onClick={() => setMobileOpen(false)}
              aria-label="Tutup menu navigasi"
              className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A]"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          {renderNav(false)}
          {renderFooterLink(false)}
        </aside>
      </div>
    </>
  )
}

export default Sidebar
