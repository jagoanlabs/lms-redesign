import React from 'react'
import {
  FiCheckCircle,
  FiClock,
  FiEye,
  FiPlay,
  FiShare2,
  FiUser,
} from 'react-icons/fi'

export interface StudentCourseItem {
  id: number | string
  title: string
  description?: string
  thumbnail?: string | null
  instructor?: string
  created_by?: string
  level?: string
  price?: number | string
  original_price?: number | string
  discount?: number | string
  category?: { id?: number | string; name?: string } | null
  sub_category?: { id?: number | string; name?: string } | null
  [key: string]: unknown
}

export interface CardCourseStudentProps {
  course: StudentCourseItem
  activeTab: 'approved' | 'pending' | 'available' | string
  enrollLoading: number | string | null
  viewMode?: 'grid' | 'list'
  onPreview: (course: StudentCourseItem) => void
  onShare: (course: StudentCourseItem) => void
  onEnroll: (course: StudentCourseItem) => void
  onNavigate: (courseId: number | string) => void
  getImageUrl: (url?: string | null) => string
  fallbackImg: string
  getDifficultyColor: (level?: string) => string
  isFreeCourse: (course: StudentCourseItem) => boolean
  getButtonStyle?: (courseId: number | string) => string
}

function stripHtml(html?: string): string {
  if (!html) return ''
  return html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim()
}

function getPriceDisplay(course: StudentCourseItem) {
  const originalPrice = Number(course?.original_price) || 0
  const currentPrice = Number(course?.price) || 0
  const discount = Number(course?.discount) || 0

  if (originalPrice === 0 && currentPrice === 0) {
    return { label: 'Gratis', originalLabel: null, discountBadge: null, isFree: true }
  }

  const displayAmount =
    discount > 0 && currentPrice > 0
      ? currentPrice
      : originalPrice > 0
        ? originalPrice
        : currentPrice

  const hasValidDiscount =
    discount > 0 && originalPrice > 0 && currentPrice > 0 && originalPrice > currentPrice

  return {
    label: displayAmount > 0 ? `Rp ${displayAmount.toLocaleString('id-ID')}` : 'Gratis',
    originalLabel: hasValidDiscount ? `Rp ${originalPrice.toLocaleString('id-ID')}` : null,
    discountBadge: hasValidDiscount ? `${discount}% OFF` : null,
    isFree: displayAmount === 0,
  }
}

