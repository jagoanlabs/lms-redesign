/**
 * STUDENT MANAGEMENT API
 *
 * API ini digunakan untuk mengelola data student/participant dalam sistem LMS.
 * Ditujukan untuk mentor yang ingin melihat progress dan data student mereka.
 *
 * Fungsi yang tersedia:
 * - getAllStudents: Mengambil semua student yang ter-enroll
 * - getStudentDetail: Detail lengkap student berdasarkan ID
 * - getStudentOverview: Overview/ringkasan data student
 * - getStudentCourses: Data course yang di-enroll student
 * - exportStudentsToExcel: Export data student ke Excel (CSV)
 * - exportStudentsToPDF: Export data student ke PDF dengan table formatting
 *
 * Fitur khusus:
 * - Transform data dari berbagai endpoint (participant, mentor dashboard, enrollments)
 * - Fallback mechanism untuk berbagai format response
 * - Export data ke Excel (CSV) dan PDF (dengan jsPDF)
 * - Progress tracking dan statistics
 * - PDF generation dengan table formatting dan styling
 *
 * Digunakan untuk:
 * - Mentor: Melihat progress student mereka
 * - Admin: Monitoring student secara keseluruhan
 * - Sistem: Tracking progress dan analytics
 * - Reporting: Export data untuk analisis
 */

// API untuk Student Management (mentor)
import { API_BASE_URL, getHeaders } from '../config/baseApi'
import axios from 'axios'

// Helper function untuk convert students ke CSV
const convertStudentsToCSV = (students) => {
  const headers = [
    'ID',
    'Name',
    'Email',
    'Organization',
    'Total Courses',
    'Courses',
  ]
  const rows = students.map((student) => [
    student.id,
    student.name,
    student.email,
    student.organization,
    student.total_courses,
    student.courses.join(', '),
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map((row) => row.map((cell) => `"${cell || ''}"`).join(',')),
  ].join('\n')

  return csvContent
}

// Helper function untuk convert students ke PDF (text format)
const convertStudentsToPDF = (students) => {
  const header = 'STUDENT MANAGEMENT REPORT\n' + '='.repeat(50) + '\n\n'

  const content = students
    .map((student, index) => {
      return `${index + 1}. ${student.name}
   ID: ${student.id}
   Email: ${student.email}
   Organization: ${student.organization}
   Total Courses: ${student.total_courses}
   Courses: ${student.courses.join(', ') || 'No courses enrolled'}
   
   ${'-'.repeat(40)}
   `
    })
    .join('\n')

  return header + content
}

// Helper function untuk convert students ke PDF dengan jsPDF
const generatePDF = async (students) => {
  try {
    // Dynamic import untuk menghindari SSR issues
    const { jsPDF } = await import('jspdf')
    const autoTable = await import('jspdf-autotable')

    // Buat PDF baru
    const doc = new jsPDF()

    // Set title
    doc.setFontSize(20)
    doc.setFont('helvetica', 'bold')
    doc.text('STUDENT MANAGEMENT REPORT', 105, 20, { align: 'center' })

    // Set subtitle
    doc.setFontSize(12)
    doc.setFont('helvetica', 'normal')
    doc.text(
      `Generated on: ${new Date().toLocaleDateString('id-ID')}`,
      105,
      30,
      { align: 'center' },
    )
    doc.text(`Total Students: ${students.length}`, 105, 40, { align: 'center' })

    // Prepare table data
    const tableData = students.map((student, index) => {
      // Handle courses data dengan lebih robust
      let coursesText = 'No courses'
      if (
        student.courses &&
        Array.isArray(student.courses) &&
        student.courses.length > 0
      ) {
        coursesText = student.courses.join(', ')
      } else if (
        student.enrolledCourses &&
        Array.isArray(student.enrolledCourses) &&
        student.enrolledCourses.length > 0
      ) {
        coursesText = student.enrolledCourses.join(', ')
      }

      return [
        index + 1,
        student.name || 'N/A',
        student.email || 'N/A',
        student.organization || 'N/A',
        student.total_courses ||
          student.course_count ||
          student.courseCount ||
          0,
        coursesText,
      ]
    })

    // Add table
    autoTable.default(doc, {
      head: [
        ['No', 'Name', 'Email', 'Organization', 'Total Courses', 'Courses'],
      ],
      body: tableData,
      startY: 50,
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [236, 72, 153], // Pink color matching theme
        textColor: 255,
        fontStyle: 'bold',
      },
      alternateRowStyles: {
        fillColor: [249, 244, 245], // Light pink
      },
      columnStyles: {
        0: { cellWidth: 15 }, // No
        1: { cellWidth: 40 }, // Name
        2: { cellWidth: 50 }, // Email
        3: { cellWidth: 35 }, // Organization
        4: { cellWidth: 25 }, // Total Courses
        5: { cellWidth: 'auto' }, // Courses
      },
      margin: { top: 50, right: 10, left: 10, bottom: 20 },
      didDrawPage: function () {
        // Add summary statistics di bagian bawah
        const pageHeight = doc.internal.pageSize.height
        const currentY = pageHeight - 20

        // Calculate statistics
        const totalCourses = students.reduce(
          (sum, student) =>
            sum +
            (student.total_courses ||
              student.course_count ||
              student.courseCount ||
              0),
          0,
        )
        const organizations = new Set(
          students.map((s) => s.organization).filter(Boolean),
        )

        // Add summary text
        doc.setFontSize(10)
        doc.setFont('helvetica', 'normal')
        doc.text(
          `Summary: Total Students: ${students.length} | Total Enrollments: ${totalCourses} | Organizations: ${organizations.size}`,
          10,
          currentY,
        )

        // Add footer
        doc.setFontSize(8)
        doc.text(
          `Generated by Digital Agtech Indonesia LMS - ${new Date().toLocaleString('id-ID')}`,
          105,
          currentY - 5,
          { align: 'center' },
        )
      },
    })

    return doc
  } catch (error) {
    throw new Error('Failed to generate PDF: ' + error.message)
  }
}

