import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  FiArrowLeft,
  FiBook,
  FiBriefcase,
  FiCalendar,
  FiCheckCircle,
  FiClock,
  FiMail,
  FiUser,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../components/DashboardLayout'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import {
  getStudentCourses,
  getStudentDetail,
  getStudentOverview,
} from '../../utils/api/management/studentApi'

interface StudentCourseRecord {
  id: number | string
  title?: string
  course_title?: string
  progress?: number
  status?: string
  enrolled_at?: string
  enrolledDate?: string
}

const StudentDetail: React.FC = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState<Record<string, unknown> | null>(null)
  const [overview, setOverview] = useState<Record<string, unknown> | null>(null)
  const [courses, setCourses] = useState<StudentCourseRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'overview' | 'courses'>('overview')

  useEffect(() => {
    if (!id) return
    const loadDetail = async () => {
      try {
        setLoading(true)
        const [detailRes, overviewRes, coursesRes] = await Promise.allSettled([
          getStudentDetail(id),
          getStudentOverview(id),
          getStudentCourses(id),
        ])

        if (detailRes.status === 'fulfilled') setStudent(detailRes.value || null)
        if (overviewRes.status === 'fulfilled') setOverview(overviewRes.value || null)
        if (coursesRes.status === 'fulfilled') {
          setCourses(Array.isArray(coursesRes.value) ? coursesRes.value : [])
        }
      } catch {
        toast.error('Gagal memuat detail siswa')
      } finally {
        setLoading(false)
      }
    }
    loadDetail()
  }, [id])

  const displayName = String(student?.name || overview?.name || 'Siswa')
  const displayEmail = String(student?.email || overview?.email || '-')
  const displayOrg = String(student?.organization || overview?.organization || '-')
  const displayPhone = String(student?.phone_number || student?.phone || '-')
  const progressSummary = (overview?.progress_summary || {}) as Record<string, unknown>

  return (
    <DashboardLayout title="Detail Siswa">
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/student-management')}
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>Kembali ke Daftar Siswa</span>
          </Button>
        </div>

        {loading ? (
          <Card>
            <CardContent className="p-8 animate-pulse space-y-4">
              <div className="h-8 bg-[#F0F7E0] rounded w-1/3" />
              <div className="h-24 bg-[#F7FAF7] rounded" />
            </CardContent>
          </Card>
        ) : (
          <>
            <Card>
              <CardContent className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-[#F0F7E0] border border-[#DDEADD] text-[#1A4602] flex items-center justify-center text-xl font-bold">
                    {displayName.charAt(0).toUpperCase()}
                  </div>
                  <div className="space-y-1">
                    <h1 className="text-xl font-bold text-[#1A1F1A]">{displayName}</h1>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#4A5A4A]">
                      <span className="inline-flex items-center gap-1">
                        <FiMail className="w-3.5 h-3.5 text-[#587B18]" />
                        {displayEmail}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiBriefcase className="w-3.5 h-3.5 text-[#587B18]" />
                        {displayOrg}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FiUser className="w-3.5 h-3.5 text-[#587B18]" />
                        {displayPhone}
                      </span>
                    </div>
                  </div>
                </div>
                <Badge variant="success">{courses.length} Kursus Diikuti</Badge>
              </CardContent>
            </Card>

            <div className="flex gap-2">
              <Button
                size="sm"
                variant={activeTab === 'overview' ? 'primary' : 'outline'}
                onClick={() => setActiveTab('overview')}
              >
                Ringkasan
              </Button>
              <Button
                size="sm"
                variant={activeTab === 'courses' ? 'primary' : 'outline'}
                onClick={() => setActiveTab('courses')}
              >
                Kursus ({courses.length})
              </Button>
            </div>

            {activeTab === 'overview' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-5 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                      <FiBook className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-[#4A5A4A]">Total Kursus</p>
                      <p className="text-xl font-bold text-[#1A1F1A]">{courses.length}</p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                      <FiCheckCircle className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-[#4A5A4A]">Selesai</p>
                      <p className="text-xl font-bold text-[#1A1F1A]">
                        {Number(progressSummary.course_completion) || 0}
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-5 flex items-center gap-3.5">
                    <div className="w-10 h-10 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                      <FiClock className="w-5 h-5" />
                    </div>
                    <div>
                      <p className="text-xs text-[#4A5A4A]">Total Waktu Belajar</p>
                      <p className="text-xl font-bold text-[#1A1F1A]">
                        {String(progressSummary.total_time_spent || '00:00:00')}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : courses.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center text-sm text-[#4A5A4A]">
                  Siswa ini belum mengikuti kursus apa pun.
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-3">
                {courses.map((course) => {
                  const pct = Math.min(100, Math.max(0, Number(course.progress) || 0))
                  return (
                    <Card key={course.id}>
                      <CardContent className="p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#1A1F1A]">
                            {course.title || course.course_title || 'Kursus'}
                          </h3>
                          <Badge variant={pct >= 100 ? 'success' : 'warning'}>
                            {pct >= 100 ? 'Selesai' : `${pct}% Progres`}
                          </Badge>
                        </div>
                        <div className="w-full h-2 rounded-full bg-[#F0F7E0] overflow-hidden">
                          <div
                            className="h-full bg-[#587B18] rounded-full transition-all"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                        {(course.enrolled_at || course.enrolledDate) && (
                          <p className="text-xs text-[#4A5A4A] inline-flex items-center gap-1">
                            <FiCalendar className="w-3.5 h-3.5" />
                            <span>Terdaftar: {course.enrolled_at || course.enrolledDate}</span>
                          </p>
                        )}
                      </CardContent>
                    </Card>
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default StudentDetail