const CardCourseStudent: React.FC<CardCourseStudentProps> = ({
  course,
  activeTab,
  enrollLoading,
  viewMode = 'grid',
  onPreview,
  onShare,
  onEnroll,
  onNavigate,
  getImageUrl,
  fallbackImg,
  getDifficultyColor,
  isFreeCourse,
}) => {
  const thumbnail = getImageUrl(course.thumbnail)
  const instructor =
    course.instructor || course.created_by || 'Instruktur Digital Agtech Indonesia'
  const level = course.level || 'Beginner'
  const free = isFreeCourse(course)
  const priceInfo = getPriceDisplay(course)
  const descriptionText = stripHtml(course.description)

  const buttonText =
    activeTab === 'approved'
      ? 'Lanjutkan Belajar'
      : activeTab === 'pending'
        ? 'Menunggu Persetujuan'
        : free
          ? 'Mulai Belajar Gratis'
          : 'Daftar Sekarang'

  const ButtonIcon =
    activeTab === 'pending'
      ? FiClock
      : activeTab === 'approved' || free
        ? FiPlay
        : FiCheckCircle

  const buttonColorClass =
    activeTab === 'pending'
      ? 'bg-amber-500 text-white cursor-not-allowed'
      : 'bg-[#587B18] hover:bg-[#1A4602] text-white'

  const handlePrimaryClick = () => {
    if (activeTab === 'approved') {
      onNavigate(course.id)
    } else {
      onEnroll(course)
    }
  }

  const thumbnailBadges = (
    <>
      <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
        {course.category?.name && (
          <span className="bg-[#1A4602]/90 text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
            {course.category.name}
          </span>
        )}
        <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${getDifficultyColor(level)}`}>
          {level}
        </span>
      </div>

      {activeTab === 'pending' && (
        <span className="absolute top-3 right-3 bg-amber-500 text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
          Menunggu
        </span>
      )}
      {activeTab === 'approved' && (
        <span className="absolute top-3 right-3 bg-[#587B18] text-white px-2.5 py-0.5 rounded-full text-[11px] font-semibold">
          Aktif
        </span>
      )}

      <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity bg-[#1A4602]/25">
        <button
          type="button"
          onClick={() => onPreview(course)}
          className="w-9 h-9 bg-white text-[#1A1F1A] rounded-full flex items-center justify-center shadow-sm hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors"
          aria-label="Preview kursus"
          title="Lihat Detail"
        >
          <FiEye className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onShare(course)}
          className="w-9 h-9 bg-white text-[#1A1F1A] rounded-full flex items-center justify-center shadow-sm hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors"
          aria-label="Bagikan kursus"
          title="Bagikan"
        >
          <FiShare2 className="w-4 h-4" />
        </button>
      </div>
    </>
  )

  if (viewMode === 'list') {
    return (
      <article className="group bg-white rounded-xl border border-[#DDEADD] hover:border-[#587B18]/50 transition-all overflow-hidden">
        <div className="flex flex-col lg:flex-row">
          <div className="relative w-full lg:w-72 h-48 lg:h-auto shrink-0 overflow-hidden bg-[#F7FAF7]">
            <img
              src={thumbnail}
              alt={course.title}
              className="w-full h-full object-cover"
              loading="lazy"
              onError={(e) => {
                e.currentTarget.onerror = null
                e.currentTarget.src = fallbackImg
              }}
            />
            {thumbnailBadges}
          </div>

          <div className="flex-1 p-5 flex flex-col justify-between gap-4">
            <div className="space-y-2">
              <h3 className="text-base font-bold text-[#1A1F1A] line-clamp-2">
                {course.title}
              </h3>
              {descriptionText && (
                <p className="text-sm text-[#4A5A4A] line-clamp-2">{descriptionText}</p>
              )}
              <div className="flex items-center gap-2 pt-1">
                <div className="w-6 h-6 rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                  <FiUser className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-medium text-[#4A5A4A]">{instructor}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#DDEADD]">
              <div className="flex items-center gap-2">
                <span className={`text-base font-bold ${priceInfo.isFree ? 'text-[#587B18]' : 'text-[#1A1F1A]'}`}>
                  {priceInfo.label}
                </span>
                {priceInfo.originalLabel && (
                  <span className="text-xs text-[#4A5A4A] line-through">
                    {priceInfo.originalLabel}
                  </span>
                )}
                {priceInfo.discountBadge && (
                  <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                    {priceInfo.discountBadge}
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={handlePrimaryClick}
                disabled={enrollLoading === course.id || activeTab === 'pending'}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors flex items-center gap-2 disabled:opacity-60 ${buttonColorClass}`}
              >
                {enrollLoading === course.id ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <ButtonIcon className="w-4 h-4" />
                    <span>{buttonText}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  return (
    <article className="group bg-white rounded-xl border border-[#DDEADD] hover:border-[#587B18]/50 transition-all overflow-hidden flex flex-col h-full">
      <div className="relative h-44 overflow-hidden bg-[#F7FAF7]">
        <img
          src={thumbnail}
          alt={course.title}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = fallbackImg
          }}
        />
        {thumbnailBadges}
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div className="space-y-2">
          <h3 className="text-base font-bold text-[#1A1F1A] leading-snug line-clamp-2">
            {course.title}
          </h3>

          {descriptionText && (
            <p className="text-xs text-[#4A5A4A] leading-relaxed line-clamp-2">
              {descriptionText}
            </p>
          )}

          <div className="flex items-center gap-2 pt-1">
            <div className="w-6 h-6 rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center shrink-0">
              <FiUser className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-medium text-[#4A5A4A] truncate">
              {instructor}
            </span>
          </div>
        </div>

        <div className="space-y-2.5 pt-3 border-t border-[#DDEADD]">
          {activeTab === 'available' && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className={`text-base font-bold ${priceInfo.isFree ? 'text-[#587B18]' : 'text-[#1A1F1A]'}`}>
                  {priceInfo.label}
                </span>
                {priceInfo.originalLabel && (
                  <span className="text-xs text-[#4A5A4A] line-through">
                    {priceInfo.originalLabel}
                  </span>
                )}
              </div>
              {priceInfo.discountBadge && (
                <span className="bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded-full text-[11px] font-semibold">
                  {priceInfo.discountBadge}
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={handlePrimaryClick}
            disabled={enrollLoading === course.id || activeTab === 'pending'}
            className={`w-full px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors flex items-center justify-center gap-2 disabled:opacity-60 ${buttonColorClass}`}
          >
            {enrollLoading === course.id ? (
              <>
                <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Memproses...</span>
              </>
            ) : (
              <>
                <ButtonIcon className="w-4 h-4" />
                <span>{buttonText}</span>
              </>
            )}
          </button>

          {activeTab === 'approved' && (
            <div className="flex items-center gap-1.5 text-xs text-[#587B18] font-medium">
              <FiCheckCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Siap untuk dilanjutkan</span>
            </div>
          )}

          {activeTab === 'pending' && (
            <div className="flex items-center gap-1.5 text-xs text-amber-700 font-medium">
              <FiClock className="w-3.5 h-3.5 shrink-0" />
              <span>Menunggu persetujuan mentor</span>
            </div>
          )}
        </div>
      </div>
    </article>
  )
}

export default CardCourseStudent
