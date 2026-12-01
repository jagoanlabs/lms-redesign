import React, { useState, useEffect } from 'react'
import {
  FiBook,
  FiClock,
  FiCheckCircle,
  FiUser,
  FiAlertCircle,
  FiArrowRight,
} from 'react-icons/fi'
import Sidebar from '../../../components/Sidebar'
import DashboardStudentTabs from './DashboardStudentTabs'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { getStudentDashboardProgress } from '../../../utils/api/dashboard'
import { getAllEnrollments } from '../../../utils/api/courses'
import { useNavigate } from 'react-router-dom'
import { getMe } from '../../../utils/api/auth'
import { BASE_URL } from '../../../utils/api/config/baseApi'

const DashboardStudent = ({ hideNavbarFooter }) => {
  const { isCollapsed } = useSidebar()
  const [dashboardData, setDashboardData] = useState(null)
  const [enrollments, setEnrollments] = useState([])
  const [loading, setLoading] = useState(true)
  const [profileData, setProfileData] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const navigate = useNavigate()

  // Handle hideNavbarFooter prop
  React.useEffect(() => {
    if (hideNavbarFooter) {
      const navbar = document.querySelector(
        '.navbar,#navbar,[role="navigation"]',
      )
      const footer = document.querySelector('footer,.footer,#footer')
      if (navbar) navbar.style.display = 'none'
      if (footer) footer.style.display = 'none'
      return () => {
        if (navbar) navbar.style.display = ''
        if (footer) footer.style.display = ''
      }
    }
  }, [hideNavbarFooter])

  // Fetch dashboard student data and enrollments
  useEffect(() => {
    setLoading(true)
    Promise.all([getStudentDashboardProgress(), getAllEnrollments()])
      .then(([dashboardData, enrollmentsData]) => {
        setDashboardData(dashboardData)
        setEnrollments(Array.isArray(enrollmentsData) ? enrollmentsData : [])
      })
      .catch(() => {
        setDashboardData(null)
        setEnrollments([])
      })
      .finally(() => setLoading(false))
  }, [])

  // Fetch user profile data
  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setProfileLoading(true)
        const profile = await getMe()
        // Ambil data dari response sesuai struktur API
        const userData = profile.data || profile
        setProfileData(userData)
      } catch {
        // Error fetching user data
      } finally {
        setProfileLoading(false)
      }
    }

    fetchProfile()
  }, [])




  // Data dari API dashboard dengan fallback calculation
  const courseProgress = dashboardData?.course_progress || []
  const chapterProgress = dashboardData?.chapter_progress || []
  const subChapterProgress = dashboardData?.sub_chapter_progress || []

  // Gunakan data langsung dari API tanpa re-calculation
  const totalEnrolled = dashboardData?.total_enrolled_course || 0
  const averageProgress = dashboardData?.average_progress || 0
  const totalLearningHours = dashboardData?.total_spent_time || 0


  // Helper function untuk format waktu belajar
  const formatLearningHours = (timeData) => {
    if (!timeData) return '0h'

    // Handle jika timeData dalam format string "00:01:40"
    if (typeof timeData === 'string' && timeData.includes(':')) {
      const parts = timeData.split(':')
      if (parts.length === 3) {
        const hours = parseInt(parts[0], 10)
        const minutes = parseInt(parts[1], 10)
        const seconds = parseInt(parts[2], 10)

        if (hours > 0) {
          return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
        } else if (minutes > 0) {
          return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`
        } else {
          return `${seconds}s`
        }
      }
    }

    // Handle jika timeData dalam format seconds (number)
    if (typeof timeData === 'number') {
      const hours = Math.floor(timeData / 3600)
      const minutes = Math.floor((timeData % 3600) / 60)
      const seconds = timeData % 60

      if (hours > 0) {
        return minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`
      } else if (minutes > 0) {
        return seconds > 0 ? `${minutes}m ${seconds}s` : `${minutes}m`
      } else {
        return `${seconds}s`
      }
    }

    return '0h'
  }

  // Format total learning hours
  const formattedLearningHours = formatLearningHours(totalLearningHours)

  // Helper function untuk greeting berdasarkan waktu
  const getTimeBasedGreeting = () => {
    const now = new Date()
    const hour = now.getHours()

    if (hour >= 4 && hour < 11) {
      return {
        emoji: '🌅',
        greeting: 'Selamat Pagi',
      }
    } else if (hour >= 11 && hour < 15) {
      return {
        emoji: '☀️',
        greeting: 'Selamat Siang',
      }
    } else if (hour >= 15 && hour < 18) {
      return {
        emoji: '🌤️',
        greeting: 'Selamat Sore',
      }
    } else {
      return {
        emoji: '🌙',
        greeting: 'Selamat Malam',
      }
    }
  }

  const { greeting: greetingText } = getTimeBasedGreeting()

  // Helper function untuk mengecek kelengkapan profile
  const isProfileComplete = () => {
    if (!profileData) return false

    // Get user role to determine required fields
    const userRole = localStorage.getItem('role') || 'participant'

    let requiredFields = ['name', 'email', 'phone_number', 'address']

    // Add role-specific fields
    if (userRole === 'participant') {
      requiredFields.push('organization', 'occupation')
    } else if (userRole === 'mentor') {
      requiredFields.push('affiliate') // Menggunakan affiliate sebagai pengganti organization
    }
    // Admin doesn't need organization or occupation

    const result = requiredFields.every((field) => {
      const value = profileData[field]
      const isValid =
        value && value.trim() !== '' && value !== null && value !== undefined
      return isValid
    })
    return result
  }

  // Helper function untuk menghitung persentase kelengkapan profile
  const getProfileCompletionPercentage = () => {
    if (!profileData) return 0

    // Get user role to determine required fields
    const userRole = localStorage.getItem('role') || 'participant'

    let requiredFields = ['name', 'email', 'phone_number', 'address']

    // Add role-specific fields
    if (userRole === 'participant') {
      requiredFields.push('organization', 'occupation')
    } else if (userRole === 'mentor') {
      requiredFields.push('affiliate') // Menggunakan affiliate sebagai pengganti organization
    }
    // Admin doesn't need organization or occupation

    const completedFields = requiredFields.filter((field) => {
      const value = profileData[field]
      return (
        value && value.trim() !== '' && value !== null && value !== undefined
      )
    }).length

    return Math.round((completedFields / requiredFields.length) * 100)
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-pink-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="w-full">
              {/* Header Skeleton */}
              <div className="animate-pulse mb-6 lg:mb-8">
                <div className="h-8 bg-gray-200 rounded w-1/3 mb-3"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2"></div>
              </div>

              {/* Profile Alert Skeleton */}
              <div className="mb-6 bg-white rounded-md p-4 sm:p-6 shadow-sm animate-pulse">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-md"></div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <div className="h-5 bg-gray-200 rounded w-1/3"></div>
                      <div className="h-6 bg-gray-200 rounded w-20"></div>
                    </div>
                    <div className="h-4 bg-gray-200 rounded w-full mb-4"></div>
                    <div className="h-10 bg-gray-200 rounded w-40"></div>
                  </div>
                </div>
              </div>

              {/* Stats Cards Skeleton - Mobile First Design */}
              <div className="mb-6 sm:mb-8">
                {/* Mobile Skeleton */}
                <div className="block sm:hidden">
                  <div className="bg-white rounded-md p-4 border border-gray-200 animate-pulse">
                    {/* Mobile Stats Cards Skeleton */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="bg-gray-50 rounded-md p-3 text-center">
                        <div className="h-6 w-8 bg-gray-300 rounded mx-auto mb-2"></div>
                        <div className="h-3 w-16 bg-gray-200 rounded mx-auto"></div>
                      </div>
                      <div className="bg-gray-50 rounded-md p-3 text-center">
                        <div className="h-6 w-8 bg-gray-300 rounded mx-auto mb-2"></div>
                        <div className="h-3 w-16 bg-gray-200 rounded mx-auto"></div>
                      </div>
                    </div>
                    
                    {/* Full width card skeleton */}
                    <div className="bg-gray-50 rounded-md p-3 text-center mb-4">
                      <div className="h-6 w-12 bg-gray-300 rounded mx-auto mb-2"></div>
                      <div className="h-3 w-20 bg-gray-200 rounded mx-auto"></div>
                    </div>
                    
                    {/* Greeting skeleton */}
                    <div className="pt-4 border-t border-gray-200">
                      <div className="h-5 w-48 bg-gray-300 rounded mb-2"></div>
                      <div className="h-3 w-32 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                </div>

                {/* Desktop Skeleton */}
                <div className="hidden sm:block">
                  <div className="bg-white rounded-md p-6 shadow-sm border border-gray-100 animate-pulse">
                    {/* Header Skeleton - Desktop */}
                    <div className="mb-6">
                      <div className="h-6 w-48 bg-gray-300 rounded mb-2"></div>
                      <div className="h-4 w-32 bg-gray-200 rounded"></div>
                    </div>

                    {/* Stats Cards Skeleton - Desktop */}
                    <div className="grid grid-cols-3 gap-4">
                      {[...Array(3)].map((_, i) => (
                        <div key={i} className="bg-gray-50 rounded-md p-6 border border-gray-200">
                          <div className="text-center">
                            <div className="h-8 w-16 bg-gray-300 rounded mx-auto mb-2"></div>
                            <div className="h-4 w-24 bg-gray-200 rounded mx-auto"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Tabs Skeleton */}
              <div className="bg-white rounded-lg shadow-lg border border-gray-100 p-0 mb-0 animate-pulse">
                <div className="flex gap-1 border-b px-6 pt-4">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="h-10 bg-gray-200 rounded-t-lg w-24"
                    ></div>
                  ))}
                </div>
                <div className="px-6 pb-6 pt-2">
                  <div className="h-64 bg-gray-200 rounded-md"></div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-gray-50 to-pink-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {/* Profile Completion Alert - Simple */}
            {!profileLoading && !isProfileComplete() && (
              <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-md p-4">
                <div className="flex items-start gap-3">
                  <FiAlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="text-sm font-semibold text-gray-900">
                        Lengkapi Data Profile
                      </h3>
                      <span className="text-xs font-medium text-yellow-700 bg-yellow-100 px-2 py-1 rounded-md">
                        {getProfileCompletionPercentage()}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">
                      Lengkapi data profile untuk pengalaman belajar yang lebih baik.
                    </p>
                    <button
                      onClick={() => navigate('/profile')}
                      className="inline-flex items-center gap-2 bg-yellow-600 hover:bg-yellow-700 text-white px-4 py-2 rounded-md text-sm font-medium transition-colors cursor-pointer"
                    >
                      <FiUser className="w-4 h-4" />
                      Lengkapi Profile
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Header Section with Stats Cards - Mobile First Design */}
            <div className="mb-6 sm:mb-8">
              {/* Mobile Header - Layout seperti gambar kedua */}
              <div className="block sm:hidden">
                <div className="bg-white rounded-md p-4 border border-gray-200">
                  {/* Stats Cards - Mobile Layout seperti gambar kedua */}
                  <div className="grid grid-cols-2 gap-3 mb-4">
                    {/* Kursus Diikuti */}
                    <div className="bg-gray-50 rounded-md p-3 text-center">
                      <div className="text-xl font-bold text-gray-900">
                        {totalEnrolled}
                      </div>
                      <div className="text-xs text-gray-600">
                        Kursus Diikuti
                      </div>
                    </div>

                    {/* Rata-rata Progres */}
                    <div className="bg-gray-50 rounded-md p-3 text-center">
                      <div className="text-xl font-bold text-gray-900">
                        {averageProgress}%
                      </div>
                      <div className="text-xs text-gray-600">
                        Rata-rata Progres
                      </div>
                    </div>
                  </div>

                  {/* Total Belajar - Full width card */}
                  <div className="bg-gray-50 rounded-md p-3 text-center">
                    <div className="text-xl font-bold text-gray-900">
                      {formattedLearningHours}
                    </div>
                    <div className="text-xs text-gray-600">
                      Total Belajar
                    </div>
                  </div>

                  {/* Greeting - Mobile */}
                  <div className="mt-4 pt-4 border-t border-gray-200">
                    <h1 className="text-lg font-semibold text-gray-900">
                      {greetingText}, {profileData?.name || 'User'}!
                    </h1>
                    <p className="text-xs text-gray-600">
                      Dashboard Pembelajaran
                    </p>
                  </div>
                </div>
              </div>

              {/* Desktop Header - Layout original */}
              <div className="hidden sm:block">
                <div className="bg-white rounded-md p-6 shadow-sm border border-gray-100">
                  {/* Header - Desktop */}
                  <div className="mb-6">
                    <h1 className="text-xl font-semibold text-gray-900">
                      {greetingText}, {profileData?.name || 'User'}!
                    </h1>
                    <p className="text-sm text-gray-600">
                      Dashboard Pembelajaran
                    </p>
                  </div>

                  {/* Student Stats Cards - Desktop */}
                  <div className="grid grid-cols-3 gap-4">
                    {/* Kursus Diikuti */}
                    <div className="bg-gray-50 rounded-md p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {totalEnrolled}
                        </div>
                        <div className="text-sm text-gray-600">
                          Kursus Diikuti
                        </div>
                      </div>
                    </div>

                    {/* Rata-rata Progres */}
                    <div className="bg-gray-50 rounded-md p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {averageProgress}%
                        </div>
                        <div className="text-sm text-gray-600">
                          Rata-rata Progres
                        </div>
                      </div>
                    </div>

                    {/* Total Belajar */}
                    <div className="bg-gray-50 rounded-md p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">
                          {formattedLearningHours}
                        </div>
                        <div className="text-sm text-gray-600">
                          Total Belajar
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Dashboard Tabs (Course Progress, etc.) */}
            <DashboardStudentTabs
              courseProgress={courseProgress}
              chapterProgress={chapterProgress}
              subChapterProgress={subChapterProgress}
              enrollments={enrollments}
            />
          </div>
        </main>
      </div>
    </div>
  )
}

export default DashboardStudent
