import React, { useCallback, useEffect, useMemo, useState } from 'react'
import {
  BarChart3,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileEdit,
  Globe,
  Loader2,
  Lock,
  Pencil,
  Plus,
  Search,
  Star,
  Timer,
  TrendingUp,
  Trash2,
  Users,
  X,
} from 'lucide-react'
import { useNavigate } from 'react-router-dom'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import MetricCard from '../../../components/MetricCard'
import MentorApprovalNotice from '../../../components/MentorApprovalNotice'
import { useMentorApproval } from '../../../hooks/useMentorApproval'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { getMe } from '../../../utils/api/auth'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import { sanitizeHtml } from '../../../utils/sanitizeHtml'
import { normalizeRichText } from '../../../utils/richText'
import { useCourseInsights } from '../../../hooks/queries/courseInsights'
import { formatDuration, platformTotals, relativeTime, type CourseInsightRow } from './insights/insightUtils'
import {
  bulkPublishCourses,
  bulkUnpublishCourses,
  deleteCourse,
  deleteCoursesBulk,
  getAllCourses,
  getAllCoursesMentor,
  getChaptersByCourseId,
  getCourseById,
  setCoursePublished,
} from '../../../utils/api/courses'

interface CourseItem {
  id: string | number
  title: string
  description?: string
  category?: string
  sub_category?: string
  language?: string
  level?: string
  label?: string
  topic?: string
  thumbnail?: string
  price?: number | string
  original_price?: number | string
  discount?: number | string
  is_published?: boolean
  created_by?: string
  mentor_id?: string | number
  user_id?: string | number
  instructor_id?: string | number
  students_count?: number
  rating?: number | string
}

type ConfirmActionType =
  | 'delete'
  | 'publish'
  | 'unpublish'
  | 'bulk-delete'
  | 'bulk-publish'
  | 'bulk-unpublish'

const PLACEHOLDER_THUMB =
  'data:image/svg+xml;charset=UTF-8,%3Csvg width="64" height="64" xmlns="http://www.w3.org/2000/svg"%3E%3Crect width="64" height="64" fill="%23f7faf7"/%3E%3Ctext x="32" y="37" text-anchor="middle" fill="%23587b18" font-family="Arial" font-size="11"%3ELMS%3C/text%3E%3C/svg%3E'

const resolveImageUrl = (url?: string | null): string => {
  if (!url || typeof url !== 'string' || !url.trim() || url === 'null' || url === 'undefined') {
    return PLACEHOLDER_THUMB
  }
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:')) {
    return url
  }
  return `${BASE_URL}/storage/${url}`
}

const getMergedCourse = (course: CourseItem): CourseItem => {
  if (!course?.id) return course
  try {
    const saved =
      localStorage.getItem(`landingPageForm_${course.id}_saved`) ||
      localStorage.getItem(`landingPageForm_${course.id}`)
    if (!saved) return course
    const parsed = JSON.parse(saved)
    return {
      ...course,
      title: parsed.title || course.title,
      description: parsed.description || course.description,
      language: parsed.language || course.language,
      level: parsed.level || course.level,
      category: parsed.category || course.category,
      sub_category: parsed.subcategory || course.sub_category,
      topic: parsed.topic || course.topic,
      thumbnail: parsed.thumbnailPreview || course.thumbnail,
    }
  } catch {
    return course
  }
}

const filterCoursesForRole = (items: CourseItem[]): CourseItem[] => {
  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  if (role !== 'mentor') return items

  const userId = localStorage.getItem('userId') || sessionStorage.getItem('userId')
  const userName = localStorage.getItem('name') || sessionStorage.getItem('name')
  if (!userId && !userName) return items

  return items.filter((course) => {
    const ownerIds = [course.mentor_id, course.user_id, course.instructor_id].filter(Boolean)
    if (userId && ownerIds.length > 0) {
      return ownerIds.some((id) => String(id) === String(userId))
    }
    if (userName && course.created_by) {
      return course.created_by.toLowerCase() === userName.toLowerCase()
    }
    return true
  })
}

