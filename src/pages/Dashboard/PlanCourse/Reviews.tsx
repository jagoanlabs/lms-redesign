import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { MessageSquare, RefreshCw, Search, Star } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import MetricCard from '../../../components/MetricCard'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { getCourseReviews } from '../../../utils/api/content/reviewApi'

interface ReviewItem {
  id?: string | number
  rating: number | string
  comment?: string
  participant?: string
  created_at?: string
}

const getStoredCourseId = (stateCourse?: { id?: string | number }) => {
  if (stateCourse?.id) return stateCourse.id
  try {
    const saved = localStorage.getItem('lastCourse')
    return saved ? JSON.parse(saved)?.id : null
  } catch {
    return null
  }
}

const Reviews: React.FC = () => {
  const location = useLocation()
  const courseId = getStoredCourseId(
    (location.state as { course?: { id?: string | number } } | null)?.course,
  )

  const [reviews, setReviews] = useState<ReviewItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [ratingFilter, setRatingFilter] = useState(0)
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'rating_desc' | 'rating_asc'>('newest')

  const fetchReviews = useCallback(async () => {
    if (!courseId) return
    try {
      setLoading(true)
      setError(null)
      const data = await getCourseReviews(courseId)
      setReviews(Array.isArray(data) ? data : [])
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat ulasan')
    } finally {
      setLoading(false)
    }
  }, [courseId])

  useEffect(() => {
    fetchReviews()
  }, [fetchReviews])

  const avgRating = reviews.length
    ? (
        reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) /
        reviews.length
      ).toFixed(1)
    : '0.0'

  const filteredReviews = useMemo(() => {
    const query = q.trim().toLowerCase()
    const list = reviews.filter((r) => {
      if (ratingFilter > 0 && Math.round(Number(r.rating) || 0) !== ratingFilter) return false
      if (!query) return true
      return (
        (r.comment || '').toLowerCase().includes(query) ||
        (r.participant || '').toLowerCase().includes(query)
      )
    })

    return [...list].sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
      }
      if (sortBy === 'oldest') {
        return new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()
      }
      if (sortBy === 'rating_desc') return (Number(b.rating) || 0) - (Number(a.rating) || 0)
      return (Number(a.rating) || 0) - (Number(b.rating) || 0)
    })
  }, [reviews, ratingFilter, q, sortBy])

  return (
    <PlanCourseLayout title="Komentar & Ulasan">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Ulasan Peserta
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Pantau penilaian dan masukan peserta untuk kursus Anda.
            </p>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={fetchReviews} className="gap-1.5 self-start sm:self-auto">
            <RefreshCw className="w-3.5 h-3.5 text-[#587B18]" />
            <span>Refresh</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <MetricCard
            variant="hero"
            title="Rating Rata-rata"
            value={avgRating}
            subtitle={`Dari ${reviews.length} ulasan`}
            icon={Star}
          />
          <MetricCard
            title="Total Komentar"
            value={reviews.length}
            subtitle="Masukan peserta terdaftar"
            icon={MessageSquare}
          />
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar Ulasan ({filteredReviews.length})
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={ratingFilter}
                onChange={(e) => setRatingFilter(Number(e.target.value))}
                className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value={0}>Semua Rating</option>
                {[5, 4, 3, 2, 1].map((n) => (
                  <option key={n} value={n}>
                    {n} Bintang
                  </option>
                ))}
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="rating_desc">Rating Tertinggi</option>
                <option value="rating_asc">Rating Terendah</option>
              </select>

              <div className="relative w-full sm:w-56">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cari komentar atau peserta..."
                  className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat ulasan...</p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                {error}
              </div>
            ) : filteredReviews.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <MessageSquare className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">Belum ada ulasan</p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredReviews.map((rev, idx) => (
                  <div
                    key={rev.id ?? idx}
                    className="rounded-xl border border-[#DDEADD] bg-[#F7FAF7]/50 p-4 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1A1F1A]">
                        {rev.participant || 'Peserta'}
                      </p>
                      <Badge variant="chip" className="gap-1">
                        <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                        <span>{rev.rating}</span>
                      </Badge>
                    </div>
                    <p className="text-sm text-[#4A5A4A] leading-relaxed">
                      {rev.comment || 'Tidak ada komentar tertulis.'}
                    </p>
                    {rev.created_at && (
                      <p className="text-[11px] text-[#4A5A4A]">
                        {new Date(rev.created_at).toLocaleDateString('id-ID', {
                          year: 'numeric',
                          month: 'short',
                          day: 'numeric',
                        })}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PlanCourseLayout>
  )
}

export default Reviews
