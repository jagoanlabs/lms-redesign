import React from 'react'
import {
  FiClipboard,
  FiPieChart,
  FiBook,
  FiUsers,
  FiDollarSign,
  FiTrendingUp,
  FiLoader,
  FiAlertCircle,
  FiUser,
  FiCreditCard,
} from 'react-icons/fi'
import SidebarResponsive from '../../../components/Sidebar'
import { useSidebar } from '../../../hooks/useSidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import QuickActionCard from '../../../components/QuickActionCard'
import { useMentorCompleteness } from '../../../hooks/useMentorCompleteness'
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Legend,
} from 'recharts'
import { Link } from 'react-router-dom'
import { DashboardMentorApi } from '../../../utils/api/dashboard/DashboardMentor'

export default function DashboardMentor({ hideNavbarFooter }) {
  // State untuk data dashboard
  const [dashboardData, setDashboardData] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)
  const [selectedYear, setSelectedYear] = React.useState('2025')
  
  // Ambil state sidebar
  const { isCollapsed } = useSidebar()
  
  // Hook untuk mengecek kelengkapan data mentor
  const {
    loading: notificationsLoading,
    error: notificationsError,
    profileCompletion,
    hasBankAccount
  } = useMentorCompleteness()



  // Fallback data jika API gagal
  const fallbackData = React.useMemo(() => ({
    total_participants: 3,
    total_courses: 12,
    average_rating: 4.06,
    pending_enrollments: 0,
    participant_growth: [
      { month: 'January', year: 2025, value: 2 },
      { month: 'February', year: 2025, value: 3 },
      { month: 'March', year: 2025, value: 1 },
      { month: 'April', year: 2025, value: 4 },
      { month: 'May', year: 2025, value: 2 },
      { month: 'June', year: 2025, value: 5 },
      { month: 'July', year: 2025, value: 3 },
      { month: 'August', year: 2025, value: 2 },
      { month: 'September', year: 2025, value: 4 },
      { month: 'October', year: 2025, value: 1 },
      { month: 'November', year: 2025, value: 3 },
      { month: 'December', year: 2025, value: 2 },
    ],
  }), [])

  // Fetch data dashboard
  const fetchDashboardData = React.useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await DashboardMentorApi.getDashboardData()
      
      // Pastikan kita menggunakan struktur data yang benar
      const data = response.data?.data || response.data || fallbackData
      setDashboardData(data)
    } catch {

      // Jangan redirect ke login, tetap di dashboard dengan fallback data
      setError('Gagal memuat data dashboard, menampilkan data default')
      setDashboardData(fallbackData)
    } finally {
      setLoading(false)
    }
  }, [fallbackData])

  // Fetch data saat komponen mount
  React.useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

 

  // Data untuk summary cards mentor
  // const summary = [
  //   {
  //     title: 'Kursus Saya',
  //     value: dashboardData?.total_courses || 0,
  //     icon: <FiBook className="w-7 h-7" />,
  //     color: 'bg-pink-100 text-pink-600',
  //     href: '/my-courses',
  //     isLink: true,
  //   },
  //   {
  //     title: 'Total Peserta',
  //     value: dashboardData?.total_participants || 0,
  //     icon: <FiUsers className="w-7 h-7" />,
  //     color: 'bg-blue-100 text-blue-600',
  //     href: '/my-students',
  //     isLink: true,
  //   },
  // ]
  


  // Data untuk statistik cards mentor
  // const stats = [
  //   {
  //     title: 'Rating Rata-rata',
  //     value: dashboardData?.average_rating || '0.0',
  //     icon: <FiTrendingUp className="w-5 h-5" />,
  //     color: 'bg-yellow-100 text-yellow-600',
  //   },
  //   {
  //     title: 'Pending Enrollments',
  //     value: dashboardData?.pending_enrollments || 0,
  //     icon: <FiClipboard className="w-5 h-5" />,
  //     color: 'bg-orange-100 text-orange-600',
  //   },
  // ]

  // Filter data berdasarkan tahun yang dipilih
  const getFilteredData = (data, year) => {
    const months = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    if (!data || data.length === 0) {
      return months.map((month) => ({ month, participants: 0 }));
    }

    const yearData = data.filter((item) => item.year === parseInt(year));
    
    // Buat map untuk lookup data per bulan
    const monthMap = {};
    yearData.forEach((item) => {
      monthMap[item.month] = item.value;
    });
    
    // Gabungkan semua bulan, isi 0 jika tidak ada data
    return months.map((month) => ({
      month,
      participants: monthMap[month] || 0,
    }));
  }

  // Data untuk chart - menggunakan data yang difilter berdasarkan tahun
  const chartData = React.useMemo(() => {
    const filteredData = getFilteredData(dashboardData?.participant_growth, selectedYear)
    
    // Konversi nama bulan ke format singkat
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Ags', 'Sep', 'Okt', 'Nov', 'Des']
    
    return filteredData.map((item, index) => ({
      month: monthNames[index],
      participants: item.participants
    }))
  }, [dashboardData, selectedYear])

  // Options untuk filter tahun
  const yearOptions = React.useMemo(() => {
    if (
      !dashboardData?.participant_growth ||
      dashboardData.participant_growth.length === 0
    ) {
      return ['2025']
    }

    const years = [
      ...new Set(
        dashboardData.participant_growth.map((item) => item.year.toString()),
      ),
    ]
    return years.sort()
  }, [dashboardData])

  // Effect untuk hide navbar/footer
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

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <SidebarResponsive />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-4 sm:p-6 lg:p-8">
            {/* Header Skeleton */}
            <div className="animate-pulse mb-6 lg:mb-8">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>

            {/* All Cards Skeleton - Responsive grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 sm:mb-8 w-full">
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  className="bg-white rounded-md shadow-md border border-gray-100 p-4 sm:p-6 animate-pulse"
                >
                  <div className="text-center">
                    <div className="h-6 sm:h-8 w-12 sm:w-16 bg-gray-200 rounded mx-auto mb-2"></div>
                    <div className="h-3 sm:h-4 w-16 sm:w-24 bg-gray-200 rounded mx-auto"></div>
                  </div>
                </div>
              ))}
            </div>

            {/* Grafik Skeleton */}
            <div className="flex flex-col gap-6 sm:gap-8 mb-8 sm:mb-10 w-full">
              {/* Participant Growth Bar Chart Skeleton */}
              <div className="bg-white rounded-md shadow p-4 sm:p-6 w-full animate-pulse">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                  <div className="h-5 sm:h-6 w-40 sm:w-48 bg-gray-200 rounded"></div>
                  <div className="h-8 sm:h-10 w-24 sm:w-32 bg-gray-200 rounded-md"></div>
                </div>
                <div className="h-48 sm:h-64 bg-gray-200 rounded-md"></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  // Error state
  if (error && !dashboardData) {
    return (
      <div className="flex h-screen bg-gray-50">
        <SidebarResponsive />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="flex items-center justify-center h-48 sm:h-64">
              <div className="text-center">
                <FiAlertCircle className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-4 text-red-500" />
                <p className="text-red-600 mb-2 text-sm sm:text-base">Gagal memuat data dashboard</p>
                <button
                  onClick={fetchDashboardData}
                  className="px-3 sm:px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 cursor-pointer text-sm sm:text-base"
                >
                  Coba Lagi
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <SidebarResponsive />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="p-4 sm:p-6 lg:p-8">
          {error && (
            <div className="mb-4 p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-yellow-800 text-sm sm:text-base">{error}</p>
            </div>
          )}

          {/* Quick Action Cards */}
          {!notificationsLoading && (
            <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
              {/* Profile Completion Card - Hanya tampilkan jika benar-benar belum lengkap */}
              {profileCompletion && profileCompletion.completionPercentage < 100 && (
                <QuickActionCard
                  title="Profile Belum Lengkap"
                  description={`Profile Anda baru ${profileCompletion.completionPercentage}% lengkap. Lengkapi data profile untuk meningkatkan kredibilitas sebagai mentor.`}
                  icon={FiUser}
                  actionText="Lengkapi Profile"
                  actionLink="/profile"
                  type="warning"
                />
              )}

              {/* Bank Account Card */}
              {!hasBankAccount && (
                <QuickActionCard
                  title="Belum Ada Akun Bank"
                  description="Tambahkan akun bank untuk menerima pembayaran dari peserta kursus Anda."
                  icon={FiCreditCard}
                  actionText="Tambah Akun Bank"
                  actionLink="/bank"
                  type="info"
                />
              )}
            </div>
          )}


          {/* Error notifikasi jika ada */}
          {notificationsError && (
            <div className="mb-4 p-3 sm:p-4 bg-red-50 border border-red-200 rounded-md">
              <p className="text-red-800 text-xs sm:text-sm">
                ⚠️ {notificationsError}
              </p>
            </div>
          )}

          {/* Header Section with Stats Cards - Combined Design */}
          <div className="mb-6 sm:mb-8">
            <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
              {/* Header */}
              <div className="mb-4 sm:mb-6">
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Dashboard Mentor
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Selamat datang kembali! Berikut adalah ringkasan aktivitas mengajar dan performa Anda.
                </p>
              </div>

              {/* Stats Cards - Responsive Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                {/* Kursus Saya */}
                <Link to="/courses-dashboard" className="group">
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 group-hover:border-pink-300 group-hover:shadow-sm transition-all text-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-300 h-full">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.total_courses || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">Kursus Saya</div>
                      <div className="mt-1 text-xs text-pink-600 font-medium hidden sm:block">Kelola Kursus</div>
                    </div>
                  </div>
                </Link>

                {/* Total Peserta */}
                <Link to="/student-management" className="group">
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 group-hover:border-pink-300 group-hover:shadow-sm transition-all text-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-300 h-full">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.total_participants || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">Total Peserta</div>
                      <div className="mt-1 text-xs text-pink-600 font-medium hidden sm:block">Lihat Semua Peserta</div>
                    </div>
                  </div>
                </Link>

                {/* Rating Rata-rata (non-clickable) */}
                <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center h-full">
                  <div>
                    <div className="text-xl sm:text-2xl font-bold text-gray-900">
                      {dashboardData?.average_rating || '0.0'}
                    </div>
                    <div className="text-xs sm:text-sm text-gray-600">
                      Rating Rata-rata
                    </div>
                  </div>
                </div>

                {/* Pending Enrollments */}
                <Link to="/enrollment-dashboard" className="group">
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 group-hover:border-pink-300 group-hover:shadow-sm transition-all text-center cursor-pointer focus:outline-none focus:ring-2 focus:ring-pink-300 h-full">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.pending_enrollments || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">Pending Enrollments</div>
                      <div className="mt-1 text-xs text-pink-600 font-medium hidden sm:block">Verifikasi Pendaftaran</div>
                    </div>
                  </div>
                </Link>
              </div>
            </div>
          </div>

          {/* Grafik */}
          <div className="flex flex-col gap-6 sm:gap-8 mb-8 sm:mb-10 w-full">
            {/* Participant Growth Bar Chart */}
            <div className="bg-white rounded-md shadow p-4 sm:p-6 w-full">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 gap-3">
                <div className="font-semibold text-gray-900 text-sm sm:text-base">
                  Pertumbuhan Peserta (Bulanan)
                </div>
                <div className="flex items-center">
                  <label htmlFor="filter-tahun" className="mr-2 font-medium text-gray-700 text-xs sm:text-sm">Tahun:</label>
                  <select
                    id="filter-tahun"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="border border-gray-300 rounded-md px-2 sm:px-3 py-1 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 w-full sm:w-auto"
                  >
                    {yearOptions.map((tahun) => (
                      <option key={tahun} value={tahun}>
                        {tahun}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {chartData.length > 0 ? (
                <div className="w-full overflow-x-auto">
                  <ResponsiveContainer width="100%" height={200} minWidth={300}>
                    <BarChart
                      data={chartData}
                      margin={{ top: 10, right: 10, left: 10, bottom: 10 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis 
                        dataKey="month" 
                        fontSize={12}
                        tick={{ fontSize: 10 }}
                      />
                      <YAxis 
                        fontSize={12}
                        tick={{ fontSize: 10 }}
                      />
                      <Tooltip 
                        contentStyle={{ 
                          fontSize: '12px',
                          borderRadius: '8px',
                          border: '1px solid #e5e7eb'
                        }}
                      />
                      <Legend 
                        wrapperStyle={{ fontSize: '12px' }}
                      />
                      <Bar
                        dataKey="participants"
                        fill="#E4006D"
                        radius={[2, 2, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="flex items-center justify-center h-48 sm:h-64 text-gray-400">
                  <div className="text-center">
                    <FiUsers className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2" />
                    <p className="text-xs sm:text-sm">Belum ada data pertumbuhan peserta</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
