import React, { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { FaStar, FaSearch, FaTimes, FaSync } from 'react-icons/fa'
import DashboardHeader from '../../../components/DashboardHeader'
import TabResponsive from '../../../components/Tab'
import { useSidebar } from '../../../hooks/useSidebar'
import { getCourseReviews } from '../../../utils/api/content/reviewApi'

const Ulasan = () => {
  const { isCollapsed } = useSidebar()
  const location = useLocation()
  let course = location.state?.course
  if (!course) {
    const saved = localStorage.getItem('lastCourse')
    if (saved) {
      try {
        course = JSON.parse(saved)
      } catch {
        // ignore
      }
    }
  }

  const [reviews, setUlasan] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)
  const [q, setQ] = useState('')
  const [ratingFilter, setPenilaianFilter] = useState(0) // 0 = all
  const [sortBy, setSortBy] = useState('newest')

  const fetchUlasan = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getCourseReviews(course.id)
      setUlasan(data)
    } catch (err) {
      setError(err.message || 'Gagal memuat ulasan')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!course?.id) return
    fetchUlasan()
  }, [course?.id])

  const avgPenilaian = reviews.length
    ? (
        reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
        reviews.length
      ).toFixed(1)
    : 0

  const stats = useMemo(() => {
    const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
    for (const r of reviews) {
      const key = Math.round(Number(r.rating) || 0)
      if (counts[key] !== undefined) counts[key] += 1
    }
    return { counts, total: reviews.length }
  }, [reviews])

  const filteredUlasan = useMemo(() => {
    let list = [...reviews]
    if (ratingFilter > 0)
      list = list.filter(
        (r) => Math.round(Number(r.rating) || 0) === ratingFilter,
      )
    if (q.trim()) {
      const qq = q.toLowerCase()
      list = list.filter(
        (r) =>
          (r.comment || '').toLowerCase().includes(qq) ||
          (r.participant || '').toLowerCase().includes(qq),
      )
    }
    list.sort((a, b) => {
      if (sortBy === 'newest')
        return new Date(b.created_at) - new Date(a.created_at)
      if (sortBy === 'oldest')
        return new Date(a.created_at) - new Date(b.created_at)
      if (sortBy === 'rating_desc')
        return (Number(b.rating) || 0) - (Number(a.rating) || 0)
      if (sortBy === 'rating_asc')
        return (Number(a.rating) || 0) - (Number(b.rating) || 0)
      return 0
    })
    return list
  }, [reviews, ratingFilter, q, sortBy])

  const StarRow = ({ value }) => {
    const rating = Math.round(Number(value) || 0)
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((i) => (
          <FaStar
            key={i}
            className={i <= rating ? 'text-yellow-400' : 'text-gray-300'}
          />
        ))}
      </div>
    )
  }

  const InitialAvatar = ({ name }) => {
    const ch = (name || '-').trim().charAt(0).toUpperCase() || '-'
    return (
      <div className="w-10 h-10 rounded-full bg-gray-200 text-gray-700 flex items-center justify-center font-semibold">
        {ch}
      </div>
    )
  }

  const formatDate = (s) => {
    if (!s) return ''
    const d = new Date(s)
    if (isNaN(d)) return s
    return d.toLocaleDateString()
  }

  const SkeletonCard = () => (
    <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 animate-pulse">
      <div className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-full bg-gray-200"></div>
        <div className="flex-1 space-y-2">
          <div className="h-4 bg-gray-200 rounded w-1/3"></div>
          <div className="h-3 bg-gray-200 rounded w-1/4"></div>
          <div className="h-3 bg-gray-200 rounded"></div>
          <div className="h-3 bg-gray-200 rounded w-5/6"></div>
        </div>
      </div>
    </div>
  )

  const PenilaianBar = ({ stars, count, total, active, onClick }) => {
    const pct = total ? Math.round((count / total) * 100) : 0
    return (
      <button
        type="button"
        onClick={onClick}
        className={`w-full flex items-center gap-3 ${active ? 'opacity-100' : 'opacity-80'} hover:opacity-100`}
      >
        <div className="w-10 text-sm">{stars}★</div>
        <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
          <div
            className={`h-full ${active ? 'bg-yellow-400' : 'bg-yellow-300'}`}
            style={{ width: `${pct}%` }}
          />
        </div>
        <div className="w-10 text-right text-sm text-gray-600">{count}</div>
      </button>
    )
  }

  return (
    <div className="flex bg-white min-h-screen">
      <TabResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Header Section */}
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-gray-900">
              Ulasan Kursus
            </h1>
            <p className="text-sm text-gray-600">
              Kelola dan respons ulasan peserta kursus Anda
            </p>
          </div>

          {/* Controls */}
          <div className="mb-4 grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6">
              <div className="relative">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari komentar atau nama..."
                  className="w-full pl-10 pr-10 py-2 border rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 text-sm"
                />
                {q && (
                  <button
                    type="button"
                    onClick={() => setQ('')}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <FaTimes />
                  </button>
                )}
              </div>
            </div>
            <div className="md:col-span-3">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="w-full py-2 px-3 border rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 text-sm"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="rating_desc">Penilaian tertinggi</option>
                <option value="rating_asc">Penilaian terendah</option>
              </select>
            </div>
            <div className="md:col-span-3 flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setPenilaianFilter(0)
                  setQ('')
                }}
                className="px-3 py-2 rounded-md border text-gray-600 hover:bg-gray-50 text-sm"
              >
                Reset
              </button>
              <button
                type="button"
                onClick={() => fetchUlasan()}
                className="px-3 py-2 rounded-md border text-gray-600 hover:bg-gray-50 flex items-center gap-2 text-sm"
              >
                <FaSync /> Refresh
              </button>
            </div>
          </div>

          {/* Loading */}
          {loading && (
            <div className="space-y-3">
              <SkeletonCard />
              <SkeletonCard />
              <SkeletonCard />
            </div>
          )}

          {/* Error */}
          {!loading && error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-md p-4">
              {error}
            </div>
          )}

          {/* Empty State */}
          {!loading && !error && reviews.length === 0 && (
            <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 sm:p-6 text-center">
              <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                <svg
                  className="w-8 h-8 sm:w-10 sm:h-10 text-gray-400"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"
                  />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Belum ada ulasan
              </h3>
              <p className="text-sm text-gray-500 mb-4">
                Ulasan akan muncul di sini setelah peserta kursus mulai mendaftar dan menyelesaikan kursus Anda.
              </p>
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-md p-3 sm:p-4 border border-blue-100">
                <h4 className="text-base font-semibold text-gray-900 mb-2">
                  💡 Tips untuk mendapatkan ulasan yang baik
                </h4>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs text-gray-600">
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>
                      Berikan konten yang berkualitas tinggi dan menarik yang melebihi harapan
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>
                      Respons cepat dan profesional terhadap pertanyaan peserta
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>
                      Jaga konten kursus Anda tetap mutakhir dan relevan
                    </p>
                  </div>
                  <div className="flex items-start gap-2">
                    <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                    <p>
                      Dorong peserta untuk memberikan ulasan setelah menyelesaikan kursus
                    </p>
                  </div>
                </div>
              </div>
              </div>
            )}

          {/* Ulasan List */}
          {!loading && !error && filteredUlasan.length > 0 && (
            <div className="space-y-4">
              {/* Summary */}
              <div className="bg-white rounded-md shadow-sm border border-gray-100 p-4 sm:p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-bold text-gray-900">{avgPenilaian}</div>
                    <div>
                      <StarRow value={avgPenilaian} />
                      <p className="text-sm text-gray-500">{reviews.length} total ulasan</p>
                    </div>
                  </div>
                  <div className="md:col-span-2 space-y-2">
                    {[5, 4, 3, 2, 1].map((s) => (
                      <PenilaianBar
                        key={s}
                        stars={s}
                        count={stats.counts[s] || 0}
                        total={stats.total}
                        active={ratingFilter === s}
                        onClick={() => setPenilaianFilter(ratingFilter === s ? 0 : s)}
                      />
                    ))}
                    {ratingFilter > 0 && (
                      <div className="text-xs text-blue-600 mt-1">
                        Filter: {ratingFilter}★ — klik bar untuk reset
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* List */}
              <div className="space-y-3">
                {filteredUlasan.map((r) => (
                  <div
                    key={r.id}
                    className="bg-white rounded-md border border-gray-100 p-4 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <InitialAvatar name={r.participant} />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-semibold text-gray-900">
                            {r.participant || 'Participant'}
                          </div>
                          <span className="text-xs text-gray-500">
                            {formatDate(r.created_at)}
                          </span>
                        </div>
                        <div className="mt-1">
                          <StarRow value={r.rating} />
                        </div>
                        <p className="mt-2 text-gray-700 text-sm">
                          {r.comment || '-'}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  )
}

export default Ulasan
