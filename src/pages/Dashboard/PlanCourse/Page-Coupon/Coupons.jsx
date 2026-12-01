import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardHeader from '../../../../components/DashboardHeader'
import TabResponsive from '../../../../components/Tab'
import { useSidebar } from '../../../../hooks/useSidebar'
import {
  FiGift,
  FiPlus,
} from 'react-icons/fi'
import { useCoupons } from './hooks'
import { CouponForm, CouponList } from './components'

const Coupons = () => {
  const { isCollapsed } = useSidebar()
  const location = useLocation()

  // Check user role
  const userRole = localStorage.getItem('role') || 'mentor'
  const isMentor = userRole === 'mentor'

  // State untuk UI
  const [showForm, setShowForm] = useState(false)

  // Ambil courseId dengan cara yang konsisten seperti CourseLandingPage
  const [courseId, setCourseId] = useState(() => {
    // 1. Coba ambil dari location.state (prioritas tertinggi)
    let course = location.state?.course
    // Course from location.state

    // 2. Jika tidak ada di location.state, coba dari localStorage
    if (!course) {
      const saved = localStorage.getItem('lastCourse')
      if (saved) {
        course = JSON.parse(saved)
        // Course from localStorage
      }
    }

    // Course data loaded

    // 3. Coba ambil dari URL params sebagai fallback
    const urlParams = new URLSearchParams(window.location.search)
    const courseIdFromUrl = urlParams.get('courseId')

    // 4. Gunakan default jika tidak ada
    const finalCourseId =
      course?.id || courseIdFromUrl || '019878db-2fe1-73aa-8f3c-48cd722113c8'

    // CourseId sources determined

    return finalCourseId
  })

  // Custom hook untuk coupon management
  const {
    coupons,
    loading,
    courseInfo,
    form,
    isEditing,
    handleFormChange,
    handleEdit,
    handleDelete,
    handleToggleStatus,
    handleSubmit,
    resetForm,
    isCouponActive,
    formatCurrency,
    formatDate,
  } = useCoupons(courseId)

  // Auto-save functionality - Simpan form data ke localStorage setiap ada perubahan
  useEffect(() => {
    if (courseId && (form.name || form.description || form.code || form.discount_value || form.start_date || form.end_date || form.max_usage)) {
      const formData = {
        ...form,
        courseId,
        lastSaved: Date.now()
      }
      localStorage.setItem(
        `couponForm_${courseId}`,
        JSON.stringify(formData),
      )
      // Auto-saved form data
    }
  }, [form, courseId])

  // Auto-save notification untuk user
  useEffect(() => {
    if (courseId && (form.name || form.description || form.code || form.discount_value || form.start_date || form.end_date || form.max_usage)) {
      // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
      window.dispatchEvent(new CustomEvent('couponDataSaved', {
        detail: { courseId, timestamp: Date.now() }
      }))
    }
  }, [form, courseId])

  // Listen untuk event save dari sidebar
  useEffect(() => {
    const handleSidebarSave = (event) => {
      const { courseId: eventCourseId } = event.detail
      if (eventCourseId === courseId) {
        // Sidebar save requested
        // Trigger auto-save dengan memanggil handleSubmit
        if (form.name || form.description || form.code || form.discount_value || form.start_date || form.end_date || form.max_usage) {
          // Auto-saving coupon data
          // Simpan ke localStorage dengan key yang berbeda untuk mencegah konflik
          const formData = {
            ...form,
            courseId,
            lastSaved: Date.now()
          }
          localStorage.setItem(`couponForm_${courseId}`, JSON.stringify(formData))
          // Auto-saved to localStorage
          
          // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
          window.dispatchEvent(new CustomEvent('couponDataSaved', {
            detail: { courseId, timestamp: Date.now() }
          }))
        }
      }
    }

    window.addEventListener('sidebarSaveRequested', handleSidebarSave)
    return () => window.removeEventListener('sidebarSaveRequested', handleSidebarSave)
  }, [courseId, form])

  // Using courseId and URL info

  // Effect untuk mendeteksi perubahan courseId dan reload data
  useEffect(() => {
    // Cek apakah ada perubahan courseId dari location.state atau localStorage
    let course = location.state?.course

    if (!course) {
      const saved = localStorage.getItem('lastCourse')
      if (saved) {
        course = JSON.parse(saved)
      }
    }

    const courseIdFromUrl = new URLSearchParams(window.location.search).get(
      'courseId',
    )
    const newCourseId = course?.id || courseIdFromUrl

    if (newCourseId && newCourseId !== courseId) {
      // CourseId changed
      setCourseId(newCourseId)
    }
  }, [courseId, location.state])

  // Function untuk handle form submit dengan close form
  const handleFormSubmit = async (e) => {
    const success = await handleSubmit(e)
    if (success) {
      setShowForm(false)
    }
  }

  // Function untuk handle edit dengan show form
  const handleEditCoupon = (coupon) => {
    handleEdit(coupon)
    setShowForm(true)
  }

  // Function untuk close form dengan reset
  const handleCloseForm = () => {
    setShowForm(false)
    resetForm()
  }

  // Function untuk show form
  const handleShowForm = () => {
    setShowForm(true)
  }

  return (
    <div className="flex bg-white min-h-screen">
      <TabResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {loading ? (
            <div className="space-y-4 animate-pulse">
              {/* Header Section Skeleton */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-8 h-8 bg-gray-200 rounded-md"></div>
                  <div className="space-y-2">
                    <div className="h-8 w-48 bg-gray-200 rounded"></div>
                    <div className="h-4 w-64 bg-gray-200 rounded"></div>
                  </div>
                </div>
              </div>

              {/* Stats Cards Skeleton */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-4 sm:mb-6">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="bg-white rounded-md shadow-sm p-4 sm:p-6 border border-gray-100">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gray-200 rounded-md"></div>
                      <div className="space-y-2">
                        <div className="h-6 w-8 bg-gray-200 rounded"></div>
                        <div className="h-3 w-20 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Create Coupon Button Skeleton */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 sm:p-6">
                <div className="text-center space-y-3">
                  <div className="h-4 w-64 bg-gray-200 rounded mx-auto"></div>
                  <div className="h-12 w-full bg-gray-200 rounded-md"></div>
                </div>
              </div>

              {/* Coupons List Skeleton */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <div className="space-y-4">
                  {/* Header Skeleton */}
                  <div className="flex items-center justify-between mb-3 sm:mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 sm:w-10 sm:h-10 bg-gray-200 rounded-md"></div>
                      <div className="space-y-2">
                        <div className="h-5 w-32 bg-gray-200 rounded"></div>
                        <div className="h-3 w-48 bg-gray-200 rounded"></div>
                      </div>
                    </div>
                  </div>

                  {/* Coupons Skeleton */}
                  <div className="space-y-3 sm:space-y-4">
                    {[...Array(3)].map((_, i) => (
                      <div key={i} className="bg-gray-50 rounded-md p-3 sm:p-4 border border-gray-200">
                        <div className="flex items-center justify-between">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 sm:gap-3 mb-2">
                              <div className="h-6 w-20 bg-gray-200 rounded border"></div>
                              <div className="h-5 w-16 bg-gray-200 rounded-full"></div>
                            </div>
                            <div className="h-5 w-40 bg-gray-200 rounded mb-1"></div>
                            <div className="h-3 w-64 bg-gray-200 rounded mb-2"></div>
                            <div className="flex flex-wrap items-center gap-2 sm:gap-4">
                              <div className="h-3 w-16 bg-gray-200 rounded"></div>
                              <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
                              <div className="h-3 w-12 bg-gray-200 rounded"></div>
                              <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
                              <div className="h-3 w-20 bg-gray-200 rounded"></div>
                              <div className="h-3 w-3 bg-gray-200 rounded-full"></div>
                              <div className="h-3 w-24 bg-gray-200 rounded"></div>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 sm:gap-2 ml-2 sm:ml-4">
                            <div className="w-6 h-6 bg-gray-200 rounded-md"></div>
                            <div className="w-6 h-6 bg-gray-200 rounded-md"></div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Tips Section Skeleton */}
              <div className="bg-gradient-to-r from-pink-50 to-purple-50 rounded-md p-3 sm:p-4 border border-pink-100 mb-0">
                <div className="space-y-3">
                  <div className="h-6 w-40 bg-gray-200 rounded"></div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 sm:gap-3">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="flex items-start gap-2 sm:gap-3">
                        <div className="w-1.5 h-1.5 sm:w-2 sm:h-2 bg-gray-200 rounded-full mt-1.5 sm:mt-2 flex-shrink-0"></div>
                        <div className="h-4 w-full bg-gray-200 rounded"></div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <>
              {/* Header Section */}
              <div className="mb-6">
                <h1 className="text-xl font-semibold text-gray-900">
                  Kupon Kursus
                </h1>
                <p className="text-sm text-gray-600">
                  Kelola kupon diskon untuk{' '}
                  <span className="font-semibold text-pink-600">
                    {courseInfo?.title || 'kursus ini'}
                  </span>
                </p>
              </div>

              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
                <div className="bg-white rounded-md shadow-sm p-6 border border-gray-200">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {coupons.filter((c) => isCouponActive(c)).length}
                  </div>
                  <div className="text-sm text-gray-500">
                    Kupon Aktif
                  </div>
                </div>

                <div className="bg-white rounded-md shadow-sm p-6 border border-gray-200">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {coupons.length}
                  </div>
                  <div className="text-sm text-gray-500">
                    Total Kupon
                  </div>
                </div>

                <div className="bg-white rounded-md shadow-sm p-6 border border-gray-200">
                  <div className="text-3xl font-bold text-gray-900 mb-1">
                    {coupons.filter((c) => !isCouponActive(c)).length}
                  </div>
                  <div className="text-sm text-gray-500">
                    Tidak Aktif
                  </div>
                </div>
              </div>

              {/* Main Content */}
              <div className="space-y-4">
                {/* Create Coupon Form */}
                {showForm && (
                  <CouponForm
                    form={form}
                    isEditing={isEditing}
                    loading={loading}
                    onFormChange={handleFormChange}
                    onSubmit={handleFormSubmit}
                    onClose={handleCloseForm}
                    isMentor={isMentor}
                    courseInfo={courseInfo}
                  />
                )}


                {/* Coupons List */}
                <CouponList
                  coupons={coupons}
                  loading={false}
                  isMentor={isMentor}
                  isCouponActive={isCouponActive}
                  formatCurrency={formatCurrency}
                  formatDate={formatDate}
                  onEdit={handleEditCoupon}
                  onDelete={handleDelete}
                  onToggleStatus={handleToggleStatus}
                  onShowForm={handleShowForm}
                  courseId={courseId}
                  courseInfo={courseInfo}
                />

                {/* Tips Section */}
                <div className="bg-pink-50 rounded-md p-4 border border-pink-200">
                  <h3 className="text-base font-semibold text-gray-900 mb-2">
                    Tips Kupon Kursus
                  </h3>
                  <div className="space-y-2 text-xs text-gray-600">
                    <p>• Gunakan kode yang mudah diingat seperti 'WELCOME10' atau 'STUDENT20'</p>
                    <p>• Atur tanggal kadaluarsa untuk menciptakan urgensi pendaftaran</p>
                    <p>• Batasi penggunaan untuk mengelola kapasitas siswa per kursus</p>
                    <p>• Kupon ini hanya berlaku untuk kursus yang sedang dikelola</p>
                  </div>
                </div>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  )
}

export default Coupons
