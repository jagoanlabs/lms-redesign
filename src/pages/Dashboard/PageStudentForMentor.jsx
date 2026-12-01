import React, { useState, useEffect } from 'react'
import {
  FiSearch,
  FiFilter,
  FiUsers,
  FiMail,
  FiBook,
  FiBriefcase,
  FiDownload,
  FiEye,
} from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import DashboardHeader from '../../components/DashboardHeader'
import Sidebar from '../../components/Sidebar'
import { useSidebar } from '../../hooks/useSidebar'
import { ToastContainer, toast } from 'react-toastify'
import {
  getAllStudents,
  exportStudentsToExcel,
  exportStudentsToPDF,
} from '../../utils/api/management/studentApi'

const PageStudentForMentor = () => {
  const { isCollapsed } = useSidebar()
  const [students, setStudents] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [filterOrganization, setFilterOrganization] = useState('all')
  const [exportLoading, setExportLoading] = useState(false)
  const [selectedStudent, setSelectedStudent] = useState(null)
  const [detailLoading, setDetailLoading] = useState(false)
  const navigate = useNavigate()

  useEffect(() => {
    const mockStudents = [
      {
        id: 1,
        name: 'Ahmad Rizki',
        email: 'ahmad.rizki@email.com',
        phone_number: '081234567890',
        phone: '081234567890', // tambahan untuk kompatibilitas
        courseCount: 3,
        enrolledCourses: [
          'DevOps Fundamentals: Docker, CI/CD, dan Deployment Automation',
          'Machine Learning dan AI dengan TensorFlow untuk Pemula',
          'Web Scraping dan Data Analysis dengan Python',
        ],
        organization: 'PT Tech Solutions',
      },
      {
        id: 2,
        name: 'Sarah Putri',
        email: 'sarah.putri@email.com',
        phone_number: '081234567891',
        phone: '081234567891', // tambahan untuk kompatibilitas
        courseCount: 2,
        enrolledCourses: [
          'BlockChain Dasar - UPDATED TESTttt',
          'Javascript yeaaaaaaaaaa',
        ],
        organization: 'Digital Startup Indonesia',
      },
      {
        id: 3,
        name: 'Budi Santoso',
        email: 'budi.santoso@email.com',
        phone_number: '081234567892',
        phone: '081234567892', // tambahan untuk kompatibilitas
        courseCount: 1,
        enrolledCourses: [
          'Membangun Aplikasi Mobile E-Commerce dengan React Native',
        ],
        organization: 'Freelancer',
      },
      {
        id: 4,
        name: 'Dewi Sari',
        email: 'dewi.sari@email.com',
        phone_number: '081234567893',
        phone: '081234567893', // tambahan untuk kompatibilitas
        courseCount: 4,
        enrolledCourses: [
          'DevOps Fundamentals: Docker, CI/CD, dan Deployment Automation',
          'Machine Learning dan AI dengan TensorFlow untuk Pemula',
          'Web Scraping dan Data Analysis dengan Python',
          'BlockChain Dasar - UPDATED TESTttt',
        ],
        organization: 'PT Tech Solutions',
      },
      {
        id: 5,
        name: 'Rizki Pratama',
        email: 'rizki.pratama@email.com',
        phone_number: '081234567894',
        phone: '081234567894', // tambahan untuk kompatibilitas
        courseCount: 2,
        enrolledCourses: ['Javascript yeaaaaaaaaaa', 'Golang dasarrrrrr'],
        organization: 'Digital Startup Indonesia',
      },
    ];
    const fetchStudents = async () => {
      try {
        setLoading(true)

        // Coba API utama
        try {
          const data = await getAllStudents()

          if (data && Array.isArray(data)) {
            setStudents(data)
          } else {
            setStudents(mockStudents)
            toast.warning('Format data tidak valid, menggunakan data demo')
          }
          return
        } catch (apiError) {

          // Show specific error message
          if (apiError.message) {
            toast.error(apiError.message)
          } else {
            toast.error('Gagal memuat data dari server')
          }
        }

        // Fallback ke mock data
        setStudents(mockStudents)
        toast.warning('Menggunakan data demo karena API belum tersedia')
      } catch {
        toast.error('Gagal memuat data student')
        setStudents(mockStudents)
      } finally {
        setLoading(false)
      }
    }

    fetchStudents()
  }, [])

  // Filter students berdasarkan search term dan organization
  const filteredStudents = students.filter((student) => {
    const matchesSearch =
      (student.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (student.email || '').toLowerCase().includes(searchTerm.toLowerCase())
    const matchesOrganization =
      filterOrganization === 'all' ||
      (student.organization || '-') === filterOrganization
    return matchesSearch && matchesOrganization
  })

  // Get unique organizations untuk filter dropdown
  const organizations = [
    'all',
    ...new Set(
      students
        .map((student) => student.organization || '-')
        .filter((org) => org !== '-'),
    ),
  ]

  // Handle export to CSV
  const handleExportCSV = async () => {
    try {
      setExportLoading(true)
      await exportStudentsToExcel()
      toast.success('Export CSV berhasil')
    } catch {
      toast.error('Gagal export ke CSV')
    } finally {
      setExportLoading(false)
    }
  }

  // Handle export to PDF
  const handleExportPDF = async () => {
    try {
      setExportLoading(true)
      await exportStudentsToPDF()
      toast.success('Export PDF berhasil')
    } catch {
      toast.error('Gagal export ke PDF')
    } finally {
      setExportLoading(false)
    }
  }

  // Handle view student detail
  const handleViewDetail = async (studentId) => {
    try {
      setDetailLoading(true)
      setSelectedStudent(studentId)



      toast.success('Data detail student berhasil dimuat')

      // Navigate ke halaman detail
      navigate(`/student-management/${studentId}`)
    } catch (error) {
      toast.error(error.message || 'Gagal memuat detail student')
    } finally {
      setDetailLoading(false)
    }
  }

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-gray-50">
        <Sidebar />
        <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <div className="p-4 sm:p-6 lg:p-8">
            <div className="space-y-4 sm:space-y-6 animate-pulse">
              {/* Header Skeleton - Mobile Responsive */}
              <div className="mb-4 sm:mb-8">
                <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                  <div className="mb-6">
                    <div className="h-6 w-48 bg-gray-200 rounded mb-2"></div>
                    <div className="h-4 w-64 bg-gray-200 rounded"></div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="bg-gray-50 rounded-md p-4 sm:p-6 border border-gray-200">
                        <div className="text-center">
                          <div className="h-8 w-16 bg-gray-200 rounded mx-auto mb-2"></div>
                          <div className="h-4 w-24 bg-gray-200 rounded mx-auto"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Search and Filter Skeleton */}
              <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="h-12 bg-gray-200 rounded-md"></div>
                  </div>
                  <div className="w-full sm:w-64">
                    <div className="h-12 bg-gray-200 rounded-md"></div>
                  </div>
                </div>
                <div className="flex gap-3 mt-4">
                  <div className="h-12 w-20 bg-gray-200 rounded-md"></div>
                  <div className="h-12 w-20 bg-gray-200 rounded-md"></div>
                </div>
              </div>

              {/* Table Skeleton */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
                <div className="space-y-4 animate-pulse">
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-200">
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-4">
                      <div className="h-4 w-24 bg-gray-200 rounded"></div>
                      <div className="h-4 w-32 bg-gray-200 rounded"></div>
                      <div className="h-4 w-16 bg-gray-200 rounded"></div>
                      <div className="hidden sm:block h-4 w-16 bg-gray-200 rounded"></div>
                      <div className="hidden sm:block h-4 w-20 bg-gray-200 rounded"></div>
                      <div className="hidden sm:block h-4 w-24 bg-gray-200 rounded"></div>
                    </div>
                  </div>
                  <div className="p-4">
                    <div className="space-y-4">
                      {[...Array(5)].map((_, i) => (
                        <div key={i} className="flex items-center justify-between p-4 border border-gray-100 rounded-md">
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            <div className="w-10 h-10 bg-gray-200 rounded-md flex-shrink-0"></div>
                            <div className="space-y-2 flex-1 min-w-0">
                              <div className="h-4 w-32 bg-gray-200 rounded"></div>
                              <div className="h-3 w-24 bg-gray-200 rounded"></div>
                            </div>
                          </div>
                          <div className="flex gap-2 flex-shrink-0">
                            <div className="h-6 w-16 bg-gray-200 rounded-md"></div>
                            <div className="h-6 w-16 bg-gray-200 rounded-md"></div>
                            <div className="h-6 w-16 bg-gray-200 rounded-md"></div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className={`flex-1 transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="p-4 sm:p-6 lg:p-8">
            {/* Header Section - tanpa kartu statistik */}
            <div className="mb-6">
              <div className="bg-white rounded-md p-4 sm:p-6 shadow-sm border border-gray-100">
                <div className="mb-1">
                  <h1 className="text-xl font-semibold text-gray-900">
                    Student Management
                  </h1>
                  <p className="text-sm text-gray-600">
                    Kelola dan pantau data student yang mengikuti course Anda
                  </p>
                </div>
              </div>
            </div>

            {/* Search, Filter, and Export - Mobile Responsive */}
            <div className="bg-white rounded-md p-4 sm:p-6 mb-6 shadow-sm border border-gray-100">
              <div className="flex flex-col gap-4">
                {/* Search and Filter Row - Mobile Responsive */}
                <div className="flex flex-col sm:flex-row gap-4">
                  {/* Search */}
                  <div className="flex-1">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Cari student berdasarkan nama atau email..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                      />
                    </div>
                  </div>

                  {/* Filter Organization */}
                  <div className="w-full sm:w-64">
                    <div className="relative">
                      <FiFilter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <select
                        value={filterOrganization}
                        onChange={(e) => setFilterOrganization(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors appearance-none bg-white text-sm"
                      >
                        {organizations.map((org) => (
                          <option key={org} value={org}>
                            {org === 'all' ? 'Semua Afiliasi' : org}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Export Buttons - Mobile Responsive */}
                <div className="flex gap-3">
                  <button
                    onClick={handleExportCSV}
                    disabled={exportLoading || students.length === 0}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex-1 sm:flex-none"
                    title="Export ke CSV"
                  >
                    <FiDownload className="w-4 h-4" />
                    <span>CSV</span>
                  </button>
                  <button
                    onClick={handleExportPDF}
                    disabled={exportLoading || students.length === 0}
                    className="flex items-center justify-center gap-2 px-4 py-3 bg-red-600 text-white rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors text-sm flex-1 sm:flex-none"
                    title="Export ke PDF"
                  >
                    <FiDownload className="w-4 h-4" />
                    <span>PDF</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Table - Mobile Responsive */}
            <div className="bg-white rounded-md shadow-sm border border-gray-100 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="bg-gray-50 border-b border-gray-200">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2 sm:w-auto">
                          NAMA STUDENT
                        </th>
                        <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Email
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-1/2 sm:w-auto">
                          JUMLAH KURSUS
                        </th>
                        <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Kontak
                        </th>
                        <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Afiliasi
                        </th>
                        <th className="hidden sm:table-cell px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Aksi
                        </th>
                        <th className="sm:hidden px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-20">
                          A
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td
                            colSpan="6"
                            className="px-4 py-8 text-center text-gray-500"
                          >
                            <FiUsers className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                            <p className="text-lg font-medium">
                              Tidak ada data student
                            </p>
                            <p className="text-sm">
                              Coba ubah filter atau search term Anda
                            </p>
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((student) => (
                          <tr
                            key={student.id}
                            className="hover:bg-gray-50 transition-colors"
                          >
                            <td className="px-4 py-4 w-1/2 sm:w-auto">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 bg-pink-100 rounded-md flex items-center justify-center flex-shrink-0">
                                  <span className="text-sm font-medium text-pink-600">
                                    {student.name
                                      .split(' ')
                                      .map((n) => n[0])
                                      .join('')
                                      .toUpperCase()}
                                  </span>
                                </div>
                                <div className="min-w-0 flex-1">
                                  <p className="text-sm font-medium text-gray-900 truncate">
                                    {student.name}
                                  </p>
                                  {/* Show email on mobile */}
                                  <p className="text-xs text-gray-500 truncate sm:hidden">
                                    {student.email}
                                  </p>
                                </div>
                              </div>
                            </td>
                            <td className="hidden sm:table-cell px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <FiMail className="w-4 h-4 text-gray-400 mr-2" />
                                <p className="text-sm text-gray-900">
                                  {student.email}
                                </p>
                              </div>
                            </td>
                            <td className="px-4 py-4 w-1/2 sm:w-auto">
                              {/* Show course names if available - Mobile responsive */}
                              {student.courses &&
                                student.courses.length > 0 && (
                                  <div>
                                    <div className="text-xs text-gray-600 space-y-1">
                                      {student.courses.slice(0, 1).map((course, index) => (
                                        <div
                                          key={index}
                                          className="flex items-start"
                                        >
                                          <div className="w-1 h-1 bg-gray-400 rounded-md mt-1.5 mr-2 flex-shrink-0"></div>
                                          <span className="leading-relaxed break-words text-xs">
                                            {course.length > 15 ? course.substring(0, 15) + '...' : course}
                                          </span>
                                        </div>
                                      ))}
                                      {student.courses.length > 1 && (
                                        <div className="text-xs text-gray-500">
                                          +{student.courses.length - 1} lainnya
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                )}
                            </td>
                            <td className="hidden sm:table-cell px-4 py-4">
                              <div className="space-y-1">
                                {student.phone_number || student.phone ? (
                                  <div className="flex items-center">
                                    <div className="w-1.5 h-1.5 bg-pink-500 rounded-md mr-2"></div>
                                    <p className="text-xs text-gray-600">
                                      {student.phone_number || student.phone}
                                    </p>
                                  </div>
                                ) : (
                                  <div className="flex items-center">
                                    <div className="w-1.5 h-1.5 bg-gray-300 rounded-md mr-2"></div>
                                    <p className="text-xs text-gray-400">
                                      Tidak ada kontak
                                    </p>
                                  </div>
                                )}
                              </div>
                            </td>
                            <td className="hidden sm:table-cell px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <FiBriefcase className="w-4 h-4 text-gray-400 mr-2" />
                                <span className="text-sm text-gray-900">
                                  {student.organization || 'Tidak ada afiliasi'}
                                </span>
                              </div>
                            </td>
                            <td className="hidden sm:table-cell px-4 py-4 whitespace-nowrap">
                              <button
                                onClick={() => handleViewDetail(student.id)}
                                disabled={
                                  detailLoading &&
                                  selectedStudent === student.id
                                }
                                className="flex items-center justify-center px-3 py-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                title="Lihat detail student"
                              >
                                {detailLoading &&
                                selectedStudent === student.id ? (
                                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-md animate-spin"></div>
                                ) : (
                                  <FiEye className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                            {/* Mobile Action Button - Show as floating button */}
                            <td className="sm:hidden px-4 py-4 w-20">
                              <button
                                onClick={() => handleViewDetail(student.id)}
                                disabled={
                                  detailLoading &&
                                  selectedStudent === student.id
                                }
                                className="w-full flex items-center justify-center px-2 py-2 text-sm text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed border border-gray-200 hover:border-pink-200"
                                title="Lihat detail student"
                              >
                                {detailLoading &&
                                selectedStudent === student.id ? (
                                  <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-md animate-spin"></div>
                                ) : (
                                  <FiEye className="w-4 h-4" />
                                )}
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
            </div>

            {/* Results Summary - Mobile Responsive */}
            {filteredStudents.length > 0 && (
              <div className="mt-3 sm:mt-4 text-xs sm:text-sm text-gray-600">
                Menampilkan {filteredStudents.length} dari {students.length}{' '}
                student
                {searchTerm && ` untuk "${searchTerm}"`}
                {filterOrganization !== 'all' && ` dari ${filterOrganization}`}
              </div>
            )}
        </div>
      </div>
      {/* Toast container positioned at top-right */}
      <ToastContainer position="top-right" />
    </div>
  )
}

export default PageStudentForMentor
