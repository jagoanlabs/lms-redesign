import React, { useEffect, useState } from 'react'
import { AlertCircle, BookOpen, CheckCircle2, Clock, User } from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import QuickActionCard from '../../../components/QuickActionCard'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { getMe } from '../../../utils/api/auth'
import { getAllEnrollments } from '../../../utils/api/courses'
import { getStudentDashboardProgress } from '../../../utils/api/dashboard'
import DashboardStudentTabs, {
  type ChapterProgressItem,
  type CourseProgressItem,
  type SubChapterProgressItem,
} from './DashboardStudentTabs'

interface StudentDashboardData {
  total_enrolled_course?: number
  average_progress?: number
  total_spent_time?: string | number
  course_progress?: CourseProgressItem[]
  chapter_progress?: ChapterProgressItem[]
  sub_chapter_progress?: SubChapterProgressItem[]
}

interface EnrollmentItem {
  id?: string | number
  status?: string
}

const formatLearningHours = (timeData?: string | number): string => {
  if (!timeData) return '0j'

  if (typeof timeData === 'string' && timeData.includes(':')) {
    const [h = 0, m = 0, s = 0] = timeData.split(':').map((n) => parseInt(n, 10) || 0)
    if (h > 0) return m > 0 ? `${h}j ${m}m` : `${h}j`
    if (m > 0) return s > 0 ? `${m}m ${s}d` : `${m}m`
    return `${s}d`
  }

  if (typeof timeData === 'number') {
    const h = Math.floor(timeData / 3600)
    const m = Math.floor((timeData % 3600) / 60)
    const s = timeData % 60
    if (h > 0) return m > 0 ? `${h}j ${m}m` : `${h}j`
    if (m > 0) return s > 0 ? `${m}m ${s}d` : `${m}m`
    return `${s}d`
  }

  return '0j'
}

const getGreeting = (): string => {
  const hour = new Date().getHours()
  if (hour >= 4 && hour < 11) return 'Selamat Pagi'
  if (hour >= 11 && hour < 15) return 'Selamat Siang'
  if (hour >= 15 && hour < 18) return 'Selamat Sore'
  return 'Selamat Malam'
}

const DashboardStudent: React.FC = () => {
  const [dashboardData, setDashboardData] = useState<StudentDashboardData | null>(null)
  const [enrollments, setEnrollments] = useState<EnrollmentItem[]>([])
  const [profileData, setProfileData] = useState<Record<string, unknown> | null>(null)
  const [loading, setLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    Promise.all([getStudentDashboardProgress(), getAllEnrollments()])
      .then(([progressRes, enrollmentsRes]) => {
        setDashboardData(progressRes)
        setEnrollments(Array.isArray(enrollmentsRes) ? enrollmentsRes : [])
      })
      .catch(() => {
        setDashboardData(null)
        setEnrollments([])
      })
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    setProfileLoading(true)
    getMe()
      .then((res) => setProfileData(res.data || res))
      .catch(() => setProfileData(null))
      .finally(() => setProfileLoading(false))
  }, [])

  const isProfileComplete = () => {
    if (!profileData) return false
    const role = localStorage.getItem('role') || 'participant'
    const requiredFields = ['name', 'email', 'phone_number', 'address']
    if (role === 'participant') requiredFields.push('organization', 'occupation')
    if (role === 'mentor') requiredFields.push('affiliate')

    return requiredFields.every((field) => {
      const val = profileData[field]
      return typeof val === 'string' && val.trim() !== ''
    })
  }

  const pendingPayments = enrollments.filter(
    (e) => e.status === 'pending' || e.status === 'waiting_confirmation',
  ).length

  const studentName =
    (typeof profileData?.name === 'string' && profileData.name) ||
    localStorage.getItem('name') ||
    'Peserta'

  return (
    <DashboardLayout title="Dashboard Student">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
            {getGreeting()}, {studentName}
          </h2>
          <p className="text-sm text-[#4A5A4A] mt-1">
            Pantau progress kursus, chapter, dan waktu belajar Anda.
          </p>
        </div>

        {!profileLoading && !isProfileComplete() && (
          <QuickActionCard
            title="Lengkapi Profil Anda"
            description="Lengkapi data diri Anda agar pengalaman belajar dan sertifikat lebih optimal."
            icon={User}
            actionText="Lengkapi Profile"
            actionLink="/profile"
            type="warning"
          />
        )}

        {pendingPayments > 0 && (
          <QuickActionCard
            title={`${pendingPayments} Transaksi Menunggu Konfirmasi`}
            description="Cek status pembayaran Anda agar akses kursus segera aktif."
            icon={AlertCircle}
            actionText="Lihat Transaksi"
            actionLink="/transaksi"
            type="info"
          />
        )}

        {loading ? (
          <div className="space-y-6 animate-pulse">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="h-32 rounded-2xl bg-white border border-[#DDEADD]" />
              ))}
            </div>
            <div className="h-80 rounded-2xl bg-white border border-[#DDEADD]" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <MetricCard
                variant="hero"
                title="Kursus Diikuti"
                value={dashboardData?.total_enrolled_course || 0}
                subtitle="Kursus aktif Anda"
                icon={BookOpen}
                to="/student/course"
              />
              <MetricCard
                title="Rata-rata Progress"
                value={`${Math.round(Number(dashboardData?.average_progress || 0))}%`}
                subtitle="Penyelesaian materi"
                icon={CheckCircle2}
              />
              <MetricCard
                title="Total Waktu Belajar"
                value={formatLearningHours(dashboardData?.total_spent_time)}
                subtitle="Akumulasi durasi belajar"
                icon={Clock}
              />
            </div>

            <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
              <CardHeader className="border-b border-[#DDEADD] pb-4">
                <CardTitle className="text-base text-[#1A1F1A]">
                  Ringkasan Progress Belajar
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-5">
                <DashboardStudentTabs
                  courseProgress={dashboardData?.course_progress || []}
                  chapterProgress={dashboardData?.chapter_progress || []}
                  subChapterProgress={dashboardData?.sub_chapter_progress || []}
                />
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default DashboardStudent
