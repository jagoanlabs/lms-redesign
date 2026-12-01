import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import ValidateCoupon from './ValidateCoupon'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { getAllEnrollments } from '../../../../utils/api/courses/enrollmentApi'
import { FiShoppingCart, FiX } from 'react-icons/fi'
import { RxCross2 } from 'react-icons/rx'

// Error Modal Component for Role-based Access Control
const RoleErrorModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      {/* Backdrop - Transparent, no blur */}
      <div
        className="absolute inset-0 bg-transparent"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-2xl max-w-sm w-full mx-4 transform transition-all border border-gray-200">
        <div className="p-6 text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-red-100 mb-4">
            <div className="text-red-600">
              <RxCross2 className="w-8 h-8" />
            </div>
          </div>
          
          {/* Message */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Akses Ditolak
          </h3>
          <p className="text-gray-600 mb-4">
            Hanya student yang dapat melakukan pembelian kursus.
          </p>
          
          {/* OK Button */}
          <button
            onClick={onClose}
            className="mt-4 px-6 py-2 bg-red-600 text-white font-semibold rounded-lg hover:bg-red-700 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

// Props: course (object), formatRupiah (function), onAddedToCart (function)
const CardDetailCourse = ({ course, formatRupiah, onAddedToCart }) => {
  // Renamed to _handleAddToCart to avoid ESLint unused-var error while button is commented out
  const _handleAddToCart = () => {
    try {
      const newItem = {
        id: course.id,
        title: course.title,
        price: course.price,
        thumbnail: course.thumbnail,
        discount: course.discount,
        original_price: course.original_price,
      }
      
      // Trigger parent untuk buka popup dan add to cart via CartContext
      if (typeof onAddedToCart === 'function') {
        onAddedToCart(newItem)
      }
    } catch (e) {
      console.error('Gagal menambahkan ke keranjang:', e)
      alert('Gagal menambahkan ke keranjang.')
    }
  }
  const navigate = useNavigate()
  const [enrollmentStatus, setEnrollmentStatus] = useState(null)
  
  // State for role error modal
  const [showRoleError, setShowRoleError] = useState(false)
  

  // Helper function untuk menentukan apakah course gratis
  const isFreeCourse = (price) => {
    const numericPrice = Number(price)
    return (
      isNaN(numericPrice) ||
      numericPrice === 0 ||
      price === null ||
      price === undefined ||
      price === '' ||
      price === '0'
    )
  }

  // Helper function untuk menampilkan harga course
  const displayCoursePrice = (price) => {
    if (isFreeCourse(price)) {
      return <span className="text-black font-bold">FREE</span>
    }
    return formatRupiah
      ? formatRupiah(price)
      : `Rp ${Number(price).toLocaleString('id-ID')}`
  }

  // Helper untuk konversi harga (string/number) ke number murni
  const parsePriceToNumber = (value) => {
    if (value === null || value === undefined) return NaN
    if (typeof value === 'number') return value
    const digits = String(value).replace(/[^\d]/g, '')
    if (!digits) return NaN
    return parseInt(digits, 10)
  }

  // Kupon akan diproses di komponen ValidateCoupon; tidak perlu state lokal di sini

  // Safe thumbnail resolver
  const resolveThumbnailUrl = (thumb) => {
    return getAssetUrl(thumb)
  }

  // Fetch enrollment status for this course to detect approval state
  useEffect(() => {
    let isMounted = true
    const fetchStatus = async () => {
      try {
        const token =
          localStorage.getItem('token') || sessionStorage.getItem('token')
        if (!token) {
          if (isMounted) setEnrollmentStatus(null)
          return
        }
        const enrollments = await getAllEnrollments()
        const list = Array.isArray(enrollments) ? enrollments : []
        const forThisCourse = list.filter((e) => String(e.course_id) === String(course.id))
        // Prefer approved > pending > rejected > anything
        const approved = forThisCourse.find((e) => e.status === 'approved')
        const pending = forThisCourse.find((e) => e.status === 'pending')
        const rejected = forThisCourse.find((e) => e.status === 'rejected')
        // Also check for any enrollment (regardless of status) to prevent duplicate enrollment
        const anyEnrollment = forThisCourse.length > 0 ? forThisCourse[0] : null
        const status = approved?.status || pending?.status || rejected?.status || (anyEnrollment ? 'enrolled' : null)
        if (isMounted) setEnrollmentStatus(status)
      } catch (err) {
        console.warn('[CardDetailCourse] Failed to fetch enrollments:', err?.message)
        if (isMounted) setEnrollmentStatus(null)
      }
    }
    if (course?.id) fetchStatus()
    return () => {
      isMounted = false
    }
  }, [course?.id])
  
  if (!course) return null
  const handleBuyNow = async () => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token')
    const role =
      localStorage.getItem('role') || sessionStorage.getItem('role') || 'participant'

    // Check if user is mentor/admin - show error modal instead of redirecting
    if (role === 'mentor' || role === 'admin') {
      setShowRoleError(true)
      return
    }

    // Jika enrollment sudah di-approve (berbayar yang disetujui)
    if (!isFreeCourse(course.price) && enrollmentStatus === 'approved') {
      // Tampilkan halaman "Selamat bergabung" terlebih dulu hanya SEKALI per course
      const welcomeKey = `welcomeShown_course_${course.id}`
      const alreadyWelcomed = localStorage.getItem(welcomeKey) === '1'

      if (!token) {
        const redirectTarget = alreadyWelcomed
          ? `/student/course/${course.id}`
          : `/student/course?welcome=1&courseId=${encodeURIComponent(course.id)}`
        navigate(`/login?redirect=${encodeURIComponent(redirectTarget)}`)
        return
      }

      if (!alreadyWelcomed) {
        // tandai agar next time langsung start course
        try { 
          localStorage.setItem(welcomeKey, '1') 
        } catch (e) { 
          console.warn('[CardDetailCourse] Failed to persist welcome flag:', e)
        }
        const welcomeTarget = `/student/course?welcome=1&courseId=${encodeURIComponent(course.id)}`
        navigate(welcomeTarget)
        return
      }

      // Jika sudah pernah melihat welcome, langsung mulai course
      const learnTarget = `/student/course/${course.id}`
      navigate(learnTarget)
      return
    }

    // Jika user sudah terdaftar (enrolled) tapi belum approved
    if (!isFreeCourse(course.price) && enrollmentStatus === 'enrolled') {
      // Redirect ke dashboard course untuk melihat status pendaftaran
      if (!token) {
        navigate(`/login?redirect=${encodeURIComponent('/student/course')}`)
        return
      }
      navigate('/student/course')
      return
    }

    // Jika course gratis
    if (isFreeCourse(course.price)) {
      // Harus login untuk membuat enrollment
      if (!token) {
        // Redirect ke login dengan redirect ke detail course (bukan langsung ke welcome)
        const detailCourseUrl = `/course/${course.id}`
        navigate(`/login?redirect=${encodeURIComponent(detailCourseUrl)}`)
        return
      }

      // Jika sudah pernah enroll, langsung ke course
      if (enrollmentStatus === 'approved' || enrollmentStatus === 'enrolled') {
        const learnTarget = `/student/course/${course.id}`
        navigate(learnTarget)
        return
      }

      // Jika belum enroll, tampilkan modal welcome dan buat enrollment
      const freeTarget = `/student/course?welcome=1&courseId=${encodeURIComponent(course.id)}`
      navigate(freeTarget)
      return
    }

    // Course berbayar
    const paidTarget = `/student/payment/${course.id}`
    if (token) {
      // Kirim state course agar halaman Payment bisa render instan tanpa fetch ulang
      navigate(paidTarget, { state: { course } })
    } else {
      // Include course data in redirect URL for better UX after login
      const courseData = {
        id: course.id,
        title: course.title,
        price: course.price,
        original_price: course.original_price,
        discount: course.discount,
        thumbnail: course.thumbnail,
        mentor: course.mentor
      }
      const redirectUrl = `${paidTarget}?courseData=${encodeURIComponent(JSON.stringify(courseData))}`
      navigate(`/login?redirect=${encodeURIComponent(redirectUrl)}`)
    }
  }
  return (
    <div className="bg-white shadow-[0_12px_40px_rgba(26,70,2,0.08)] border border-[#DDEADD] flex flex-col items-stretch p-0 w-full lg:rounded-[20px] overflow-hidden">
      {/* Only show thumbnail on desktop */}
      <div className="w-full bg-[#F7FAF7] justify-center items-center hidden lg:flex">
        <div className="w-full aspect-[16/10] overflow-hidden bg-[#F7FAF7]">
          <img
            src={resolveThumbnailUrl(course.thumbnail)}
            alt={course.title}
            className="object-cover w-full h-full"
          />
        </div>
      </div>

      {/* Desktop Content */}
      <div className="hidden lg:block p-6 w-full">
        <div className="flex flex-col w-full space-y-4">
          {(() => {
            const originalPriceNum = parsePriceToNumber(
              course?.original_price ?? course?.price
            )
            const discountPct = Number(course?.discount) || 0
            const hasDiscount =
              discountPct > 0 && !isNaN(originalPriceNum) && originalPriceNum > 0
            const discountedPriceNum = hasDiscount
              ? Math.max(
                  0,
                  Math.round(
                    originalPriceNum - (originalPriceNum * discountPct) / 100,
                  ),
                )
              : originalPriceNum

            // FREE if final price is 0
            if (!isNaN(discountedPriceNum) && discountedPriceNum === 0) {
              return (
                <div className="text-[#1A4602] font-bold text-3xl w-full text-left">
                  FREE
                </div>
              )
            }

            return (
              <div className="w-full text-left">
                <div className="flex items-baseline gap-3">
                  <span className="text-[#1A4602] font-bold text-3xl">
                    {displayCoursePrice(discountedPriceNum)}
                  </span>
                  {hasDiscount && (
                    <span className="text-[#4A5A4A]/60 line-through text-base">
                      {displayCoursePrice(originalPriceNum)}
                    </span>
                  )}
                </div>
              </div>
            )
          })()}
          <div className="flex items-stretch gap-3">
            <button
              className="flex-1 px-5 py-3.5 bg-[#587B18] text-white font-semibold shadow-sm transition text-base rounded-full hover:bg-[#4A6A12] cursor-pointer"
              onClick={handleBuyNow}
            >
              {isFreeCourse(course.price)
                ? enrollmentStatus === 'approved' || enrollmentStatus === 'enrolled'
                  ? 'Mulai Belajar'
                  : 'Dapatkan'
                : enrollmentStatus === 'approved'
                ? 'Mulai Belajar'
                : enrollmentStatus === 'enrolled'
                ? 'Sudah Terdaftar'
                : 'Beli Sekarang'}
            </button>
          </div>
        </div>

        {/* Kupon section */}
        <div className="w-full mt-4 pt-4 border-t border-[#DDEADD]">
          <ValidateCoupon />

          {/* Contoh Kupon */}
          <div className="mt-3 border border-dashed border-[#D6DFBD] bg-[#F7FAF7] rounded-xl p-3">
            <div className="flex flex-col space-y-0.5">
              <div className="text-[#4A5A4A] text-sm">
                <span className="font-bold text-[#1A4602]">SJAZ1001</span>{' '}
                digunakan
              </div>
              <div className="text-[#4A5A4A]/75 text-xs">Kupon Jagoan Academy</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile/Tablet Content - Only show price and button */}
      <div className="lg:hidden w-full bg-white border-t border-[#DDEADD] shadow-[0_-4px_20px_rgba(26,70,2,0.08)] fixed bottom-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="flex justify-between items-center gap-4">
              {(() => {
                const originalPriceNum = parsePriceToNumber(
                  course?.original_price ?? course?.price
                )
                const discountPct = Number(course?.discount) || 0
                const hasDiscount =
                  discountPct > 0 && !isNaN(originalPriceNum) && originalPriceNum > 0
                const discountedPriceNum = hasDiscount
                  ? Math.max(
                      0,
                      Math.round(
                        originalPriceNum - (originalPriceNum * discountPct) / 100,
                      ),
                    )
                  : originalPriceNum

                if (!isNaN(discountedPriceNum) && discountedPriceNum === 0) {
                  return (
                    <div className="font-bold text-xl text-[#1A4602] whitespace-nowrap">
                      FREE
                    </div>
                  )
                }

                return (
                  <div className="flex items-baseline gap-2 whitespace-nowrap">
                    <span className="font-bold text-xl text-[#1A4602]">
                      {displayCoursePrice(discountedPriceNum)}
                    </span>
                    {hasDiscount && (
                      <span className="text-[#4A5A4A]/60 line-through text-sm">
                        {displayCoursePrice(originalPriceNum)}
                      </span>
                    )}
                  </div>
                )
              })()}
            </div>
            <button
              className="flex-1 max-w-[220px] py-3 px-5 bg-[#587B18] text-white font-semibold shadow-sm transition text-sm sm:text-base rounded-full whitespace-nowrap text-center hover:bg-[#4A6A12] cursor-pointer"
              onClick={handleBuyNow}
            >
              {isFreeCourse(course.price)
                ? enrollmentStatus === 'approved' || enrollmentStatus === 'enrolled'
                  ? 'Mulai Belajar'
                  : 'Dapatkan'
                : enrollmentStatus === 'approved'
                ? 'Mulai Belajar'
                : enrollmentStatus === 'enrolled'
                ? 'Sudah Terdaftar'
                : 'Beli Sekarang'}
            </button>
          </div>
        </div>
      </div>
      
      {/* Role Error Modal */}
      <RoleErrorModal
        isOpen={showRoleError}
        onClose={() => setShowRoleError(false)}
      />
    </div>
  )
}

