import React, { useState, useMemo, useRef, useEffect } from 'react'
import { FaRegThumbsUp, FaRegThumbsDown } from 'react-icons/fa'
import { getCourseReviews, likeReview, dislikeReview } from '../../../../utils/api/Detail Course/Ulasan'

interface ThumbButtonsProps {
  reviewId: number | string
  courseId?: number | string
}

function ThumbButtons({ reviewId, courseId: _courseId }: ThumbButtonsProps) {
  const [selected, setSelected] = useState<'up' | 'down' | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const handleLike = async () => {
    if (isLoading) return

    setIsLoading(true)
    try {
      if (selected === 'up') {
        setSelected(null)
      } else {
        await likeReview(reviewId)
        setSelected('up')
      }
    } catch (error: any) {
      if (error?.response?.status === 404) {
        console.warn('[ThumbButtons] like endpoint 404, keeping optimistic state')
      } else {
        console.error('Error liking review:', error)
        setSelected((prev) => (prev === 'up' ? null : prev))
      }
    } finally {
      setIsLoading(false)
    }
  }

  const handleDislike = async () => {
    if (isLoading) return

    setIsLoading(true)
    try {
      if (selected === 'down') {
        setSelected(null)
      } else {
        await dislikeReview(reviewId)
        setSelected('down')
      }
    } catch (error: any) {
      if (error?.response?.status === 404) {
        console.warn('[ThumbButtons] dislike endpoint 404, keeping optimistic state')
      } else {
        console.error('Error disliking review:', error)
        setSelected((prev) => (prev === 'down' ? null : prev))
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center bg-gray-50/80 backdrop-blur-sm rounded-full overflow-hidden border border-gray-200/50">
      <button
        type="button"
        aria-label="Like"
        onClick={handleLike}
        disabled={isLoading}
        className={
          (selected === 'up' ? 'text-[#587B18] bg-[#F0F7E0] backdrop-blur-sm ' : 'text-gray-500 hover:text-[#587B18] hover:bg-gray-100/80 backdrop-blur-sm ') +
          'p-1.5 sm:p-2 transition-all duration-300 flex items-center justify-center disabled:opacity-50'
        }
      >
        <FaRegThumbsUp className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
      <div className="w-px h-4 bg-gray-200/50"></div>
      <button
        type="button"
        aria-label="Dislike"
        onClick={handleDislike}
        disabled={isLoading}
        className={
          (selected === 'down' ? 'text-[#587B18] bg-[#F0F7E0] backdrop-blur-sm ' : 'text-gray-500 hover:text-[#587B18] hover:bg-gray-100/80 backdrop-blur-sm ') +
          'p-1.5 sm:p-2 transition-all duration-300 flex items-center justify-center disabled:opacity-50'
        }
      >
        <FaRegThumbsDown className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
      </button>
    </div>
  )
}

function Star() {
  return <span className="text-yellow-500 text-base">â˜…</span>
}

const ratingLabels = [5, 4, 3, 2, 1]

// removed useNavigate (unused)

interface PopUpReviewItem {
  id: number | string
  participant?: string
  name?: string
  comment?: string
  text?: string
  rating?: number | string
  created_at?: string
}

interface PopUpUlasanProps {
  reviews?: PopUpReviewItem[]
  open: boolean
  onClose: () => void
  avgRating?: number | string
  courseId?: number | string
}

const PopUpUlasan: React.FC<PopUpUlasanProps> = ({
  reviews = [],
  open,
  onClose,
  avgRating = 0,
  courseId,
}) => {
  const [reviewsData, setReviewsData] = useState<PopUpReviewItem[]>(reviews)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReviews = async () => {
      if (courseId && reviews.length === 0 && open) {
        setLoading(true)
        setError(null)
        try {
          const fetchedReviews = await getCourseReviews(courseId)
          setReviewsData(Array.isArray(fetchedReviews) ? fetchedReviews : [])
        } catch (err) {
          console.error('Error fetching reviews:', err)
          setError('Gagal memuat ulasan')
        } finally {
          setLoading(false)
        }
      } else {
        setReviewsData(reviews)
      }
    }

    if (open) {
      fetchReviews()
    }
  }, [courseId, reviews, open])

  useEffect(() => {
    const footer = document.querySelector('footer, .footer, #footer') as HTMLElement | null
    const navbar = document.querySelector(
      'header, .navbar, #navbar, nav, [role="navigation"]',
    ) as HTMLElement | null
    if (open) {
      document.body.style.overflow = 'hidden'
      if (footer) footer.style.display = 'none'
      if (navbar) navbar.style.display = 'none'
    } else {
      document.body.style.overflow = ''
      if (footer) footer.style.display = ''
      if (navbar) navbar.style.display = ''
    }
    return () => {
      document.body.style.overflow = ''
      if (footer) footer.style.display = ''
      if (navbar) navbar.style.display = ''
    }
  }, [open])

  const [search, setSearch] = useState('')
  const searchInputRef = useRef<HTMLInputElement | null>(null)
  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (searchInputRef.current) {
      searchInputRef.current.focus()
    }
  }
  function highlightText(text: string, keyword: string) {
    if (!keyword) return text
    const regex = new RegExp(
      `(${keyword.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`,
      'gi',
    )
    return String(text)
      .split(regex)
      .map((part, i) =>
        regex.test(part) ? (
          <span key={i} className="font-bold">
            {part}
          </span>
        ) : (
          part
        ),
      )
  }

  const [showAllReviews, setShowAllReviews] = useState(false)
  const filteredReviews = useMemo(() => {
    if (!search) return reviewsData
    return reviewsData.filter(
      (r) =>
        (r.participant || r.name || '')
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (r.comment || r.text || '')
          .toLowerCase()
          .includes(search.toLowerCase()),
    )
  }, [reviewsData, search])
  useEffect(() => {
    setShowAllReviews(false)
  }, [search])

  const ratingCounts = useMemo(() => {
    const counts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    reviewsData.forEach((r) => {
      const rating = Math.round(Number(r.rating || 0))
      if (rating >= 1 && rating <= 5) counts[rating]++
    })
    return counts
  }, [reviewsData])
  const total = reviewsData.length || 1

  if (!open) return null
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center bg-white/40 backdrop-blur-md overflow-y-auto p-0">
      <div className="bg-white rounded-2xl shadow-xl max-w-4xl w-full my-8 mx-4 relative">
        <button
          onClick={onClose}
          className="absolute top-2 right-2 sm:top-4 sm:right-4 text-gray-400 hover:text-gray-700 text-2xl font-bold z-10"
          aria-label="Tutup"
        >
          Ã—
        </button>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6 p-4 sm:p-6 md:p-8 pb-0 border-b min-h-0">
          <div className="col-span-1 md:col-span-1 flex flex-col gap-4 min-w-0">
            <div className="sticky top-0 bg-white pt-2 pb-4 z-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 flex-wrap">
                  <span className="font-bold text-lg sm:text-2xl text-[#23263B] whitespace-nowrap">
                    Peringkat Kursus
                  </span>
                  <div className="flex items-center">
                    <span className="font-bold text-lg sm:text-2xl text-[#23263B]">
                      {avgRating ? Number(avgRating).toFixed(1) : '0.0'}
                    </span>
                    <span className="text-yellow-500 text-2xl sm:text-4xl ml-0.5">â˜…</span>
                  </div>
                </div>
              </div>
              {/* Breakdown bar */}
              <div className="space-y-2 sm:space-y-1.5 ml-2">
                {ratingLabels.map((star) => {
                  const percent = Math.round((ratingCounts[star] / total) * 100)
                  return (
                    <div
                      key={star}
                      className="flex items-center gap-1.5 sm:gap-2 text-gray-700 text-xs sm:text-sm"
                    >
                      <span className="w-6 sm:w-8 text-right flex items-center justify-end gap-1">
                        {star} <Star />
                      </span>
                      <div className="flex-1 h-1.5 sm:h-2 rounded bg-gray-100 overflow-hidden">
                        <div
                          className={`h-full rounded bg-yellow-400`}
                          style={{ width: `${percent}%` }}
                        ></div>
                      </div>
                      <span className="w-8 text-right">{percent}%</span>
                    </div>
                  )
                })}
              </div>
              
              {/* Search */}
              <div className="pt-2">
                <form onSubmit={handleSearchSubmit}>
                  <label htmlFor="search-ulasan" className="sr-only">
                    Cari ulasan
                  </label>
                  <div className="flex items-center border border-[#DDEADD] rounded-lg bg-white overflow-hidden focus-within:ring-2 focus-within:ring-[#587B18] focus-within:border-transparent transition-all">
                    <input
                      id="search-ulasan"
                      ref={searchInputRef}
                      type="text"
                      className="px-3 sm:px-4 py-2 text-gray-700 focus:outline-none text-sm sm:text-base flex-1 bg-transparent border-0"
                      placeholder="Cari ulasan"
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                    <button
                      type="submit"
                      className="flex items-center justify-center px-3 sm:px-4 py-2 text-[#587B18] hover:text-[#1A4602] focus:outline-none"
                    >
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <circle cx="11" cy="11" r="8" strokeWidth="2" />
                        <path d="M21 21l-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
                      </svg>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
          <div className="col-span-1 md:col-span-2 flex flex-col h-full md:ml-4 -mt-2 md:mt-0">
            <div className="space-y-4 sm:space-y-6 pr-1 sm:pr-2 pb-6">
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#587B18] mx-auto"></div>
                  <p className="mt-2 text-gray-600">Memuat ulasan...</p>
                </div>
              ) : error ? (
                <div className="text-center py-8">
                  <p className="text-red-600">{error}</p>
                  <button 
                    onClick={() => window.location.reload()} 
                    className="mt-2 px-4 py-2 bg-[#587B18] text-white rounded-lg hover:bg-[#1A4602]"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : filteredReviews.length === 0 ? (
                <div className="text-center py-6 sm:py-8 text-gray-500 text-sm sm:text-base">
                  Tidak ada ulasan yang ditemukan.
                </div>
              ) : (
                <div className="space-y-6 sm:space-y-8">
                  {(showAllReviews
                    ? filteredReviews
                    : filteredReviews.slice(0, 7)
                  ).map((r, i) => (
                    <div
                      key={r.id || i}
                      className="border-b border-gray-200 pb-4 sm:pb-6 flex gap-3 sm:gap-4 items-start"
                    >
                      {/* Avatar */}
                      <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-medium flex-shrink-0 text-xs sm:text-sm">
                        {(r.participant || 'U')[0].toUpperCase()}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-bold text-base">
                            {highlightText(r.participant || r.name || 'Anonim', search)}
                          </span>
                          <span className="text-gray-500 text-xs sm:text-sm">
                            â€¢ {formatTimeAgo(r.created_at)}
                          </span>
                          <div className="ml-auto"></div>
                        </div>
                        <div className="text-sm text-gray-800 mt-1 line-clamp-2 pr-10">
                          {highlightText(r.comment || r.text || '', search)}
                        </div>
                        <div className="mt-2 sm:mt-3 pt-2 flex items-center gap-2 text-gray-500 text-xs">
                          <span className="whitespace-nowrap">apakah ulasan ini membantu?</span>
                          <ThumbButtons reviewId={r.id} courseId={courseId} />
                        </div>
                      </div>
                      {/* Titik tiga di kanan */}
                      <button
                        className="text-gray-400 hover:text-gray-700 text-lg rounded-lg w-10 h-10 flex items-center justify-center transition flex-shrink-0"
                        tabIndex={-1}
                        disabled
                      >
                        â‹®
                      </button>
                    </div>
                  ))}
                  {filteredReviews.length > 7 && !showAllReviews && (
                    <div className="flex justify-center mt-8">
                      <button
                        type="button"
                        onClick={() => setShowAllReviews(true)}
                        className="px-6 py-2 border-2 border-[#587B18] text-[#1A4602] rounded-lg font-bold bg-white hover:bg-[#F0F7E0] hover:text-[#1A4602] active:bg-[#F0F7E0] transition-colors text-base"
                      >
                        Lihat ulasan lainnya
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function formatTimeAgo(dateString?: string) {
  if (!dateString) return '-'
  const now = new Date()
  const date = new Date(dateString)
  const diff = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24))
  if (diff < 1) return 'Hari ini'
  if (diff === 1) return 'Kemarin'
  if (diff < 30) return `${diff} hari lalu`
  const months = Math.floor(diff / 30)
  if (months < 12) return `${months} bulan lalu`
  const years = Math.floor(months / 12)
  return `${years} tahun lalu`
}

export default PopUpUlasan
