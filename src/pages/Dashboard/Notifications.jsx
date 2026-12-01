import React, { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import DashboardHeader from '../../components/DashboardHeader'
import SidebarResponsive from '../../components/Sidebar'
import TabResponsive from '../../components/Tab'
import { useSidebar } from '../../hooks/useSidebar'

// CSS untuk responsivitas
const responsiveStyles = `
  .scrollbar-hide {
    -ms-overflow-style: none;
    scrollbar-width: none;
  }
  .scrollbar-hide::-webkit-scrollbar {
    display: none;
  }
  .line-clamp-2 {
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  }
`
import {
  getAllNotifications,
  markNotificationAsRead,
  deleteNotification,
  clearAllNotifications,
  markAllNotificationsAsRead,
} from '../../utils/api/content/Notification'
import { useAuth } from '../../hook/useAuth'
import { toast } from 'react-toastify'

const Notifications = () => {
  const { isCollapsed } = useSidebar()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')
  const [unreadCount, setUnreadCount] = useState(0)
  const [previousPath, setPreviousPath] = useState(null)
  const [isFromCourseBuilder, setIsFromCourseBuilder] = useState(false)

  // Ambil role dari localStorage
  const userRole = localStorage.getItem('role') || user?.role || 'participant'
  const isAdmin = userRole === 'admin'
  const isMentor = userRole === 'mentor'

  // Fetch notifications
  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      const data = await getAllNotifications()

      // Filter notifications based on user role
      let filteredNotifications = data

      if (isAdmin) {
        // Admin melihat semua notifikasi
        filteredNotifications = data.filter(
          (notification) =>
            notification.type === 'App\\Notifications\\NewMentorRegister' ||
            notification.type === 'App\\Notifications\\NewEnrollment',
        )
      } else if (isMentor) {
        // Mentor hanya melihat notifikasi pembayaran
        filteredNotifications = data.filter(
          (notification) =>
            notification.type === 'App\\Notifications\\NewEnrollment',
        )
      } else {
        // Student/Participant melihat notifikasi enrollment mereka sendiri
        const userId = user?.id || localStorage.getItem('userId')
        filteredNotifications = data.filter(
          (notification) =>
            notification.type === 'App\\Notifications\\NewEnrollment' &&
            notification.notifiable_id === userId,
        )
      }

      setNotifications(filteredNotifications)

      // Hitung unread notifications
      const unread = filteredNotifications.filter(
        (notification) => !notification.read_at,
      ).length
      setUnreadCount(unread)
    } catch (error) {
      // Handle specific error types
      if (error.code === 'ERR_CONNECTION_CLOSED' || error.code === 'ERR_NETWORK') {
        toast.warning('Koneksi terputus. Mencoba memuat ulang...')
        // Retry after 2 seconds
        setTimeout(() => {
          fetchNotifications()
        }, 2000)
      } else {
        toast.error('Gagal memuat notifikasi')
      }
    } finally {
      setLoading(false)
    }
  }, [isAdmin, isMentor, user])

  // Inject CSS untuk responsivitas
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = responsiveStyles
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])

  // Simpan path sebelumnya dan deteksi konteks sidebar saat component mount
  useEffect(() => {
    const referrer = document.referrer
    const currentOrigin = window.location.origin
    
    // Cek apakah referrer dari aplikasi yang sama
    if (referrer && referrer.startsWith(currentOrigin)) {
      const referrerPath = referrer.replace(currentOrigin, '')
      // Simpan path sebelumnya jika bukan halaman notifikasi
      if (referrerPath !== '/notifications') {
        setPreviousPath(referrerPath)
        
        // Deteksi apakah berasal dari Course Builder (halaman plan-course)
        const isFromCourseBuilderPage = referrerPath.startsWith('/plan-course')
        setIsFromCourseBuilder(isFromCourseBuilderPage)
        
        // Simpan konteks sidebar untuk fallback
        if (isFromCourseBuilderPage) {
          localStorage.setItem('lastSidebarContext', 'course-builder')
        } else {
          localStorage.setItem('lastSidebarContext', 'dashboard')
        }
        
      }
    } else {
      // Fallback: cek dari localStorage atau sessionStorage untuk konteks terakhir
      const lastContext = localStorage.getItem('lastSidebarContext')
      if (lastContext === 'course-builder') {
        setIsFromCourseBuilder(true)
      }
    }
  }, [])

  // Function untuk handle close notifikasi
  const handleCloseNotifications = useCallback(() => {
    if (previousPath) {
      // Kembali ke halaman sebelumnya
      navigate(previousPath)
    } else {
      // Fallback ke dashboard berdasarkan role
      if (isAdmin) {
        navigate('/dashboard')
      } else if (isMentor) {
        navigate('/dashboard-mentor')
      } else {
        navigate('/dashboard-student')
      }
    }
  }, [navigate, previousPath, isAdmin, isMentor])

  useEffect(() => {
    fetchNotifications()
  }, [user, isAdmin, isMentor, fetchNotifications])

  // Keyboard shortcut untuk menutup notifikasi (ESC key)
  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        handleCloseNotifications()
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [handleCloseNotifications])

  // Filter notifications berdasarkan tab
  const getFilteredNotifications = () => {
    switch (activeTab) {
      case 'unread':
        return notifications.filter(notification => !notification.read_at)
      case 'mentor':
        return notifications.filter(notification => 
          notification.type === 'App\\Notifications\\NewMentorRegister'
        )
      case 'payment':
        return notifications.filter(notification => 
          notification.type === 'App\\Notifications\\NewEnrollment' && 
          (isAdmin || isMentor)
        )
      case 'enrollment':
        return notifications.filter(notification => 
          notification.type === 'App\\Notifications\\NewEnrollment' && 
          !isAdmin && !isMentor
        )
      default:
        return notifications
    }
  }

  // Mark notification as read
  const handleMarkAsRead = async (notificationId) => {
    try {
      await markNotificationAsRead(notificationId)
      
      setNotifications(prev =>
        prev.map(notification =>
          notification.id === notificationId
            ? { ...notification, read_at: new Date().toISOString() }
            : notification
        )
      )
      
      setUnreadCount(prev => Math.max(0, prev - 1))
      toast.success('Notifikasi ditandai sebagai sudah dibaca')
    } catch {
      toast.error('Gagal menandai notifikasi')
    }
  }

  // Delete notification
  const handleDeleteNotification = async (notificationId) => {
    try {
      await deleteNotification(notificationId)
      
      setNotifications(prev =>
        prev.filter(notification => notification.id !== notificationId)
      )
      
      const deletedNotification = notifications.find(n => n.id === notificationId)
      if (deletedNotification && !deletedNotification.read_at) {
        setUnreadCount(prev => Math.max(0, prev - 1))
      }
      
      toast.success('Notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus notifikasi')
    }
  }

  // Mark all as read
  const handleMarkAllAsRead = async () => {
    try {
      await markAllNotificationsAsRead()
      
      setNotifications(prev =>
        prev.map(notification => ({
          ...notification,
          read_at: notification.read_at || new Date().toISOString(),
        }))
      )
      
      setUnreadCount(0)
      toast.success('Semua notifikasi ditandai sebagai sudah dibaca')
    } catch {
      toast.error('Gagal menandai semua notifikasi')
    }
  }

  // Clear all notifications
  const handleClearAll = async () => {
    try {
      await clearAllNotifications()
      
      setNotifications([])
      setUnreadCount(0)
      toast.success('Semua notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus semua notifikasi')
    }
  }

  // Get notification info
  const getNotificationInfo = (notification) => {
    if (notification.type === 'App\\Notifications\\NewMentorRegister') {
      return {
        title: `Mentor Baru: ${notification.data?.mentor_name || 'Unknown'}`,
        subtitle: 'Mentor baru telah mendaftar dan menunggu persetujuan',
        type: 'mentor',
        color: 'bg-pink-50',
        borderColor: 'border-pink-200',
        textColor: 'text-pink-700',
        bgColor: 'bg-pink-100',
      }
    } else if (notification.type === 'App\\Notifications\\NewEnrollment') {
      if (!isAdmin && !isMentor) {
        const status = notification.data?.status
        const isAccepted = status === 'accepted'
        
        return {
          title: `Status Enrollment: ${notification.data?.course_name || 'Course'}`,
          subtitle: isAccepted 
            ? 'Enrollment Anda telah diterima!' 
            : 'Enrollment Anda masih dalam review',
          type: 'enrollment',
          color: isAccepted ? 'bg-green-50' : 'bg-amber-50',
          borderColor: isAccepted ? 'border-green-200' : 'border-amber-200',
          textColor: isAccepted ? 'text-green-700' : 'text-amber-700',
          bgColor: isAccepted ? 'bg-green-100' : 'bg-amber-100',
        }
      } else {
        return {
          title: `Pembayaran dari ${notification.data?.participant_name || 'Student'}`,
          subtitle: notification.data?.course_name
            ? `Course: ${notification.data.course_name}`
            : 'Student telah melakukan pembayaran',
          type: 'payment',
          color: 'bg-emerald-50',
          borderColor: 'border-emerald-200',
          textColor: 'text-emerald-700',
          bgColor: 'bg-emerald-100',
        }
      }
    }
    
    return {
      title: 'Notifikasi',
      subtitle: notification.data?.message || 'Ada notifikasi baru',
      type: 'default',
      color: 'bg-gray-50',
      borderColor: 'border-gray-200',
      textColor: 'text-gray-700',
      bgColor: 'bg-gray-100',
    }
  }

  // Get tabs based on user role
  const getTabs = () => {
    const tabs = [
      { id: 'all', label: 'Semua', count: notifications.length },
      { id: 'unread', label: 'Belum Dibaca', count: unreadCount }
    ]

    if (isAdmin) {
      tabs.push(
        { id: 'mentor', label: 'Mentor', count: notifications.filter(n => n.type === 'App\\Notifications\\NewMentorRegister').length },
        { id: 'payment', label: 'Pembayaran', count: notifications.filter(n => n.type === 'App\\Notifications\\NewEnrollment').length }
      )
    } else if (isMentor) {
      tabs.push(
        { id: 'payment', label: 'Pembayaran', count: notifications.filter(n => n.type === 'App\\Notifications\\NewEnrollment').length }
      )
    } else {
      tabs.push(
        { id: 'enrollment', label: 'Enrollment', count: notifications.filter(n => n.type === 'App\\Notifications\\NewEnrollment').length }
      )
    }

    return tabs
  }

  const filteredNotifications = getFilteredNotifications()
  const tabs = getTabs()

  return (
    <div className="flex bg-white min-h-screen">
      {isFromCourseBuilder ? <TabResponsive /> : <SidebarResponsive />}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Breadcrumb */}
          {previousPath && (
            <div className="mb-4">
              <nav className="flex items-center space-x-2 text-sm text-gray-500">
                <button
                  onClick={handleCloseNotifications}
                  className="hover:text-gray-700 transition-colors cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                  </svg>
                </button>
                <span className="text-gray-400">/</span>
                <span className="text-gray-600">Notifikasi</span>
              </nav>
            </div>
          )}

          {/* Page Header */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-semibold text-gray-900 mb-1">
                  Notifikasi
                </h1>
                <p className="text-sm text-gray-600">
                  Kelola dan lihat semua notifikasi Anda
                </p>
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-2 sm:space-x-4 lg:space-x-8 overflow-x-auto scrollbar-hide">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`py-2 px-1 border-b-2 font-medium text-xs sm:text-sm transition-colors duration-200 whitespace-nowrap flex-shrink-0 cursor-pointer ${
                      activeTab === tab.id
                        ? 'border-pink-500 text-pink-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="truncate">{tab.label}</span>
                    {tab.count > 0 && (
                      <span className={`ml-1 sm:ml-2 py-0.5 px-1.5 sm:px-2 rounded-md text-xs font-medium ${
                        activeTab === tab.id
                          ? 'bg-pink-100 text-pink-600'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {tab.count}
                      </span>
                    )}
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Action Buttons */}
          {notifications.length > 0 && (
            <div className="mb-6 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3">
              <div className="text-sm text-gray-600">
                {filteredNotifications.length} dari {notifications.length} notifikasi
              </div>
              <div className="flex flex-col sm:flex-row gap-2">
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-pink-600 bg-pink-50 hover:bg-pink-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Tandai Semua Dibaca
                  </button>
                )}
                <button
                  onClick={handleClearAll}
                  className="px-3 sm:px-4 py-2 text-xs sm:text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-md transition-colors whitespace-nowrap cursor-pointer"
                >
                  Hapus Semua
                </button>
              </div>
            </div>
          )}

          {/* Notifications List */}
          <div className="bg-white rounded-r-2xl shadow-sm border border-gray-100">
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12">
                <div className="w-8 h-8 border-2 border-gray-200 border-t-gray-600 rounded-full animate-spin mb-3"></div>
                <p className="text-sm text-gray-500 font-medium">
                  Memuat notifikasi...
                </p>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-12 px-6">
                <div className="w-16 h-16 bg-gray-100 rounded-md flex items-center justify-center mb-4">
                  <svg className="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9.143 17.082a24.248 24.248 0 003.844.148m-3.844-.148a23.856 23.856 0 01-5.455-1.31 8.964 8.964 0 002.3-5.542m3.155 6.852a3 3 0 005.667 1.97m1.965-2.277L21 21m-4.225-4.225a23.81 23.81 0 003.536-1.003A8.967 8.967 0 0118 9.75V9A6 6 0 006.53 6.53m10.245 10.245L6.53 6.53M3 3l3.53 3.53" />
                  </svg>
                </div>
                <h4 className="text-sm font-semibold text-gray-700 mb-1">
                  {activeTab === 'unread' ? 'Tidak ada notifikasi yang belum dibaca' : 'Belum ada notifikasi'}
                </h4>
                <p className="text-xs text-gray-500 text-center leading-relaxed">
                  {activeTab === 'unread' 
                    ? 'Semua notifikasi sudah dibaca' 
                    : 'Notifikasi baru akan muncul di sini'
                  }
                </p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {filteredNotifications.map((notification) => {
                  const notificationInfo = getNotificationInfo(notification)
                  const isUnread = !notification.read_at
                  
                  return (
                    <div
                      key={notification.id}
                      className={`px-3 sm:px-6 py-4 hover:bg-gray-50 transition-all duration-200 ${
                        isUnread ? 'bg-pink-50/50 border-l-4 border-l-pink-500' : ''
                      }`}
                    >
                      <div className="flex gap-2 sm:gap-4">
                        {/* Status Indicator */}
                        <div className="flex-shrink-0">
                          <div className={`w-3 h-3 rounded-md mt-2 ${
                            notificationInfo.type === 'mentor' ? 'bg-pink-500' :
                            notificationInfo.type === 'payment' ? 'bg-emerald-500' :
                            notificationInfo.type === 'enrollment' ? 'bg-amber-500' :
                            'bg-gray-400'
                          }`}></div>
                        </div>
                        
                        {/* Content */}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-1">
                                <h4 className="text-sm font-semibold text-gray-900 leading-tight truncate">
                                  {notificationInfo.title}
                                </h4>
                                {isUnread && (
                                  <div className="w-2 h-2 bg-pink-500 rounded-md flex-shrink-0"></div>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 leading-relaxed mb-2 line-clamp-2">
                                {notificationInfo.subtitle}
                              </p>
                              <p className="text-xs text-gray-400">
                                {new Date(notification.created_at).toLocaleString('id-ID', {
                                  day: 'numeric',
                                  month: 'short',
                                  year: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </p>
                            </div>
                            
                            {/* Actions */}
                            <div className="flex items-center gap-2 flex-shrink-0">
                              {isUnread && (
                                <button
                                  onClick={() => handleMarkAsRead(notification.id)}
                                  className="text-xs text-pink-600 hover:text-pink-700 font-medium px-2 sm:px-3 py-1.5 rounded-md hover:bg-pink-50 transition-all duration-200 whitespace-nowrap cursor-pointer"
                                >
                                  <span className="hidden sm:inline">Tandai Dibaca</span>
                                  <span className="sm:hidden">Dibaca</span>
                                </button>
                              )}
                              <button
                                onClick={() => handleDeleteNotification(notification.id)}
                                className="text-xs text-gray-500 hover:text-red-600 font-medium px-2 sm:px-3 py-1.5 rounded-md hover:bg-red-50 transition-all duration-200 whitespace-nowrap cursor-pointer"
                              >
                                Hapus
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>

          {/* Floating Action Button untuk mobile */}
          <div className="fixed bottom-6 right-6 z-50 md:hidden">
            <button
              onClick={handleCloseNotifications}
              className="w-14 h-14 bg-pink-600 hover:bg-pink-700 text-white rounded-md shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-110 flex items-center justify-center cursor-pointer"
              title="Kembali ke halaman sebelumnya"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </main>
      </div>
    </div>
  )
}

export default Notifications
