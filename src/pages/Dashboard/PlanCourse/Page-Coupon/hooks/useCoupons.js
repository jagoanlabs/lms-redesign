import { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  createCoupon,
  getCouponsByCourseId,
  updateCoupon,
  deleteCoupon,
} from '../../../../../utils/api/management/coupon'
import { getCourseById } from '../../../../../utils/api/courses/courseApi'
import { toast } from 'react-toastify'
import { confirmDialog } from '../../../../../components/ui/confirm-dialog'

export const useCoupons = (courseId) => {
  // Validasi courseId
  if (!courseId) {
    // courseId is required but not provided
    throw new Error('courseId is required')
  }

  // Initializing useCoupons

  // Kupon dan info kursus dari TanStack Query (key per kursus, jadi otomatis berganti saat courseId berubah)
  const couponsQuery = useQuery({
    queryKey: ['coupons', String(courseId)],
    queryFn: async () => {
      const response = await getCouponsByCourseId(courseId)
      // API: { message, data: [...] }; backend sudah membatasi kupon per kursus
      return response?.data || []
    },
  })
  const courseInfoQuery = useQuery({
    queryKey: ['courses', 'manage', String(courseId)],
    queryFn: async () => {
      const response = await getCourseById(courseId)
      const courseData = response?.data || response || {}
      return {
        id: courseData.id || courseId,
        title: courseData.title || 'Kursus Tidak Diketahui',
        description: courseData.description || '',
        thumbnail: courseData.thumbnail || null,
      }
    },
  })
  const coupons = couponsQuery.data ?? []
  // Bila info kursus gagal dimuat, pakai info default seperti sebelumnya
  const courseInfo = courseInfoQuery.isError
    ? { id: courseId, title: 'Kursus Tidak Diketahui', description: '', thumbnail: null }
    : (courseInfoQuery.data ?? null)
  // loading aksi (simpan/hapus/ubah status) digabung dengan loading memuat daftar
  const [actionLoading, setLoading] = useState(false)
  const loading = actionLoading || couponsQuery.isPending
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

  // Muat ulang kupon setelah aksi dan tunggu sampai data baru tersedia
  const { refetch: refetchCoupons, isError: couponsFailed } = couponsQuery
  const loadCoupons = () => refetchCoupons()
  useEffect(() => {
    if (couponsFailed) toast.error(`Gagal memuat data kupon untuk kursus ${courseId}`)
  }, [couponsFailed, courseId])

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
    const confirmed = await confirmDialog({
      title: 'Hapus Kupon?',
      text: 'Kupon yang dihapus tidak dapat dikembalikan',
      confirmText: 'Ya, Hapus!',
      cancelText: 'Batal',
    })

    if (confirmed) {
      try {
        setLoading(true)
        await deleteCoupon(couponId)
        await loadCoupons()
        toast.success('Kupon berhasil dihapus')
      } catch {
        // Error deleting coupon
        toast.error('Gagal menghapus kupon')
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

    const confirmed = await confirmDialog({
      title: `${newStatus === '1' ? 'Aktifkan' : 'Nonaktifkan'} Kupon?`,
      text: `Apakah Anda yakin ingin ${statusText} kupon "${coupon.code}"?`,
      confirmText: 'Ya, Lanjutkan!',
      cancelText: 'Batal',
      variant: 'primary',
    })

    if (confirmed) {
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
        toast.success(`Kupon berhasil ${newStatus === '1' ? 'diaktifkan' : 'dinonaktifkan'}`)
      } catch {
        // Error toggling coupon status
        toast.error(`Gagal ${statusText} kupon`)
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
        toast.success('Kupon berhasil diperbarui')
      } else {
        // Creating new coupon
        await createCoupon(couponData)
        toast.success('Kupon berhasil dibuat')
      }

      // Reset form dan reload data
      resetForm()
      await loadCoupons()
      return true // Indicate success
    } catch {
      // Error saving coupon
      toast.error(isEditing ? 'Gagal memperbarui kupon' : 'Gagal membuat kupon')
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
