import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { User, Star, ArrowRight } from 'lucide-react'
import { Button } from '../ui/button'
import { Card } from '../ui/card'
import { BASE_URL } from '../../utils/api/config/baseApi'
import { getCourseReviews } from '../../utils/api/content/reviewApi'
import { formatRupiah } from '../../utils/formatters'
import type { Course } from '../../types/course'

const FALLBACK_SVG =
  'data:image/svg+xml;utf8,<svg width="400" height="200" xmlns="http://www.w3.org/2000/svg"><rect fill="%23f3f4f6" width="400" height="200"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" fill="%239ca3af" font-size="20">No Image</text></svg>'

const STORAGE_BASE = (() => {
  const configured = import.meta.env.VITE_STORAGE_URL || ''
  if (configured) return configured.replace(/\/$/, '')
  return BASE_URL ? `${BASE_URL}/storage` : '/storage'
})()

const ASSET_PREFIX = (import.meta.env.VITE_ASSET_PREFIX || '').replace(/^\/+|\/+$/g, '')

function resolveCourseImage(url?: string | null): string {
  if (
    !url ||
    String(url).trim() === '' ||
    String(url) === 'null' ||
    String(url) === 'undefined'
  ) {
    return FALLBACK_SVG
  }
  if (url.startsWith('http')) return url
  const clean = String(url).replace(/^\/+/, '')
  if ((ASSET_PREFIX && clean.startsWith(`${ASSET_PREFIX}/`)) || clean.startsWith('public/')) {
    return `${STORAGE_BASE}/${clean}`
  }
  if (ASSET_PREFIX) {
    return `${STORAGE_BASE}/${ASSET_PREFIX}/${clean}`
  }
  return `${STORAGE_BASE}/${clean}`
}

function parsePriceToNumber(val: unknown): number {
  if (typeof val === 'number') return val
  if (typeof val === 'string') {
    if (/free/i.test(val)) return 0
    const digits = val.replace(/[^\d]/g, '')
    return digits ? Number(digits) : Number.NaN
  }
  return Number.NaN
}

interface CourseCardProps {
  course: Course
  ctaLabel?: string
}

