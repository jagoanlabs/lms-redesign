import React from 'react'
import {
  FiChevronDown,
  FiBell,
  FiHome,
  FiLogOut,
  FiUser,
  FiSettings,
  FiMenu,
} from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hook/useAuth'
import { toast } from 'react-toastify'
import {
  getAllNotifications,
} from '../utils/api/content/Notification'
import { useSidebar } from '../hooks/useSidebar'

import { getMe } from '../utils/api/auth'
import { BASE_URL } from '../utils/api/config/baseApi'
import { resolveProfileImage, getProfileImageUrl } from '../utils/profileImageHelper'

const DashboardHeader = () => {
  const [dropdownOpen, setDropdownOpen] = React.useState(false)
  const [isScrolled, setIsScrolled] = React.useState(false)
  const dropdownRef = React.useRef(null)
  const navigate = useNavigate()
  const { user } = useAuth()
  
  // Ambil state sidebar
  const { isCollapsed, toggleCollapse } = useSidebar()

  // Cleanup effect untuk mencegah memory leak
  React.useEffect(() => {
    return () => {
      // Cleanup semua state dan interval saat component unmount
      setUnreadCount(0)
    }
  }, [])

  // User data loaded from auth context

  // Handle scroll effect
  React.useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY
      setIsScrolled(scrollTop > 10)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Inject CSS untuk responsive header
  React.useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      /* Header selalu terlihat di semua ukuran layar */
      header {
        display: flex !important;
        transition: all 0.3s ease;
      }
    `
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  // Hapus logika menyembunyikan header di mobile; overlay sidebar sudah menutup header dengan aman

  // State untuk nama dan role yang bisa diupdate secara real-time
  const [userName, setUserName] = React.useState(
    localStorage.getItem('name') || user?.name || 'User'
  )
  const [userRoleFromStorage, setUserRoleFromStorage] = React.useState(
    localStorage.getItem('role') || user?.role || 'participant'
  )
  
  // Inisial untuk avatar
  const userInitials = userName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  // Foto profil (URL)
  const [profilePic, setProfilePic] = React.useState('')

  // Tentukan role user dari localStorage (prioritas utama) atau dari user object
  // localStorage diutamakan karena data sudah tersimpan saat login dan lebih cepat diakses
  const userRole = userRoleFromStorage
  const isAdmin = userRole === 'admin'
  const isMentor = userRole === 'mentor'

  // State untuk notifikasi
  const [unreadCount, setUnreadCount] = React.useState(0)
  const [hasFetched, setHasFetched] = React.useState(false) // Tambahkan state untuk track fetch

  // Fetch notifications function - hanya fetch sekali
  const fetchNotifications = React.useCallback(async (forceRefresh = false) => {
    // Hanya fetch jika user sudah login dan belum pernah fetch (atau force refresh)
    if (!user || (hasFetched && !forceRefresh)) {
      return
    }

    try {
      const data = await getAllNotifications()

      // Filter notifications based on user role
      let filteredNotifications = data

      if (isAdmin) {
        // Admin melihat semua notifikasi (NewMentorRegister + NewEnrollment)
        filteredNotifications = data.filter(
          (notification) =>
            notification.type === 'App\\Notifications\\NewMentorRegister' ||
            notification.type === 'App\\Notifications\\NewEnrollment',
        )
        // Admin notifications loaded
      } else if (isMentor) {
        // Mentor hanya melihat notifikasi pembayaran (NewEnrollment)
        filteredNotifications = data.filter(
          (notification) =>
            notification.type === 'App\\Notifications\\NewEnrollment',
        )
        // Mentor notifications loaded
      } else {
        // Student/Participant melihat notifikasi enrollment mereka sendiri
        // Filter berdasarkan notifiable_id yang sama dengan user ID
        const userId = user?.id || localStorage.getItem('userId')
        filteredNotifications = data.filter(
          (notification) =>
            notification.type === 'App\\Notifications\\NewEnrollment' &&
            notification.notifiable_id === userId,
        )
        // Student notifications loaded
      }

      // Hitung unread notifications
      const unread = filteredNotifications.filter(
        (notification) => !notification.read_at,
      ).length
      setUnreadCount(unread)

      // Mark as fetched
      setHasFetched(true)

      // Notifications loaded successfully
    } catch (error) {
      // Error fetching notifications
      
      // Handle specific error types
      if (error.code === 'ERR_CONNECTION_CLOSED' || error.code === 'ERR_NETWORK') {
        // Don't show error for connection issues during auto-refresh
        // Connection issues will be handled by retry mechanism
      } else {
        // Set unread count to 0 on error
        setUnreadCount(0)
        
        // Don't show error toast for auto-refresh, only for manual fetch
        if (!hasFetched) {
          toast.error('Gagal memuat notifikasi')
        }
      }
    } finally {
      // Notification loading completed
    }
  }, [user, isAdmin, isMentor, hasFetched]) // HAPUS notificationLoading dari dependency

  // Hapus debouncedFetch yang tidak digunakan

  // Ambil foto profil menggunakan utility function
  React.useEffect(() => {
    getProfileImageUrl(getMe)
      .then((url) => {
        if (url) {
          setProfilePic(url)
        }
      })
      .catch(() => {
        // Handle error silently
      })
  }, [])

  // Fetch notifications on mount and auto-refresh every 30 seconds
  React.useEffect(() => {
    // Hanya setup jika user sudah login
    if (!user) {
      return
    }

    // Setting up notification listeners
    
    // Fetch notifications sekali saja saat mount
    fetchNotifications()

    // Auto-refresh notifications every 30 seconds
    const interval = setInterval(() => {
      // Hanya fetch jika user masih login dan sudah pernah fetch sebelumnya
      if (user && hasFetched) {
        fetchNotifications(true) // Force refresh
      }
    }, 30000) // 30 seconds

    // Listen for payment received events
    const handlePaymentReceived = () => {
      // Hanya tambahkan notifikasi jika sesuai dengan role user
      if (isAdmin || isMentor) {
        setUnreadCount((prev) => prev + 1)
        // Payment received notification added
      }

      // Refresh from API after a short delay
      setTimeout(() => {
        if (user && hasFetched) {
          fetchNotifications(true) // Force refresh
        }
      }, 1000)
    }

    // Listen for payment verified events
    const handlePaymentVerified = () => {
      // Payment verified, refreshing notifications
      if (user && hasFetched) {
        fetchNotifications(true) // Force refresh
      }
    }

    // Listen for mentor registration events (hanya untuk admin)
    const handleMentorRegistered = () => {
      if (isAdmin) {
        setUnreadCount((prev) => prev + 1)
        // Mentor registration notification added
      }
    }

    // Listen for enrollment status updates (untuk student)
    const handleEnrollmentStatusUpdate = () => {
      if (!isAdmin && !isMentor) {
        // Hanya untuk student/participant
        setUnreadCount((prev) => prev + 1)
        // Enrollment status notification added
      }
    }

    // Listen for profile updates
    const handleProfileUpdate = (event) => {
      const { name, role, profile } = event.detail
      
      // Update nama di navbar
      if (name) {
        setUserName(name)
        // Update localStorage juga untuk konsistensi
        localStorage.setItem('name', name)
      }
      
      // Update role di navbar
      if (role) {
        setUserRoleFromStorage(role)
        // Update localStorage juga untuk konsistensi
        localStorage.setItem('role', role)
      }
      
      // Update profile picture di navbar
      if (profile) {
        // Gunakan utility function untuk konsistensi
        const picUrl = resolveProfileImage({ profile })
        
        if (picUrl && picUrl.length > 0) {
          setProfilePic(picUrl)
        } else {
          // Clear profile pic if no valid URL
          setProfilePic('')
        }
      } else {
        // Clear profile pic if no profile data
        setProfilePic('')
      }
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
  }, [user, fetchNotifications, isAdmin, isMentor, hasFetched]) // Include hasFetched in dependencies

  // Close dropdown on outside click
  React.useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setDropdownOpen(false)
      }
    }
    if (dropdownOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    } else {
      document.removeEventListener('mousedown', handleClickOutside)
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [dropdownOpen])



  // Get dropdown title based on role (currently unused but kept for future use)
  // const getDropdownTitle = () => {
  //   if (isAdmin) {
  //     return '👑 Semua Notifikasi'
  //   } else if (isMentor) {
  //     return '💰 Notifikasi Pembayaran'
  //   } else {
  //     return '👨‍🎓 Status Enrollment'
  //   }
  // }

  // Handle logout with better UX
  const handleLogout = () => {
    // Clear localStorage dan sessionStorage
    localStorage.clear()
    sessionStorage.clear()

    // Close dropdown
    setDropdownOpen(false)

    // Navigate to login
    navigate('/login')

    // Show success message
    toast.success('Logout berhasil')
  }

  return (
         <header 
       className={`sticky top-0 z-20 flex items-center justify-between px-3 sm:px-4 py-2 transition-all duration-300 ${
         isScrolled 
           ? 'bg-[#F9FAFB] shadow-sm border-b border-gray-200' 
           : 'bg-[#F9FAFB]/90 backdrop-blur-sm'
       }`}
     >
      {/* Bottom border yang tidak full width - hanya saat tidak scroll */}
      {!isScrolled && (
        <div className="absolute bottom-0 left-6 right-6 h-0.5 bg-gray-200"></div>
      )}
      
      {/* Left Side: Toggle Sidebar Button - Desktop Only */}
      <div className="hidden md:flex items-center">
        <button
          onClick={toggleCollapse}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200 group cursor-pointer"
          title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        >
          {isCollapsed ? (
            // Ikon saat collapsed: hamburger + chevron kanan
            <div className="flex items-center gap-1">
              <div className="flex flex-col space-y-0.5">
                <div className="w-3 h-0.5 bg-gray-600 group-hover:bg-pink-600 transition-colors duration-200"></div>
                <div className="w-3 h-0.5 bg-gray-600 group-hover:bg-pink-600 transition-colors duration-200"></div>
                <div className="w-3 h-0.5 bg-gray-600 group-hover:bg-pink-600 transition-colors duration-200"></div>
              </div>
              <svg className="w-3 h-3 text-gray-600 group-hover:text-pink-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          ) : (
            // Ikon saat expanded: hamburger + chevron kiri
            <div className="flex items-center gap-1">
              <div className="flex flex-col space-y-0.5">
                <div className="w-3 h-0.5 bg-gray-600 group-hover:bg-pink-600 transition-colors duration-200"></div>
                <div className="w-3 h-0.5 bg-gray-600 group-hover:bg-pink-600 transition-colors duration-200"></div>
                <div className="w-3 h-0.5 bg-gray-600 group-hover:bg-pink-600 transition-colors duration-200"></div>
              </div>
              <svg className="w-3 h-3 text-gray-600 group-hover:text-pink-600 transition-colors duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
              </svg>
            </div>
          )}
        </button>
      </div>

      {/* Center: Empty space for balance */}
      <div className="flex-1"></div>

      {/* Right Side: Notification & User */}
      <div className="flex items-center gap-2 sm:gap-4">
          {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => {
              // Navigate to notifications page
              window.location.href = '/notifications'
            }}
            className="relative p-2 hover:bg-gray-50/80 rounded-xl transition-all duration-300 group/bell hover:scale-105 cursor-pointer"
            title={
              isAdmin ? 'Semua Notifikasi' : 'Notifikasi Pembayaran Course'
            }
          >
            <FiBell className="w-4 h-4 sm:w-4 sm:h-4 text-gray-600 group-hover/bell:text-pink-600 group-hover/bell:scale-110 transition-all duration-300" />
            {unreadCount > 0 && (
              <span className="absolute w-4 h-4 bg-red-500 border-2 border-white rounded-full -top-1 -right-1 flex items-center justify-center animate-bounce">
                <span className="text-[8px] text-white font-bold tracking-tight">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              </span>
            )}
          </button>

        </div>

        {/* Separator Line */}
        <div className="w-px h-5 sm:h-6 bg-gray-300"></div>

        {/* User Profile */}
        <div
          className="relative flex items-center gap-2 sm:gap-3 cursor-pointer group"
          ref={dropdownRef}
        >
          <div className="flex items-center gap-1.5 sm:gap-2.5 p-1 sm:p-1.5 rounded-xl hover:bg-gray-50/80 transition-all duration-300 group/profile">
            <div className="relative group/avatar">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full overflow-hidden bg-pink-500 flex items-center justify-center text-white font-semibold text-xs transition-all duration-300 group-hover/avatar:scale-105">
                {profilePic ? (
                  <img
                    src={profilePic}
                    alt="Profile"
                    className="w-full h-full object-cover"
                    onError={() => setProfilePic('')}
                  />
                ) : (
                  <span className="tracking-tight">{userInitials}</span>
                )}
              </div>
            </div>
            <div className="hidden sm:block text-right">
              <div className="flex flex-col items-end gap-0.5">
                <p className="text-xs font-semibold text-gray-800 leading-tight group-hover/profile:text-gray-900 transition-colors">
                  {userName}
                </p>
                <span
                  className={`text-[7px] px-1.5 py-0.5 rounded-full font-semibold tracking-wide uppercase border transition-all duration-200 ${
                    isAdmin
                      ? 'bg-purple-50 text-purple-700 border-purple-200'
                      : isMentor
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-green-50 text-green-700 border-green-200'
                  }`}
                >
                  {isAdmin ? 'Admin' : isMentor ? 'Mentor' : 'Student'}
                </span>
              </div>
            </div>
            <FiChevronDown
              className={`w-3 h-3 sm:w-3.5 sm:h-3.5 text-gray-500 group-hover:text-pink-600 group-hover:scale-110 transition-all duration-300 ${dropdownOpen ? 'rotate-180 text-pink-600' : ''}`}
              onClick={() => setDropdownOpen((open) => !open)}
              style={{ cursor: 'pointer' }}
            />
          </div>

          {/* Dropdown menu */}
          {dropdownOpen && (
            <div className="absolute right-0 z-50 w-44 top-full mt-3 bg-white border border-gray-200 shadow-xl rounded-xl animate-fade-in overflow-hidden">
              <div className="p-1.5">
                <button
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  onClick={() => {
                    setDropdownOpen(false)
                    navigate('/')
                  }}
                >
                  <FiHome className="w-4 h-4 text-gray-500" />
                  <span className="font-medium">Beranda</span>
                </button>
                <button
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  onClick={() => {
                    setDropdownOpen(false)
                    navigate('/profile')
                  }}
                >
                  <FiUser className="w-4 h-4 text-gray-500" />
                  <span className="font-medium">Profile</span>
                </button>
                <button
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left text-gray-700 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer"
                  onClick={() => {
                    setDropdownOpen(false)
                    navigate('/settings')
                  }}
                >
                  <FiSettings className="w-4 h-4 text-gray-500" />
                  <span className="font-medium">Settings</span>
                </button>
                <div className="border-t border-gray-100 my-1"></div>
                <button
                  className="w-full flex items-center space-x-2 px-3 py-2 text-left text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                  onClick={handleLogout}
                >
                  <FiLogOut className="w-4 h-4" />
                  <span className="font-medium">Logout</span>
                </button>
              </div>
            </div>
          )}
        </div>

      </div>
    </header>
  )
}

export default DashboardHeader
