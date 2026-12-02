import React from 'react'
import {
  FiPlay,
  FiClock,
  FiStar,
  FiUser,
  FiCheckCircle,
  FiEye,
  FiShare2,
  FiBook,
  FiTarget,
  FiZap,
  FiTrendingUp,
  FiHeart,
  FiBookmark,
} from 'react-icons/fi'

const CardCourseStudent = ({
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
  getButtonStyle,
}) => {
  // Enhanced data mapping
  const thumbnail = getImageUrl(course.thumbnail)
  const instructor =
    course.instructor || course.created_by || 'Instruktur Digital Agtech Indonesia'
  const level = course.level || 'Beginner'
  const free = isFreeCourse(course)

  // Enhanced button text based on status
  const getButtonText = () => {
    switch (activeTab) {
      case 'available':
        return free ? 'Mulai Belajar Gratis' : 'Daftar Sekarang'
      case 'pending':
        return 'Menunggu Persetujuan'
      case 'approved':
        return 'Lanjutkan Belajar'
      default:
        return free ? 'Mulai Belajar Gratis' : 'Daftar Sekarang'
    }
  }

  // Enhanced icon based on status
  const getButtonIcon = () => {
    switch (activeTab) {
      case 'available':
        return free ? FiPlay : FiCheckCircle
      case 'pending':
        return FiClock
      case 'approved':
        return FiPlay
      default:
        return free ? FiPlay : FiCheckCircle
    }
  }

  const ButtonIcon = getButtonIcon()

  if (viewMode === 'list') {
    // Simple List View
    return (
      <article className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors overflow-hidden">
        <div className="flex flex-col lg:flex-row h-full">
          {/* Thumbnail Section */}
          <div className="relative w-full lg:w-80 h-48 lg:h-auto overflow-hidden">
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

            {/* Simple Badges */}
            <div className="absolute top-3 left-3 space-y-1">
              {course.category?.name && (
                <div className="bg-pink-600 text-white px-2 py-1 rounded text-xs font-medium">
                  {course.category.name}
                </div>
              )}
              <div
                className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(level)}`}
              >
                {level}
              </div>
            </div>

            {/* Simple Status Badge */}
            {activeTab === 'pending' && (
              <div className="absolute top-3 right-3 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
                Menunggu
              </div>
            )}
            {activeTab === 'approved' && (
              <div className="absolute top-3 right-3 bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
                Aktif
              </div>
            )}

            {/* Simple Hover Actions */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
              <div className="flex gap-2">
                <button
                  onClick={() => onPreview(course)}
                  className="w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100"
                  aria-label="Preview course"
                >
                  <FiEye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onShare(course)}
                  className="w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100"
                  aria-label="Share course"
                >
                  <FiShare2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="flex-1 p-4 lg:p-6 flex flex-col">
            <div className="flex-1">
              {/* Title and Description */}
              <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                {course.title}
              </h3>

              {course.description && (
                <div 
                  className="text-gray-600 mb-3 text-sm prose prose-sm max-w-none line-clamp-2"
                  dangerouslySetInnerHTML={{ __html: course.description }}
                />
              )}

              {/* Instructor */}
              <div className="flex items-center gap-2 text-gray-600 mb-4">
                <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center">
                  <FiUser className="w-3 h-3 text-pink-600" />
                </div>
                <span className="font-medium text-sm">{instructor}</span>
              </div>
            </div>

            {/* Price and Action */}
            <div className="flex flex-row items-center justify-between gap-4 mt-auto pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span
                  className={`font-semibold text-lg ${free ? 'text-green-600' : 'text-gray-900'}`}
                >
                  {(() => {
                    const originalPrice = Number(course?.original_price) || 0
                    const currentPrice = Number(course?.price) || 0
                    const discount = Number(course?.discount) || 0
                    
                    // Jika course gratis
                    if (originalPrice === 0 && currentPrice === 0) {
                      return 'GRATIS'
                    }
                    
                    // Jika ada discount, tampilkan harga setelah discount
                    if (discount > 0 && currentPrice > 0) {
                      return `Rp ${currentPrice.toLocaleString('id-ID')}`
                    }
                    
                    // Jika tidak ada discount, tampilkan original price atau current price
                    if (originalPrice > 0) {
                      return `Rp ${originalPrice.toLocaleString('id-ID')}`
                    }
                    
                    if (currentPrice > 0) {
                      return `Rp ${currentPrice.toLocaleString('id-ID')}`
                    }
                    
                    return 'GRATIS'
                  })()}
                </span>
                {(() => {
                  const originalPrice = Number(course?.original_price) || 0
                  const currentPrice = Number(course?.price) || 0
                  const discount = Number(course?.discount) || 0
                  
                  // Tampilkan harga asli yang dicoret hanya jika ada discount dan harga asli > harga diskon
                  if (discount > 0 && originalPrice > 0 && currentPrice > 0 && originalPrice > currentPrice) {
                    return (
                      <span className="text-sm text-gray-400 line-through">
                        Rp {originalPrice.toLocaleString('id-ID')}
                      </span>
                    )
                  }
                  return null
                })()}
              </div>

              <button
                onClick={() => {
                  if (activeTab === 'approved') {
                    onNavigate(course.id)
                  } else {
                    onEnroll(course)
                  }
                }}
                disabled={
                  enrollLoading === course.id || activeTab === 'pending'
                }
                className={`px-4 py-2 rounded-lg font-medium text-white transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${getButtonStyle(course.id)}`}
              >
                {enrollLoading === course.id ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <ButtonIcon className="w-4 h-4" />
                    <span>{getButtonText()}</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  // Simple Grid View (Default)
  return (
    <article className="bg-white rounded-lg border border-gray-200 hover:border-gray-300 transition-colors overflow-hidden flex flex-col h-full">
      {/* Simple Thumbnail Section */}
      <div className="relative overflow-hidden">
        <img
          src={thumbnail}
          alt={course.title}
          className="w-full h-48 object-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = fallbackImg
          }}
        />

        {/* Simple Badges */}
        <div className="absolute top-3 left-3 space-y-1">
          {course.category?.name && (
            <div className="bg-pink-600 text-white px-2 py-1 rounded text-xs font-medium">
              {course.category.name}
            </div>
          )}
          <div
            className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(level)}`}
          >
            {level}
          </div>
        </div>

        {/* Simple Status Badges */}
        {activeTab === 'pending' && (
          <div className="absolute top-3 right-3">
            <div className="bg-yellow-500 text-white px-2 py-1 rounded text-xs font-medium">
              Menunggu
            </div>
          </div>
        )}
        {activeTab === 'approved' && (
          <div className="absolute top-3 right-3">
            <div className="bg-green-500 text-white px-2 py-1 rounded text-xs font-medium">
              Aktif
            </div>
          </div>
        )}

        {/* Simple Hover Actions */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPreview(course)}
              className="w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100"
              aria-label="Preview course"
            >
              <FiEye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onShare(course)}
              className="w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center transition-colors hover:bg-gray-100"
              aria-label="Share course"
            >
              <FiShare2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Simple Content Section */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        {/* Content that can grow */}
        <div className="flex-1 space-y-3">
          {/* Simple Title */}
          <h3 className="text-base font-semibold text-gray-900 leading-tight line-clamp-2">
            {course.title}
          </h3>

          {/* Simple Description */}
          {course.description && (
            <div 
              className="text-gray-600 text-sm leading-relaxed prose prose-sm max-w-none line-clamp-2"
              dangerouslySetInnerHTML={{ __html: course.description }}
            />
          )}

          {/* Simple Instructor */}
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-pink-100 rounded-full flex items-center justify-center">
              <FiUser className="w-3 h-3 text-pink-600" />
            </div>
            <span className="text-sm font-medium text-gray-700 truncate">
              {instructor}
            </span>
          </div>
        </div>

        {/* Simple Price Section - Always at bottom */}
        <div className="space-y-3 mt-auto pt-3 border-t border-gray-200">
          {activeTab === 'available' && (
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span
                  className={`text-lg font-semibold ${free ? 'text-green-600' : 'text-gray-900'}`}
                >
                  {(() => {
                    const originalPrice = Number(course?.original_price) || 0
                    const currentPrice = Number(course?.price) || 0
                    const discount = Number(course?.discount) || 0
                    
                    // Jika course gratis
                    if (originalPrice === 0 && currentPrice === 0) {
                      return 'GRATIS'
                    }
                    
                    // Jika ada discount, tampilkan harga setelah discount
                    if (discount > 0 && currentPrice > 0) {
                      return `Rp ${currentPrice.toLocaleString('id-ID')}`
                    }
                    
                    // Jika tidak ada discount, tampilkan original price atau current price
                    if (originalPrice > 0) {
                      return `Rp ${originalPrice.toLocaleString('id-ID')}`
                    }
                    
                    if (currentPrice > 0) {
                      return `Rp ${currentPrice.toLocaleString('id-ID')}`
                    }
                    
                    return 'GRATIS'
                  })()}
                </span>
                {(() => {
                  const originalPrice = Number(course?.original_price) || 0
                  const currentPrice = Number(course?.price) || 0
                  const discount = Number(course?.discount) || 0
                  
                  // Tampilkan harga asli yang dicoret hanya jika ada discount dan harga asli > harga diskon
                  if (discount > 0 && originalPrice > 0 && currentPrice > 0 && originalPrice > currentPrice) {
                    return (
                      <span className="text-sm text-gray-400 line-through">
                        Rp {originalPrice.toLocaleString('id-ID')}
                      </span>
                    )
                  }
                  return null
                })()}
              </div>
              {(() => {
                const originalPrice = Number(course?.original_price) || 0
                const currentPrice = Number(course?.price) || 0
                const discount = Number(course?.discount) || 0
                
                // Tampilkan badge discount hanya jika ada discount yang valid
                if (discount > 0 && originalPrice > 0 && currentPrice > 0 && originalPrice > currentPrice) {
                  return (
                    <div className="bg-red-100 text-red-700 px-2 py-1 rounded text-xs font-medium">
                      {discount}% OFF
                    </div>
                  )
                }
                return null
              })()}
            </div>
          )}

          {/* Simple Action Button */}
          <button
            onClick={() => {
              if (activeTab === 'approved') {
                onNavigate(course.id)
              } else {
                onEnroll(course)
              }
            }}
            disabled={enrollLoading === course.id || activeTab === 'pending'}
            className={`w-full px-4 py-3 rounded-lg font-medium text-white text-sm transition-colors flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${getButtonStyle(course.id)}`}
          >
            {enrollLoading === course.id ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <>
                <ButtonIcon className="w-4 h-4" />
                <span>{getButtonText()}</span>
              </>
            )}
          </button>
        </div>

        {/* Simple Additional Info for Approved Courses */}
        {activeTab === 'approved' && (
          <div className="pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-xs text-green-600">
              <FiCheckCircle className="w-3 h-3" />
              <span>Siap untuk dilanjutkan</span>
            </div>
          </div>
        )}

        {/* Simple Additional Info for Pending Courses */}
        {activeTab === 'pending' && (
          <div className="pt-3 border-t border-gray-200">
            <div className="flex items-center gap-2 text-xs text-yellow-600">
              <FiClock className="w-3 h-3" />
              <span>Menunggu persetujuan mentor</span>
            </div>
          </div>
        )}
      </div>
    </article>
  )
}

export default CardCourseStudent
