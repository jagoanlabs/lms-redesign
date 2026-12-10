import React, { useEffect, useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { Clock, Globe, Users, BookOpen, Star, CheckCircle2, ChevronRight, ChevronDown, Play } from 'lucide-react'
import CardDetailCourse, { CardDetailCourseSkeleton } from './CardDetailCourse'
import DropdownSection from './DropdownSection'
import { Badge } from '../../../../components/ui/badge'
import type { Course } from '../../../../types/course'
import type { CartRecommendationItem } from '../Keranjang/PopUpTambahKeranjang'

import Ulasan from './Ulasan'
import PopUpUlasan from './PopUpUlasan'

import { useParams, Link } from 'react-router-dom'
import { normalizeCourseForDropdownPreview } from '../../../../utils/api/courses/dropdownPreviewApi'
import { coursesQuery, useCourseDetail } from '../../../../hooks/queries/courses'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import { buildCourseJsonLd, useSeo } from '../../../../utils/seo'
import DOMPurify from 'dompurify'
import { normalizeRichText } from '../../../../utils/richText'
import PopUpTambahKeranjang from '../Keranjang/PopUpTambahKeranjang'
import { useCart } from '../../../../context/CartContext'
import { FiX } from 'react-icons/fi'
import { RxCross2 } from 'react-icons/rx'

  interface CustomAlertModalProps {
    isOpen: boolean
    onClose: () => void
    message: string
    type?: 'success' | 'error' | 'warning' | 'info'
  }

  // Custom Alert Modal Component
  const CustomAlertModal: React.FC<CustomAlertModalProps> = ({ isOpen, onClose, message, type = 'info' }) => {
    if (!isOpen) return null

    // Get colors and icon based on type
    const getColorsAndIcon = () => {
      switch (type) {
        case 'warning':
          return {
            icon: <FiX className="w-8 h-8" />,
            iconBg: 'bg-red-100',
            iconColor: 'text-red-600',
            buttonBg: 'bg-red-600',
            buttonHover: 'hover:bg-red-700'
          }
        case 'info':
        default:
          return {
            icon: <RxCross2 className="w-8 h-8" />,
            iconBg: 'bg-red-100',
            iconColor: 'text-red-600',
            buttonBg: 'bg-red-600',
            buttonHover: 'hover:bg-red-700'
          }
      }
    }

    const colorsAndIcon = getColorsAndIcon()

    return (
      <div className="fixed inset-0 z-[200] flex items-center justify-center">
        {/* Backdrop - Transparent, no blur */}
        <div
          className="absolute inset-0 bg-transparent"
          onClick={onClose}
        />
        
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-2xl max-w-sm w-full mx-4 transform transition-all border border-gray-200">
        <div className="p-6 text-center">
          {/* Icon */}
          <div className={`mx-auto flex items-center justify-center w-16 h-16 rounded-full ${colorsAndIcon.iconBg} mb-4`}>
            <div className={colorsAndIcon.iconColor}>
              {colorsAndIcon.icon}
            </div>
          </div>
          
          {/* Message */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {message}
          </h3>
          
          {/* OK Button */}
          <button
            onClick={onClose}
            className={`mt-4 px-6 py-2 ${colorsAndIcon.buttonBg} text-white font-semibold rounded-lg ${colorsAndIcon.buttonHover} transition-colors`}
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

const DetailCourse = () => {
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'smooth' })
  }, [])

  const [showAllObjectives, setShowAllObjectives] = useState(false)
  const [expandAll, setExpandAll] = useState(false)
  const [showFullDescription, setShowFullDescription] = useState(false)
  const { id } = useParams()
  const queryClient = useQueryClient()
  // Satu request /courses/{id} untuk detail sekaligus daftar bab (sebelumnya diminta dua kali)
  const detailQuery = useCourseDetail(id)
  const course = (detailQuery.data ?? null) as (Course & Record<string, any>) | null
  const loading = detailQuery.isPending
  const error = detailQuery.isError
    ? detailQuery.error instanceof Error && detailQuery.error.message === 'Failed to fetch'
      ? 'Gagal fetch: Pastikan URL API benar dan backend mengizinkan CORS.'
      : detailQuery.error instanceof Error
        ? detailQuery.error.message
        : 'Terjadi kesalahan'
    : null
  // Satu URL kanonis untuk dua route detail (/course/:id dan /courses/:id)
  const canonicalPath = id ? `/courses/${id}` : undefined
  const courseImage = course?.thumbnail ? getAssetUrl(course.thumbnail) : undefined
  useSeo(
    course
      ? {
          title: course.title,
          description: course.description,
          image: courseImage,
          path: canonicalPath,
          type: 'article',
          jsonLd: buildCourseJsonLd(course, `${window.location.origin}${canonicalPath}`, courseImage),
        }
      : { title: error ? 'Kursus tidak ditemukan' : 'Detail Kursus', path: canonicalPath, noindex: !!error },
  )
  // Bab yang sudah dinormalisasi untuk Dropdown & Preview
  const sections = useMemo<any[]>(
    () => (course ? normalizeCourseForDropdownPreview(course).sections : []),
    [course],
  )
  const lessonCount = sections.reduce((acc, ch) => acc + (ch.sub_chapters ? ch.sub_chapters.length : 0), 0)

  // Cart context
  const { addItemToCart, isInCart } = useCart()

  // Popup Tambah Keranjang state
  const [openAddedPopup, setOpenAddedPopup] = useState(false)
  const [addedItem, setAddedItem] = useState<CartRecommendationItem | null>(null)
  const [recs, setRecs] = useState<CartRecommendationItem[]>([])
  
  // Custom Alert Modal state
  const [showAlert, setShowAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [alertType, setAlertType] = useState<'success' | 'error' | 'warning' | 'info'>('info')

  // Function to show custom alert
  const showCustomAlert = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    setAlertMessage(message)
    setAlertType(type)
    setShowAlert(true)
  }

  // Function to close custom alert
  const closeAlert = () => {
    setShowAlert(false)
    setAlertMessage('')
  }

  // Function to load recommendations and show popup
  const loadRecommendationsAndShowPopup = async () => {
    try {
      let recList: any[] = []
      
      if (Array.isArray(course?.related_courses) && course.related_courses.length) {
        recList = course.related_courses
      } else {
        // Pakai cache daftar kursus (sudah dimuat bila pengunjung datang dari homepage/katalog)
        const all = await queryClient.fetchQuery(coursesQuery)
        
        // Filter berdasarkan mentor yang sama (prioritas utama)
        const sameMentor = (Array.isArray(all) ? all : []).filter((c: any) => {
          if (!c || String(c.id) === String(course?.id)) return false
          
          // Check mentor ID match
          const mentorMatch = (c.mentor?.id && course?.mentor?.id && String(c.mentor.id) === String(course.mentor.id)) || 
                             (c.created_by && course?.created_by && String(c.created_by) === String(course.created_by)) ||
                             (c.mentor?.name && course?.mentor?.name && c.mentor.name === course.mentor.name)
          
          // Check if course is paid (price > 0)
          const isPaid = Number(c.price) > 0
          
          
          return mentorMatch && isPaid
        })
        
        
        // If no same mentor courses, try same category
        if (sameMentor.length === 0) {
          const sameCategory = (Array.isArray(all) ? all : []).filter((c: any) => {
            if (!c || String(c.id) === String(course?.id)) return false
            const sameCat = c.category === course?.category || c.sub_category === course?.sub_category
            const isPaid = Number(c.price) > 0
            return sameCat && isPaid
          })
          
          // If no same category courses, get any paid courses as fallback
          if (sameCategory.length === 0) {
            const fallbackCourses = (Array.isArray(all) ? all : []).filter((c: any) => {
              if (!c || String(c.id) === String(course?.id)) return false
              const isPaid = Number(c.price) > 0
              return isPaid
            })
            recList = fallbackCourses.slice(0, 6)
          } else {
            recList = sameCategory.slice(0, 6)
          }
        } else {
          recList = sameMentor.slice(0, 6)
        }
      }
      
      
      const mapped: CartRecommendationItem[] = recList.slice(0, 6).map((c: any) => ({
        id: c.id,
        title: c.title || 'Kursus',
        thumbnail: getAssetUrl ? getAssetUrl(c.thumbnail || c.image || c.cover || c.banner) : (c.thumbnail || c.image || c.cover || c.banner),
        mentorName: c.mentor?.name || 'Mentor',
        price: c.price || 0,
        rating: c.rating || c.average_rating || 4.8,
        totalReviews: c.total_reviews || c.reviews_count || 0,
        isBestSeller: Boolean(c.is_bestseller || c.best_seller),
      }))
      
      setRecs(mapped)
      
      
      // Open popup after loading recommendations
      setOpenAddedPopup(true)
    } catch {
      setRecs([])
      // Still show popup even if recommendations fail
      setOpenAddedPopup(true)
    }
  }

  const handleAddedToCart = async (item: any) => {
    try {
      // Check if user is authenticated
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) {
        showCustomAlert('Silakan login terlebih dahulu untuk menambahkan item ke keranjang', 'info')
        return
      }

      // Check user role - only participants can buy courses
      const userRole = localStorage.getItem('role')
      if (userRole && userRole !== 'participant') {
        showCustomAlert('Hanya peserta yang dapat melakukan pembelian.', 'warning')
        return
      }

      // Check if course is already in cart
      if (isInCart(item.id)) {
        showCustomAlert('Kursus ini sudah ada di keranjang Anda.')
        
        // Set added item for popup display even if already in cart
        setAddedItem({
          id: item.id,
          title: item.title || course?.title,
          price: item.price ?? course?.price,
          thumbnail: item.thumbnail || course?.thumbnail,
          mentorName: course?.mentor?.name || 'Mentor',
        })
        
        // Load recommendations and show popup
        await loadRecommendationsAndShowPopup()
        return
      }

      // Add course to cart using CartContext
      const result = await addItemToCart(item.id)
      
      if (result.success) {
        
        // Set added item for popup display
        setAddedItem({
          id: item.id,
          title: item.title || course?.title,
          price: item.price ?? course?.price,
          thumbnail: item.thumbnail || course?.thumbnail,
          mentorName: course?.mentor?.name || 'Mentor',
        })
        
        // Show success message
        showCustomAlert('Berhasil menambahkan kursus ke keranjang!')
        
        // Load recommendations and show popup
        await loadRecommendationsAndShowPopup()
      } else {
        showCustomAlert(result.message || 'Gagal menambahkan ke keranjang.')
        return
      }
    } catch {
      showCustomAlert('Terjadi kesalahan saat menambahkan ke keranjang.')
      return
    }
  }

  const handleAddRecommendation = (id: string | number) => {
    try {
      const key = 'cartItems'
      const raw = localStorage.getItem(key)
      const parsed: any[] = raw && Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : []
      const rec = recs.find((r) => r.id === id)
      if (!rec) return
      const exists = parsed.find((p) => String(p.id) === String(rec.id))
      if (!exists) {
        parsed.push({ id: rec.id, title: rec.title, price: rec.price, thumbnail: rec.thumbnail })
        localStorage.setItem(key, JSON.stringify(parsed))
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  const handleAddAllRecommendations = () => {
    try {
      const key = 'cartItems'
      const raw = localStorage.getItem(key)
      const parsed: any[] = raw && Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : []
      const ids = new Set(parsed.map((p) => String(p.id)))
      const toAdd = recs.filter((r) => !ids.has(String(r.id))).map((r) => ({
        id: r.id, title: r.title, price: r.price, thumbnail: r.thumbnail,
      }))
      if (toAdd.length) {
        localStorage.setItem(key, JSON.stringify([...parsed, ...toAdd]))
      }
    } catch {
      // Ignore localStorage errors
    }
  }

  const handleOpenCart = () => {
    // ganti jika route keranjang berbeda
    window.location.href = '/keranjang'
  }

  // Format harga ke Rupiah
  const formatRupiah = (value: number | string | null | undefined) => {
    if (!value) return '-'
    return 'Rp' + Number(value).toLocaleString('id-ID')
  }

  // Format tanggal updated_at ke "MMMM YYYY" dalam bahasa Indonesia
  function formatUpdatedAt(dateString?: string) {
    if (!dateString) return '-'
    try {
      const date = new Date(dateString)
      const month = date.getMonth() + 1
      const year = date.getFullYear()
      return `${month}/${year}`
    } catch {
      return '-'
    }
  }

  const [openPopUpUlasan, setOpenPopUpUlasan] = useState(false)
  const handleShowAllReviews = () => setOpenPopUpUlasan(true)
  const handleClosePopUpUlasan = () => setOpenPopUpUlasan(false)

  if (loading) {
    return (
      <div className="w-full bg-white min-h-screen flex flex-col">
        {/* Banner skeleton */}
        <div className="w-full bg-[#587B18] py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-[1360px] mx-auto animate-pulse space-y-4">
            <div className="h-4 w-48 bg-white/25 rounded" />
            <div className="h-10 sm:h-12 bg-white/25 rounded w-3/4 max-w-2xl" />
            <div className="flex gap-4">
              <div className="h-5 w-28 bg-white/20 rounded" />
              <div className="h-5 w-32 bg-white/20 rounded" />
            </div>
          </div>
        </div>

        {/* Main skeleton content */}
        <div className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10">
          <div className="lg:col-span-8 animate-pulse space-y-6 mb-[96px] lg:mb-0">
            <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-6 space-y-4">
              <div className="h-6 bg-[#F0F7E0] w-56 rounded" />
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="h-4 bg-[#F0F7E0] rounded" />
                <div className="h-4 bg-[#F0F7E0] rounded" />
                <div className="h-4 bg-[#F0F7E0] rounded" />
                <div className="h-4 bg-[#F0F7E0] rounded" />
              </div>
            </div>
            <div className="h-6 bg-[#F0F7E0] rounded w-48" />
            <div className="h-48 bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px]" />
          </div>
          <div className="hidden lg:block lg:col-span-4">
            <CardDetailCourseSkeleton />
          </div>
        </div>
      </div>
    )
  }
  if (error || !course) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-red-600 font-medium">{error || 'Course tidak ditemukan.'}</p>
      </div>
    )
  }

  return (
    <div className="w-full bg-white text-[#1A1F1A] min-h-screen flex flex-col">
      {/* Top Page Banner (full-bleed olive green, design.md §6.3) */}
      <section className="w-full bg-[#587B18] text-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12 lg:py-14">
          {/* Breadcrumb */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/75 mb-4"
          >
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <Link to="/courses" className="hover:text-white transition-colors">
              Kursus
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <span className="font-semibold text-white line-clamp-1">
              Detail Course
            </span>
          </nav>

          <div className="max-w-3xl">
            <h1 className="text-2xl sm:text-4xl lg:text-[44px] font-bold text-white leading-[1.12] tracking-[-0.02em] mb-5">
              {course.title}
            </h1>

            {/* Rating & enrollment row */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 mb-4 text-sm sm:text-base">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1">
                <Star className="w-4 h-4 text-[#C9D829] fill-[#C9D829]" />
                <span className="font-bold text-white">
                  {course.rating ? Number(course.rating).toFixed(1) : '5.0'}
                </span>
                <span className="text-white/80 text-xs sm:text-sm">
                  ({course.total_reviews || 0} ulasan)
                </span>
              </div>

              <span className="inline-flex items-center gap-1.5 text-white/90">
                <Users className="w-4 h-4 text-[#C9D829]" />
                {typeof course.total_enrollment === 'number'
                  ? course.total_enrollment.toLocaleString('id-ID')
                  : '0'}{' '}
                peserta
              </span>
            </div>

            {/* Mentor & meta row */}
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-white/85">
              <div>
                <span className="text-white/70">Dibuat oleh </span>
                <Link
                  to={course.mentor ? `/mentor/${course.mentor.id || 'profile'}` : '#'}
                  state={{ course }}
                  className="font-semibold text-[#C9D829] hover:underline"
                >
                  {course.mentor?.name || course.created_by}
                </Link>
              </div>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-white/75" />
                Terakhir diperbarui {formatUpdatedAt(course.updated_at)}
              </span>
              {course.language && (
                <span className="inline-flex items-center gap-1.5">
                  <Globe className="w-4 h-4 text-white/75" />
                  {course.language}
                </span>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Main Content (2/3) + Sticky Sidebar (1/3) */}
      <main className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left Content */}
          <div className="lg:col-span-8 space-y-10 mb-[96px] lg:mb-0">
            {/* Yang akan Anda pelajari */}
            <section className="bg-[#F7FAF7] rounded-[20px] border border-[#DDEADD] p-6 sm:p-8">
              <Badge variant="eyebrow" className="mb-2">
                MATERI PEMBELAJARAN
              </Badge>
              <h2 className="font-bold text-xl sm:text-2xl mb-5 text-[#1A1F1A]">
                Yang akan Anda pelajari
              </h2>
              {Array.isArray(course.course_objectives) &&
              course.course_objectives.length > 0 ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3">
                    {(showAllObjectives
                      ? course.course_objectives
                      : course.course_objectives.slice(0, 6)
                    ).map((obj, idx) => (
                      <div key={idx} className="flex items-start gap-2.5">
                        <CheckCircle2 className="w-5 h-5 text-[#587B18] shrink-0 mt-0.5" />
                        <span className="text-sm sm:text-base text-[#1A1F1A] leading-relaxed">
                          {obj}
                        </span>
                      </div>
                    ))}
                  </div>
                  {course.course_objectives.length > 6 && (
                    <button
                      className="mt-4 text-[#587B18] hover:text-[#1A4602] font-semibold text-sm inline-flex items-center gap-1 focus:outline-none cursor-pointer"
                      onClick={() => setShowAllObjectives((prev) => !prev)}
                      type="button"
                    >
                      {showAllObjectives
                        ? 'Tampilkan lebih sedikit'
                        : 'Tampilkan lebih banyak'}
                      <ChevronDown
                        className={`w-4 h-4 transition-transform duration-200 ${
                          showAllObjectives ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                  )}
                </>
              ) : (
                <div className="text-[#4A5A4A] italic text-sm">
                  Belum ada tujuan kursus.
                </div>
              )}
            </section>

            {/* Telusuri topik terkait */}
            {(course.category || course.sub_category) && (
              <section>
                <h2 className="font-bold text-xl sm:text-2xl mb-3 text-[#1A1F1A]">
                  Telusuri topik terkait
                </h2>
                <div className="flex gap-2.5 flex-wrap">
                  {course.category && (
                    <Badge variant="chip" className="px-4 py-1.5 text-xs">
                      {typeof course.category === 'object' ? (course.category as any).name : course.category}
                    </Badge>
                  )}
                  {course.sub_category && (
                    <Badge variant="chip" className="px-4 py-1.5 text-xs">
                      {typeof course.sub_category === 'object' ? (course.sub_category as any).name : course.sub_category}
                    </Badge>
                  )}
                </div>
              </section>
            )}

            {/* Konten kursus (Dropdown) */}
            <section>
              <h2 className="font-bold text-xl sm:text-2xl mb-2 text-[#1A1F1A]">
                Konten kursus
              </h2>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-2">
                <div className="text-sm sm:text-base text-[#4A5A4A]">
                  {sections && sections.length
                    ? `${sections.length} bagian`
                    : course.chapters
                    ? `${course.chapters.length} bagian`
                    : '0 bagian'}
                  {sections && sections.length > 0
                    ? ` • ${sections.reduce((acc, ch) => acc + (ch.sub_chapters ? ch.sub_chapters.length : 0), 0)} pelajaran`
                    : course.chapters && course.chapters.length > 0
                    ? ` • ${course.chapters.reduce((acc, ch) => acc + (ch.sub_chapters ? ch.sub_chapters.length : 0), 0)} pelajaran`
                    : ''}
                  {course.duration ? ` • ${course.duration}` : ''}
                </div>
                <button
                  type="button"
                  className="text-[#587B18] hover:text-[#1A4602] font-semibold text-sm hover:underline focus:outline-none cursor-pointer"
                  onClick={() => setExpandAll((prev) => !prev)}
                >
                  {expandAll ? 'Ciutkan semua bagian' : 'Perluas semua bagian'}
                </button>
              </div>
              <div className="border border-[#DDEADD] rounded-[20px] overflow-hidden bg-white shadow-[0_4px_20px_rgba(26,70,2,0.05)]">
                {sections && sections.length > 0 ? (
                  sections.map((chapter, idx) => (
                    <DropdownSection
                      key={chapter.id || idx}
                      section={chapter}
                      expandAll={expandAll}
                      playIcon={
                        <Play className="inline-block mr-2 w-4 h-4 text-[#587B18]" />
                      }
                    />
                  ))
                ) : course.chapters && course.chapters.length > 0 ? (
                  course.chapters.map((chapter, idx) => (
                    <DropdownSection
                      key={chapter.id || idx}
                      section={chapter}
                      expandAll={expandAll}
                      playIcon={
                        <Play className="inline-block mr-2 w-4 h-4 text-[#587B18]" />
                      }
                    />
                  ))
                ) : (
                  <div className="p-6 text-[#4A5A4A] text-center text-sm">
                    Belum ada bab pada kursus ini.
                  </div>
                )}
              </div>
            </section>
            {/* Persyaratan */}
            <section>
              <h2 className="font-bold text-xl sm:text-2xl mb-3 text-[#1A1F1A]">
                Persyaratan
              </h2>
              {Array.isArray(course.requirements) &&
              course.requirements.length > 0 ? (
                <ul className="list-disc pl-5 space-y-1.5 text-[#4A5A4A] text-sm sm:text-base">
                  {course.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              ) : (
                <div className="text-[#4A5A4A]/80 italic text-sm">
                  Tidak ada persyaratan khusus.
                </div>
              )}
            </section>

            {/* Deskripsi */}
            <section>
              <h2 className="font-bold text-xl sm:text-2xl mb-3 text-[#1A1F1A]">
                Deskripsi
              </h2>
              <div className="relative">
                <div
                  className={`prose max-w-none text-[#4A5A4A] text-sm sm:text-base leading-relaxed transition-all duration-300 ${
                    showFullDescription ? '' : 'line-clamp-3'
                  }`}
                  style={{
                    maxHeight: showFullDescription ? 'none' : '4.5em',
                    overflow: showFullDescription ? 'visible' : 'hidden',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(
                      normalizeRichText(course.description) || 'Deskripsi tidak tersedia.'
                    ),
                  }}
                />
                {!showFullDescription && (
                  <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-white to-transparent pointer-events-none" />
                )}
                {showFullDescription && (
                  <div className="mt-6">
                    <h3 className="font-bold text-lg sm:text-xl mb-2 text-[#1A1F1A]">
                      Untuk siapa kursus ini:
                    </h3>
                    {Array.isArray(course.requirements) &&
                    course.requirements.length > 0 ? (
                      <ul className="list-disc pl-5 space-y-1.5 text-[#4A5A4A] text-sm sm:text-base">
                        {course.requirements.map((req, idx) => (
                          <li key={idx}>{req}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-[#4A5A4A]/80 italic text-sm">
                        Tidak ada keterangan khusus.
                      </div>
                    )}
                  </div>
                )}
                {course.description && course.description.length > 80 && (
                  <button
                    type="button"
                    className="mt-4 inline-flex items-center gap-1.5 text-[#1A4602] bg-[#F0F7E0] hover:bg-[#587B18] hover:text-white font-semibold rounded-full px-4 py-2 text-xs sm:text-sm transition-colors focus:outline-none cursor-pointer"
                    onClick={() => setShowFullDescription((prev) => !prev)}
                  >
                    <span>
                      {showFullDescription
                        ? 'Tampilkan lebih sedikit'
                        : 'Tampilkan lebih banyak'}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 transition-transform duration-200 ${
                        showFullDescription ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                )}
              </div>
            </section>

            {/* Mentor/Instruktur Section */}
            <section className="bg-[#F7FAF7] rounded-[20px] border border-[#DDEADD] p-6 sm:p-8">
              <Badge variant="eyebrow" className="mb-2">
                INSTRUKTUR
              </Badge>
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1F1A] mb-6">
                Instruktur
              </h2>
              <div className="flex flex-col sm:flex-row gap-6 items-start">
                <div className="flex-shrink-0">
                  <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#F0F7E0] border border-[#D6DFBD] overflow-hidden">
                    {course.mentor?.profile ? (
                      <img
                        src={getAssetUrl(course.mentor.profile)}
                        alt={course.mentor.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-2xl font-bold text-[#1A4602]">
                        {course.mentor?.name?.charAt(0) || 'M'}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex-1">
                  <div className="mb-2">
                    <h3 className="text-lg sm:text-xl font-bold text-[#1A1F1A]">
                      <Link
                        to={`/mentor/${course.mentor?.id || 'profile'}`}
                        state={{ course }}
                        className="text-[#1A4602] hover:text-[#587B18] hover:underline"
                      >
                        {course.mentor?.name || 'Nama Mentor'}
                      </Link>
                    </h3>
                    <p className="text-sm text-[#4A5A4A]">
                      {course.mentor?.job_role || 'Mentor'}
                    </p>
                  </div>
                  <p className="text-sm sm:text-base text-[#4A5A4A] leading-relaxed mb-4">
                    {course.mentor?.bio || 'Tidak ada deskripsi mentor.'}
                  </p>
                  {Array.isArray(course.mentor?.skill) && course.mentor.skill.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold text-sm text-[#1A1F1A] mb-2">
                        Keahlian:
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {course.mentor.skill.map((skill: string, index: number) => (
                          <span
                            key={index}
                            className="px-3 py-1 bg-white border border-[#DDEADD] text-[#1A4602] text-xs font-medium rounded-full"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  <div className="flex flex-wrap gap-5 mt-4 text-xs sm:text-sm text-[#4A5A4A]">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-[#587B18]" />
                      <span>{course.mentor?.total_enrollments || 0} Peserta</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="w-4 h-4 text-[#587B18]" />
                      <span>{course.mentor?.total_courses || 0} Kursus</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Star className="w-4 h-4 text-[#587B18] fill-[#C9D829]" />
                      <span>{course.mentor?.total_reviews || 0} Ulasan</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Ulasan */}
            <section>
              <div className="flex items-center gap-2.5 mb-2">
                <Star className="w-6 h-6 text-[#587B18] fill-[#C9D829]" />
                <h2 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
                  {course?.rating ? parseFloat(String(course.rating)).toFixed(1) : '0.0'}{' '}
                  Peringkat Kursus
                </h2>
              </div>
              <Ulasan
                reviews={(course?.reviews || []) as any}
                onShowAllReviews={handleShowAllReviews}
              />
              <PopUpUlasan
                reviews={(course?.reviews || []) as any}
                open={openPopUpUlasan}
                onClose={handleClosePopUpUlasan}
                avgRating={course?.rating || 0}
              />
            </section>
          </div>

          {/* Right Sticky Sidebar */}
          {!openPopUpUlasan && (
            <aside className="hidden lg:block lg:col-span-4 lg:sticky lg:top-32">
              <CardDetailCourse
                course={course}
                formatRupiah={(v: unknown) => formatRupiah(v as number | string | null | undefined)}
                onAddedToCart={handleAddedToCart}
                sectionCount={sections.length}
                lessonCount={lessonCount}
              />
            </aside>
          )}
        </div>
      </main>

      {/* Mobile/Tablet Sticky Card Harga */}
      {!openPopUpUlasan && (
        <div className="block lg:hidden">
          <CardDetailCourse
            course={course}
            formatRupiah={(v: unknown) => formatRupiah(v as number | string | null | undefined)}
            onAddedToCart={handleAddedToCart}
          />
        </div>
      )}

      {/* Custom Alert Modal */}
      <CustomAlertModal
        isOpen={showAlert}
        onClose={closeAlert}
        message={alertMessage}
        type={alertType}
      />
        
      {/* Popup Tambah Keranjang */}
      <PopUpTambahKeranjang
        open={openAddedPopup}
        onClose={() => setOpenAddedPopup(false)}
        addedItem={addedItem}
        recommendations={recs}
        onAddRecommendation={handleAddRecommendation}
        onAddAll={handleAddAllRecommendations}
        onOpenCart={handleOpenCart}
        formatRupiah={(v: unknown) => formatRupiah(v as number | string | null | undefined)}
      />
    </div>
  )
}

export default DetailCourse
