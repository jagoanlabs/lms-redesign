import React, { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
  FiArrowLeft,
  FiUser,
  FiMail,
  FiBook,
  FiBriefcase,
  FiCalendar,
  FiClock,
  FiCheckCircle,
  FiPlayCircle,
  FiBarChart2,
  FiDownload,
  FiEdit,
} from 'react-icons/fi'
import DashboardHeader from '../../components/DashboardHeader'
import Sidebar from '../../components/Sidebar'
import { useSidebar } from '../../hooks/useSidebar'
import { toast } from 'react-toastify'
import {
  getStudentDetail,
  getStudentOverview,
  getStudentCourses,
} from '../../utils/api/management/studentApi'

const StudentDetail = () => {
  const { isCollapsed } = useSidebar()
  const { id } = useParams()
  const navigate = useNavigate()
  const [student, setStudent] = useState(null)
  const [studentOverview, setStudentOverview] = useState(null)
  const [studentCourses, setStudentCourses] = useState([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')

  // Mock data untuk demo (fallback jika API gagal)
  const mockStudent = {
    id: id,
    name: 'Ahmad Rizki',
    email: 'ahmad.rizki@email.com',
    organization: 'PT Tech Solutions',
    phone: '+62 812-3456-7890',
    joinDate: '2024-01-15',
    lastActive: '2024-12-20',
    totalCourses: 3,
    completedCourses: 1,
    inProgressCourses: 2,
    totalHours: 45,
    enrolledCourses: [
      {
        id: 1,
        title: 'DevOps Fundamentals: Docker, CI/CD, dan Deployment Automation',
        progress: 75,
        status: 'in_progress',
        enrolledDate: '2024-01-20',
        lastAccessed: '2024-12-18',
        totalModules: 12,
        completedModules: 9,
        estimatedHours: 20,
        actualHours: 15,
      },
      {
        id: 2,
        title: 'Machine Learning dan AI dengan TensorFlow untuk Pemula',
        progress: 100,
        status: 'completed',
        enrolledDate: '2024-02-10',
        lastAccessed: '2024-11-30',
        totalModules: 15,
        completedModules: 15,
        estimatedHours: 25,
        actualHours: 22,
      },
      {
        id: 3,
        title: 'Web Scraping dan Data Analysis dengan Python',
        progress: 30,
        status: 'in_progress',
        enrolledDate: '2024-03-05',
        lastAccessed: '2024-12-20',
        totalModules: 10,
        completedModules: 3,
        estimatedHours: 18,
        actualHours: 8,
      },
    ],
    certificates: [
      {
        id: 1,
        title: 'Machine Learning dan AI dengan TensorFlow untuk Pemula',
        issuedDate: '2024-11-30',
        certificateUrl: '#',
      },
    ],
    activities: [
      {
        id: 1,
        type: 'course_progress',
        title: 'Menyelesaikan modul "Docker Basics"',
        course: 'DevOps Fundamentals',
        timestamp: '2024-12-18T10:30:00',
      },
      {
        id: 2,
        type: 'course_completed',
        title: 'Menyelesaikan course "Machine Learning"',
        course: 'Machine Learning dan AI',
        timestamp: '2024-11-30T14:20:00',
      },
      {
        id: 3,
        type: 'course_enrolled',
        title: 'Mendaftar course baru',
        course: 'Web Scraping dan Data Analysis',
        timestamp: '2024-03-05T09:15:00',
      },
    ],
  }

  useEffect(() => {
    const fetchStudentDetail = async () => {
      try {
        setLoading(true)

        // Ambil data detail, overview, dan courses secara parallel
        const [detailData, overviewData, coursesData] = await Promise.all([
          getStudentDetail(id),
          getStudentOverview(id),
          getStudentCourses(id),
        ])

        setStudent(detailData)
        setStudentOverview(overviewData)
        setStudentCourses(coursesData)


      } catch (error) {
        toast.error(error.message || 'Gagal memuat data student')
        // Fallback ke mock data
        setStudent({
          ...mockStudent,
          certificates: mockStudent.certificates || [],
          activities: mockStudent.activities || [],
        })
        setStudentOverview({
          id: id,
          name: mockStudent.name,
          email: mockStudent.email,
          organization: mockStudent.organization,
          join_date: mockStudent.joinDate,
          last_active: mockStudent.lastActive,
          progress_summary: {
            course_completion: mockStudent.completedCourses,
            total_time_spent: `${mockStudent.totalHours}:00:00`,
          },
        })
        setStudentCourses(
          mockStudent.enrolledCourses.map((course) => ({
            id: course.id,
            course_title: course.title,
            modules: `${course.completedModules}/${course.totalModules}`,
            time_spent: `${course.actualHours}:00:00`,
            progress: course.progress.toString(),
            created_at: course.enrolledDate,
            updated_at: course.lastAccessed,
            enrolled_date: course.enrolledDate,
            last_accessed: course.lastAccessed,
            module_count: course.totalModules.toString(),
            completed_modules: course.completedModules.toString(),
            progress_percentage: course.progress.toString(),
          })),
        )
      } finally {
        setLoading(false)
      }
    }

    fetchStudentDetail()
  }, [id])

  const getStatusColor = (status) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'in_progress':
        return 'bg-blue-100 text-blue-800'
      case 'not_started':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status) => {
    switch (status) {
      case 'completed':
        return 'Selesai'
      case 'in_progress':
        return 'Sedang Berlangsung'
      case 'not_started':
        return 'Belum Dimulai'
      default:
        return 'Tidak Diketahui'
    }
  }

  const getActivityIcon = (type) => {
    switch (type) {
      case 'course_progress':
        return <FiPlayCircle className="w-4 h-4 text-blue-500" />
      case 'course_completed':
        return <FiCheckCircle className="w-4 h-4 text-green-500" />
      case 'course_enrolled':
        return <FiBook className="w-4 h-4 text-purple-500" />
      default:
        return <FiUser className="w-4 h-4 text-gray-500" />
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="w-full">
              <div className="space-y-4 sm:space-y-6 animate-pulse">
                {/* Header Skeleton - Mobile Responsive */}
                <div className="mb-4 sm:mb-8">
                  <div className="flex items-center gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div className="h-8 w-20 sm:h-10 sm:w-24 bg-gray-200 rounded-md"></div>
                    <div className="flex items-center gap-2 sm:gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-200 rounded-md"></div>
                      <div className="space-y-1 sm:space-y-2">
                        <div className="h-6 w-32 sm:h-8 sm:w-48 bg-gray-200 rounded"></div>
                        <div className="h-3 w-24 sm:h-4 sm:w-32 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Cards Skeleton - Mobile Responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="bg-white rounded-md p-3 sm:p-4 shadow-sm border border-gray-100">
                      <div className="flex items-center gap-2 sm:gap-3">
                        <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-md"></div>
                        <div className="space-y-1 sm:space-y-2">
                          <div className="h-3 w-16 sm:h-4 sm:w-20 bg-gray-200 rounded"></div>
                          <div className="h-4 w-12 sm:h-6 sm:w-16 bg-gray-200 rounded"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tabs Skeleton - Mobile Responsive */}
                <div className="bg-white rounded-md shadow-sm border border-gray-100 mb-4 sm:mb-6">
                  <div className="border-b border-gray-200">
                    <div className="flex flex-wrap sm:flex-nowrap gap-2 sm:gap-0 sm:space-x-8 px-3 sm:px-6">
                      {[...Array(4)].map((_, i) => (
                        <div key={i} className="h-10 w-16 sm:h-12 sm:w-24 bg-gray-200 rounded"></div>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 sm:p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                      <div className="space-y-3 sm:space-y-4">
                        <div className="h-5 w-32 sm:h-6 sm:w-40 bg-gray-200 rounded mb-3 sm:mb-4"></div>
                        <div className="space-y-2 sm:space-y-3">
                          {[...Array(5)].map((_, i) => (
                            <div key={i} className="flex items-center gap-2 sm:gap-3">
                              <div className="w-3 h-3 sm:w-4 sm:h-4 bg-gray-200 rounded"></div>
                              <div className="h-3 w-16 sm:h-4 sm:w-20 bg-gray-200 rounded"></div>
                              <div className="h-3 w-24 sm:h-4 sm:w-32 bg-gray-200 rounded"></div>
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="space-y-3 sm:space-y-4">
                        <div className="h-5 w-32 sm:h-6 sm:w-40 bg-gray-200 rounded mb-3 sm:mb-4"></div>
                        <div className="space-y-3 sm:space-y-4">
                          {[...Array(2)].map((_, i) => (
                            <div key={i}>
                              <div className="flex justify-between text-xs sm:text-sm mb-1">
                                <div className="h-3 w-20 sm:h-4 sm:w-24 bg-gray-200 rounded"></div>
                                <div className="h-3 w-12 sm:h-4 sm:w-16 bg-gray-200 rounded"></div>
                              </div>
                              <div className="w-full h-1.5 sm:h-2 bg-gray-200 rounded-md"></div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  if (!student) {
    return (
      <div className="min-h-screen bg-gray-50 flex">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="w-full">
              <div className="p-8 text-center">
                <p className="text-gray-600">Student tidak ditemukan</p>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />

        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full max-w-7xl mx-auto">
            {/* Header Section with Stats Cards - Combined Design - Mobile Responsive */}
            <div className="mb-6">
              <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                {/* Header - Mobile Responsive */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => navigate('/student-management')}
                      className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors"
                    >
                      <FiArrowLeft className="w-5 h-5" />
                      <span className="hidden xs:inline">Kembali</span>
                    </button>
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-pink-100 rounded-md flex items-center justify-center flex-shrink-0">
                        <span className="text-lg font-bold text-pink-600">
                          {student.name
                            .split(' ')
                            .map((n) => n[0])
                            .join('')
                            .toUpperCase()}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <h1 className="text-xl font-semibold text-gray-900 truncate">
                          {student.name}
                        </h1>
                        <p className="text-sm text-gray-600 truncate">{student.email}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Stats Cards - Mobile Responsive */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                  {/* Total Courses */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {student?.total_courses || 0}
                      </div>
                      <div className="text-sm text-gray-600">
                        Total Courses
                      </div>
                    </div>
                  </div>

                  {/* Completed */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {studentCourses?.filter(
                          (course) =>
                            course &&
                            parseInt(course.progress_percentage) === 100,
                        )?.length || 0}
                      </div>
                      <div className="text-sm text-gray-600">
                        Completed
                      </div>
                    </div>
                  </div>

                  {/* In Progress */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {studentCourses?.filter(
                          (course) =>
                            course &&
                            parseInt(course.progress_percentage) > 0 &&
                            parseInt(course.progress_percentage) < 100,
                        )?.length || 0}
                      </div>
                      <div className="text-sm text-gray-600">
                        In Progress
                      </div>
                    </div>
                  </div>

                  {/* Total Hours */}
                  <div className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200 hover:border-gray-300 transition-colors text-center">
                    <div>
                      <div className="text-2xl font-bold text-gray-900">
                        {studentOverview?.progress_summary?.total_time_spent ||
                          '0h'}
                      </div>
                      <div className="text-sm text-gray-600">
                        Total Hours
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Tabs - Mobile Responsive */}
            <div className="bg-white rounded-md shadow-sm border border-gray-100 mb-6">
              <div className="border-b border-gray-200">
                <nav className="flex flex-wrap sm:flex-nowrap gap-2 sm:gap-0 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
                  {[
                    { id: 'overview', label: 'Overview', icon: FiUser },
                    { id: 'courses', label: 'Courses', icon: FiBook },
                    {
                      id: 'certificates',
                      label: 'Certificates',
                      icon: FiCheckCircle,
                    },
                    {
                      id: 'activities',
                      label: 'Activities',
                      icon: FiBarChart2,
                    },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                        activeTab === tab.id
                          ? 'border-pink-500 text-pink-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                      }`}
                    >
                      <tab.icon className="w-4 h-4" />
                      <span className="hidden xs:inline">{tab.label}</span>
                      <span className="xs:hidden">{tab.label.split(' ')[0]}</span>
                    </button>
                  ))}
                </nav>
              </div>

              <div className="p-4 sm:p-6">
                {/* Overview Tab - Mobile Responsive */}
                {activeTab === 'overview' && (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Profile Information - Mobile Responsive */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Profile Information
                      </h3>
                      <div className="space-y-3">
                        <div className="flex items-center gap-3">
                          <FiUser className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-sm text-gray-600">Name:</span>
                          <span className="text-sm font-medium text-gray-900 truncate">
                            {studentOverview?.name ||
                              student?.name ||
                              'Unknown'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiMail className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-sm text-gray-600">Email:</span>
                          <span className="text-sm font-medium text-gray-900 truncate">
                            {studentOverview?.email || student?.email || 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiBriefcase className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-sm text-gray-600">
                            Organization:
                          </span>
                          <span className="text-sm font-medium text-gray-900 truncate">
                            {studentOverview?.organization ||
                              student?.organization ||
                              'Tidak ada afiliasi'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiCalendar className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-sm text-gray-600">
                            Join Date:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {studentOverview?.join_date
                              ? new Date(
                                  studentOverview.join_date,
                                ).toLocaleDateString('id-ID')
                              : 'N/A'}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <FiClock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                          <span className="text-sm text-gray-600">
                            Last Active:
                          </span>
                          <span className="text-sm font-medium text-gray-900">
                            {studentOverview?.last_active
                              ? new Date(
                                  studentOverview.last_active,
                                ).toLocaleDateString('id-ID')
                              : 'N/A'}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Progress Summary - Mobile Responsive */}
                    <div className="space-y-4">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">
                        Progress Summary
                      </h3>
                      <div className="space-y-4">
                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">
                              Course Completion
                            </span>
                            <span className="text-gray-900 font-medium">
                              {studentOverview?.progress_summary
                                ?.course_completion || 0}
                              %
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-md h-2">
                            <div
                              className="bg-pink-600 h-2 rounded-md transition-all duration-300"
                              style={{
                                width: `${studentOverview?.progress_summary?.course_completion || 0}%`,
                              }}
                            ></div>
                          </div>
                        </div>

                        <div>
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">Time Spent</span>
                            <span className="text-gray-900 font-medium">
                              {studentOverview?.progress_summary
                                ?.total_time_spent || '0h'}
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-md h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-md transition-all duration-300"
                              style={{ width: '60%' }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Courses Tab - Mobile Responsive */}
                {activeTab === 'courses' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Enrolled Courses
                    </h3>
                    {!studentCourses || studentCourses.length === 0 ? (
                      <div className="text-center py-8">
                        <FiBook className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-base text-gray-600">
                          Belum ada course yang diikuti
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {studentCourses
                          ?.filter((course) => course)
                          .map((course) => (
                            <div
                              key={course.id}
                              className="border border-gray-200 rounded-md p-4"
                            >
                              <div className="flex items-start justify-between mb-3 gap-3">
                                <div className="flex-1 min-w-0">
                                  <h4 className="font-medium text-gray-900 mb-2 text-base">
                                    {course.course_title}
                                  </h4>
                                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-sm text-gray-600">
                                    <span>
                                      Enrolled:{' '}
                                      {course.enrolled_date
                                        ? new Date(
                                            course.enrolled_date,
                                          ).toLocaleDateString('id-ID')
                                        : 'N/A'}
                                    </span>
                                    <span>
                                      Last accessed:{' '}
                                      {course.last_accessed
                                        ? new Date(
                                            course.last_accessed,
                                          ).toLocaleDateString('id-ID')
                                        : 'N/A'}
                                    </span>
                                  </div>
                                </div>
                                <span
                                  className={`px-3 py-1 rounded-md text-sm font-medium flex-shrink-0 ${getStatusColor(parseInt(course.progress_percentage) === 100 ? 'completed' : parseInt(course.progress_percentage) > 0 ? 'in_progress' : 'not_started')}`}
                                >
                                  {getStatusText(
                                    parseInt(course.progress_percentage) === 100
                                      ? 'completed'
                                      : parseInt(course.progress_percentage) > 0
                                        ? 'in_progress'
                                        : 'not_started',
                                  )}
                                </span>
                              </div>

                              <div className="space-y-3">
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">
                                    Progress
                                  </span>
                                  <span className="text-gray-900 font-medium">
                                    {course.progress_percentage}%
                                  </span>
                                </div>
                                <div className="w-full bg-gray-200 rounded-md h-2">
                                  <div
                                    className="bg-pink-600 h-2 rounded-md transition-all duration-300"
                                    style={{
                                      width: `${course.progress_percentage}%`,
                                    }}
                                  ></div>
                                </div>

                                <div className="grid grid-cols-2 gap-4 text-sm">
                                  <div>
                                    <span className="text-gray-600">
                                      Modules:
                                    </span>
                                    <span className="ml-1 font-medium text-gray-900">
                                      {course.completed_modules}/
                                      {course.module_count}
                                    </span>
                                  </div>
                                  <div>
                                    <span className="text-gray-600">
                                      Hours:
                                    </span>
                                    <span className="ml-1 font-medium text-gray-900">
                                      {course.time_spent}
                                    </span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Certificates Tab - Mobile Responsive */}
                {activeTab === 'certificates' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Certificates
                    </h3>
                    {!student?.certificates ||
                    student.certificates.length === 0 ? (
                      <div className="text-center py-8">
                        <FiCheckCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-base text-gray-600">Belum ada sertifikat</p>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {student.certificates.map((cert) => (
                          <div
                            key={cert.id}
                            className="border border-gray-200 rounded-md p-4"
                          >
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-gray-900 text-base">
                                  {cert.title}
                                </h4>
                                <p className="text-sm text-gray-600">
                                  Issued:{' '}
                                  {new Date(cert.issuedDate).toLocaleDateString(
                                    'id-ID',
                                  )}
                                </p>
                              </div>
                              <button className="flex items-center gap-2 px-3 py-2 text-sm text-pink-600 hover:text-pink-700 hover:bg-pink-50 rounded-md transition-colors flex-shrink-0">
                                <FiDownload className="w-4 h-4" />
                                <span className="hidden xs:inline">Download</span>
                                <span className="xs:hidden">DL</span>
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Activities Tab - Mobile Responsive */}
                {activeTab === 'activities' && (
                  <div className="space-y-4">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Recent Activities
                    </h3>
                    {!student?.activities || student.activities.length === 0 ? (
                      <div className="text-center py-8">
                        <FiBarChart2 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p className="text-base text-gray-600">Belum ada aktivitas</p>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        {student.activities.map((activity) => (
                          <div
                            key={activity.id}
                            className="flex items-start gap-3 p-3 rounded-md hover:bg-gray-50 transition-colors"
                          >
                            <div className="mt-1 flex-shrink-0">
                              {getActivityIcon(activity.type)}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium text-gray-900">
                                {activity.title}
                              </p>
                              <p className="text-sm text-gray-600">
                                {activity.course} •{' '}
                                {new Date(activity.timestamp).toLocaleString(
                                  'id-ID',
                                )}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )
}

export default StudentDetail
