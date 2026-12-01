import React, { useState } from 'react'

export const ReviewsSection = ({
  Course,
  isCourseCompleted = false,
  showToast,
}) => {
  const [newReview, setNewReview] = useState({ rating: 5, comment: '' })
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleSubmitReview = async (e) => {
    e.preventDefault()

    if (!isCourseCompleted) {
      showToast &&
        showToast(
          'Anda harus menyelesaikan seluruh kursus terlebih dahulu sebelum dapat memberikan rating dan review.',
          'warning',
        )
      return
    }

    if (!newReview.comment.trim()) {
      showToast && showToast('Silakan tulis review Anda', 'warning')
      return
    }

    setIsSubmitting(true)

    // Simulate API call
    setTimeout(() => {
      showToast &&
        showToast(
          'Terima kasih! Review Anda telah berhasil dikirim.',
          'success',
        )
      setNewReview({ rating: 5, comment: '' })
      setIsSubmitting(false)
    }, 1000)
  }

  return (
    <div className="max-w-3xl mx-auto">
      {/* Form untuk submit review baru */}
      <div className="p-6 mb-8 border rounded-lg bg-gray-50">
        <h3 className="mb-4 text-lg font-bold">Berikan Review Anda</h3>
        {!isCourseCompleted && (
          <div className="p-3 mb-4 text-sm text-yellow-800 bg-yellow-100 border border-yellow-300 rounded">
            ⚠️ Anda harus menyelesaikan seluruh kursus terlebih dahulu sebelum
            dapat memberikan rating dan review.
          </div>
        )}
        <form onSubmit={handleSubmitReview}>
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium">Rating</label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() =>
                    setNewReview((prev) => ({ ...prev, rating: star }))
                  }
                  className={`text-2xl transition-colors ${
                    star <= newReview.rating
                      ? 'text-yellow-500'
                      : 'text-gray-300'
                  } ${
                    !isCourseCompleted
                      ? 'cursor-not-allowed opacity-50'
                      : 'hover:text-yellow-400'
                  }`}
                  disabled={!isCourseCompleted}
                >
                  ★
                </button>
              ))}
              <span className="ml-2 text-sm text-gray-600">
                ({newReview.rating} bintang)
              </span>
            </div>
          </div>
          <div className="mb-4">
            <label className="block mb-2 text-sm font-medium">Review</label>
            <textarea
              value={newReview.comment}
              onChange={(e) =>
                setNewReview((prev) => ({ ...prev, comment: e.target.value }))
              }
              className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-pink-500 focus:border-pink-500"
              rows="4"
              placeholder={
                isCourseCompleted
                  ? 'Bagikan pengalaman Anda mengikuti kursus ini...'
                  : 'Selesaikan kursus terlebih dahulu untuk memberikan review'
              }
              disabled={!isCourseCompleted}
            />
          </div>
          <button
            type="submit"
            disabled={
              !isCourseCompleted || isSubmitting || !newReview.comment.trim()
            }
            className="px-6 py-2 font-semibold text-white transition-colors bg-pink-600 rounded-lg hover:bg-pink-700 disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isSubmitting ? 'Mengirim...' : 'Kirim Review'}
          </button>
        </form>
      </div>

      {/* Summary */}
      <div className="mb-8">
        <div className="mb-2 text-xl font-bold">Student feedback</div>
        <div className="flex items-center gap-6 mb-2">
          <span className="text-4xl font-bold text-yellow-700">
            {Course.rating}
          </span>
          <span className="text-lg">Course Rating</span>
        </div>

        {/* Bar rating statis (dummy) */}
        {/* Data distribusi rating tidak tersedia di JSON */}
        {[5, 4, 3, 2, 1].map((star, idx) => (
          <div key={star} className="flex items-center gap-2">
            <span className="text-yellow-700">{'★'.repeat(star)}</span>
            <div className="w-48 h-2 bg-gray-200 rounded">
              <div
                className="h-2 bg-pink-400 rounded"
                style={{ width: `${[60, 31, 6, 2, 1][idx]}%` }} // Dummy bar
              ></div>
            </div>
            <span className="text-xs text-pink-600 underline cursor-pointer">
              {[60, 31, 6, 2, 1][idx]}%
            </span>
          </div>
        ))}

        {/* Search dan filter rating tidak tersedia */}
        {/* <div className="flex gap-2 mb-4">
          <input
            type="text"
            className="flex-1 px-3 py-2 border rounded"
            placeholder="Search reviews"
            disabled
          />
          <button className="px-4 py-2 text-white bg-pink-600 rounded" disabled>
            <svg width="18" height="18" fill="none" viewBox="0 0 24 24">
              <path
                stroke="#fff"
                strokeWidth="2"
                d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z"
              />
            </svg>
          </button>
          <select className="px-3 py-2 text-sm border rounded" disabled>
            <option>All ratings</option>
          </select>
        </div> */}
      </div>

      {/* List reviews */}
      <div className="lg:max-h-[400px] overflow-y-auto space-y-6 pr-2">
        {Course.reviews?.map((r, idx) => (
          <div
            key={r.id || idx}
            className="flex items-start gap-4 pb-4 border-b"
          >
            <div className="flex items-center justify-center w-12 h-12 text-lg font-bold text-gray-600 bg-gray-200 rounded-full">
              {r.participant
                .split(' ')
                .map((n) => n[0])
                .join('')
                .toUpperCase()}
            </div>
            <div className="flex-1">
              <div className="flex items-center gap-2">
                <span className="font-semibold">{r.participant}</span>
                <span className="text-yellow-700">{'★'.repeat(r.rating)}</span>
                {/* <span className="text-xs text-gray-400">a month ago</span> */}{' '}
                {/* created_at tersedia, tapi tidak diformat */}
              </div>
              <div>{r.comment}</div>
              <div className="flex gap-4 mt-2 text-sm text-gray-500">
                <button className="flex items-center gap-1" disabled>
                  <span>👍</span> Helpful
                </button>
                <button className="flex items-center gap-1" disabled>
                  <span>👎</span> Not helpful
                </button>
                <button className="text-pink-600 underline" disabled>
                  Report
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
