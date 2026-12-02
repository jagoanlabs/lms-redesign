import React from 'react'
import {
  FiPlay,
  FiStar,
  FiUser,
  FiUsers,
  FiCheckCircle,
  FiEye,
  FiShare2,
  FiClock,
  FiZap,
  FiArrowRight,
} from 'react-icons/fi'

/**
 * Helper: warna similarity badge berdasarkan persentase kecocokan
 */
const getSimilarityStyle = (percentage) => {
  if (percentage >= 80) return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-500/20' }
  if (percentage >= 50) return { bg: 'bg-amber-50', text: 'text-amber-700', border: 'border-amber-200', ring: 'ring-amber-500/20' }
  if (percentage >= 30) return { bg: 'bg-orange-50', text: 'text-orange-700', border: 'border-orange-200', ring: 'ring-orange-500/20' }
  return { bg: 'bg-gray-50', text: 'text-gray-600', border: 'border-gray-200', ring: 'ring-gray-500/20' }
}

/**
 * Helper: warna level badge
 */
const getLevelColor = (level) => {
  switch (level?.toLowerCase()) {
    case 'beginner':
      return 'bg-green-100 text-green-800'
    case 'intermediate':
      return 'bg-yellow-100 text-yellow-800'
    case 'advanced':
      return 'bg-red-100 text-red-800'
    default:
      return 'bg-blue-100 text-blue-800'
  }
}

/**
 * Helper: label untuk matched attributes
 */
const MATCH_LABELS = {
  category: { icon: '📂', label: 'Kategori' },
  sub_category: { icon: '🏷️', label: 'Sub-Kategori' },
  level: { icon: '📊', label: 'Level' },
  language: { icon: '🌐', label: 'Bahasa' },
}

/**
 * Komponen MatchBadges — menampilkan atribut yang cocok
 */
const MatchBadges = ({ matchedAttributes }) => {
  if (!matchedAttributes) return null

  const matched = Object.entries(matchedAttributes).filter(([, v]) => v === true)
  if (matched.length === 0) return null

  return (
    <div className="flex flex-wrap gap-1">
      {matched.map(([key]) => {
        const info = MATCH_LABELS[key]
        if (!info) return null
        return (
          <span
            key={key}
            className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[10px] sm:text-xs font-medium bg-purple-50 text-purple-700 border border-purple-100"
          >
            <span>{info.icon}</span>
            <span>{info.label}</span>
          </span>
        )
      })}
    </div>
  )
}

/**
 * Komponen SimilarityBadge — menampilkan persentase kecocokan
 */
