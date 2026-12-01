import { useState, useEffect, useCallback } from 'react'
import {
  createCoupon,
  getCouponsByCourseId,
  updateCoupon,
  deleteCoupon,
} from '../../../../../utils/api/management/coupon'
import { getCourseById } from '../../../../../utils/api/courses/courseApi'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

export const useCoupons = (courseId) => {
  // Validasi courseId
  if (!courseId) {
    // courseId is required but not provided
    throw new Error('courseId is required')
  }

  // Initializing useCoupons

  const [coupons, setCoupons] = useState([])
  const [loading, setLoading] = useState(false)
  const [courseInfo, setCourseInfo] = useState(null) // Tambahkan state untuk info kursus
  const [form, setForm] = useState({
    name: '',
    description: '',
    code: '',
    type: 'percentage',
    discount_value: '',
    start_date: '',
    end_date: '',
    max_usage: '',
    is_active: '1',
  })
  const [isEditing, setIsEditing] = useState(false)
  const [editingCouponId, setEditingCouponId] = useState(null)

  // Load course info
  const loadCourseInfo = useCallback(async () => {
    try {
      // Loading course info
      const response = await getCourseById(courseId)
      // Course info response received

      // Extract course info dari response
      const courseData = response.data || response
      setCourseInfo({
        id: courseData.id || courseId,
        title: courseData.title || 'Kursus Tidak Diketahui',
        description: courseData.description || '',
        thumbnail: courseData.thumbnail || null,
      })

      // Course info loaded
    } catch {
      // Error loading course info
      // Fallback ke default info jika gagal
      setCourseInfo({
        id: courseId,
        title: 'Kursus Tidak Diketahui',
        description: '',
        thumbnail: null,
      })
    }
  }, [courseId])

  // Load coupons
  const loadCoupons = useCallback(async () => {
    try {
      setLoading(true)
      // Loading coupons
      const response = await getCouponsByCourseId(courseId)
      // Sesuai dengan API response: { message, data: [...] }
      // API Response received

      // API sudah mengembalikan kupon yang benar untuk courseId ini
      // Tidak perlu filtering karena backend sudah handle isolation
      const couponsForThisCourse = response.data || []
      // Raw coupons from API

      // Langsung gunakan response dari API tanpa filtering
      const filteredCoupons = couponsForThisCourse

      setCoupons(filteredCoupons)
      // Coupons loaded
    } catch {
      // Error loading coupons
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: `Gagal memuat data kupon untuk kursus ${courseId}`,
        customClass: { popup: 'rounded-xl' },
      })
    } finally {
      setLoading(false)
    }
  }, [courseId])

  // Reset form
  const resetForm = () => {
    setForm({
      name: '',
      description: '',
      code: '',
      type: 'percentage',
      discount_value: '',
      start_date: '',
      end_date: '',
      max_usage: '',
      is_active: '1',
    })
    setIsEditing(false)
    setEditingCouponId(null)
  }

  // Handle form change
  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  // Handle edit coupon
  const handleEdit = (coupon) => {
    // Editing coupon
    setForm({
      name: coupon.name || '',
      description: coupon.description || '',
      code: coupon.code || '',
      type: coupon.type || 'percentage',
      discount_value: coupon.discount_value || '',
      // Handle datetime format dari API: "2025-07-05 00:00:00" -> "2025-07-05"
      start_date: coupon.start_date ? coupon.start_date.split(' ')[0] : '',
      end_date: coupon.end_date ? coupon.end_date.split(' ')[0] : '',
      max_usage: coupon.max_usage || '',
      // Handle both boolean and string formats from API
      is_active: coupon.is_active === true || coupon.is_active === '1' || coupon.is_active === 1 ? '1' : '0',
    })
    setIsEditing(true)
    setEditingCouponId(coupon.id)
  }

  // Handle delete coupon
  const handleDelete = async (couponId) => {
    const result = await Swal.fire({
      title: 'Hapus Kupon?',
      text: 'Kupon yang dihapus tidak dapat dikembalikan',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#d33',
      cancelButtonColor: '#3085d6',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-xl' },
    })

    if (result.isConfirmed) {
      try {
        setLoading(true)
        await deleteCoupon(couponId)
        await loadCoupons()
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: 'Kupon berhasil dihapus',
          customClass: { popup: 'rounded-xl' },
        })
      } catch {
        // Error deleting coupon
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: 'Gagal menghapus kupon',
          customClass: { popup: 'rounded-xl' },
        })
      } finally {
        setLoading(false)
      }
    }
  }

  // Handle toggle status coupon
  const handleToggleStatus = async (coupon) => {
    // Handle both boolean and string formats from API
    const currentStatus = coupon.is_active === true || coupon.is_active === '1' || coupon.is_active === 1
    const newStatus = currentStatus ? '0' : '1'
    const statusText = newStatus === '1' ? 'mengaktifkan' : 'menonaktifkan'

    const result = await Swal.fire({
      title: `${newStatus === '1' ? 'Aktifkan' : 'Nonaktifkan'} Kupon?`,
      text: `Apakah Anda yakin ingin ${statusText} kupon "${coupon.code}"?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonColor: newStatus === '1' ? '#28a745' : '#ffc107',
      cancelButtonColor: '#6c757d',
      confirmButtonText: 'Ya, Lanjutkan!',
      cancelButtonText: 'Batal',
      customClass: { popup: 'rounded-xl' },
    })

    if (result.isConfirmed) {
      try {
        setLoading(true)

        const couponData = {
          course_id: courseId,
          name: coupon.name,
          description: coupon.description,
          code: coupon.code,
          type: coupon.type,
          discount_value: coupon.discount_value,
          start_date: coupon.start_date,
          end_date: coupon.end_date,
          max_usage: coupon.max_usage,
          is_active: newStatus,
        }

        await updateCoupon(coupon.id, couponData)
        await loadCoupons()
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: `Kupon berhasil ${statusText}`,
          customClass: { popup: 'rounded-xl' },
        })
      } catch {
        // Error toggling coupon status
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: `Gagal ${statusText} kupon`,
          customClass: { popup: 'rounded-xl' },
        })
      } finally {
        setLoading(false)
      }
    }
  }

  // Handle form submit
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      setLoading(true)

      // Validasi courseId sebelum submit
      if (!courseId) {
        throw new Error('Course ID tidak valid')
      }

      // Prepare data sesuai dengan API - PENTING: course_id harus sesuai dengan kursus yang sedang dikelola
      const couponData = {
        course_id: courseId, // Ini memastikan kupon hanya untuk kursus ini
        name: form.name,
        description: form.description,
        code: form.code,
        type: form.type,
        discount_value: form.discount_value,
        start_date: form.start_date,
        end_date: form.end_date,
        max_usage: form.max_usage,
        is_active: form.is_active,
      }

      // Submitting coupon data

      if (isEditing) {
        // Updating coupon
        await updateCoupon(editingCouponId, couponData)
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: 'Kupon berhasil diperbarui',
          customClass: { popup: 'rounded-xl' },
        })
      } else {
        // Creating new coupon
        await createCoupon(couponData)
        Swal.fire({
          icon: 'success',
          title: 'Berhasil!',
          text: 'Kupon berhasil dibuat',
          customClass: { popup: 'rounded-xl' },
        })
      }

      // Reset form dan reload data
      resetForm()
      await loadCoupons()
      return true // Indicate success
    } catch {
      // Error saving coupon
      Swal.fire({
        icon: 'error',
        title: 'Error',
        text: isEditing ? 'Gagal memperbarui kupon' : 'Gagal membuat kupon',
        customClass: { popup: 'rounded-xl' },
      })
      return false // Indicate failure
    } finally {
      setLoading(false)
    }
  }

  // Check if coupon is active
  const isCouponActive = (coupon) => {
    // Handle both boolean and string formats from API
    const isActive = coupon.is_active === true || coupon.is_active === '1' || coupon.is_active === 1
    
    // Jika tidak ada tanggal, cek hanya status aktif
    if (!coupon.start_date && !coupon.end_date) {
      return isActive
    }

    // Jika ada tanggal, cek periode dan status
    if (coupon.start_date && coupon.end_date) {
      const now = new Date()
      const startDate = new Date(coupon.start_date)
      const endDate = new Date(coupon.end_date)
      return now >= startDate && now <= endDate && isActive
    }

    // Jika hanya ada start_date atau end_date
    if (coupon.start_date) {
      const now = new Date()
      const startDate = new Date(coupon.start_date)
      return now >= startDate && isActive
    }

    if (coupon.end_date) {
      const now = new Date()
      const endDate = new Date(coupon.end_date)
      return now <= endDate && isActive
    }

    return false
  }

  // Format currency
  const formatCurrency = (amount) => {
    if (!amount || isNaN(amount)) return '0'
    return new Intl.NumberFormat('id-ID').format(amount)
  }

  // Format date
  const formatDate = (dateString) => {
    if (!dateString) return '-'

    try {
      // Handle datetime format dari API: "2025-07-05 00:00:00"
      const date = new Date(dateString)
      return date.toLocaleDateString('id-ID', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    } catch {
      // Error formatting date
      return '-'
    }
  }

  // Load course info and coupons on mount
  useEffect(() => {
    // useEffect triggered for courseId

    // Clear previous data when courseId changes
    setCoupons([])
    setCourseInfo(null)

    // Load new data for this course
    loadCourseInfo()
    loadCoupons()
  }, [courseId, loadCoupons, loadCourseInfo])

  return {
    coupons,
    loading,
    courseInfo, // Tambahkan courseInfo ke return
    form,
    isEditing,
    handleFormChange,
    handleEdit,
    handleDelete,
    handleToggleStatus,
    handleSubmit,
    resetForm,
    isCouponActive,
    formatCurrency,
    formatDate,
  }
}