// Ambil semua student untuk mentor (dari enrollments)
export async function getAllStudents() {
  try {
    const headers = getHeaders()

    // Coba endpoint participant enrollments sesuai Postman (tanpa /api/)
    try {
      const response = await axios.get(`${API_BASE_URL}/participant/enrollments`, {
        headers,
      })

      // Extract data dari response sesuai struktur Postman
      const responseData = response.data.data || response.data
      const participants = responseData.participants || []

      // Transform data ke format yang diharapkan oleh component
      const students = participants.map((participant) => ({
        id: participant.id,
        name: participant.name,
        email: participant.email,
        profile: participant.profile,
        organization: participant.organization,
        courses: participant.courses || [],
        total_courses: participant.total_courses || 0,
        course_count: participant.total_courses || 0, // untuk backward compatibility
        courseCount: participant.total_courses || 0, // untuk backward compatibility
        phone_number: participant.phone || participant.phone_number || null,
        enrolledCourses: participant.courses || [], // untuk backward compatibility
      }))

      return students
    } catch { /* empty */ }

    // Coba endpoint mentor dashboard
    try {
      const response = await axios.get(`${API_BASE_URL}/mentor/dashboard`, {
        headers,
      })

      // Extract data dari response mentor dashboard
      const data = response.data.data || response.data

      // Jika ada data students di dashboard
      if (data && data.students && Array.isArray(data.students)) {
        return data.students
      }

      // Jika ada data enrollments di dashboard
      if (data && data.enrollments && Array.isArray(data.enrollments)) {
        return transformEnrollmentsToStudents(data.enrollments)
      }

    } catch { /* empty */ }

    // Fallback ke endpoint enrollments
    const response = await axios.get(`${API_BASE_URL}/enrollments`, {
      headers,
    })

    // Extract data dari response sesuai dengan enrollmentApi.js
    const data = response.data
    let enrollments = []

    if (Array.isArray(data)) {
      enrollments = data
    } else if (data && data.data && Array.isArray(data.data)) {
      enrollments = data.data
    } else if (data && data.enrollments && Array.isArray(data.enrollments)) {
      enrollments = data.enrollments
    } else {
      return []
    }

    return transformEnrollmentsToStudents(enrollments)
  } catch (error) {
    // Handle specific error cases sesuai dengan enrollmentApi.js
    if (error.response?.status === 500) {
      throw new Error(
        'Server sedang mengalami gangguan. Silakan coba lagi dalam beberapa menit.',
      )
    } else if (error.response?.status === 401) {
      throw new Error('Sesi Anda telah berakhir. Silakan login kembali.')
    } else if (error.response?.status === 403) {
      throw new Error('Anda tidak memiliki akses ke data ini.')
    } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    } else {
      throw new Error('Terjadi kesalahan saat mengambil data student.')
    }
  }
}