const formatPrice = (course: CourseItem) => {
  const rawPrice = Number(course.original_price || course.price || 0)
  if (!rawPrice || Number.isNaN(rawPrice)) {
    return <span className="font-semibold text-[#587B18]">Gratis</span>
  }
  const discount = Number(course.discount || 0)
  const finalPrice = discount > 0 ? Math.max(0, rawPrice - (rawPrice * discount) / 100) : rawPrice

  return (
    <div>
      <span className="font-semibold text-[#1A1F1A] whitespace-nowrap">
        Rp {finalPrice.toLocaleString('id-ID')}
      </span>
      {discount > 0 && (
        <span className="block text-[11px] text-[#4A5A4A] line-through whitespace-nowrap">
          Rp {rawPrice.toLocaleString('id-ID')}
        </span>
      )}
    </div>
  )
}

const CoursesDashboard: React.FC = () => {
  const navigate = useNavigate()
  const userRole = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
  const isAdmin = userRole === 'admin'
  const approval = useMentorApproval()
  const awaitingApproval = approval.isMentor && !approval.canCreateCourse

  const [courses, setCourses] = useState<CourseItem[]>([])
  const [loading, setLoading] = useState(true)
  const [editingCourseId, setEditingCourseId] = useState<string | number | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [profileData, setProfileData] = useState<Record<string, unknown> | null>(null)

  const [search, setSearch] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterStatus, setFilterStatus] = useState('')
  const [page, setPage] = useState(1)
  const [sortBy, setSortBy] = useState<'default' | 'participants' | 'completion' | 'rating' | 'activity'>('default')
  const pageSize = 10

  // Database kursus (admin): peserta, penyelesaian, rating, aktivitas per kursus
  const { data: insightRows = [], isLoading: insightsLoading } = useCourseInsights({ enabled: isAdmin })
  const insightById = useMemo(() => {
    const map = new Map<string, CourseInsightRow>()
    insightRows.forEach((r) => map.set(String(r.course_id), r))
    return map
  }, [insightRows])
  const totals = useMemo(() => platformTotals(insightRows), [insightRows])
  const openInsight = (course: CourseItem) => navigate(`/courses-dashboard/${course.id}`)

  const [selectedIds, setSelectedIds] = useState<Array<string | number>>([])
  const [bulkLoading, setBulkLoading] = useState(false)
  const [detailCourse, setDetailCourse] = useState<CourseItem | null>(null)
  const [confirmState, setConfirmState] = useState<{
    open: boolean
    type: ConfirmActionType | null
    course?: CourseItem | null
  }>({ open: false, type: null, course: null })

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = isAdmin ? await getAllCourses() : await getAllCoursesMentor()
      const list: CourseItem[] = Array.isArray(data) ? data : []
      setCourses(filterCoursesForRole(list).map(getMergedCourse))
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Gagal memuat daftar kursus')
      setCourses([])
    } finally {
      setLoading(false)
    }
  }, [isAdmin])

  useEffect(() => {
    fetchCourses()
    getMe()
      .then((res) => setProfileData(res.data || res))
      .catch(() => {})
  }, [fetchCourses])

  useEffect(() => {
    const handleRefresh = () => fetchCourses()
    const handleUpdate = () => fetchCourses()

    window.addEventListener('courseDataRefresh', handleRefresh)
    window.addEventListener('courseLandingUpdated', handleUpdate)
    window.addEventListener('courseDescriptionUpdated', handleUpdate)
    window.addEventListener('courseThumbnailUpdated', handleUpdate)
    window.addEventListener('landingPageDataSaved', handleUpdate)

    return () => {
      window.removeEventListener('courseDataRefresh', handleRefresh)
      window.removeEventListener('courseLandingUpdated', handleUpdate)
      window.removeEventListener('courseDescriptionUpdated', handleUpdate)
      window.removeEventListener('courseThumbnailUpdated', handleUpdate)
      window.removeEventListener('landingPageDataSaved', handleUpdate)
    }
  }, [fetchCourses])

  const isProfileComplete = () => {
    if (!profileData) return false
    const required = ['name', 'email', 'phone_number', 'address']
    if (userRole === 'participant') required.push('organization', 'occupation')
    if (userRole === 'mentor') required.push('affiliate')
    return required.every((f) => {
      const v = profileData[f]
      return typeof v === 'string' && v.trim() !== ''
    })
  }

  const handleAddCourse = () => {
    if (awaitingApproval) {
      toast.info('Akun mentor Anda masih ditinjau admin. Kursus bisa dibuat setelah akun disetujui.')
      return
    }
    if (isProfileComplete()) {
      navigate('/dashboard/courses/add')
    } else {
      toast.warning('Lengkapi profil Anda terlebih dahulu sebelum membuat kursus.')
      navigate('/profile')
    }
  }

  const handleEdit = async (course: CourseItem) => {
    if (editingCourseId !== null) return
    setEditingCourseId(course.id)
    try {
      const [detailRes, chaptersRes] = await Promise.allSettled([
        getCourseById(course.id),
        getChaptersByCourseId(course.id),
      ])
      const rawDetail =
        detailRes.status === 'fulfilled'
          ? (detailRes.value as { data?: CourseItem } | CourseItem | null)
          : null
      const detailCourse =
        rawDetail && typeof rawDetail === 'object' && 'data' in rawDetail && rawDetail.data
          ? rawDetail.data
          : (rawDetail as CourseItem | null)
      const fullCourse = detailCourse?.id ? { ...course, ...detailCourse } : course
      const chapters = chaptersRes.status === 'fulfilled' ? chaptersRes.value : []

      // Clear stale local draft keys so edit views hydrate cleanly from DB
      const cid = fullCourse.id
      localStorage.removeItem(`landingPageForm_${cid}`)
      localStorage.removeItem(`landingPageForm_${cid}_saved`)
      localStorage.removeItem(`pricingForm_${cid}`)
      localStorage.removeItem(`intendedLearnersForm_${cid}`)
      localStorage.removeItem(`intendedLearners_${cid}_saved_to_db`)
      localStorage.setItem('lastCourse', JSON.stringify(fullCourse))

      navigate('/plan-course/intended-learners', {
        state: { course: fullCourse, chapters },
      })
    } finally {
      setEditingCourseId(null)
    }
  }

  const executeConfirmAction = async () => {
    const { type, course } = confirmState
    setConfirmState({ open: false, type: null, course: null })
    if (!type) return

    try {
      setBulkLoading(true)
      if (type === 'delete' && course) {
        await deleteCourse(course.id)
        toast.success(`Kursus "${course.title}" berhasil dihapus!`)
      } else if (type === 'publish' && course) {
        await setCoursePublished(course.id, true)
        toast.success(`Kursus "${course.title}" berhasil dipublish!`)
      } else if (type === 'unpublish' && course) {
        await setCoursePublished(course.id, false)
        toast.success(`Kursus "${course.title}" diubah ke draft.`)
      } else if (type === 'bulk-delete') {
        await deleteCoursesBulk(selectedIds)
        setSelectedIds([])
        toast.success(`${selectedIds.length} kursus berhasil dihapus!`)
      } else if (type === 'bulk-publish') {
        await bulkPublishCourses(selectedIds)
        setSelectedIds([])
        toast.success(`${selectedIds.length} kursus berhasil dipublish!`)
      } else if (type === 'bulk-unpublish') {
        await bulkUnpublishCourses(selectedIds)
        setSelectedIds([])
        toast.success(`${selectedIds.length} kursus diubah ke draft.`)
      }
      fetchCourses()
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal memproses aksi kursus')
    } finally {
      setBulkLoading(false)
    }
  }

  const categories = useMemo(
    () => Array.from(new Set(courses.map((c) => c.category).filter(Boolean))) as string[],
    [courses],
  )

  const filteredCourses = useMemo(() => {
    const q = search.trim().toLowerCase()
    const list = courses.filter((c) => {
      if (filterCategory && c.category !== filterCategory) return false
      if (filterStatus === 'published' && !c.is_published) return false
      if (filterStatus === 'draft' && c.is_published) return false
      if (!q) return true
      return (
        (c.title || '').toLowerCase().includes(q) ||
        (c.category || '').toLowerCase().includes(q) ||
        (c.created_by || '').toLowerCase().includes(q)
      )
    })
    if (sortBy === 'default') return list
    const metric = (c: CourseItem): number => {
      const r = insightById.get(String(c.id))
      if (!r) return -1
      if (sortBy === 'participants') return r.participants
      if (sortBy === 'completion') return r.participants ? r.completion_rate : -1
      if (sortBy === 'rating') return r.rating ?? -1
      return r.last_activity ? new Date(r.last_activity).getTime() : -1
    }
    return [...list].sort((a, b) => metric(b) - metric(a))
  }, [courses, search, filterCategory, filterStatus, sortBy, insightById])

  const totalPages = Math.max(1, Math.ceil(filteredCourses.length / pageSize))
  const currentPage = Math.min(page, totalPages)
  const paginatedCourses = filteredCourses.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize,
  )

  const allOnPageSelected =
    paginatedCourses.length > 0 &&
    paginatedCourses.every((c) => selectedIds.includes(c.id))

  const toggleSelectAll = () => {
    if (allOnPageSelected) {
      setSelectedIds((prev) => prev.filter((id) => !paginatedCourses.some((c) => c.id === id)))
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...paginatedCourses.map((c) => c.id)])))
    }
  }

  const toggleSelectOne = (id: string | number) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    )
  }

  const publishedCount = courses.filter((c) => c.is_published).length
  const draftCount = courses.length - publishedCount
  const totalStudents = courses.reduce((sum, c) => sum + Number(c.students_count || 0), 0)

  const confirmMessages: Record<ConfirmActionType, { title: string; desc: string }> = {
    delete: {
      title: 'Hapus Kursus?',
      desc: `Kursus "${confirmState.course?.title || ''}" akan dihapus permanen.`,
    },
    publish: {
      title: 'Publish Kursus?',
      desc: `Kursus "${confirmState.course?.title || ''}" akan tampil untuk peserta.`,
    },
    unpublish: {
      title: 'Jadikan Draft?',
      desc: `Kursus "${confirmState.course?.title || ''}" akan disembunyikan dari katalog publik.`,
    },
    'bulk-delete': {
      title: 'Hapus Kursus Terpilih?',
      desc: `Hapus ${selectedIds.length} kursus yang dipilih secara permanen?`,
    },
    'bulk-publish': {
      title: 'Publish Kursus Terpilih?',
      desc: `Publish ${selectedIds.length} kursus yang dipilih?`,
    },
    'bulk-unpublish': {
      title: 'Ubah ke Draft?',
      desc: `Ubah ${selectedIds.length} kursus yang dipilih menjadi draft?`,
    },
  }

  return (
    <DashboardLayout title="Kursus">
      {editingCourseId !== null && (
        <div
          role="progressbar"
          aria-label="Memuat data kursus"
          className="fixed top-0 left-0 right-0 z-[100] h-[3px] bg-[#F0F7E0] overflow-hidden"
        >
          <div className="h-full bg-gradient-to-r from-[#587B18] via-[#C9D829] to-[#587B18] animate-top-progress rounded-full" />
        </div>
      )}
      <div className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Manajemen Kursus
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Kelola materi, status publikasi, dan detail kursus Anda.
            </p>
          </div>
          {!isAdmin && (
            <div className="flex flex-col items-start sm:items-end gap-1 self-start sm:self-auto">
              <Button
                type="button"
                onClick={handleAddCourse}
                size="sm"
                aria-disabled={awaitingApproval}
                aria-describedby={awaitingApproval ? 'add-course-locked' : undefined}
                className={`gap-1.5 ${awaitingApproval ? 'opacity-60 cursor-not-allowed' : ''}`}
              >
                {awaitingApproval ? <Lock className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                <span>Tambah Kursus</span>
              </Button>
              {awaitingApproval && !approval.loading && (
                <span id="add-course-locked" className="text-xs text-[#4A5A4A]">
                  Aktif setelah akun disetujui admin
                </span>
              )}
            </div>
          )}
        </div>

        <MentorApprovalNotice />

        {isAdmin ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <MetricCard
              variant="hero"
              title="Total Kursus"
              value={courses.length}
              subtitle={`${publishedCount} published · ${draftCount} draft`}
              icon={BookOpen}
            />
            <MetricCard
              title="Jumlah Peserta"
              value={insightsLoading ? '–' : totals.participants}
              subtitle={insightsLoading ? 'Memuat…' : `${totals.completed} sudah menyelesaikan kursus`}
              icon={Users}
            />
            <MetricCard
              title="Persentase Penyelesaian"
              value={insightsLoading ? '–' : `${totals.completionRate}%`}
              subtitle={insightsLoading ? 'Memuat…' : `Total waktu belajar ${formatDuration(totals.timeSpent)}`}
              icon={TrendingUp}
            />
            <MetricCard
              title="Rating Rata-rata"
              value={insightsLoading ? '–' : totals.rating !== null ? totals.rating.toFixed(1) : '—'}
              subtitle={insightsLoading ? 'Memuat…' : totals.reviews ? `Dari ${totals.reviews} ulasan` : 'Belum ada ulasan'}
              icon={Star}
            />
          </div>
        ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <MetricCard
            variant="hero"
            title="Total Kursus"
            value={courses.length}
            subtitle="Semua kursus terdaftar"
            icon={BookOpen}
          />
          <MetricCard
            title="Published"
            value={publishedCount}
            subtitle="Tampil di katalog"
            icon={CheckCircle2}
          />
          <MetricCard
            title="Draft"
            value={draftCount}
            subtitle="Belum dipublikasi"
            icon={FileEdit}
          />
          <MetricCard
            title="Total Siswa"
            value={totalStudents}
            subtitle="Peserta terdaftar"
            icon={Users}
          />
        </div>
        )}

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <CardTitle className="text-base text-[#1A1F1A]">
              Daftar Kursus ({filteredCourses.length})
            </CardTitle>

            <div className="flex flex-wrap items-center gap-2">
              {selectedIds.length > 0 && (
                <div className="flex items-center gap-1.5 mr-1">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={bulkLoading}
                    onClick={() => setConfirmState({ open: true, type: 'bulk-publish' })}
                  >
                    Publish ({selectedIds.length})
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={bulkLoading}
                    onClick={() => setConfirmState({ open: true, type: 'bulk-unpublish' })}
                  >
                    Draft
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="destructive"
                    disabled={bulkLoading}
                    onClick={() => setConfirmState({ open: true, type: 'bulk-delete' })}
                  >
                    Hapus
                  </Button>
                </div>
              )}

              <select
                value={filterStatus}
                onChange={(e) => {
                  setFilterStatus(e.target.value)
                  setPage(1)
                }}
                className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="">Semua Status</option>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>

              <select
                value={filterCategory}
                onChange={(e) => {
                  setFilterCategory(e.target.value)
                  setPage(1)
                }}
                className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="">Semua Kategori</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>

              {isAdmin && (
                <select
                  value={sortBy}
                  onChange={(e) => {
                    setSortBy(e.target.value as typeof sortBy)
                    setPage(1)
                  }}
                  aria-label="Urutkan kursus"
                  className="h-9 rounded-lg border border-[#DDEADD] bg-white px-3 text-xs text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
                >
                  <option value="default">Urutan default</option>
                  <option value="participants">Peserta terbanyak</option>
                  <option value="completion">Penyelesaian tertinggi</option>
                  <option value="rating">Rating tertinggi</option>
                  <option value="activity">Aktivitas terbaru</option>
                </select>
              )}

              <div className="relative w-full sm:w-60">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
                <Input
                  type="text"
                  value={search}
                  onChange={(e) => {
                    setSearch(e.target.value)
                    setPage(1)
                  }}
                  placeholder="Cari judul atau instruktur..."
                  className="pl-9 h-9 text-xs border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>
            </div>
          </CardHeader>

          <CardContent className="pt-5 space-y-4">
            {loading ? (
              <div className="py-12 text-center">
                <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
                <p className="text-sm text-[#4A5A4A]">Memuat daftar kursus...</p>
              </div>
            ) : error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center space-y-3">
                <p className="text-sm text-red-700">{error}</p>
                <Button type="button" variant="outline" size="sm" onClick={fetchCourses}>
                  Coba Lagi
                </Button>
              </div>
            ) : paginatedCourses.length === 0 ? (
              <div className="rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] py-12 text-center">
                <BookOpen className="w-8 h-8 text-[#587B18]/60 mx-auto mb-2" />
                <p className="text-sm font-medium text-[#1A1F1A]">
                  {courses.length === 0 ? 'Belum ada kursus' : 'Tidak ada kursus ditemukan'}
                </p>
                <p className="text-xs text-[#4A5A4A] mt-1">
                  {courses.length > 0
                    ? 'Coba ubah filter atau kata kunci pencarian.'
                    : awaitingApproval
                      ? 'Kursus pertama Anda bisa dibuat setelah akun mentor disetujui admin.'
                      : isAdmin
                        ? 'Belum ada mentor yang membuat kursus.'
                        : 'Klik Tambah Kursus untuk membuat kursus pertama Anda.'}
                </p>
              </div>
            ) : (
              <>
                <div className="overflow-x-auto rounded-xl border border-[#DDEADD]">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-[#F7FAF7] border-b border-[#DDEADD] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                        <th className="py-3 px-4 w-10">
                          <input
                            type="checkbox"
                            checked={allOnPageSelected}
                            onChange={toggleSelectAll}
                            aria-label="Pilih semua di halaman ini"
                            className="rounded border-[#DDEADD] text-[#587B18] focus:ring-[#587B18]"
                          />
                        </th>
                        <th className="py-3 px-4 min-w-[220px]">Kursus</th>
                        <th className="py-3 px-4 w-32">Harga</th>
                        {isAdmin ? (
                          <>
                            <th className="py-3 px-4 min-w-[110px]">Peserta</th>
                            <th className="py-3 px-4 min-w-[160px]">Penyelesaian</th>
                            <th className="py-3 px-4 min-w-[100px]">Rating</th>
                          </>
                        ) : (
                          <th className="py-3 px-4 w-24">Siswa</th>
                        )}
                        {!isAdmin && <th className="py-3 px-4 w-28">Status</th>}
                        <th className="py-3 px-4 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDEADD] text-sm">
                      {paginatedCourses.map((course) => (
                        <tr key={course.id} className="hover:bg-[#F7FAF7]/70 transition-colors">
                          <td className="py-3.5 px-4">
                            <input
                              type="checkbox"
                              checked={selectedIds.includes(course.id)}
                              onChange={() => toggleSelectOne(course.id)}
                              aria-label={`Pilih ${course.title}`}
                              className="rounded border-[#DDEADD] text-[#587B18] focus:ring-[#587B18]"
                            />
                          </td>
                          <td className="py-3.5 px-4">
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={resolveImageUrl(course.thumbnail)}
                                alt={course.title}
                                onError={(e) => {
                                  e.currentTarget.src = PLACEHOLDER_THUMB
                                }}
                                className="w-12 h-9 rounded-lg object-cover border border-[#DDEADD] shrink-0 bg-[#F7FAF7]"
                              />
                              <div className="min-w-0">
                                {isAdmin ? (
                                  <button
                                    type="button"
                                    onClick={() => openInsight(course)}
                                    className="line-clamp-2 max-w-[260px] text-left font-semibold leading-snug text-[#1A1F1A] hover:text-[#587B18] hover:underline"
                                    title={`${course.title} — lihat performa kursus`}
                                  >
                                    {course.title}
                                  </button>
                                ) : (
                                  <p className="font-semibold text-[#1A1F1A] truncate max-w-xs">
                                    {course.title}
                                  </p>
                                )}
                                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-0.5 text-xs text-[#4A5A4A]">
                                  {isAdmin && (
                                    <span
                                      className={`inline-flex items-center rounded-full px-2 py-0 text-[10px] font-semibold ${
                                        course.is_published ? 'bg-[#F0F7E0] text-[#1A4602]' : 'bg-gray-100 text-gray-700'
                                      }`}
                                    >
                                      {course.is_published ? 'Published' : 'Draft'}
                                    </span>
                                  )}
                                  {course.category && (
                                    <Badge variant="chip" className="text-[10px] px-2 py-0">
                                      {course.category}
                                    </Badge>
                                  )}
                                  {course.created_by && (
                                    <span className="truncate">{course.created_by}</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4">{formatPrice(course)}</td>
                          {isAdmin ? (
                            (() => {
                              const r = insightById.get(String(course.id))
                              if (!r) {
                                return (
                                  <td colSpan={3} className="py-3.5 px-4 text-xs text-[#4A5A4A]">
                                    {insightsLoading ? <span className="inline-block h-3 w-40 animate-pulse rounded bg-[#F7FAF7]" /> : '—'}
                                  </td>
                                )
                              }
                              return (
                                <>
                                  <td className="py-3.5 px-4">
                                    <p className="font-semibold text-[#1A1F1A]">{r.participants}</p>
                                    <p className="whitespace-nowrap text-[11px] text-[#4A5A4A]">
                                      {r.last_activity ? `Aktif ${relativeTime(r.last_activity)}` : r.participants ? 'Belum ada aktivitas' : 'Belum ada peserta'}
                                    </p>
                                  </td>
                                  <td className="py-3.5 px-4">
                                    {r.participants ? (
                                      <>
                                        <div className="flex items-center gap-2">
                                          <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#F7FAF7]" title={`Rata-rata progres ${r.avg_progress}%`}>
                                            <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${r.completion_rate}%` }} />
                                          </span>
                                          <span className="w-12 text-right text-xs font-semibold text-[#1A1F1A]">{r.completion_rate}%</span>
                                        </div>
                                        <p className="mt-0.5 flex items-center gap-1 whitespace-nowrap text-[11px] text-[#4A5A4A]">
                                          {r.completed} selesai · <Timer className="h-3 w-3" aria-hidden="true" /> {formatDuration(r.time_spent)}
                                        </p>
                                      </>
                                    ) : (
                                      <span className="text-xs text-[#C5D0C5]">—</span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    {r.rating !== null ? (
                                      <>
                                        <p className="flex items-center gap-1 font-semibold text-[#1A1F1A]">
                                          <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" aria-hidden="true" /> {r.rating.toFixed(1)}
                                        </p>
                                        <p className="whitespace-nowrap text-[11px] text-[#4A5A4A]">{r.reviews} ulasan</p>
                                      </>
                                    ) : (
                                      <span className="whitespace-nowrap text-xs text-[#4A5A4A]">Belum dinilai</span>
                                    )}
                                  </td>
                                </>
                              )
                            })()
                          ) : (
                            <td className="py-3.5 px-4 text-[#4A5A4A]">
                              {course.students_count || 0}
                            </td>
                          )}
                          {/* Admin: status tampil sebagai label di bawah judul agar tabel muat */}
                          {!isAdmin && (
                            <td className="py-3.5 px-4">
                              {course.is_published ? (
                                <Badge variant="eyebrow" className="text-[11px]">
                                  Published
                                </Badge>
                              ) : (
                                <span className="inline-flex items-center rounded-full bg-gray-100 px-2.5 py-0.5 text-[11px] font-medium text-gray-700">
                                  Draft
                                </span>
                              )}
                            </td>
                          )}
                          <td className="py-3.5 px-4">
                            <div className="flex items-center justify-end gap-1">
                              {isAdmin && (
                                <button
                                  type="button"
                                  onClick={() => openInsight(course)}
                                  title="Performa kursus & peserta"
                                  aria-label={`Performa ${course.title}`}
                                  className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                                >
                                  <BarChart3 className="w-4 h-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => setDetailCourse(course)}
                                title="Detail"
                                className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A]"
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleEdit(course)}
                                disabled={editingCourseId !== null}
                                title="Edit Kursus"
                                className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0] disabled:opacity-50"
                              >
                                {editingCourseId === course.id ? (
                                  <Loader2 className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Pencil className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({
                                    open: true,
                                    type: course.is_published ? 'unpublish' : 'publish',
                                    course,
                                  })
                                }
                                title={course.is_published ? 'Jadikan Draft' : 'Publish'}
                                className="p-1.5 rounded-lg text-[#587B18] hover:bg-[#F0F7E0]"
                              >
                                {course.is_published ? (
                                  <Lock className="w-4 h-4" />
                                ) : (
                                  <Globe className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  setConfirmState({ open: true, type: 'delete', course })
                                }
                                title="Hapus"
                                className="p-1.5 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-between pt-2 text-xs text-[#4A5A4A]">
                    <span>
                      Halaman {currentPage} dari {totalPages}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={currentPage <= 1}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </Button>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={currentPage >= totalPages}
                        onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                      >
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Detail Modal */}
      {detailCourse && (
        <div
          className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4"
          onClick={() => setDetailCourse(null)}
        >
          <div
            className="bg-white border border-[#DDEADD] rounded-2xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDEADD] bg-[#F7FAF7]">
              <h3 className="text-base font-semibold text-[#1A1F1A]">Detail Kursus</h3>
              <button
                type="button"
                onClick={() => setDetailCourse(null)}
                className="p-1 rounded-lg text-[#4A5A4A] hover:bg-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="flex flex-col sm:flex-row gap-4">
                <img
                  src={resolveImageUrl(detailCourse.thumbnail)}
                  alt={detailCourse.title}
                  onError={(e) => {
                    e.currentTarget.src = PLACEHOLDER_THUMB
                  }}
                  className="w-full sm:w-40 h-28 rounded-xl object-cover border border-[#DDEADD] shrink-0"
                />
                <div className="space-y-2 flex-1 min-w-0">
                  <h4 className="text-lg font-bold text-[#1A1F1A]">{detailCourse.title}</h4>
                  <div className="flex flex-wrap gap-2">
                    {detailCourse.category && <Badge variant="chip">{detailCourse.category}</Badge>}
                    {detailCourse.sub_category && (
                      <Badge variant="chip">{detailCourse.sub_category}</Badge>
                    )}
                    {detailCourse.level && <Badge variant="eyebrow">{detailCourse.level}</Badge>}
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-[#4A5A4A] pt-1">
                    <span>Bahasa: {detailCourse.language || '-'}</span>
                    <span>Instruktur: {detailCourse.created_by || '-'}</span>
                    <span>Siswa: {detailCourse.students_count || 0}</span>
                    <span className="inline-flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-500" />
                      {detailCourse.rating || '0.0'}
                    </span>
                  </div>
                </div>
              </div>

              {detailCourse.description && (
                <div className="rounded-xl border border-[#DDEADD] bg-[#F7FAF7] p-4">
                  <p className="text-xs font-semibold text-[#1A1F1A] mb-2">Deskripsi</p>
                  <div
                    className="prose prose-sm max-w-none text-xs text-[#4A5A4A]"
                    dangerouslySetInnerHTML={{ __html: sanitizeHtml(normalizeRichText(detailCourse.description)) }}
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-[#DDEADD]">
                <Button type="button" variant="outline" size="sm" onClick={() => setDetailCourse(null)}>
                  Tutup
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={editingCourseId !== null}
                  onClick={() => {
                    const c = detailCourse
                    setDetailCourse(null)
                    handleEdit(c)
                  }}
                >
                  {editingCourseId === detailCourse.id && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  )}
                  Edit Kursus
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Confirm Modal */}
      {confirmState.open && confirmState.type && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                {confirmMessages[confirmState.type].title}
              </h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                {confirmMessages[confirmState.type].desc}
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setConfirmState({ open: false, type: null, course: null })}
              >
                Batal
              </Button>
              <Button
                type="button"
                variant={confirmState.type.includes('delete') ? 'destructive' : 'primary'}
                size="sm"
                disabled={bulkLoading}
                onClick={executeConfirmAction}
              >
                {bulkLoading ? 'Memproses...' : 'Ya, Lanjutkan'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default CoursesDashboard
