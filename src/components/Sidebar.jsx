import React, { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import {
  FiGrid,
  FiBook,
  FiList,
  FiLayers,
  FiGlobe,
  FiUsers,
  FiFolder,
  FiBarChart2,
  FiUser,
  FiSettings,
  FiCreditCard,
} from 'react-icons/fi'
import { FaBars, FaTimes } from 'react-icons/fa'
import logoSidebar from '../assets/logo/agtech-white.png'
import { useSidebar } from '../hooks/useSidebar'
import { useMentorsPendingCount } from '../hooks/useMentorsPendingCount'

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
  
  /* Hamburger button styles */
  .hamburger-button {
    display: block !important;
    visibility: visible !important;
    opacity: 1 !important;
    z-index: 60 !important;
  }
  
  /* Hamburger lines animation */
  .hamburger-button:hover .flex.flex-col.space-y-1\\.5 > div:nth-child(1) {
    transform: translateY(2px);
  }
  
  .hamburger-button:hover .flex.flex-col.space-y-1\\.5 > div:nth-child(3) {
    transform: translateY(-2px);
  }
  
  @media (min-width: 768px) {
    .hamburger-button {
      display: none !important;
    }
  }
`

const Sidebar = ({ isCollapsed }) => {
  const location = useLocation()
  const [hoveredItem, setHoveredItem] = useState(null)
  
  // Ambil role untuk menentukan apakah admin
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  
  // Ambil jumlah mentor pending untuk badge di sidebar
  const { count: mentorsPendingCount } = useMentorsPendingCount()

  // Inject CSS styles
  React.useEffect(() => {
    const style = document.createElement('style')
    style.textContent = hamburgerStyles
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/')

  const activeClass =
    'bg-white text-pink-600 font-semibold shadow-md'
  const baseClass =
    `flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-200 group ${isCollapsed ? 'justify-center' : ''}`

  // Tentukan role user
  const isMentor = role === 'mentor'
  const isParticipant = role === 'participant'

  return (
    <aside className={`${isCollapsed ? 'w-16' : 'w-64'} bg-gradient-to-b from-[#b8004c] via-[#d4005a] to-[#e4006d] text-white flex-col min-h-screen h-full shadow-2xl fixed top-0 left-0 z-30 overflow-hidden hidden md:flex transition-all duration-300`}>
      {/* Background decoration */}
      {/* Background decoration - dihilangkan untuk menghilangkan jarak kuning */}

      <div className="relative z-10 flex flex-col h-full">
        {/* Logo di bagian atas sidebar */}
        <div className={`${isCollapsed ? 'p-3' : 'p-6'} border-b border-white/10`}>
          <div className="flex items-center justify-center">
            {isCollapsed ? (
              <div className="flex flex-col items-center justify-center">
                {/* Hanya inisial tanpa logo */}
                <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-2">
                  <div className="text-white text-xl font-bold tracking-wider">
                    DA
                  </div>
                </div>
                {/* Nama singkat */}
                <div className="text-white text-[9px] font-semibold tracking-wider text-center leading-tight">
                  AGTECH
                </div>
              </div>
            ) : (
              <img
                src={logoSidebar}
                alt="Digital Agtech Indonesia"
                className="h-10 sm:h-12 w-auto object-contain"
              />
            )}
          </div>
        </div>


        {/* Navigation */}
        <nav className={`flex-1 ${isCollapsed ? 'px-2' : 'px-4'} py-6 space-y-2`}>
          <Link
            to="/dashboard"
            className={`${baseClass} ${isActive('/dashboard') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
            onMouseEnter={() => setHoveredItem('dashboard')}
            onMouseLeave={() => setHoveredItem(null)}
            title={isCollapsed ? 'Dashboard' : ''}
          >
            <div
              className={`w-5 h-5 transition-all duration-200 ${isActive('/dashboard') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'dashboard' ? 'scale-110' : ''}`}
            >
              <FiGrid />
            </div>
            {!isCollapsed && <span className="font-medium">Beranda</span>}
          </Link>

          <Link
            to={isParticipant ? '/student/course' : '/courses-dashboard'}
            className={`${baseClass} ${isActive(isParticipant ? '/student/course' : '/courses-dashboard') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
            onMouseEnter={() => setHoveredItem('courses')}
            onMouseLeave={() => setHoveredItem(null)}
            title={isCollapsed ? 'Kursus' : ''}
          >
            <div
              className={`w-5 h-5 transition-all duration-200 ${isActive(isParticipant ? '/student/course' : '/courses-dashboard') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'courses' ? 'scale-110' : ''}`}
            >
              <FiBook />
            </div>
            {!isCollapsed && <span className="font-medium">Kursus</span>}
          </Link>

          {/* Transaksi navigation untuk Participant */}
          {isParticipant && (
            <Link
              to="/transaksi"
              className={`${baseClass} ${isActive('/transaksi') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
              onMouseEnter={() => setHoveredItem('transaksi')}
              onMouseLeave={() => setHoveredItem(null)}
              title={isCollapsed ? 'Transaksi' : ''}
            >
              <div
                className={`w-5 h-5 transition-all duration-200 ${isActive('/transaksi') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'transaksi' ? 'scale-110' : ''}`}
              >
                <FiBarChart2 />
              </div>
              {!isCollapsed && <span className="font-medium">Transaksi</span>}
            </Link>
          )}

          {/* Bank navigation untuk Mentor, Participant, dan Admin */}
          {(isMentor || isParticipant || (!isMentor && !isParticipant)) && (
            <Link
              to="/bank"
              className={`${baseClass} ${isActive('/bank') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
              onMouseEnter={() => setHoveredItem('bank')}
              onMouseLeave={() => setHoveredItem(null)}
              title={isCollapsed ? 'Bank' : ''}
            >
              <div
                className={`w-5 h-5 transition-all duration-200 ${isActive('/bank') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'bank' ? 'scale-110' : ''}`}
              >
                <FiCreditCard />
              </div>
              {!isCollapsed && <span className="font-medium">Bank</span>}
            </Link>
          )}

          {/* Student navigation untuk Mentor */}
          {isMentor && (
            <Link
              to="/student-management"
              className={`${baseClass} ${isActive('/student-management') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
              onMouseEnter={() => setHoveredItem('student')}
              onMouseLeave={() => setHoveredItem(null)}
              title={isCollapsed ? 'Student' : ''}
            >
              <div
                className={`w-5 h-5 transition-all duration-200 ${isActive('/student-management') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'student' ? 'scale-110' : ''}`}
              >
                <FiUsers />
              </div>
              {!isCollapsed && <span className="font-medium">Student</span>}
            </Link>
          )}

          {/* Categories & Subcategories (admin only) */}
          {!isMentor && !isParticipant && (
            <>
              <Link
                to="/categories"
                className={`${baseClass} ${isActive('/categories') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                onMouseEnter={() => setHoveredItem('categories')}
                onMouseLeave={() => setHoveredItem(null)}
                title={isCollapsed ? 'Categories' : ''}
              >
                <div
                  className={`w-5 h-5 transition-all duration-200 ${isActive('/categories') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'categories' ? 'scale-110' : ''}`}
                >
                  <FiList />
                </div>
                {!isCollapsed && <span className="font-medium">Categories</span>}
              </Link>
              <Link
                to="/subcategories"
                className={`${baseClass} ${isActive('/subcategories') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                onMouseEnter={() => setHoveredItem('subcategories')}
                onMouseLeave={() => setHoveredItem(null)}
                title={isCollapsed ? 'Subcategories' : ''}
              >
                <div
                  className={`w-5 h-5 transition-all duration-200 ${isActive('/subcategories') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'subcategories' ? 'scale-110' : ''}`}
                >
                  <FiLayers />
                </div>
                {!isCollapsed && <span className="font-medium">Subcategories</span>}
              </Link>
            </>
          )}

          {/* Languages - hanya untuk admin (tidak untuk mentor dan participant) */}
          {!isParticipant && !isMentor && (
            <Link
              to="/languages"
              className={`${baseClass} ${isActive('/languages') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
              onMouseEnter={() => setHoveredItem('languages')}
              onMouseLeave={() => setHoveredItem(null)}
              title={isCollapsed ? 'Languages' : ''}
            >
              <div
                className={`w-5 h-5 transition-all duration-200 ${isActive('/languages') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'languages' ? 'scale-110' : ''}`}
              >
                <FiGlobe />
              </div>
              {!isCollapsed && <span className="font-medium">Languages</span>}
            </Link>
          )}

          {/* Only show the rest if not participant */}
          {!isParticipant && (
            <>
              {/* Hide these for mentor */}
              {!isMentor && (
                <>
                        <Link
                          to="/user-management"
                          className={`${baseClass} ${isActive('/user-management') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                          onMouseEnter={() => setHoveredItem('users')}
                          onMouseLeave={() => setHoveredItem(null)}
                          title={isCollapsed ? 'Manage Users' : ''}
                        >
                          <div
                            className={`w-5 h-5 transition-all duration-200 ${isActive('/user-management') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'users' ? 'scale-110' : ''}`}
                          >
                            <FiUsers />
                          </div>
                          {!isCollapsed && (
                            <>
                              <span className="font-medium">Manage Users</span>
                              {mentorsPendingCount > 0 && (
                                <span className="w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center animate-bounce ml-1">
                                  <span className="text-[10px] text-white font-bold leading-none">!</span>
                                </span>
                              )}
                            </>
                          )}
                        </Link>
                </>
              )}

              {(isMentor || (!isMentor && !isParticipant)) && (
                      <Link
                        to="/resources"
                        className={`${baseClass} ${isActive('/resources') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                        onMouseEnter={() => setHoveredItem('resources')}
                        onMouseLeave={() => setHoveredItem(null)}
                        title={isCollapsed ? 'Resource' : ''}
                      >
                        <div
                          className={`w-5 h-5 transition-all duration-200 ${isActive('/resources') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'resources' ? 'scale-110' : ''}`}
                        >
                          <FiFolder />
                        </div>
                        {!isCollapsed && <span className="font-medium">Resource</span>}
                      </Link>
              )}
            </>
          )}

          {/* Enrollment hanya untuk mentor */}
          {isMentor && (
            <Link
              to="/enrollment-dashboard"
              className={`${baseClass} ${isActive('/enrollment-dashboard') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
              onMouseEnter={() => setHoveredItem('enrollment')}
              onMouseLeave={() => setHoveredItem(null)}
              title={isCollapsed ? 'Pendaftaran' : ''}
            >
              <div
                className={`w-5 h-5 transition-all duration-200 ${isActive('/enrollment-dashboard') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'enrollment' ? 'scale-110' : ''}`}
              >
                <FiUsers />
              </div>
              {!isCollapsed && <span className="font-medium">Pendaftaran</span>}
            </Link>
          )}

          <Link
            to="/profile"
            className={`${baseClass} ${isActive('/profile') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
            onMouseEnter={() => setHoveredItem('profile')}
            onMouseLeave={() => setHoveredItem(null)}
            title={isCollapsed ? 'Profile' : ''}
          >
            <div
              className={`w-5 h-5 transition-all duration-200 ${isActive('/profile') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'profile' ? 'scale-110' : ''}`}
            >
              <FiUser />
            </div>
            {!isCollapsed && <span className="font-medium">Profil</span>}
          </Link>

          <Link
            to="/settings"
            className={`${baseClass} ${isActive('/settings') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
            onMouseEnter={() => setHoveredItem('settings')}
            onMouseLeave={() => setHoveredItem(null)}
            title={isCollapsed ? 'Pengaturan' : ''}
          >
            <div
              className={`w-5 h-5 transition-all duration-200 ${isActive('/settings') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'settings' ? 'scale-110' : ''}`}
            >
              <FiSettings />
            </div>
            {!isCollapsed && <span className="font-medium">Pengaturan</span>}
          </Link>
        </nav>
      </div>
    </aside>
  )
}

const SidebarMobile = ({ open, setOpen }) => {
  const location = useLocation()
  const [hoveredItem, setHoveredItem] = useState(null)
  
  // Ambil role untuk menentukan apakah admin
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  
  // Ambil jumlah mentor pending untuk badge di sidebar
  const { count: mentorsPendingCount } = useMentorsPendingCount()

  const isActive = (path) =>
    location.pathname === path || location.pathname.startsWith(path + '/')

  const activeClass =
    'bg-white text-pink-600 font-semibold shadow-md'
  const baseClass =
    'flex items-center gap-3 rounded-xl px-4 py-3 transition-all duration-300 group hover:shadow-lg'

  // Tentukan role user
  const isMentor = role === 'mentor'
  const isParticipant = role === 'participant'

  return (
    <>
      {/* Overlay dan sidebar mobile dengan animasi slide-in yang smooth dari kiri ke kanan */}
      <div
        className={`fixed inset-0 z-[1000] transition-opacity duration-300 ${open ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
        style={{ border: 'none' }}
      >
        <div
          className="absolute inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300"
          onClick={() => setOpen(false)}
        ></div>
        <aside
          className={`fixed top-0 left-0 bottom-0 w-72 max-w-full bg-gradient-to-b from-[#b8004c] via-[#d4005a] to-[#e4006d] text-white shadow-2xl flex flex-col h-full z-[1001] transform transition-all duration-500 ease-out ${open ? 'translate-x-0' : '-translate-x-full'} ${open ? 'shadow-2xl' : 'shadow-none'} relative overflow-hidden`}
        >
          {/* Background decoration dengan efek parallax */}
          <div className="absolute inset-0 bg-gradient-to-br from-pink-500/10 to-purple-500/10"></div>
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-16 translate-x-16"></div>
          <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/5 rounded-full translate-y-12 -translate-x-12"></div>
          <div className="relative z-10 flex flex-col h-full">
            {/* Header sidebar dengan tombol close */}
            <div className="flex items-center justify-between px-4 py-4 border-b border-white/10">
              <span className="font-bold text-lg">Menu</span>
              <button
                onClick={() => setOpen(false)}
                aria-label="Tutup menu"
                className="p-2 rounded-full hover:bg-white/10 hover:scale-110 transition-all duration-200 ripple"
              >
                <FaTimes className="w-5 h-5" />
              </button>
            </div>
            {/* Area navigasi dengan scroll custom dan smooth animation */}
            <div className="flex-1 overflow-y-auto py-4 px-2 space-y-8 scrollbar-thin scrollbar-thumb-white/20 scrollbar-track-transparent scroll-smooth">
              <nav className="space-y-2">
                {/* Menu Dashboard */}
                <Link
                  to="/dashboard"
                  className={`${baseClass} ${isActive('/dashboard') ? activeClass : 'hover:bg-white/10 hover:scale-105'} active:scale-95 ripple menu-item-1`}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHoveredItem('dashboard')}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <div
                    className={`w-5 h-5 transition-all duration-200 ${isActive('/dashboard') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'dashboard' ? 'scale-110' : ''}`}
                  >
                    <FiGrid />
                  </div>
                  <span className="font-medium">Beranda</span>
                </Link>
                {/* Menu Courses */}
                <Link
                  to={isParticipant ? '/student/course' : '/courses-dashboard'}
                  className={`${baseClass} ${isActive(isParticipant ? '/student/course' : '/courses-dashboard') ? activeClass : 'hover:bg-white/10 hover:scale-105'} menu-item-2`}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHoveredItem('courses')}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <div
                    className={`w-5 h-5 transition-all duration-200 ${isActive(isParticipant ? '/student/course' : '/courses-dashboard') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'courses' ? 'scale-110' : ''}`}
                  >
                    <FiBook />
                  </div>
                  <span className="font-medium">Kursus</span>
                </Link>

                {/* Menu Transaksi untuk Participant - Mobile */}
                {isParticipant && (
                  <Link
                    to="/transaksi"
                    className={`${baseClass} ${isActive('/transaksi') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setHoveredItem('transaksi')}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div
                      className={`w-5 h-5 transition-all duration-200 ${isActive('/transaksi') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'transaksi' ? 'scale-110' : ''}`}
                    >
                      <FiBarChart2 />
                    </div>
                    <span className="font-medium">Transaksi</span>
                  </Link>
                )}

                {/* Menu Bank untuk Mentor, Participant, dan Admin */}
                {(isMentor || isParticipant || (!isMentor && !isParticipant)) && (
                  <Link
                    to="/bank"
                    className={`${baseClass} ${isActive('/bank') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setHoveredItem('bank')}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div
                      className={`w-5 h-5 transition-all duration-200 ${isActive('/bank') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'bank' ? 'scale-110' : ''}`}
                    >
                      <FiCreditCard />
                    </div>
                    <span className="font-medium">Bank</span>
                  </Link>
                )}

                {/* Student navigation untuk Mentor - Mobile */}
                {isMentor && (
                  <Link
                    to="/student-management"
                    className={`${baseClass} ${isActive('/student-management') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setHoveredItem('student')}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div
                      className={`w-5 h-5 transition-all duration-200 ${isActive('/student-management') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'student' ? 'scale-110' : ''}`}
                    >
                      <FiUsers />
                    </div>
                    <span className="font-medium">Student</span>
                  </Link>
                )}
                {/* Menu Categories & Subcategories untuk Admin */}
                {/* Categories & Subcategories (admin only) */}
                {!isMentor && !isParticipant && (
                  <>
                    <Link
                      to="/categories"
                      className={`${baseClass} ${isActive('/categories') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setHoveredItem('categories')}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <div
                        className={`w-5 h-5 transition-all duration-200 ${isActive('/categories') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'categories' ? 'scale-110' : ''}`}
                      >
                        <FiList />
                      </div>
                      <span className="font-medium">Categories</span>
                    </Link>
                    <Link
                      to="/subcategories"
                      className={`${baseClass} ${isActive('/subcategories') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                      onClick={() => setOpen(false)}
                      onMouseEnter={() => setHoveredItem('subcategories')}
                      onMouseLeave={() => setHoveredItem(null)}
                    >
                      <div
                        className={`w-5 h-5 transition-all duration-200 ${isActive('/subcategories') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'subcategories' ? 'scale-110' : ''}`}
                      >
                        <FiLayers />
                      </div>
                      <span className="font-medium">Subcategories</span>
                    </Link>
                  </>
                )}
                {/* Menu Languages - hanya untuk admin (tidak untuk mentor dan participant) */}
                {!isParticipant && !isMentor && (
                  <Link
                    to="/languages"
                    className={`${baseClass} ${isActive('/languages') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setHoveredItem('languages')}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div
                      className={`w-5 h-5 transition-all duration-200 ${isActive('/languages') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'languages' ? 'scale-110' : ''}`}
                    >
                      <FiGlobe />
                    </div>
                    <span className="font-medium">Languages</span>
                  </Link>
                )}
                {/* Menu lainnya untuk Admin dan Mentor - Sama dengan desktop */}
                {/* Only show the rest if not participant */}
                {!isParticipant && (
                  <>
                    {/* Hide these for mentor */}
                    {!isMentor && (
                      <>
                        <Link
                          to="/user-management"
                          className={`${baseClass} ${isActive('/user-management') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                          onClick={() => setOpen(false)}
                          onMouseEnter={() => setHoveredItem('users')}
                          onMouseLeave={() => setHoveredItem(null)}
                        >
                          <div
                            className={`w-5 h-5 transition-all duration-200 ${isActive('/user-management') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'users' ? 'scale-110' : ''}`}
                          >
                            <FiUsers />
                          </div>
                          <span className="font-medium">Manage Users</span>
                          {mentorsPendingCount > 0 && (
                            <span className="w-4 h-4 bg-red-500 border-2 border-white rounded-full flex items-center justify-center animate-bounce ml-1">
                              <span className="text-[10px] text-white font-bold leading-none">!</span>
                            </span>
                          )}
                        </Link>
                      </>
                    )}

                    {(isMentor || (!isMentor && !isParticipant)) && (
                      <Link
                        to="/resources"
                        className={`${baseClass} ${isActive('/resources') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                        onClick={() => setOpen(false)}
                        onMouseEnter={() => setHoveredItem('resources')}
                        onMouseLeave={() => setHoveredItem(null)}
                      >
                        <div
                          className={`w-5 h-5 transition-all duration-200 ${isActive('/resources') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'resources' ? 'scale-110' : ''}`}
                        >
                          <FiFolder />
                        </div>
                        <span className="font-medium">Resource</span>
                      </Link>
                    )}
                  </>
                )}
                {/* Enrollment hanya untuk mentor */}
                {isMentor && (
                  <Link
                    to="/enrollment-dashboard"
                    className={`${baseClass} ${isActive('/enrollment-dashboard') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                    onClick={() => setOpen(false)}
                    onMouseEnter={() => setHoveredItem('enrollment')}
                    onMouseLeave={() => setHoveredItem(null)}
                  >
                    <div
                      className={`w-5 h-5 transition-all duration-200 ${isActive('/enrollment-dashboard') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'enrollment' ? 'scale-110' : ''}`}
                    >
                      <FiUsers />
                    </div>
                    <span className="font-medium">Pendaftaran</span>
                  </Link>
                )}
                <Link
                  to="/profile"
                  className={`${baseClass} ${isActive('/profile') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHoveredItem('profile')}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <div
                    className={`w-5 h-5 transition-all duration-200 ${isActive('/profile') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'profile' ? 'scale-110' : ''}`}
                  >
                    <FiUser />
                  </div>
                  <span className="font-medium">Profil</span>
                </Link>
                <Link
                  to="/settings"
                  className={`${baseClass} ${isActive('/settings') ? activeClass : 'hover:bg-white/10 hover:scale-105'}`}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setHoveredItem('settings')}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  <div
                    className={`w-5 h-5 transition-all duration-200 ${isActive('/settings') ? 'text-pink-600' : 'text-white'} ${hoveredItem === 'settings' ? 'scale-110' : ''}`}
                  >
                    <FiSettings />
                  </div>
                  <span className="font-medium">Pengaturan</span>
                </Link>
              </nav>
            </div>
          </div>
        </aside>
      </div>
    </>
  )
}

const SidebarResponsive = () => {
  const [open, setOpen] = useState(false)
  const { isCollapsed } = useSidebar()

  return (
    <>
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex">
        <Sidebar isCollapsed={isCollapsed} />
      </aside>
      
      {/* Mobile Sidebar */}
      <div className="md:hidden">
        <SidebarMobile open={open} setOpen={setOpen} />
      </div>
      
      {/* Mobile Hamburger Button */}
      <button
        onClick={() => setOpen(true)}
        className={`hamburger-button fixed top-6 left-6 z-[60] text-gray-700 hover:scale-105 active:scale-95 transition-all duration-200 focus:outline-none ${open ? 'opacity-0 pointer-events-none scale-0' : 'opacity-100 scale-100'}`}
        aria-label="Buka menu"
        title="Buka menu"
      >
        <div className="flex flex-col space-y-1">
          <div className="w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-200"></div>
          <div className="w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-200"></div>
          <div className="w-5 h-0.5 bg-gray-700 rounded-full transition-all duration-200"></div>
        </div>
      </button>
    </>
  )
}

export default SidebarResponsive