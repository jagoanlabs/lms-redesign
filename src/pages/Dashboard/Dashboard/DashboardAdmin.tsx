import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  DollarSign,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { DashboardAdminApi } from '../../../utils/api/dashboard'
import NeedsAttentionPanel from './NeedsAttentionPanel'

interface MonthlyPoint {
  month: string
  year: number
  value: number | string
}

interface AdminDashboardData {
  total_courses?: number
  total_mentors?: number
  total_participants?: number
  total_enrollments?: number
  total_revenue?: number
  monthly_revenue?: MonthlyPoint[]
  participant_growth?: MonthlyPoint[]
}

const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
]

const FALLBACK_DATA: AdminDashboardData = {
  total_courses: 0,
  total_mentors: 0,
  total_participants: 0,
  total_enrollments: 0,
  total_revenue: 0,
  monthly_revenue: [],
  participant_growth: [],
}

const DashboardAdmin: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<AdminDashboardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedYear, setSelectedYear] = useState('2025')

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await DashboardAdminApi.getDashboardData()
      setDashboardData(response.data)
    } catch {
      setError('Gagal memuat data dashboard, menampilkan data default.')
      setDashboardData(FALLBACK_DATA)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchDashboardData()
  }, [fetchDashboardData])

  const yearOptions = useMemo(() => {
    const sources = [
      ...(dashboardData?.participant_growth || []),
      ...(dashboardData?.monthly_revenue || []),
    ]
    if (sources.length === 0) return ['2025']
    const years = Array.from(
      new Set(sources.map((it) => it.year?.toString()).filter(Boolean)),
    ) as string[]
    return years.sort()
  }, [dashboardData])

  useEffect(() => {
    if (yearOptions.length > 0) {
      setSelectedYear(yearOptions[yearOptions.length - 1])
    }
  }, [yearOptions])

  const chartData = useMemo(() => {
    const yr = parseInt(selectedYear, 10)
    const pgMap: Record<string, number> = {}
    ;(dashboardData?.participant_growth || [])
      .filter((it) => it.year === yr)
      .forEach((it) => {
        pgMap[it.month] = Number(it.value) || 0
      })

    const revMap: Record<string, number> = {}
    ;(dashboardData?.monthly_revenue || [])
      .filter((it) => it.year === yr)
      .forEach((it) => {
        revMap[it.month] = Number(it.value) || 0
      })

    return MONTHS.map((month) => ({
      month: month.slice(0, 3),
      users: pgMap[month] || 0,
      revenue: revMap[month] || 0,
    }))
  }, [dashboardData, selectedYear])

  return (
    <DashboardLayout title="Dashboard Admin">
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Dashboard Admin
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Ringkasan performa platform, pertumbuhan peserta, dan pendapatan.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="admin-year-filter" className="text-xs font-medium text-[#4A5A4A]">
              Tahun:
            </label>
            <select
              id="admin-year-filter"
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs font-medium text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
            >
              {yearOptions.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>
        </div>

        <NeedsAttentionPanel />

        {error && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-medium text-amber-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <Button type="button" variant="outline" size="sm" onClick={fetchDashboardData}>
              Coba Lagi
            </Button>
          </div>
        )}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-white border border-[#DDEADD]" />
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="h-80 rounded-2xl bg-white border border-[#DDEADD]" />
              <div className="h-80 rounded-2xl bg-white border border-[#DDEADD]" />
            </div>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <MetricCard
                variant="hero"
                title="Total Revenue"
                value={`Rp${Number(dashboardData?.total_revenue || 0).toLocaleString('id-ID')}`}
                subtitle="Akumulasi pendapatan"
                icon={DollarSign}
              />
              <MetricCard
                title="Total Courses"
                value={dashboardData?.total_courses || 0}
                subtitle="Kursus aktif"
                icon={BookOpen}
                to="/courses-dashboard"
              />
              <MetricCard
                title="Total Enrollments"
                value={dashboardData?.total_enrollments || 0}
                subtitle="Total pendaftaran"
                icon={ClipboardList}
              />
              <MetricCard
                title="Total Mentors"
                value={dashboardData?.total_mentors || 0}
                subtitle="Mentor terdaftar"
                icon={UserCheck}
                to="/user-management"
              />
              <MetricCard
                title="Total Participants"
                value={dashboardData?.total_participants || 0}
                subtitle="Peserta belajar"
                icon={Users}
              />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
                <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base text-[#1A1F1A] flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-[#587B18]" />
                      <span>Participant Growth ({selectedYear})</span>
                    </CardTitle>
                    <p className="text-xs text-[#4A5A4A] mt-0.5">
                      Pertumbuhan peserta baru per bulan
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DDEADD" />
                      <XAxis dataKey="month" fontSize={12} stroke="#4A5A4A" />
                      <YAxis fontSize={12} stroke="#4A5A4A" />
                      <Tooltip
                        contentStyle={{
                          fontSize: '12px',
                          borderRadius: '10px',
                          borderColor: '#DDEADD',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Line
                        type="monotone"
                        dataKey="users"
                        name="Peserta Baru"
                        stroke="#587B18"
                        strokeWidth={2.5}
                        dot={{ r: 3.5, fill: '#587B18' }}
                        activeDot={{ r: 5, fill: '#1A4602' }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
                <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-row items-center justify-between">
                  <div>
                    <CardTitle className="text-base text-[#1A1F1A] flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-[#587B18]" />
                      <span>Monthly Revenue ({selectedYear})</span>
                    </CardTitle>
                    <p className="text-xs text-[#4A5A4A] mt-0.5">
                      Pendapatan bulanan platform
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="pt-6">
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#DDEADD" />
                      <XAxis dataKey="month" fontSize={12} stroke="#4A5A4A" />
                      <YAxis fontSize={12} stroke="#4A5A4A" />
                      <Tooltip
                        contentStyle={{
                          fontSize: '12px',
                          borderRadius: '10px',
                          borderColor: '#DDEADD',
                        }}
                      />
                      <Legend wrapperStyle={{ fontSize: '12px' }} />
                      <Bar
                        dataKey="revenue"
                        name="Pendapatan"
                        fill="#587B18"
                        radius={[6, 6, 0, 0]}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default DashboardAdmin