const CourseCard: React.FC<CourseCardProps> = ({ course, ctaLabel = 'Lihat Kursus' }) => {
  const navigate = useNavigate()
  const [reviewCount, setReviewCount] = useState(0)
  const [avgRating, setAvgRating] = useState('0.0')

  useEffect(() => {
    let isMounted = true
    const loadReviews = async () => {
      try {
        const list = await getCourseReviews(course.id)
        if (!isMounted) return
        const count = Array.isArray(list) ? list.length : 0
        const sum = Array.isArray(list)
          ? list.reduce((acc, r) => acc + (Number(r.rating) || 0), 0)
          : 0
        const avg = count > 0 ? sum / count : Number(course.rating) || 0
        setReviewCount(count)
        setAvgRating((Number.isFinite(avg) ? avg : 0).toFixed(1))
      } catch {
        if (!isMounted) return
        const fallbackCount = Array.isArray(course.reviews)
          ? course.reviews.length
          : Number(course.reviews) || 0
        const fallbackAvg =
          fallbackCount > 0 && Array.isArray(course.reviews)
            ? (
                course.reviews.reduce((a, c) => a + (Number(c.rating) || 0), 0) /
                fallbackCount
              ).toFixed(1)
            : course.rating
            ? Number(course.rating).toFixed(1)
            : '0.0'
        setReviewCount(fallbackCount)
        setAvgRating(fallbackAvg)
      }
    }
    loadReviews()
    return () => {
      isMounted = false
    }
  }, [course.id, course.rating, course.reviews])

  const categoryName =
    course?.category && typeof course.category === 'object'
      ? (course.category as { name?: string; title?: string; label?: string }).name ||
        (course.category as { title?: string }).title ||
        (course.category as { label?: string }).label
      : typeof course?.category === 'string' && course.category !== '-'
      ? course.category
      : null

  const originalPriceNum = parsePriceToNumber(course?.original_price ?? course?.price)
  const discountPct = Number(course?.discount) || 0
  const hasDiscount =
    discountPct > 0 && !Number.isNaN(originalPriceNum) && originalPriceNum > 0
  const discountedPriceNum = hasDiscount
    ? Math.max(0, Math.round(originalPriceNum - (originalPriceNum * discountPct) / 100))
    : originalPriceNum

  const formattedPrice = Number.isNaN(discountedPriceNum)
    ? formatRupiah(course?.price, 'Free') || 'Rp0'
    : formatRupiah(discountedPriceNum, 'Free')

  return (
    <Card
      className="group relative hover:shadow-[0_12px_40px_rgba(26,70,2,0.10)] hover:-translate-y-1 transition-all duration-200 overflow-hidden cursor-pointer flex flex-col h-full"
      onClick={() => navigate(`/course/${course.id}`)}
    >
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#F7FAF7]">
        <img
          src={resolveCourseImage(course.image_url || course.thumbnail)}
          alt={course.title || 'Kursus'}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 ease-out"
          onError={(e) => {
            e.currentTarget.src = FALLBACK_SVG
          }}
        />
      </div>

      <div className="flex-1 flex flex-col px-5 pt-4 pb-5">
        {(categoryName || course.label) && (
          <div className="flex flex-wrap items-center gap-1.5 mb-2.5">
            {categoryName && (
              <span className="inline-block bg-[#F4F7EA] text-[#1A4602] border border-[#D6DFBD] text-[11px] font-bold tracking-[0.06em] uppercase px-2.5 py-0.5 rounded-full">
                {categoryName}
              </span>
            )}
            {course.label && (
              <span className="inline-block bg-[#F0F7E0] text-[#587B18] border border-[#D6DFBD] text-[11px] font-bold tracking-[0.06em] uppercase px-2.5 py-0.5 rounded-full">
                {course.label}
              </span>
            )}
          </div>
        )}

        <h3 className="font-bold text-base sm:text-lg mb-3 text-[#1A1F1A] leading-snug line-clamp-2 group-hover:text-[#587B18] transition-colors">
          {course.title || 'Tanpa Judul'}
        </h3>

        <div className="space-y-1.5 text-xs sm:text-sm text-[#4A5A4A] mb-4">
          <div className="flex items-center gap-2 line-clamp-1">
            <User className="w-4 h-4 text-[#587B18] stroke-[1.5] shrink-0" />
            <span className="truncate">
              {course.author || course.created_by || 'Penulis tidak tersedia'}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-[#587B18] fill-[#C9D829] stroke-[1.5] shrink-0" />
            <span className="font-semibold text-[#1A4602]">
              {Number(avgRating).toLocaleString('id-ID', {
                minimumFractionDigits: 1,
                maximumFractionDigits: 1,
              })}
            </span>
            <span className="text-[#4A5A4A]/75 text-xs font-normal">
              ({Number(reviewCount || 0).toLocaleString('id-ID')} ulasan)
            </span>
          </div>
        </div>

        <div className="mt-auto pt-3 border-t border-[#DDEADD]/70 space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <div className="flex items-baseline gap-2">
              <span className="font-bold text-[#1A4602] text-base sm:text-lg">
                {formattedPrice}
              </span>
              {hasDiscount && (
                <span className="text-[#4A5A4A]/60 line-through text-xs sm:text-sm">
                  {formatRupiah(originalPriceNum, 'Free')}
                </span>
              )}
            </div>
            {hasDiscount && (
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#C9D829] text-[#1A4602]">
                -{discountPct}%
              </span>
            )}
          </div>

          <Button
            variant="primary"
            size="sm"
            className="w-full rounded-xl h-10"
            onClick={(e: React.MouseEvent) => {
              e.stopPropagation()
              navigate(`/course/${course.id}`)
            }}
          >
            {ctaLabel}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  )
}

export default CourseCard
