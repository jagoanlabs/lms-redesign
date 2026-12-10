import React, { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BarChart3, BookOpen, Globe, MonitorSmartphone, TicketPercent } from 'lucide-react'
import GuestAuthDialog from './GuestAuthDialog'
import { authUrl, buildAuthRedirect } from '../../../../utils/checkoutRedirect'
import ValidateCoupon, { type AppliedCoupon } from './ValidateCoupon'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { getAllEnrollments } from '../../../../utils/api/courses/enrollmentApi'
import { RxCross2 } from 'react-icons/rx'
import type { Course } from '../../../../types/course'

interface RoleErrorModalProps {
  isOpen: boolean
  onClose: () => void
}

const RoleErrorModal: React.FC<RoleErrorModalProps> = ({ isOpen, onClose }) => {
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

interface CardDetailCourseProps {
  course: Course | null
  formatRupiah?: (value: number | string | null | undefined) => string
  onAddedToCart?: (item: any) => void
  /** Ringkasan isi kursus untuk daftar "Kursus ini mencakup". */
  sectionCount?: number
  lessonCount?: number
}

const LEVEL_LABEL: Record<string, string> = {
  beginner: 'Pemula',
  intermediate: 'Menengah',
  advanced: 'Lanjutan',
  all: 'Semua level',
}

const CardDetailCourse: React.FC<CardDetailCourseProps> = ({
  course,
  formatRupiah,
  onAddedToCart: _onAddedToCart,
  sectionCount = 0,
  lessonCount = 0,
}) => {
  const navigate = useNavigate()
  const [enrollmentStatus, setEnrollmentStatus] = useState<string | null>(null)
  const [showRoleError, setShowRoleError] = useState(false)
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null)
  const [guestDialogOpen, setGuestDialogOpen] = useState(false)
  const [couponOpen, setCouponOpen] = useState(false)
  const closeGuestDialog = useCallback(() => setGuestDialogOpen(false), [])

  // Kupon berlaku per kursus; kosongkan saat pindah ke kursus lain
  useEffect(() => {
    setAppliedCoupon(null)
  }, [course?.id])

  const isFreeCourse = (price: unknown): boolean => {
    const numericPrice = Number(price)
    return (
      Number.isNaN(numericPrice) ||
      numericPrice === 0 ||
      price === null ||
      price === undefined ||
      price === '' ||
      price === '0'
    )
  }

  const displayCoursePrice = (price: number | string | undefined) => {
    if (isFreeCourse(price)) {
      return <span className="text-black font-bold">FREE</span>
    }
    return formatRupiah
      ? formatRupiah(price)
      : `Rp ${Number(price).toLocaleString('id-ID')}`
  }

  const parsePriceToNumber = (value: unknown): number => {
    if (value === null || value === undefined) return Number.NaN
    if (typeof value === 'number') return value
    const digits = String(value).replace(/[^\d]/g, '')
    if (!digits) return Number.NaN
    return parseInt(digits, 10)
  }

  const resolveThumbnailUrl = (thumb?: string) => getAssetUrl(thumb)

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
        const forThisCourse = list.filter((e: any) => String(e.course_id) === String(course?.id))
        // Prefer approved > pending > rejected > anything
        const approved = forThisCourse.find((e) => e.status === 'approved')
        const pending = forThisCourse.find((e) => e.status === 'pending')
        const rejected = forThisCourse.find((e) => e.status === 'rejected')
        // Also check for any enrollment (regardless of status) to prevent duplicate enrollment
        const anyEnrollment = forThisCourse.length > 0 ? forThisCourse[0] : null
        const status = approved?.status || pending?.status || rejected?.status || (anyEnrollment ? 'enrolled' : null)
        if (isMounted) setEnrollmentStatus(status)
      } catch (err: unknown) {
        const msg = err instanceof Error ? err.message : String(err)
        console.warn('[CardDetailCourse] Failed to fetch enrollments:', msg)
        if (isMounted) setEnrollmentStatus(null)
      }
    }
    if (course?.id) fetchStatus()
    return () => {
      isMounted = false
    }
  }, [course?.id])
  
  if (!course) return null

  // Harga: harga asli → diskon kursus → potongan kupon (sama dengan halaman pembayaran)
  // original_price 0/kosong berarti tidak ada harga coret: pakai price (sama dengan halaman pembayaran).
  // Sebelumnya `??` membuat original_price 0 menampilkan kursus berbayar sebagai FREE.
  const listedOriginal = parsePriceToNumber(course.original_price)
  const originalPriceNum = listedOriginal > 0 ? listedOriginal : parsePriceToNumber(course.price)
  const discountPct = Number(course.discount) || 0
  const hasDiscount = discountPct > 0 && !isNaN(originalPriceNum) && originalPriceNum > 0
  const discountedPriceNum = hasDiscount
    ? Math.max(0, Math.round(originalPriceNum - (originalPriceNum * discountPct) / 100))
    : originalPriceNum
  const couponDiscount =
    appliedCoupon && !isNaN(discountedPriceNum) ? Math.min(appliedCoupon.discount_amount, discountedPriceNum) : 0
  const finalPriceNum = isNaN(discountedPriceNum) ? discountedPriceNum : Math.max(0, discountedPriceNum - couponDiscount)
  const isFreeBeforeCoupon = !isNaN(discountedPriceNum) && discountedPriceNum === 0
  const showStrike = !isFreeBeforeCoupon && (hasDiscount || couponDiscount > 0)
  const isEnrolled = enrollmentStatus === 'approved' || enrollmentStatus === 'enrolled'
  const canUseCoupon = !isFreeCourse(course.price) && !isFreeBeforeCoupon && !isEnrolled
  const couponForCheckout = canUseCoupon ? appliedCoupon?.code : undefined
  const formatPlain = (value: number) =>
    formatRupiah ? formatRupiah(value) : `Rp ${Number(value).toLocaleString('id-ID')}`
  const isGuest = !(localStorage.getItem('token') || sessionStorage.getItem('token'))

  const isPaidCourse = !isFreeCourse(course.price)
  const isPending = isPaidCourse && enrollmentStatus === 'pending'
  const isRejected = isPaidCourse && enrollmentStatus === 'rejected'
  const ctaLabel = !isPaidCourse
    ? isEnrolled
      ? 'Mulai Belajar'
      : 'Dapatkan Gratis'
    : enrollmentStatus === 'approved'
      ? 'Mulai Belajar'
      : enrollmentStatus === 'enrolled'
        ? 'Sudah Terdaftar'
        : isPending
          ? 'Lihat Status Pembayaran'
          : 'Beli Sekarang'
  const savings = showStrike && !isNaN(originalPriceNum) && !isNaN(finalPriceNum) ? originalPriceNum - finalPriceNum : 0
  const priceLabel = !isPaidCourse || isFreeBeforeCoupon || !(finalPriceNum > 0) ? 'Gratis' : formatPlain(finalPriceNum)
  const strikeLabel = showStrike && !isNaN(originalPriceNum) ? formatPlain(originalPriceNum) : null

  const handleBuyNow = async () => {
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token')
    const role =
      localStorage.getItem('role') || sessionStorage.getItem('role') || 'participant'

    // Tamu: jelaskan langkahnya dulu, lalu pilih Masuk atau Daftar (redirect & kupon ikut terbawa)
    if (!token) {
      setGuestDialogOpen(true)
      return
    }

    // Mentor/admin tidak bisa membeli kursus
    if (role === 'mentor' || role === 'admin') {
      setShowRoleError(true)
      return
    }

    // Sudah punya akses → buka kursus (halaman "Selamat bergabung" hanya sekali per kursus)
    if (enrollmentStatus === 'approved' || (!isPaidCourse && enrollmentStatus === 'enrolled')) {
      const welcomeKey = `welcomeShown_course_${course.id}`
      if (isPaidCourse && localStorage.getItem(welcomeKey) !== '1') {
        try {
          localStorage.setItem(welcomeKey, '1')
        } catch (e) {
          console.warn('[CardDetailCourse] Failed to persist welcome flag:', e)
        }
        navigate(`/student/course?welcome=1&courseId=${encodeURIComponent(course.id)}`)
        return
      }
      navigate(`/student/course/${course.id}`)
      return
    }

    // Sudah daftar/bayar tapi menunggu verifikasi → lihat status di Kursus Saya
    if (isPaidCourse && (enrollmentStatus === 'enrolled' || enrollmentStatus === 'pending')) {
      navigate('/student/course')
      return
    }

    // Kursus gratis yang belum diikuti → modal welcome membuat enrollment
    if (!isPaidCourse) {
      navigate(`/student/course?welcome=1&courseId=${encodeURIComponent(course.id)}`)
      return
    }

    // Kursus berbayar: kirim state course agar halaman Payment bisa render instan
    navigate(`/student/payment/${course.id}`, { state: { course, couponCode: couponForCheckout } })
  }

  const statusNote = isPending
    ? { tone: 'amber', text: 'Pembayaran Anda sedang diverifikasi mentor. Akses terbuka setelah disetujui.' }
    : isRejected
      ? { tone: 'red', text: 'Pembayaran sebelumnya ditolak. Anda bisa melakukan pembelian ulang.' }
      : null

  const courseLevel = String((course as { level?: string }).level || "")
  const includes = [
    sectionCount || lessonCount
      ? { icon: BookOpen, text: `${sectionCount} bagian · ${lessonCount} pelajaran` }
      : null,
    courseLevel ? { icon: BarChart3, text: `Level ${LEVEL_LABEL[courseLevel.toLowerCase()] || courseLevel}` } : null,
    course.language ? { icon: Globe, text: `Bahasa ${course.language}` } : null,
    { icon: MonitorSmartphone, text: 'Belajar mandiri, kapan saja & di perangkat apa pun' },
  ].filter(Boolean) as { icon: React.ElementType; text: string }[]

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
          {isFreeBeforeCoupon ? (
            <div className="w-full text-left">
              <div className="text-[#1A4602] font-bold text-3xl">FREE</div>
              <p className="mt-1 text-xs text-[#4A5A4A]">Tanpa biaya, langsung bisa dipelajari.</p>
            </div>
          ) : (
            <div className="w-full text-left">
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-[#1A4602] font-bold text-3xl">{displayCoursePrice(finalPriceNum)}</span>
                {showStrike && (
                  <span className="text-[#4A5A4A]/60 line-through text-base">
                    {displayCoursePrice(originalPriceNum)}
                  </span>
                )}
              </div>
              {(hasDiscount || couponDiscount > 0) && (
                <div className="mt-2 flex flex-wrap items-center gap-1.5 text-xs font-semibold">
                  {hasDiscount && (
                    <span className="rounded-full bg-[#F4F7EA] px-2.5 py-1 text-[#1A4602]">Diskon {discountPct}%</span>
                  )}
                  {couponDiscount > 0 && appliedCoupon && (
                    <span className="rounded-full bg-[#C9D829] px-2.5 py-1 text-[#1A4602]">
                      Kupon {appliedCoupon.code} −{formatPlain(couponDiscount)}
                    </span>
                  )}
                  {savings > 0 && <span className="font-medium text-[#587B18]">Hemat {formatPlain(savings)}</span>}
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            className="w-full px-5 py-3.5 bg-[#587B18] text-white font-semibold shadow-sm transition text-base rounded-full hover:bg-[#4A6A12] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D829] focus-visible:ring-offset-2"
            onClick={handleBuyNow}
          >
            {ctaLabel}
          </button>

          {isGuest && (
            <p className="text-center text-xs text-[#4A5A4A]">
              {isPaidCourse ? 'Masuk dulu untuk membeli.' : 'Masuk dulu untuk mulai belajar.'}{' '}
              Belum punya akun?{' '}
              <Link
                to={authUrl('register', buildAuthRedirect(course, couponForCheckout))}
                className="font-semibold text-[#587B18] underline-offset-2 hover:underline"
              >
                Daftar gratis
              </Link>
            </p>
          )}

          {statusNote && (
            <p
              className={`rounded-xl border px-3 py-2 text-xs ${
                statusNote.tone === 'amber' ? 'border-amber-200 bg-amber-50 text-amber-800' : 'border-red-200 bg-red-50 text-red-700'
              }`}
            >
              {statusNote.text}
            </p>
          )}
        </div>

        {/* Kupon: hanya untuk kursus berbayar yang belum dibeli; ringkas sampai dibutuhkan */}
        {canUseCoupon && (
          <div className="w-full mt-4 pt-4 border-t border-[#DDEADD]">
            {couponOpen || appliedCoupon ? (
              <ValidateCoupon
                courseId={String(course.id)}
                basePrice={Number(course.price) || 0}
                appliedCoupon={appliedCoupon}
                onChange={setAppliedCoupon}
                formatRupiah={formatPlain}
              />
            ) : (
              <button
                type="button"
                onClick={() => setCouponOpen(true)}
                aria-expanded={false}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:text-[#1A4602]"
              >
                <TicketPercent className="h-4 w-4" aria-hidden="true" /> Punya kode kupon?
              </button>
            )}
          </div>
        )}

        {/* Isi kursus */}
        <div className="mt-4 pt-4 border-t border-[#DDEADD]">
          <p className="text-sm font-bold text-[#1A1F1A]">Kursus ini mencakup</p>
          <ul className="mt-2.5 space-y-2">
            {includes.map((item) => (
              <li key={item.text} className="flex items-start gap-2.5 text-sm text-[#4A5A4A]">
                <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-[#587B18]" aria-hidden="true" />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Mobile/Tablet Content - Only show price and button */}
      <div className="lg:hidden w-full bg-white border-t border-[#DDEADD] shadow-[0_-4px_20px_rgba(26,70,2,0.08)] fixed bottom-0 left-0 right-0 z-50">
        <div className="container mx-auto px-4 py-3">
          <div className="flex items-center justify-between gap-4">
            <div className="min-w-0">
              {isFreeBeforeCoupon ? (
                <div className="font-bold text-xl text-[#1A4602] whitespace-nowrap">FREE</div>
              ) : (
                <div className="flex items-baseline gap-2 whitespace-nowrap">
                  <span className="font-bold text-xl text-[#1A4602]">{displayCoursePrice(finalPriceNum)}</span>
                  {showStrike && (
                    <span className="text-[#4A5A4A]/60 line-through text-sm">
                      {displayCoursePrice(originalPriceNum)}
                    </span>
                  )}
                </div>
              )}
              {hasDiscount && !isFreeBeforeCoupon && (
                <p className="text-[11px] font-semibold text-[#587B18]">Diskon {discountPct}%</p>
              )}
            </div>
            <button
              type="button"
              className="flex-1 max-w-[220px] py-3 px-5 bg-[#587B18] text-white font-semibold shadow-sm transition text-sm sm:text-base rounded-full whitespace-nowrap text-center hover:bg-[#4A6A12] cursor-pointer"
              onClick={handleBuyNow}
            >
              {ctaLabel}
            </button>
          </div>
        </div>
      </div>

      <GuestAuthDialog
        open={guestDialogOpen}
        onClose={closeGuestDialog}
        redirect={buildAuthRedirect(course, couponForCheckout)}
        isFree={!isPaidCourse}
        title={course.title}
        thumbnail={course.thumbnail}
        priceLabel={priceLabel}
        strikeLabel={strikeLabel}
        couponCode={couponForCheckout}
      />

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
          <div className="mt-2 h-3 bg-[#F7FAF7] rounded w-2/3" />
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