const SimilarityBadge = ({ score }) => {
  const percentage = Math.round((score || 0) * 100)
  const style = getSimilarityStyle(percentage)

  return (
    <div
      className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-semibold ${style.bg} ${style.text} ${style.border} border ring-1 ${style.ring}`}
    >
      <FiZap className="w-3 h-3" />
      <span>{percentage}%</span>
      <span className="hidden sm:inline">Cocok</span>
    </div>
  )
}

const CardRecommendation = ({
  course,
  rank,
  onPreview,
  onShare,
  onEnroll,
  onNavigate,
  getImageUrl,
  fallbackImg,
  enrollment,
  isFreeCourse,
  viewMode = 'grid',
}) => {
  const thumbnail = getImageUrl(course.thumbnail)
  const instructor = course.created_by || course.instructor || 'Instruktur Digital Agtech Indonesia'
  const level = course.level || 'beginner'
  const free = typeof course.price === 'string'
    ? course.price === 'Free'
    : isFreeCourse ? isFreeCourse(course) : (Number(course.price) === 0 || !course.price)

  const enrollmentStatus = enrollment?.status || 'not_enrolled'

  // Determine button text and action
  const getButtonConfig = () => {
    if (enrollmentStatus === 'approved') {
      return { text: 'Lanjutkan Belajar', icon: FiPlay, style: 'bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700' }
    }
    if (enrollmentStatus === 'pending') {
      return { text: 'Menunggu Approval', icon: FiClock, style: 'bg-gradient-to-r from-yellow-500 to-amber-600', disabled: true }
    }
    if (free) {
      return { text: 'Mulai Belajar Gratis', icon: FiPlay, style: 'bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700' }
    }
    return { text: 'Daftar Sekarang', icon: FiArrowRight, style: 'bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700' }
  }

  const buttonConfig = getButtonConfig()
  const ButtonIcon = buttonConfig.icon

  const handleAction = () => {
    if (enrollmentStatus === 'approved') {
      onNavigate(course.id)
    } else if (enrollmentStatus !== 'pending') {
      onEnroll(course)
    }
  }

  // ========================
  // LIST VIEW
  // ========================
  if (viewMode === 'list') {
    return (
      <article className="bg-white rounded-lg border border-gray-200 hover:border-purple-200 hover:shadow-sm transition-all overflow-hidden">
        <div className="flex flex-col lg:flex-row h-full">
          {/* Thumbnail */}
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
            {/* Rank Badge */}
            <div className="absolute top-3 left-3">
              <div className="bg-gradient-to-br from-purple-600 to-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-lg">
                {rank}
              </div>
            </div>
            {/* Similarity Badge */}
            <div className="absolute top-3 right-3">
              <SimilarityBadge score={course.similarity_score} />
            </div>
            {/* Hover Actions */}
            <div className="absolute inset-0 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity bg-black/20">
              <div className="flex gap-2">
                <button
                  onClick={() => onPreview(course)}
                  className="w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                  aria-label="Preview course"
                >
                  <FiEye className="w-4 h-4" />
                </button>
                <button
                  onClick={() => onShare(course)}
                  className="w-8 h-8 bg-white text-gray-800 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors"
                  aria-label="Share course"
                >
                  <FiShare2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-4 lg:p-6 flex flex-col">
            <div className="flex-1">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2 mb-2">
                {course.category && (
                  <span className="bg-pink-600 text-white px-2 py-0.5 rounded text-xs font-medium">
                    {typeof course.category === 'string' ? course.category : course.category.name || course.category}
                  </span>
                )}
                <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize ${getLevelColor(level)}`}>
                  {level}
                </span>
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
                {course.title}
              </h3>

              {course.description && (
                <div
                  className="text-gray-600 mb-3 text-sm prose prose-sm max-w-none line-clamp-2"
                  dangerouslySetInnerHTML={{ __html: course.description }}
                />
              )}

              {/* Match Badges */}
              <div className="mb-3">
                <MatchBadges matchedAttributes={course.matched_attributes} />
              </div>

              {/* Instructor & Meta */}
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-1.5">
                  <div className="w-5 h-5 bg-pink-100 rounded-full flex items-center justify-center">
                    <FiUser className="w-3 h-3 text-pink-600" />
                  </div>
                  <span className="font-medium">{instructor}</span>
                </div>
                {course.total_enrollments > 0 && (
                  <div className="flex items-center gap-1 text-gray-500">
                    <FiUsers className="w-3 h-3" />
                    <span>{course.total_enrollments} siswa</span>
                  </div>
                )}
                {course.rating > 0 && (
                  <div className="flex items-center gap-1 text-gray-500">
                    <FiStar className="w-3 h-3 text-yellow-400 fill-current" />
                    <span>{Number(course.rating).toFixed(1)}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Price and Action */}
            <div className="flex flex-row items-center justify-between gap-4 mt-auto pt-4 border-t border-gray-200">
              <div className="flex items-center gap-2">
                <span className={`font-semibold text-lg ${free ? 'text-green-600' : 'text-gray-900'}`}>
                  {(() => {
                    if (free) return 'GRATIS'
                    const price = Number(course.price) || 0
                    return price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'GRATIS'
                  })()}
                </span>
                {(() => {
                  const originalPrice = Number(course.original_price) || 0
                  const currentPrice = Number(course.price) || 0
                  const discount = Number(course.discount) || 0
                  if (discount > 0 && originalPrice > currentPrice && originalPrice > 0) {
                    return (
                      <>
                        <span className="text-sm text-gray-400 line-through">
                          Rp {originalPrice.toLocaleString('id-ID')}
                        </span>
                        <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded text-xs font-medium">
                          {discount}% OFF
                        </span>
                      </>
                    )
                  }
                  return null
                })()}
              </div>

              <button
                onClick={handleAction}
                disabled={buttonConfig.disabled}
                className={`px-4 py-2 rounded-lg font-medium text-white transition-all flex items-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${buttonConfig.style}`}
              >
                <ButtonIcon className="w-4 h-4" />
                <span>{buttonConfig.text}</span>
              </button>
            </div>
          </div>
        </div>
      </article>
    )
  }

  // ========================
  // GRID VIEW (Default)
  // ========================
  return (
    <article className="bg-white rounded-lg border border-gray-200 hover:border-purple-200 hover:shadow-md transition-all overflow-hidden flex flex-col h-full group">
      {/* Thumbnail Section */}
      <div className="relative overflow-hidden">
        <img
          src={thumbnail}
          alt={course.title}
          className="w-full h-48 object-cover transition-transform duration-300 group-hover:scale-105"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null
            e.currentTarget.src = fallbackImg
          }}
        />

        {/* Rank Badge (top-left) */}
        <div className="absolute top-3 left-3">
          <div className="bg-gradient-to-br from-purple-600 to-indigo-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold shadow-lg ring-2 ring-white/50">
            {rank}
          </div>
        </div>

        {/* Similarity Badge (top-right) */}
        <div className="absolute top-3 right-3">
          <SimilarityBadge score={course.similarity_score} />
        </div>

        {/* Category & Level badges (bottom-left) */}
        <div className="absolute bottom-3 left-3 flex flex-wrap gap-1">
          {course.category && (
            <span className="bg-pink-600 text-white px-2 py-0.5 rounded text-xs font-medium shadow-sm">
              {typeof course.category === 'string' ? course.category : course.category.name || course.category}
            </span>
          )}
          <span className={`px-2 py-0.5 rounded text-xs font-medium capitalize shadow-sm ${getLevelColor(level)}`}>
            {level}
          </span>
        </div>

        {/* Hover Actions */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/20">
          <div className="flex items-center gap-2">
            <button
              onClick={() => onPreview(course)}
              className="w-9 h-9 bg-white text-gray-800 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md"
              aria-label="Preview course"
            >
              <FiEye className="w-4 h-4" />
            </button>
            <button
              onClick={() => onShare(course)}
              className="w-9 h-9 bg-white text-gray-800 rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-md"
              aria-label="Share course"
            >
              <FiShare2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Content Section */}
      <div className="p-4 space-y-3 flex-1 flex flex-col">
        <div className="flex-1 space-y-2.5">
          {/* Title */}
          <h3 className="text-base font-semibold text-gray-900 leading-tight line-clamp-2">
            {course.title}
          </h3>

          {/* Description */}
          {course.description && (
            <div
              className="text-gray-600 text-sm leading-relaxed prose prose-sm max-w-none line-clamp-2"
              dangerouslySetInnerHTML={{ __html: course.description }}
            />
          )}

          {/* Match Badges */}
          <MatchBadges matchedAttributes={course.matched_attributes} />

          {/* Instructor */}
          <div className="flex items-center gap-2">
            <div className="w-5 h-5 bg-pink-100 rounded-full flex items-center justify-center flex-shrink-0">
              <FiUser className="w-3 h-3 text-pink-600" />
            </div>
            <span className="text-sm font-medium text-gray-700 truncate">{instructor}</span>
          </div>

          {/* Meta row: enrollment count & rating */}
          <div className="flex items-center gap-3 text-xs text-gray-500">
            {course.total_enrollments > 0 && (
              <span className="flex items-center gap-1">
                <FiUsers className="w-3 h-3" />
                {course.total_enrollments} siswa
              </span>
            )}
            {course.rating > 0 && (
              <span className="flex items-center gap-1">
                <FiStar className="w-3 h-3 text-yellow-400 fill-current" />
                {Number(course.rating).toFixed(1)}
                {course.total_reviews > 0 && (
                  <span className="text-gray-400">({course.total_reviews})</span>
                )}
              </span>
            )}
            {course.duration && (
              <span className="flex items-center gap-1">
                <FiClock className="w-3 h-3" />
                {course.duration}
              </span>
            )}
          </div>
        </div>

        {/* Price & Action - Always at bottom */}
        <div className="space-y-3 mt-auto pt-3 border-t border-gray-200">
          {/* Price */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className={`text-lg font-semibold ${free ? 'text-green-600' : 'text-gray-900'}`}>
                {(() => {
                  if (free) return 'GRATIS'
                  const price = Number(course.price) || 0
                  return price > 0 ? `Rp ${price.toLocaleString('id-ID')}` : 'GRATIS'
                })()}
              </span>
              {(() => {
                const originalPrice = Number(course.original_price) || 0
                const currentPrice = Number(course.price) || 0
                const discount = Number(course.discount) || 0
                if (discount > 0 && originalPrice > currentPrice && originalPrice > 0) {
                  return (
                    <span className="text-xs text-gray-400 line-through">
                      Rp {originalPrice.toLocaleString('id-ID')}
                    </span>
                  )
                }
                return null
              })()}
            </div>
            {(() => {
              const discount = Number(course.discount) || 0
              const originalPrice = Number(course.original_price) || 0
              const currentPrice = Number(course.price) || 0
              if (discount > 0 && originalPrice > currentPrice && originalPrice > 0) {
                return (
                  <span className="bg-red-100 text-red-700 px-1.5 py-0.5 rounded text-xs font-medium">
                    {discount}% OFF
                  </span>
                )
              }
              return null
            })()}
          </div>

          {/* Action Button */}
          <button
            onClick={handleAction}
            disabled={buttonConfig.disabled}
            className={`w-full px-4 py-2.5 rounded-lg font-medium text-white text-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed ${buttonConfig.style}`}
          >
            <ButtonIcon className="w-4 h-4" />
            <span>{buttonConfig.text}</span>
          </button>
        </div>
      </div>
    </article>
  )
}

export default CardRecommendation
