import React, { useEffect, useState, useRef } from 'react'
import { FaRegClock, FaGlobe } from 'react-icons/fa'
import {
  MdOutlineEmojiEvents,
  MdGroups,
  MdPlayCircleOutline,
} from 'react-icons/md'
import { LuBookOpenText } from 'react-icons/lu'
import CardDetailCourse, { CardDetailCourseSkeleton } from './CardDetailCourse'
import { useInView } from 'react-intersection-observer'
import { motion as Motion, AnimatePresence } from 'framer-motion'
import DropdownSection from './DropdownSection'
import { FaPlay } from 'react-icons/fa'

import Ulasan from './Ulasan'
import PopUpUlasan from './PopUpUlasan'

import { useParams, Link } from 'react-router-dom'
import { API_BASE_URL } from '../../../../utils/api'
import { getDropdownPreviewContent } from '../../../../utils/api/courses/dropdownPreviewApi'
import getAssetUrl from '../../../../utils/url/getAssetUrl'
import DOMPurify from 'dompurify'
import PopUpTambahKeranjang from '../Keranjang/PopUpTambahKeranjang'
import { getAllCourses } from '../../../../utils/api/courses/courseApi'
import { useCart } from '../../../../context/CartContext'
import { FiCheckCircle, FiX } from 'react-icons/fi'
import { RxCross2 } from 'react-icons/rx'

  // Custom Alert Modal Component
  const CustomAlertModal = ({ isOpen, onClose, message, type = 'info' }) => {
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
  const [course, setCourse] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [sections, setSections] = useState([]) // normalized chapters for dropdown/preview

  // Cart context
  const { addItemToCart, isInCart } = useCart()

  // Popup Tambah Keranjang state
  const [openAddedPopup, setOpenAddedPopup] = useState(false)
  const [addedItem, setAddedItem] = useState(null)
  const [recs, setRecs] = useState([])
  
  // Custom Alert Modal state
  const [showAlert, setShowAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')
  const [alertType, setAlertType] = useState('info')

  // Function to show custom alert
  const showCustomAlert = (message, type = 'info') => {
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
      let recList = []
      
      if (Array.isArray(course?.related_courses) && course.related_courses.length) {
        recList = course.related_courses
      } else {
        const all = await getAllCourses()
        
        // Filter berdasarkan mentor yang sama (prioritas utama)
        const sameMentor = (Array.isArray(all) ? all : []).filter((c) => {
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
          const sameCategory = (Array.isArray(all) ? all : []).filter((c) => {
            if (!c || String(c.id) === String(course?.id)) return false
            const sameCat = c.category === course?.category || c.sub_category === course?.sub_category
            const isPaid = Number(c.price) > 0
            return sameCat && isPaid
          })
          
          // If no same category courses, get any paid courses as fallback
          if (sameCategory.length === 0) {
            const fallbackCourses = (Array.isArray(all) ? all : []).filter((c) => {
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
      
      
      const mapped = recList.slice(0, 6).map((c) => ({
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

  const handleAddedToCart = async (item) => {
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

  const handleAddRecommendation = (id) => {
    try {
      const key = 'cartItems'
      const raw = localStorage.getItem(key)
      const parsed = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : []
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
      const parsed = Array.isArray(JSON.parse(raw)) ? JSON.parse(raw) : []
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

  useEffect(() => {
    const fetchCourse = async () => {
      setLoading(true)
      setError(null)
      try {
        const res = await fetch(`${API_BASE_URL}/courses/${id}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
          },
        })
        if (!res.ok) throw new Error('Gagal mengambil data course')
        const data = await res.json()
        if (data.data && data.data.chapters) {
          data.data.chapters.forEach(() => {
            // Process chapters if needed
          });
        }
        setCourse(data.data)

        // Fetch normalized sections for Dropdown & Preview via standalone API
        try {
          const result = await getDropdownPreviewContent(id)
          setSections(Array.isArray(result?.sections) ? result.sections : [])
        } catch {
          setSections([])
        }
      } catch (err) {
        if (err.message === 'Failed to fetch') {
          setError(
            'Gagal fetch: Pastikan URL API benar dan backend mengizinkan CORS.',
          )
        } else {
          setError(err.message)
        }
      } finally {
        setLoading(false)
      }
    }
    fetchCourse()
  }, [id])

  // Format harga ke Rupiah
  const formatRupiah = (value) => {
    if (!value) return '-'
    return 'Rp' + Number(value).toLocaleString('id-ID')
  }

  // Ref dan observer untuk sticky card atas
  const stickyCardAtasRef = useRef(null)
  const { ref: inViewRef, inView: stickyAtasInView } = useInView({
    threshold: 0.01,
  })
  // Gabungkan ref agar bisa dipakai di elemen yang sama
  function setStickyCardAtasRef(node) {
    stickyCardAtasRef.current = node
    inViewRef(node)
  }

  // Format tanggal updated_at ke "MMMM YYYY" dalam bahasa Indonesia
  function formatUpdatedAt(dateString) {
    if (!dateString) return '-'
    try {
      const date = new Date(dateString)
      // getMonth returns 0-based index, so add 1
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

  const renderStarRating = (rating) => {
    const fullStars = Math.floor(rating);
    const emptyStars = 5 - fullStars;
    
    return (
      <>
        {'★'.repeat(fullStars)}
        {'☆'.repeat(emptyStars)}
      </>
    );
  };

  if (loading) {
    return (
      <div>
        <div className="w-full bg-white min-h-screen flex flex-col">
          {/* Header skeleton */}
          <div className="relative bg-[#101626] pt-0 pb-12 px-2 sm:px-4 mt-0 ">
            <div className="flex flex-col lg:flex-row gap-10 items-start min-h-[200px]" style={{ overflow: 'visible' }}>
              {/* Left content skeleton */}
              <div className="w-full lg:w-3/5 text-white z-10 px-4 sm:px-6 lg:pl-7 pt-10 sm:pt-14 lg:pt-16 lg:ml-8">
                <div className="animate-pulse">
                  <div className="h-5 w-40 bg-gray-600/40 rounded mb-4" />
                  <div className="h-10 sm:h-12 md:h-14 bg-gray-500/40 rounded mb-4 w-3/4" />
                  <div className="flex items-center gap-4 mb-4">
                    <div className="h-6 w-16 bg-gray-600/40 rounded" />
                    <div className="h-6 w-24 bg-gray-600/40 rounded" />
                  </div>
                  <div className="flex gap-3 mb-2">
                    <div className="h-4 w-40 bg-gray-600/40 rounded" />
                    <div className="h-4 w-28 bg-gray-600/40 rounded" />
                  </div>
                </div>
              </div>
              {/* Right card skeleton */}
              <div className="hidden lg:block absolute right-[-3.6rem] top-20 z-30 w-[500px]">
                <CardDetailCourseSkeleton />
              </div>
            </div>
          </div>

          {/* Main skeleton content */}
          <div className="w-full flex flex-col lg:flex-row gap-6 md:gap-10 relative z-10 pl-4 sm:pl-6 lg:pl-8 pr-4 sm:pr-6 lg:pr-10 mb-0 mt-0">
            <div className="flex-1 bg-white rounded-xl shadow p-8 mb-[96px] lg:mb-0">
              <div className="animate-pulse space-y-6">
                <div className="bg-gray-200 h-6 w-56 rounded" />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded" />
                </div>
                <div className="h-6 bg-gray-200 rounded w-64" />
                <div className="h-48 bg-gray-100 rounded" />
                <div className="h-6 bg-gray-200 rounded w-40" />
                <div className="space-y-2">
                  <div className="h-4 bg-gray-200 rounded" />
                  <div className="h-4 bg-gray-200 rounded w-5/6" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                </div>
              </div>
            </div>
            <div className="hidden lg:block w-[400px] flex-shrink-0 mt-10">
              <CardDetailCourseSkeleton />
            </div>
          </div>

          {/* Mobile sticky skeleton */}
          <div className="block lg:hidden fixed bottom-0 left-0 w-full z-40 bg-white shadow-2xl px-6 py-3">
            <div className="animate-pulse flex justify-between items-center gap-4">
              <div className="h-7 w-16 bg-gray-200 rounded" />
              <div className="flex-1 max-w-[200px] h-11 bg-gray-200 rounded-lg" />
            </div>
          </div>
        </div>
      </div>
    )
  }
  if (error || !course) {
    return (
      <div className="max-w-4xl mx-auto py-10 px-4 sm:px-6 lg:px-8 text-center">
        <p className="text-red-600">{error || 'Course tidak ditemukan.'}</p>
      </div>
    )
  }

  return (
    <div>
      <div className="w-full bg-white min-h-screen flex flex-col">
        {/* Top section: dark background with course info */}
        <div className="relative bg-[#101626] pt-0 pb-12 px-2 sm:px-4 mt-0 ">
          <div
            className="flex flex-col lg:flex-row gap-10 items-start min-h-[200px]"
            style={{ overflow: 'visible' }}
          >
            {/* Main Info */}
            <div className="w-full lg:w-3/5 text-white flex flex-col justify-center z-10 px-4 sm:px-6 lg:pl-7 pt-10 sm:pt-14 lg:pt-16 lg:ml-8">
              {/* Breadcrumb: show route/path */}
              <nav className="text-lg text-gray-300 flex items-center gap-2 mb-4 font-semibold">
                <Link
                  to="/#courses"
                  className="hover:text-white cursor-pointer font-medium"
                >
                  Course
                </Link>
                <span className="mx-1">&gt;</span>
                <span className="text-white font-semibold">Detail Course</span>
              </nav>
              <h1 className="text-2xl xs:text-3xl sm:text-4xl md:text-5xl lg:text-5xl font-bold mb-4 leading-tight pr-2 sm:pr-4 lg:pr-8">
                {course.title}
              </h1>

              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 mb-4">
                <span className="text-yellow-400 font-semibold text-xl sm:text-2xl">
                  {course.rating?.toFixed(1) || '5.0'}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-yellow-400 text-xl sm:text-2xl">
                    {course.rating ? renderStarRating(course.rating) : '★★★★★'}
                  </span>
                  <span className="text-white text-base sm:text-lg">
                    ({course.total_reviews || 0} ulasan)
                  </span>
                </div>
                <span className="text-white text-base sm:text-lg">
                  {typeof course.total_enrollment === 'number'
                    ? course.total_enrollment.toLocaleString('id-ID')
                    : '0'}{' '}
                  peserta
                </span>
              </div>

              <div className="text-xl mb-2 ml-0 sm:ml-4 md:ml-0">
                <span className="font-semibold">Dibuat Oleh:</span>{' '}
                <Link 
                  to={course.mentor ? `/mentor/${course.mentor.id || 'profile'}` : '#'}
                  state={{ course }}
                  className="text-white underline"
                >
                  {course.mentor?.name || course.created_by}
                </Link>
              </div>
              <div className="flex flex-wrap gap-3 sm:gap-4 text-base sm:text-lg mb-4 mt-2">
                <span className="flex items-center gap-2 text-base">
                  <FaRegClock className="inline-block h-5 w-5" />
                  Terakhir diperbarui {formatUpdatedAt(course.updated_at)}
                </span>
                <span className="flex items-center gap-2 text-base">
                  <FaGlobe className="inline-block h-5 w-5" />
                  {course.language || ''}
                </span>
              </div>
            </div>
            {/* Card mengambang kanan atas header dengan animasi fade/slide out saat keluar viewport */}
            <div
              ref={setStickyCardAtasRef}
              className="hidden lg:block absolute right-[-3.6rem] top-20 z-30 w-[500px]"
            >
              <AnimatePresence>
                {stickyAtasInView ? (
                  <Motion.div
                    key="sticky-card-atas"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                  >
                    <CardDetailCourse
                      course={course}
                      formatRupiah={formatRupiah}
                      onAddedToCart={handleAddedToCart}
                    />
                  </Motion.div>
                ) : null}
              </AnimatePresence>
            </div>
          </div>
        </div>

        {/* Main Content + Sticky Card as two columns */}
        <div className="w-full flex flex-col lg:flex-row gap-6 md:gap-10 relative z-10 pl-4 sm:pl-6 lg:pl-8 pr-4 sm:pr-6 lg:pr-10 mb-0 mt-0">
          {/* Main Content */}
          <div className="flex-1 bg-white rounded-xl shadow p-8 mb-[96px] lg:mb-0">
            {/* Yang akan Anda pelajari */}
            <div className="mt-0 flex">
              <div className="bg-white rounded-lg border border-gray-200 p-4 sm:p-6 mb-6 w-full max-w-5xl mx-auto ml-0 sm:ml-4 md:ml-8">
                <h2 className="font-bold text-xl sm:text-2xl mb-4 sm:mb-6 text-gray-900">
                  Yang akan Anda pelajari
                </h2>
                {Array.isArray(course.course_objectives) &&
                course.course_objectives.length > 0 ? (
                  <>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-2 mb-2">
                      {(showAllObjectives
                        ? course.course_objectives
                        : course.course_objectives.slice(0, 6)
                      ).map((obj, idx) => (
                        <div key={idx} className="flex items-start gap-3">
                          <span className="mt-1 text-pink-600 font-bold text-lg">
                            ✓
                          </span>
                          <span className="text-base text-gray-800 leading-relaxed">
                            {obj}
                          </span>
                        </div>
                      ))}
                    </div>
                    {course.course_objectives.length > 6 && (
                      <button
                        className="mt-2 text-pink-700 font-bold underline flex items-center gap-1 focus:outline-none"
                        onClick={() => setShowAllObjectives((prev) => !prev)}
                        type="button"
                      >
                        {showAllObjectives
                          ? 'Tampilkan lebih sedikit'
                          : 'Tampilkan lebih banyak'}
                        <svg
                          className={`w-5 h-5 transition-transform duration-200 ${showAllObjectives ? 'rotate-180' : ''}`}
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M19 9l-7 7-7-7"
                          />
                        </svg>
                      </button>
                    )}
                  </>
                ) : (
                  <div className="text-gray-500 italic">
                    Belum ada tujuan kursus.
                  </div>
                )}
              </div>
              {/* Spacer agar border kanan berhenti sebelum CardDetailCourse */}
              <div className="w-[40px] h-full"></div>
            </div>
            {/* Telusuri topik terkait */}
            <div className="mb-6">
              <h2 className="font-bold text-2xl mb-2 text-gray-900 ml-4 sm:ml-8">
                Telusuri topik terkait
              </h2>
              <div className="flex gap-2 flex-wrap ml-0 sm:ml-4 md:ml-8">
                {course.category && (
                  <button className="px-4 py-1 rounded-md border border-gray-400 text-sm text-gray-900 mr-3 mb-3 font-montserrat">
                    {course.category}
                  </button>
                )}
                {course.sub_category && (
                  <button className="px-4 py-1 rounded-md border border-gray-400 text-sm text-gray-900 mr-3 mb-3 font-montserrat">
                    {course.sub_category}
                  </button>
                )}
              </div>
            </div>
            {/* Konten kursus (Dropdown) */}
            <div>
              <h2 className="font-bold text-2xl mb-2 text-gray-900 ml-4 sm:ml-8">
                Konten kursus
              </h2>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-2 ml-0 sm:ml-4 md:ml-8 gap-2">
                <div className="text-base text-gray-700 ">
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
                  {/* Durasi total jika ada */}
                  {course.duration ? ` • ${course.duration}` : ''}
                </div>
                <button
                  className="text-pink-600 font-semibold text-sm hover:underline focus:outline-none font-[Montserrat]"
                  style={{ fontFamily: 'Montserrat, sans-serif' }}
                  onClick={() => setExpandAll((prev) => !prev)}
                >
                  {expandAll ? 'Ciutkan semua bagian' : 'Perluas semua bagian'}
                </button>
              </div>
              <div className="border border-gray-200 rounded overflow-hidden bg-white ml-0 sm:ml-4 md:ml-8">
                {sections && sections.length > 0 ? (
                  sections.map((chapter, idx) => (
                    <DropdownSection
                      key={chapter.id || idx}
                      section={chapter}
                      expandAll={expandAll}
                      playIcon={
                        <FaPlay className="inline-block mr-2 text-pink-600" />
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
                        <FaPlay className="inline-block mr-2 text-pink-600" />
                      }
                    />
                  ))
                ) : (
                  <div className="p-4 text-gray-500 text-center">
                    Belum ada bab pada kursus ini.
                  </div>
                )}
              </div>
            </div>
            {/* Persyaratan untuk mengikuti kursus ini */}
            <div className="mt-8">
              <h2 className="font-bold text-2xl mb-2 text-gray-900 ml-4 sm:ml-8">
                Persyaratan
              </h2>
              {Array.isArray(course.requirements) &&
              course.requirements.length > 0 ? (
                <ul className="list-disc pl-4 sm:pl-6 text-gray-800 text-base mb-6 ml-0 sm:ml-4 md:ml-8">
                  {course.requirements.map((req, idx) => (
                    <li key={idx}>{req}</li>
                  ))}
                </ul>
              ) : (
                <div className="text-gray-500 italic mb-6 ml-0 sm:ml-4 md:ml-8">
                  Tidak ada persyaratan khusus.
                </div>
              )}
            </div>
            <div className="mb-8">
              <h2 className="font-bold text-2xl mb-2 text-gray-900 ml-4 sm:ml-8">
                Deskripsi
              </h2>
              {/* Deskripsi dengan fitur tampilkan lebih banyak/lebih sedikit */}
              <div className="relative ml-0 sm:ml-4 md:ml-8 mb-2">
                <div
                  className={`text-gray-800 text-base transition-all duration-300 ${showFullDescription ? '' : 'line-clamp-3'} pr-8`}
                  style={{
                    maxHeight: showFullDescription ? 'none' : '4.5em',
                    overflow: showFullDescription ? 'visible' : 'hidden',
                    position: 'relative',
                  }}
                  dangerouslySetInnerHTML={{
                    __html: DOMPurify.sanitize(
                      course.description || 'Deskripsi tidak tersedia.'
                    ),
                  }}
                />
                {!showFullDescription && (
                  <div className="absolute bottom-0 left-0 w-full h-8 bg-gradient-to-t from-white to-transparent pointer-events-none"></div>
                )}
                {showFullDescription && (
                  <div className="mt-8 mb-4">
                    <h2 className="font-bold text-2xl mb-2 text-gray-900">
                      Untuk siapa kursus ini:
                    </h2>
                    {Array.isArray(course.requirements) &&
                    course.requirements.length > 0 ? (
                      <ul className="list-disc pl-6 text-gray-800 text-base">
                        {course.requirements.map((req, idx) => (
                          <li key={idx}>{req}</li>
                        ))}
                      </ul>
                    ) : (
                      <div className="text-gray-500 italic">
                        Tidak ada keterangan khusus.
                      </div>
                    )}
                  </div>
                )}
                {course.description && course.description.length > 80 && (
                  <button
                    className="mt-6 flex items-center gap-1 text-pink-600 bg-pink-100 hover:bg-pink-200 font-semibold rounded-lg px-4 py-2 text-sm transition-all focus:outline-none"
                    onClick={() => setShowFullDescription((prev) => !prev)}
                  >
                    <span>
                      {showFullDescription
                        ? 'Tampilkan lebih sedikit'
                        : 'Tampilkan lebih banyak'}
                    </span>
                    <span
                      className={`transition-transform duration-200 ${showFullDescription ? 'rotate-180' : ''}`}
                    >
                      <svg
                        width="20"
                        height="20"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <path
                          d="M8.12 9.29L12 13.17l3.88-3.88a1 1 0 1 1 1.41 1.41l-4.59 4.59a1 1 0 0 1-1.41 0l-4.59-4.59a1 1 0 1 1 1.41-1.41z"
                          fill="currentColor"
                        />
                      </svg>
                    </span>
                  </button>
                )}
              </div>
            </div>

            {/* Mentor/Instruktur Section */}
            <div className="mt-8">
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">Instruktur</h2>
                <div className="flex flex-col md:flex-row gap-6">
                  <div className="flex-shrink-0">
                    <div className="w-24 h-24 rounded-full bg-gray-200 overflow-hidden">
                      {course.mentor?.profile ? (
                        <img 
                          src={getAssetUrl(course.mentor.profile)} 
                          alt={course.mentor.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full bg-gray-300 flex items-center justify-center text-2xl font-bold text-gray-500">
                          {course.mentor?.name?.charAt(0) || 'M'}
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="mb-2">
                      <h3 className="text-xl font-bold text-gray-900">
                        <Link 
                          to={`/mentor/${course.mentor?.id || 'profile'}`}
                          state={{ course }}
                          className="text-pink-700 hover:underline"
                        >
                            {course.mentor?.name || 'Nama Mentor'}
                        </Link>
                      </h3>
                      <p className="text-gray-600">{course.mentor?.job_role || 'Mentor'}</p>
                    </div>
                    <p className="text-gray-700 mb-4">
                      {course.mentor?.bio || 'Tidak ada deskripsi mentor.'}
                    </p>
                    {course.mentor?.skill?.length > 0 && (
                      <div className="mb-4">
                        <h4 className="font-semibold text-gray-900 mb-2">Keahlian:</h4>
                        <div className="flex flex-wrap gap-2">
                          {course.mentor.skill.map((skill, index) => (
                            <span 
                              key={index}
                              className="px-3 py-1 bg-gray-100 text-gray-800 text-sm rounded-full"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    <div className="flex flex-wrap gap-6 mt-4 text-sm text-gray-600">
                      <div className="flex items-center gap-2">
                        <MdGroups className="w-5 h-5 text-pink-600" />
                        <span>{course.mentor?.total_enrollments || 0} Peserta</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <LuBookOpenText className="w-5 h-5 text-pink-600" />
                        <span>{course.mentor?.total_courses || 0} Kursus</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-pink-600" viewBox="0 0 20 20" fill="currentColor">
                          <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                        </svg>
                        <span>{course.mentor?.total_reviews || 0} Ulasan</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            {/* Ulasan */}
            <div className="mt-8 pl-0 ml-0 sm:ml-6">
              <div className="flex items-center gap-2">
                <span className="text-yellow-500 text-3xl">★</span>
                <span className="text-2xl font-bold text-gray-900">
                  {course?.rating ? parseFloat(course.rating).toFixed(1) : '0.0'} Peringkat Kursus
                </span>
              </div>
            </div>
            <div className="relative pb-5">
              <Ulasan
                reviews={course?.reviews || []}
                onShowAllReviews={handleShowAllReviews}
              />
            </div>
            <PopUpUlasan
              reviews={course?.reviews || []}
              open={openPopUpUlasan}
              onClose={handleClosePopUpUlasan}
              avgRating={course?.rating || 0}
            />
          </div>

          {/* Sticky Card - Hidden when popup is open */}
          {!openPopUpUlasan && (
            <div className="hidden lg:block w-[400px] flex-shrink-0 mt-10">
              <AnimatePresence>
                {!stickyAtasInView && (
                  <Motion.div
                    key="sticky-card-sidebar"
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -20, opacity: 0 }}
                    transition={{ duration: 0.4 }}
                    className="sticky-custom" style={{ position: 'sticky', top: '120px', marginTop: '2rem', alignSelf: 'flex-start' }}
                  >
                    <CardDetailCourse
                      course={course}
                      formatRupiah={formatRupiah}
                      onAddedToCart={handleAddedToCart}
                    />
                  </Motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </div>
        {/* Mobile/Tablet Sticky Card Harga - Hidden when popup is open */}
        {!openPopUpUlasan && (
          <div className="block lg:hidden fixed bottom-0 left-0 w-full z-40 bg-white shadow-2xl px-6 py-3">
            <CardDetailCourse course={course} formatRupiah={formatRupiah} onAddedToCart={handleAddedToCart} />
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
          formatRupiah={formatRupiah}
        />
      </div>
    </div>
  )
}

export default DetailCourse