// Helper function untuk transform enrollments ke students
function transformEnrollmentsToStudents(enrollments) {
  const studentMap = new Map()

  enrollments.forEach((enrollment) => {
    const participant = enrollment.participant || enrollment.user
    if (!participant) return

    const studentId = participant.id || participant.user_id
    if (!studentId) return

    if (!studentMap.has(studentId)) {
      studentMap.set(studentId, {
        id: studentId,
        name: participant.name || participant.full_name || 'Unknown',
        email: participant.email || '',
        profile: participant.profile || null,
        organization: participant.organization || 'Tidak ada afiliasi',
        courses: [],
        total_courses: 0,
        course_count: 0,
        courseCount: 0,
        phone_number: participant.phone || participant.phone_number || null,
        enrolledCourses: [],
      })
    }

    const student = studentMap.get(studentId)
    const courseName =
      enrollment.course?.title || enrollment.course_name || enrollment.course

    if (courseName && !student.courses.includes(courseName)) {
      student.courses.push(courseName)
      student.enrolledCourses.push(courseName)
      student.total_courses = student.courses.length
      student.course_count = student.courses.length
      student.courseCount = student.courses.length
    }
  })

  const students = Array.from(studentMap.values())
  return students
}

// Ambil detail student berdasarkan ID sesuai dengan struktur Postman
export async function getStudentDetail(studentId) {
  try {
    const headers = getHeaders()

    // Gunakan endpoint participant detail sesuai Postman
    const response = await axios.get(`${API_BASE_URL}/participants/${studentId}`, {
      headers,
    })

    // Extract data dari response sesuai struktur Postman
    const responseData = response.data.data || response.data

    if (!responseData) {
      throw new Error('Data participant tidak ditemukan')
    }

    // Transform data sesuai struktur Postman
    const studentData = {
      id: responseData.id || studentId,
      name: responseData.name || 'Unknown',
      email: responseData.email || '',
      organization: responseData.organization || 'Tidak ada afiliasi',
      join_date: responseData.join_date || null,
      last_active: responseData.last_active || null,
      progress_summary: responseData.progress_summary || {
        course_completion: 0,
        total_time_spent: '00:00:00',
      },
      course_progress: responseData.course_progress || [],
      // Backward compatibility fields
      profile: null,
      courses:
        responseData.course_progress?.map((course) => course.course_title) ||
        [],
      total_courses:
        responseData.total_course !== undefined
          ? responseData.total_course
          : responseData.course_progress?.length || 0,
      course_count: responseData.course_progress?.length || 0,
      courseCount: responseData.course_progress?.length || 0,
      phone_number: responseData.phone || responseData.phone_number || null,
      enrolledCourses:
        responseData.course_progress?.map((course) => course.course_title) ||
        [],
      // Tambahan field untuk certificates dan activities (kosong untuk sementara)
      certificates: [],
      activities: [],
    }

    return studentData
  } catch (error) {
    // Handle specific error cases sesuai dengan enrollmentApi.js
    if (error.response?.status === 500) {
      throw new Error(
        'Server sedang mengalami gangguan. Silakan coba lagi dalam beberapa menit.',
      )
    } else if (error.response?.status === 401) {
      throw new Error('Sesi Anda telah berakhir. Silakan login kembali.')
    } else if (error.response?.status === 403) {
      throw new Error('Anda tidak memiliki akses ke data ini.')
    } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
      throw new Error(
        'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.',
      )
    } else {
      throw new Error('Terjadi kesalahan saat mengambil data student.')
    }
  }
}

