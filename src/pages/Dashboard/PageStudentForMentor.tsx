import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiBook,
  FiBriefcase,
  FiDownload,
  FiEye,
  FiMail,
  FiSearch,
  FiUsers,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../components/DashboardLayout'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { Input } from '../../components/ui/input'
import {
  exportStudentsToExcel,
  exportStudentsToPDF,
} from '../../utils/api/management/studentApi'
import { useMentorStudents } from '../../hooks/queries/account'

// Array kosong tetap agar useMemo tidak dihitung ulang setiap render selama memuat
const NO_STUDENTS: never[] = []

interface StudentRow {
  id: number | string
  name: string
  email: string
  phone_number?: string
  phone?: string
  organization?: string
  courseCount?: number
  enrolledCourses?: string[]
}

const PageStudentForMentor: React.FC = () => {
  const navigate = useNavigate()
  const studentsQuery = useMentorStudents()
  const students = (studentsQuery.data ?? NO_STUDENTS) as StudentRow[]
  const loading = studentsQuery.isPending
  const [searchTerm, setSearchTerm] = useState('')
  const [filterOrganization, setFilterOrganization] = useState('all')
  const [exportLoading, setExportLoading] = useState(false)

  // Pesan error tetap muncul sebagai toast, sekali per kegagalan
  const studentsError = studentsQuery.isError ? (studentsQuery.error as Error)?.message || 'Gagal memuat daftar siswa' : null
  useEffect(() => {
    if (studentsError) toast.error(studentsError)
  }, [studentsError])

  const organizations = useMemo(() => {
    const unique = new Set(
      students.map((s) => s.organization || '').filter((org) => org && org !== '-'),
    )
    return ['all', ...Array.from(unique)]
  }, [students])

  const filteredStudents = useMemo(() => {
    const q = searchTerm.trim().toLowerCase()
    return students.filter((s) => {
      const matchQuery =
        !q ||
        (s.name || '').toLowerCase().includes(q) ||
        (s.email || '').toLowerCase().includes(q)
      const matchOrg =
        filterOrganization === 'all' || (s.organization || '-') === filterOrganization
      return matchQuery && matchOrg
    })
  }, [students, searchTerm, filterOrganization])

  const totalEnrollments = useMemo(
    () =>
      students.reduce(
        (sum, s) => sum + (s.courseCount ?? s.enrolledCourses?.length ?? 0),
        0,
      ),
    [students],
  )

  const handleExport = async (type: 'csv' | 'pdf') => {
    try {
      setExportLoading(true)
      if (type === 'csv') {
        await exportStudentsToExcel()
        toast.success('Export CSV berhasil')
      } else {
        await exportStudentsToPDF()
        toast.success('Export PDF berhasil')
      }
    } catch {
      toast.error(`Gagal export ke ${type.toUpperCase()}`)
    } finally {
      setExportLoading(false)
    }
  }

  return (
    <DashboardLayout title="Daftar Siswa">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
              Daftar Siswa
            </h1>
            <p className="text-sm text-[#4A5A4A]">
              Pantau peserta yang terdaftar pada kursus Anda.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={exportLoading}
              onClick={() => handleExport('csv')}
            >
              <FiDownload className="w-4 h-4" />
              <span>Export CSV</span>
            </Button>
            <Button
              variant="primary"
              size="sm"
              disabled={exportLoading}
              onClick={() => handleExport('pdf')}
            >
              <FiDownload className="w-4 h-4" />
              <span>Export PDF</span>
            </Button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                <FiUsers className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#4A5A4A]">Total Siswa</p>
                <p className="text-2xl font-bold text-[#1A1F1A]">{students.length}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                <FiBook className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#4A5A4A]">Total Pendaftaran</p>
                <p className="text-2xl font-bold text-[#1A1F1A]">{totalEnrollments}</p>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-5 flex items-center gap-4">
              <div className="w-11 h-11 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                <FiBriefcase className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-medium text-[#4A5A4A]">Instansi</p>
                <p className="text-2xl font-bold text-[#1A1F1A]">
                  {Math.max(0, organizations.length - 1)}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Search & Filter */}
        <Card>
          <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <FiSearch className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <Input
                placeholder="Cari nama atau email siswa..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <select
              value={filterOrganization}
              onChange={(e) => setFilterOrganization(e.target.value)}
              className="h-11 px-3.5 rounded-xl border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
            >
              {organizations.map((org) => (
                <option key={org} value={org}>
                  {org === 'all' ? 'Semua Instansi' : org}
                </option>
              ))}
            </select>
          </CardContent>
        </Card>

        {/* Student List */}
        {loading ? (
          <Card>
            <CardContent className="p-6 space-y-3 animate-pulse">
              {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-14 rounded-xl bg-[#F7FAF7]" />
              ))}
            </CardContent>
          </Card>
        ) : filteredStudents.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                <FiUsers className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1A1F1A]">Belum ada siswa</h3>
              <p className="text-sm text-[#4A5A4A]">
                Tidak ada data siswa yang cocok dengan filter pencarian Anda.
              </p>
            </CardContent>
          </Card>
        ) : (
          <Card className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-[#F7FAF7] border-b border-[#DDEADD] text-xs uppercase text-[#4A5A4A]">
                  <tr>
                    <th className="px-5 py-3.5 font-semibold">Siswa</th>
                    <th className="px-5 py-3.5 font-semibold">Instansi</th>
                    <th className="px-5 py-3.5 font-semibold">Kontak</th>
                    <th className="px-5 py-3.5 font-semibold">Kursus</th>
                    <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DDEADD]">
                  {filteredStudents.map((student) => (
                    <tr
                      key={student.id}
                      className="hover:bg-[#F7FAF7]/70 transition-colors"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-[#1A1F1A]">{student.name}</p>
                        <p className="text-xs text-[#4A5A4A] inline-flex items-center gap-1">
                          <FiMail className="w-3 h-3" />
                          <span>{student.email}</span>
                        </p>
                      </td>
                      <td className="px-5 py-3.5 text-[#4A5A4A]">
                        {student.organization || '-'}
                      </td>
                      <td className="px-5 py-3.5 text-[#4A5A4A]">
                        {student.phone_number || student.phone || '-'}
                      </td>
                      <td className="px-5 py-3.5">
                        <Badge variant="success">
                          {student.courseCount ?? student.enrolledCourses?.length ?? 0} Kursus
                        </Badge>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <Button
                          size="sm"
                          variant="subtle"
                          onClick={() => navigate(`/student-management/${student.id}`)}
                        >
                          <FiEye className="w-3.5 h-3.5" />
                          <span>Detail</span>
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}
      </div>
    </DashboardLayout>
  )
}

export default PageStudentForMentor
