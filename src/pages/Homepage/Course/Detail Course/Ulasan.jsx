import React, { useState, useEffect } from 'react'
import { FaRegThumbsUp, FaRegThumbsDown } from 'react-icons/fa'
import { getCourseReviews, likeReview, dislikeReview } from '../../../../utils/api/Detail Course/Ulasan'

// Tombol jempol per review
function ThumbButtons({ reviewId }) {
  const [selected, setSelected] = useState(null) // null, 'up', or 'down'
  const [isLoading, setIsLoading] = useState(false)

  const handleLike = async () => {
    if (isLoading) return
    
    setIsLoading(true)
    try {
      if (selected === 'up') {
        // Remove like (toggle off)
        setSelected(null)
      } else {
        // Optimistic update
        setSelected('up')
        await likeReview(reviewId)
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        console.warn('[ThumbButtons] like endpoint 404, keeping optimistic state')
      } else {
        console.error('Error liking review:', error)
        // Revert optimistic update on non-404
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
        // Remove dislike (toggle off)
        setSelected(null)
      } else {
        // Optimistic update
        setSelected('down')
        await dislikeReview(reviewId)
      }
    } catch (error) {
      if (error?.response?.status === 404) {
        console.warn('[ThumbButtons] dislike endpoint 404, keeping optimistic state')
      } else {
        console.error('Error disliking review:', error)
        // Revert optimistic update on non-404
        setSelected((prev) => (prev === 'down' ? null : prev))
      }
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="flex items-center bg-[#F7FAF7] rounded-full overflow-hidden border border-[#DDEADD]">
      <button
        type="button"
        aria-label="Like"
        onClick={handleLike}
        disabled={isLoading}
        className={
          (selected === 'up' ? 'text-[#587B18] bg-[#F0F7E0] ' : 'text-[#4A5A4A] hover:text-[#587B18] hover:bg-[#F0F7E0]/60 ') +
          'p-1.5 transition-colors flex items-center justify-center w-8 h-8 sm:w-auto sm:h-auto disabled:opacity-50 cursor-pointer'
        }
      >
        <FaRegThumbsUp className="w-3.5 h-3.5" />
      </button>
      <div className="w-px h-4 bg-[#DDEADD]"></div>
      <button
        type="button"
        aria-label="Dislike"
        onClick={handleDislike}
        disabled={isLoading}
        className={
          (selected === 'down' ? 'text-[#587B18] bg-[#F0F7E0] ' : 'text-[#4A5A4A] hover:text-[#587B18] hover:bg-[#F0F7E0]/60 ') +
          'p-1.5 transition-colors flex items-center justify-center w-8 h-8 sm:w-auto sm:h-auto disabled:opacity-50 cursor-pointer'
        }
      >
        <FaRegThumbsDown className="w-3.5 h-3.5" />
      </button>
    </div>
  )
}

function Star() {
  return <span className="text-yellow-500 text-base">★</span>
}

const formatDate = (dateString) => {
  if (!dateString) return 'Beberapa waktu lalu';
  
  const date = new Date(dateString);
  const now = new Date();
  const diffTime = Math.abs(now - date);
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays < 1) return 'Hari ini';
  if (diffDays === 1) return 'Kemarin';
  if (diffDays < 7) return `${diffDays} hari yang lalu`;
  
  const weeks = Math.floor(diffDays / 7);
  if (weeks < 4) return `${weeks} minggu yang lalu`;
  
  const months = Math.floor(diffDays / 30);
  if (months < 12) return `${months} bulan yang lalu`;
  
  const years = Math.floor(months / 12);
  return `${years} tahun yang lalu`;
};

const Ulasan = ({ reviews = [], onShowAllReviews, courseId }) => {
  const [reviewsData, setReviewsData] = useState(reviews)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Fetch reviews from backend if courseId is provided and no reviews passed
  useEffect(() => {
    const fetchReviews = async () => {
      if (courseId && reviews.length === 0) {
        setLoading(true)
        setError(null)
        try {
          const fetchedReviews = await getCourseReviews(courseId)
          setReviewsData(fetchedReviews)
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

    fetchReviews()
  }, [courseId, reviews])

  if (loading) {
    return (
      <div className="mt-4 pb-1">
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#587B18] mx-auto"></div>
          <p className="mt-2 text-[#4A5A4A]">Memuat ulasan...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mt-4 pb-1">
        <div className="text-center py-8">
          <p className="text-red-600">{error}</p>
        </div>
      </div>
    )
  }

  return (
    <div className="mt-4 pb-1">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
        {reviewsData.slice(0, 4).map((review) => (
          <div key={review.id} className="border border-[#DDEADD] rounded-[20px] p-5 shadow-[0_4px_20px_rgba(26,70,2,0.05)] hover:shadow-[0_12px_40px_rgba(26,70,2,0.08)] transition-shadow bg-white">
            <div className="flex gap-3 w-full">
              {/* Avatar */}
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#1A4602] font-semibold text-sm">
                  {(review.participant || 'U')[0].toUpperCase()}
                </div>
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-baseline gap-2">
                  <span className="font-semibold text-[#1A1F1A] text-sm sm:text-base truncate">
                    {review.participant || 'Anonim'}
                  </span>
                  <span className="text-[#4A5A4A]/50">•</span>
                  <span className="text-[#4A5A4A] text-xs sm:text-sm whitespace-nowrap">
                    {formatDate(review.created_at)}
                  </span>
                </div>
                
                {/* Rating Stars */}
                <div className="flex items-center mt-0.5">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={`text-sm sm:text-base ${
                        star <= (parseInt(review.rating) || 0) 
                          ? 'text-[#C9D829]' 
                          : 'text-[#DDEADD]'
                      }`}
                    >
                      ★
                    </span>
                  ))}
                </div>
                
                {/* Review Text */}
                <p className="mt-2 text-[#4A5A4A] text-sm leading-relaxed break-words max-h-24 overflow-hidden sm:max-h-none">
                  {review.comment}
                </p>
                
                {/* Helpful Buttons */}
                <div className="mt-3 pt-2.5 border-t border-[#DDEADD]/60 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                  <span className="text-[#4A5A4A] text-xs leading-tight">Apakah ini membantu?</span>
                  <div className="flex-shrink-0">
                    <ThumbButtons reviewId={review.id} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {reviewsData.length > 4 && (
        <div className="mt-6 text-left">
          <button
            className="px-5 py-2.5 border-[1.5px] border-[#587B18] text-[#587B18] rounded-full font-semibold hover:bg-[#F0F7E0] transition text-sm whitespace-nowrap cursor-pointer"
            onClick={onShowAllReviews}
          >
            Tampilkan seluruh ulasan ({reviewsData.length})
          </button>
        </div>
      )}
    </div>
  );
};

export default Ulasan;
