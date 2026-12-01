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
} from 'react-icons/fi'
import SidebarResponsive from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import {
  LineChart,
  Line,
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
import { DashboardAdminApi } from '../../../utils/api/dashboard'

export default function Dashboard({ hideNavbarFooter }) {
  const { isCollapsed } = useSidebar()
  // State untuk data dashboard
  const [dashboardData, setDashboardData] = React.useState(null)
  const [loading, setLoading] = React.useState(true)
  const [error, setError] = React.useState(null)
  const [selectedYear, setSelectedYear] = React.useState('2025')


  // Fallback data jika API gagal
  const fallbackData = React.useMemo(() => ({
    total_courses: 0,
    total_mentors: 0,
    total_participants: 0,
    total_enrollments: 0,
    total_revenue: 0,
    monthly_revenue: [],
    participant_growth: [],
  }), [])

  // Fetch data dashboard
  const fetchDashboardData = React.useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await DashboardAdminApi.getDashboardData()
      setDashboardData(response.data)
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

  // Utility: daftar bulan tertata
  const monthsList = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]

  // Filter data berdasarkan tahun yang dipilih dan pastikan semua bulan muncul.
  // Menggabungkan participant_growth (users) dan monthly_revenue (revenue)
  const getFilteredData = (participantGrowth, monthlyRevenue, year) => {
    const yr = parseInt(year)

    const pgMap = {}
    ;(participantGrowth || [])
      .filter((it) => it.year === yr)
      .forEach((it) => {
        pgMap[it.month] = Number(it.value) || 0
      })

    const revMap = {}
    ;(monthlyRevenue || [])
      .filter((it) => it.year === yr)
      .forEach((it) => {
        revMap[it.month] = Number(it.value) || 0
      })

    return monthsList.map((month) => ({
      month,
      users: pgMap[month] || 0,
      revenue: revMap[month] || 0,
    }))
  }

  // Data untuk summary cards
  // const summary = [
  //   {
  //     title: 'Total Courses',
  //     value: dashboardData?.total_courses || 0,
  //     icon: <FiBook className="w-7 h-7" />,
  //     color: 'bg-pink-100 text-pink-600',
  //     href: '/courses-dashboard',
  //     isLink: true,
  //   },
  //   {
  //     title: 'Total Enrollments',
  //     value: dashboardData?.total_enrollments || 0,
  //     icon: <FiClipboard className="w-7 h-7" />,
  //     color: 'bg-blue-100 text-blue-600',
  //     href: '#',
  //     isLink: false,
  //   },
  // ]

  // Data untuk statistik cards
  // const stats = [
  //   {
  //     title: 'Total Mentors',
  //     value: dashboardData?.total_mentors || 0,
  //     icon: <FiUsers className="w-5 h-5" />,
  //     color: 'bg-pink-100 text-pink-600',
  //   },
  //   {
  //     title: 'Total Participants',
  //     value: dashboardData?.total_participants || 0,
  //     icon: <FiTrendingUp className="w-5 h-5" />,
  //     color: 'bg-green-100 text-green-600',
  //   },
  //   {
  //     title: 'Total Revenue',
  //     value: `Rp${Number(
  //       dashboardData?.monthly_revenue?.reduce(
  //         (sum, item) => sum + Number(item.value),
  //         0,
  //       ) || 0,
  //     ).toLocaleString('id-ID')}`,
  //     icon: <FiDollarSign className="w-5 h-5" />,
  //     color: 'bg-blue-100 text-blue-600',
  //   },
  // ]

  // Data untuk chart
  const chartDataFiltered = getFilteredData(
    dashboardData?.participant_growth,
    dashboardData?.monthly_revenue,
    selectedYear,
  )

  // Options untuk filter tahun
  const yearOptions = React.useMemo(() => {
    const sources = [
      ...(dashboardData?.participant_growth || []),
      ...(dashboardData?.monthly_revenue || []),
    ]
    if (sources.length === 0) return ['2025']
    const years = [...new Set(sources.map((it) => it.year?.toString()))].filter(Boolean)
    return years.sort()
  }, [dashboardData])

  // Atur default tahun ke yang terbaru ketika data tersedia
  React.useEffect(() => {
    if (yearOptions.length > 0) {
      const latest = yearOptions[yearOptions.length - 1]
      setSelectedYear(latest)
    }
  }, [yearOptions])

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
          <div className="p-3 sm:p-4 lg:p-6 xl:p-8">
            {/* Header Skeleton */}
            <div className="animate-pulse mb-6 lg:mb-8">
              <div className="h-8 bg-gray-200 rounded w-1/3 mb-3"></div>
              <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            </div>

            {/* Stats Cards Skeleton - Custom Layout */}
            <div className="space-y-4 mb-6 sm:mb-8 w-full">
              {/* Card Atas Skeleton */}
              <div className="bg-white rounded-md shadow p-4 sm:p-6 group animate-pulse">
                <div className="text-center">
                  <div className="h-8 sm:h-10 w-24 sm:w-32 bg-gray-200 rounded mx-auto mb-2"></div>
                  <div className="h-4 sm:h-5 w-20 sm:w-28 bg-gray-200 rounded mx-auto"></div>
                </div>
              </div>
              
              {/* Cards Bawah Skeleton - 2x2 Grid */}
              <div className="grid grid-cols-2 gap-3 sm:gap-4">
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    className="bg-white rounded-md shadow p-4 sm:p-6 group animate-pulse"
                  >
                    <div className="text-center">
                      <div className="h-6 sm:h-8 w-12 sm:w-16 bg-gray-200 rounded mx-auto mb-2"></div>
                      <div className="h-3 sm:h-4 w-16 sm:w-24 bg-gray-200 rounded mx-auto"></div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Grafik Skeleton */}
            <div className="flex flex-col gap-6 sm:gap-8 mb-6 sm:mb-10 w-full">
              {/* Participant Growth Line Chart Skeleton */}
              <div className="bg-white rounded-md shadow p-4 sm:p-6 w-full relative animate-pulse">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
                  <div className="h-5 sm:h-6 w-32 sm:w-48 bg-gray-200 rounded"></div>
                  <div className="h-8 sm:h-10 w-24 sm:w-32 bg-gray-200 rounded-md"></div>
                </div>
                <div className="h-48 sm:h-64 bg-gray-200 rounded-md"></div>
              </div>
              
              {/* Revenue Bar Chart Skeleton */}
              <div className="bg-white rounded-md shadow p-4 sm:p-6 w-full animate-pulse">
                <div className="h-5 sm:h-6 w-24 sm:w-32 bg-gray-200 rounded mb-4"></div>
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
          <div className="p-3 sm:p-4 lg:p-6 xl:p-8">
            <div className="flex items-center justify-center h-64">
              <div className="text-center">
                <FiAlertCircle className="w-12 h-12 mx-auto mb-4 text-red-500" />
                <p className="text-red-600 mb-2">Gagal memuat data dashboard</p>
                <button
                  onClick={fetchDashboardData}
                  className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 cursor-pointer"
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
        <div className="p-3 sm:p-4 lg:p-6 xl:p-8">
          {error && (
            <div className="mb-4 p-4 bg-yellow-50 border border-yellow-200 rounded-md">
              <p className="text-yellow-800">{error}</p>
            </div>
          )}

          {/* Header Section with Stats Cards - Combined Design */}
          <div className="mb-6 sm:mb-8">
            <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
              {/* Header */}
              <div className="mb-4 sm:mb-6">
                <h1 className="text-lg sm:text-xl font-semibold text-gray-900">
                  Dashboard Admin
                </h1>
                <p className="text-xs sm:text-sm text-gray-600">
                  Selamat datang kembali! Berikut adalah ringkasan aktivitas dan performa sistem.
                </p>
              </div>

              {/* Stats Cards - Custom Layout: 1 atas, 4 bawah (2-2) */}
              <div className="space-y-4">
                {/* Card Atas - Total Revenue (Full Width) */}
                <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                  <div>
                    <div className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {`Rp${Number(dashboardData?.total_revenue || 0).toLocaleString('id-ID')}`}
                    </div>
                    <div className="text-sm sm:text-base text-gray-600">
                      Total Revenue
                    </div>
                  </div>
                </div>

                {/* Cards Bawah - 4 cards dalam grid 2x2 */}
                <div className="grid grid-cols-2 gap-3 sm:gap-4">
                  {/* Total Courses */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.total_courses || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        Total Courses
                      </div>
                    </div>
                  </div>

                  {/* Total Enrollments */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.total_enrollments || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        Total Enrollments
                      </div>
                    </div>
                  </div>

                  {/* Total Mentors */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.total_mentors || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        Total Mentors
                      </div>
                    </div>
                  </div>

                  {/* Total Participants */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-xl sm:text-2xl font-bold text-gray-900">
                        {dashboardData?.total_participants || 0}
                      </div>
                      <div className="text-xs sm:text-sm text-gray-600">
                        Total Participants
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Grafik */}
          <div className="flex flex-col gap-6 sm:gap-8 mb-6 sm:mb-10 w-full">
            {/* Participant Growth Line Chart */}
            <div className="bg-white rounded-md shadow p-4 sm:p-6 w-full relative">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3 sm:gap-0">
                <div className="font-semibold text-gray-900 text-sm sm:text-base">
                  Participant Growth (Monthly)
                </div>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2">
                  <label htmlFor="filter-tahun" className="text-xs sm:text-sm font-medium text-gray-700">Tahun:</label>
                  <select
                    id="filter-tahun"
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                    className="border border-gray-300 rounded-md px-2 sm:px-3 py-1.5 sm:py-2 text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-pink-400 w-full sm:w-auto"
                  >
                    {yearOptions.map((tahun) => (
                      <option key={tahun} value={tahun}>
                        {tahun}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
              {chartDataFiltered.length > 0 ? (
                <ResponsiveContainer width="100%" height={200} className="sm:h-[260px]">
                  <LineChart
                    data={chartDataFiltered}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="month" 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        fontSize: '12px',
                        padding: '8px'
                      }}
                    />
                    <Legend 
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="users"
                      stroke="#ec4899"
                      strokeWidth={2}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 sm:h-64 text-gray-400">
                  <div className="text-center">
                    <FiPieChart className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2" />
                    <p className="text-xs sm:text-sm">Tidak ada data untuk ditampilkan</p>
                  </div>
                </div>
              )}
            </div>
            {/* Revenue Bar Chart */}
            <div className="bg-white rounded-md shadow p-4 sm:p-6 w-full">
              <div className="font-semibold text-gray-900 mb-4 text-sm sm:text-base">
                Revenue (Monthly)
              </div>
              {chartDataFiltered.length > 0 ? (
                <ResponsiveContainer width="100%" height={200} className="sm:h-[260px]">
                  <BarChart
                    data={chartDataFiltered}
                    margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="month" 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <YAxis 
                      fontSize={12}
                      tick={{ fontSize: 12 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        fontSize: '12px',
                        padding: '8px'
                      }}
                    />
                    <Legend 
                      wrapperStyle={{ fontSize: '12px' }}
                    />
                    <Bar
                      dataKey="revenue"
                      fill="#10b981"
                      radius={[2, 2, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-48 sm:h-64 text-gray-400">
                  <div className="text-center">
                    <FiDollarSign className="w-8 h-8 sm:w-12 sm:h-12 mx-auto mb-2" />
                    <p className="text-xs sm:text-sm">Tidak ada data untuk ditampilkan</p>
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
