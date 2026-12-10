import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  CreditCard,
  Star,
  User,
  Users,
} from 'lucide-react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import QuickActionCard from '../../../components/QuickActionCard'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { useMentorCompleteness } from '../../../hooks/useMentorCompleteness'
import MentorApprovalNotice from '../../../components/MentorApprovalNotice'
import { useMentorApproval } from '../../../hooks/useMentorApproval'
import { useMentorDashboard } from '../../../hooks/queries/account'

interface GrowthPoint {
  month: string
  year: number
  value: number | string
}

interface MentorDashboardData {
  total_participants?: number
  total_courses?: number
  average_rating?: number | string
  pending_enrollments?: number
  participant_growth?: GrowthPoint[]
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

const FALLBACK_DATA: MentorDashboardData = {
  total_participants: 0,
  total_courses: 0,
  average_rating: '0.0',
  pending_enrollments: 0,
  participant_growth: [],
}

const DashboardMentor: React.FC = () => {
  // Statistik dari TanStack Query; bila gagal, tampilkan data default seperti sebelumnya
  const dashboardQuery = useMentorDashboard()
  const loading = dashboardQuery.isPending
  const error = dashboardQuery.isError ? 'Gagal memuat data dashboard, menampilkan data default.' : null
  const dashboardData: MentorDashboardData | null = dashboardQuery.isError
    ? FALLBACK_DATA
    : ((dashboardQuery.data as MentorDashboardData | null | undefined) ?? (loading ? null : FALLBACK_DATA))
  const [selectedYear, setSelectedYear] = useState('2025')

  const {
    loading: completenessLoading,
    error: completenessError,
    profileCompletion,
    hasBankAccount,
  } = useMentorCompleteness()
  // Selama akun ditinjau, langkah lengkapi profil sudah tampil di kartu status
  const awaitingApproval = !useMentorApproval().canCreateCourse

  const fetchDashboardData = dashboardQuery.refetch

  const yearOptions = useMemo(() => {
    const sources = dashboardData?.participant_growth || []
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
    const map: Record<string, number> = {}
    ;(dashboardData?.participant_growth || [])
      .filter((it) => it.year === yr)
      .forEach((it) => {
        map[it.month] = Number(it.value) || 0
      })

    return MONTHS.map((month) => ({
      month: month.slice(0, 3),
      participants: map[month] || 0,
    }))
  }, [dashboardData, selectedYear])

  return (
    <DashboardLayout title="Dashboard Mentor">
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Dashboard Mentor
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Ringkasan aktivitas mengajar, peserta, dan performa kursus Anda.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label htmlFor="mentor-year-filter" className="text-xs font-medium text-[#4A5A4A]">
              Tahun:
            </label>
            <select
              id="mentor-year-filter"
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

        <MentorApprovalNotice />

        {!completenessLoading && (
          <div className="space-y-3">
            {!awaitingApproval && profileCompletion && profileCompletion.completionPercentage < 100 && (
              <QuickActionCard
                title="Profile Belum Lengkap"
                description={`Profile Anda baru ${profileCompletion.completionPercentage}% lengkap. Lengkapi data untuk meningkatkan kredibilitas sebagai mentor.`}
                icon={User}
                actionText="Lengkapi Profile"
                actionLink="/profile"
                type="warning"
              />
            )}
            {!hasBankAccount && (
              <QuickActionCard
                title="Belum Ada Akun Bank"
                description="Tambahkan akun bank untuk menerima pembayaran dari peserta kursus Anda."
                icon={CreditCard}
                actionText="Tambah Akun Bank"
                actionLink="/bank"
                type="info"
              />
            )}
          </div>
        )}

        {(error || completenessError) && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-4 py-3 text-xs font-medium text-amber-900 flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error || completenessError}</span>
            </div>
            {error && (
              <Button type="button" variant="outline" size="sm" onClick={() => fetchDashboardData()}>
                Coba Lagi
              </Button>
            )}
          </div>
        )}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-white border border-[#DDEADD]" />
              ))}
            </div>
            <div className="h-80 rounded-2xl bg-white border border-[#DDEADD]" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <MetricCard
                variant="hero"
                title="Total Peserta"
                value={dashboardData?.total_participants || 0}
                subtitle="Peserta di semua kursus Anda"
                icon={Users}
                to="/student-management"
              />
              <MetricCard
                title="Kursus Saya"
                value={dashboardData?.total_courses || 0}
                subtitle="Kelola materi kursus"
                icon={BookOpen}
                to="/courses-dashboard"
              />
              <MetricCard
                title="Rating Rata-rata"
                value={dashboardData?.average_rating || '0.0'}
                subtitle="Ulasan peserta"
                icon={Star}
              />
              <MetricCard
                title="Pending Enrollments"
                value={dashboardData?.pending_enrollments || 0}
                subtitle="Menunggu verifikasi"
                icon={ClipboardList}
                to="/enrollment-dashboard"
              />
            </div>

            <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
              <CardHeader className="border-b border-[#DDEADD] pb-4">
                <CardTitle className="text-base text-[#1A1F1A] flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#587B18]" />
                  <span>Pertumbuhan Peserta ({selectedYear})</span>
                </CardTitle>
                <p className="text-xs text-[#4A5A4A] mt-0.5">
                  Jumlah peserta baru per bulan pada kursus Anda
                </p>
              </CardHeader>
              <CardContent className="pt-6">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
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
                      dataKey="participants"
                      name="Peserta Baru"
                      fill="#587B18"
                      radius={[6, 6, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default DashboardMentor