// Ambil data overview student berdasarkan ID
export async function getStudentOverview(studentId) {
  const headers = getHeaders()

  // Gunakan endpoint participant detail sesuai Postman
  const response = await axios.get(`${API_BASE_URL}/participants/${studentId}`, {
    headers,
  })

  // Extract data dari response sesuai struktur Postman
  const responseData = response.data.data || response.data

  if (!responseData) {
    throw new Error('Data participant tidak ditemukan')
  }

  // Transform data untuk overview
  const overviewData = {
    id: responseData.id || studentId,
    name: responseData.name || 'Unknown',
    email: responseData.email || '',
    organization: responseData.organization || 'Tidak ada afiliasi',
    join_date: responseData.join_date || null,
    last_active: responseData.last_active || null,
    progress_summary: responseData.progress_summary || {
      course_completion: 0,
      total_time_spent: '00:00:00',
    },
  }

  return overviewData
}

// Ambil data courses student berdasarkan ID
export async function getStudentCourses(studentId) {
  const headers = getHeaders()

  // Gunakan endpoint participant detail sesuai Postman
  const response = await axios.get(`${API_BASE_URL}/participants/${studentId}`, {
    headers,
  })

  // Extract data dari response sesuai struktur Postman
  const responseData = response.data.data || response.data

  if (!responseData) {
    throw new Error('Data participant tidak ditemukan')
  }

  // Transform data untuk courses
  const coursesData = responseData.course_progress || []

  // Transform setiap course untuk format yang lebih mudah digunakan
  const transformedCourses = coursesData.map((course) => ({
    id: course.id,
    course_title: course.course_title,
    modules: course.modules,
    time_spent: course.time_spent,
    progress: course.progress,
    created_at: course.created_at,
    updated_at: course.updated_at,
    // Tambahan field untuk kemudahan penggunaan
    enrolled_date: course.created_at,
    last_accessed: course.updated_at,
    module_count: course.modules ? course.modules.split('/')[1] || '0' : '0',
    completed_modules: course.modules
      ? course.modules.split('/')[0] || '0'
      : '0',
    progress_percentage: course.progress || '0',
  }))

  return transformedCourses
}

// Export data student ke Excel
export async function exportStudentsToExcel() {
  // headers tidak digunakan di fungsi export CSV

  // Ambil data students dulu
  const students = await getAllStudents()

  // Convert ke format Excel (CSV untuk sementara)
  const csvContent = convertStudentsToCSV(students)

  // Create download link
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.setAttribute(
    'download',
    `students_${new Date().toISOString().split('T')[0]}.csv`,
  )
  document.body.appendChild(link)
  link.click()
  link.remove()
  window.URL.revokeObjectURL(url)

  return { success: true, message: 'Excel file downloaded successfully' }
}

// Export data student ke PDF
export async function exportStudentsToPDF() {
  try {

    // Ambil data students dulu
    const students = await getAllStudents()

    // Generate PDF dengan jsPDF
    const doc = await generatePDF(students)

    // Save PDF
    const fileName = `students_report_${new Date().toISOString().split('T')[0]}.pdf`
    doc.save(fileName)

    return {
      success: true,
      message: 'PDF file downloaded successfully',
      fileName,
    }
  } catch {

    // Fallback ke text format jika PDF gagal
    try {
      const fallbackStudents = await getAllStudents()
      const pdfContent = convertStudentsToPDF(fallbackStudents)

      // Create download link untuk text
      const blob = new Blob([pdfContent], { type: 'text/plain;charset=utf-8;' })
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.setAttribute(
        'download',
        `students_${new Date().toISOString().split('T')[0]}.txt`,
      )
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      return {
        success: true,
        message: 'Text file downloaded as fallback',
        fileName: `students_${new Date().toISOString().split('T')[0]}.txt`,
      }
    } catch {
      throw new Error('Failed to export data in both PDF and text formats')
    }
  }
}