export default CardDetailCourse

// Skeleton for CardDetailCourse (desktop and general container)
export const CardDetailCourseSkeleton = () => {
  return (
    <div className="bg-white shadow-[0_12px_40px_rgba(26,70,2,0.08)] border border-[#DDEADD] flex flex-col items-stretch p-0 w-full lg:rounded-[20px] overflow-hidden animate-pulse">
      {/* Thumbnail skeleton (desktop) */}
      <div className="w-full bg-[#F7FAF7] hidden lg:block">
        <div className="w-full aspect-[16/10] bg-[#F0F7E0]" />
      </div>

      {/* Content skeleton */}
      <div className="hidden lg:block p-6 w-full">
        <div className="flex flex-col w-full space-y-4">
          <div className="h-8 w-28 bg-[#F0F7E0] rounded" />
          <div className="h-12 w-full bg-[#F0F7E0] rounded-full" />
        </div>

        {/* Kupon section */}
        <div className="w-full mt-4 pt-4 border-t border-[#DDEADD]">
          <div className="flex gap-2 w-full">
            <div className="h-11 flex-1 bg-[#F7FAF7] rounded-xl" />
            <div className="h-11 w-[100px] bg-[#F0F7E0] rounded-xl" />
          </div>

          {/* Example coupon skeleton */}
          <div className="mt-3 border border-dashed border-[#D6DFBD] rounded-xl p-3">
            <div className="h-4 bg-[#F0F7E0] rounded w-1/3 mb-1.5" />
            <div className="h-3 bg-[#F7FAF7] rounded w-1/4" />
          </div>
        </div>
      </div>

      {/* Mobile sticky area skeleton */}
      <div className="lg:hidden w-full bg-white border-t border-[#DDEADD] fixed bottom-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex justify-between items-center gap-4">
            <div className="h-7 w-16 bg-[#F0F7E0] rounded" />
            <div className="flex-1 max-w-[200px] h-11 bg-[#F0F7E0] rounded-full" />
          </div>
        </div>
      </div>
    </div>
  )
}
