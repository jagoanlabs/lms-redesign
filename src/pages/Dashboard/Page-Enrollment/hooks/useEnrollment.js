import { useState, useEffect, useRef, useCallback } from 'react'
// import { getAllEnrollments } from '../../../../utils/api/courses/enrollmentApi'
import {
  getAllPendaftaran,
  verifyPendaftaran,
} from '../../../../utils/api/Pendaftaran'

export const useEnrollment = () => {
  // State utama
  const [payments, setPayments] = useState([])
  const [filteredPayments, setFilteredPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [showProofModal, setShowProofModal] = useState(false)
  const [selectedPaymentDetails, setSelectedPaymentDetails] = useState(null)
  const [imageLoading, setImageLoading] = useState(false)
  const [imageError, setImageError] = useState(false)
  const [verifyingPayment, setVerifyingPayment] = useState(null)
  const timeoutRef = useRef(null)

  // Filter dan pagination state
  const [statusFilter, setStatusFilter] = useState('all') // 'all', 'pending', 'approved', 'rejected'
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(6)
  const [searchQuery, setSearchQuery] = useState('')

  // Modal states
  const [showConfirmModal, setShowConfirmModal] = useState(false)
  const [showNotificationModal, setShowNotificationModal] = useState(false)
  const [confirmModalData, setConfirmModalData] = useState({
    type: '',
    payment: null
  })
  const [notificationModalData, setNotificationModalData] = useState({
    title: '',
    message: '',
    type: 'success',
    payment: null
  })

  // Memastikan payments selalu array
  const safePayments = Array.isArray(payments) ? payments : []
  const safeFilteredPayments = Array.isArray(filteredPayments) ? filteredPayments : []

  // Calculate pagination
  const totalPages = Math.ceil(safeFilteredPayments.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const endIndex = startIndex + itemsPerPage
  const paginatedPayments = safeFilteredPayments.slice(startIndex, endIndex)

  // Helper functions for modals
  const showNotification = (title, message, type = 'success', payment = null) => {
    setNotificationModalData({ title, message, type, payment })
    setShowNotificationModal(true)
  }

  const showConfirmation = (type, payment) => {
    setConfirmModalData({ type, payment })
    setShowConfirmModal(true)
  }

  const closeConfirmModal = () => {
    setShowConfirmModal(false)
    setConfirmModalData({ type: '', payment: null })
  }

  const closeNotificationModal = () => {
    setShowNotificationModal(false)
    setNotificationModalData({ title: '', message: '', type: 'success', payment: null })
  }

  // Fetch payments dan enrollments
  const fetchPayments = async () => {
    setLoading(true)
    setError(null)
    try {
      // Ambil role dan user ID dari localStorage/sessionStorage
      let role = ''
      let userId = ''
      let userName = ''
      if (typeof window !== 'undefined') {
        role = localStorage.getItem('role') || sessionStorage.getItem('role') || ''
        userId = localStorage.getItem('user_id') || sessionStorage.getItem('user_id') || ''
        userName = localStorage.getItem('name') || sessionStorage.getItem('name') || localStorage.getItem('user_name') || sessionStorage.getItem('user_name') || ''
        
        // Fallback: coba ambil dari token jika user_id atau userName kosong
        if (!userId || !userName) {
          const token = localStorage.getItem('token') || sessionStorage.getItem('token')
          if (token) {
            try {
              // Decode JWT token untuk mendapatkan user_id dan userName
              const payload = JSON.parse(atob(token.split('.')[1]))
              if (!userId) {
                userId = payload.sub || payload.user_id || payload.id || ''
              }
              if (!userName) {
                userName = payload.name || payload.user_name || payload.username || ''
              }
            } catch {
              // Error decoding token
            }
          }
        }
      }
      

      // Fetch hanya payments (enrollments tidak diperlukan lagi)
      const paymentsResponse = await getAllPendaftaran()
      const enrollmentsResponse = []


      // Memastikan data payments adalah array
      let paymentArray = []
      if (Array.isArray(paymentsResponse)) {
        paymentArray = paymentsResponse
      } else if (
        paymentsResponse &&
        paymentsResponse.data &&
        Array.isArray(paymentsResponse.data)
      ) {
        paymentArray = paymentsResponse.data
      } else {
        paymentArray = []
      }

             // Memastikan data enrollments adalah array
       let enrollmentArray = []
       if (Array.isArray(enrollmentsResponse)) {
         enrollmentArray = enrollmentsResponse
       } else if (
         enrollmentsResponse &&
         enrollmentsResponse.data &&
         Array.isArray(enrollmentsResponse.data)
       ) {
         enrollmentArray = enrollmentsResponse.data
       } else {
         enrollmentArray = []
       }

      // Merge payments dengan enrollment data (sekarang enrollmentResponse kosong)
      const mergedPayments = paymentArray.map((payment) => {
        // Cari enrollment yang sesuai berdasarkan enrollment_id
        const enrollment = enrollmentArray.find(
          (env) => env.id === payment.enrollment_id,
        )

        if (enrollment) {
          // Hitung diskon course jika ada
          let finalAmount = payment.final_amount || payment.amount || 0
          let originalAmount = payment.original_amount || payment.amount || 0
          let discountAmount = 0

          // Jika enrollment memiliki data course dengan diskon
          if (enrollment.course && enrollment.course.price && enrollment.course.discount) {
            const coursePrice = enrollment.course.price
            const courseDiscount = enrollment.course.discount
            const courseDiscountAmount = (coursePrice * courseDiscount) / 100
            const priceAfterCourseDiscount = coursePrice - courseDiscountAmount

            // Update amounts dengan diskon course
            originalAmount = coursePrice
            discountAmount = courseDiscountAmount
            finalAmount = priceAfterCourseDiscount
          } else {
            // Fallback: jika tidak ada data course, gunakan data dari payment
            originalAmount = payment.original_amount || payment.amount || 0
            finalAmount = payment.final_amount || payment.amount || 0
          }

          // Cek diskon kupon dari berbagai sumber dan terapkan
          let couponDiscount = 0
          
          // 1. Cek dari enrollment data
          if (enrollment.coupon_code && enrollment.coupon_discount) {
            couponDiscount = enrollment.coupon_discount
          }
          // 2. Cek dari payment data langsung
          else if (payment.coupon_code && payment.coupon_discount) {
            couponDiscount = payment.coupon_discount
          }
          // 3. Cek dari payment details
          else if (payment.payment_details?.coupon_discount) {
            couponDiscount = payment.payment_details.coupon_discount
          }

          // Terapkan diskon kupon ke final amount
          if (couponDiscount > 0) {
            finalAmount = finalAmount - couponDiscount
          }

          // Pastikan final amount tidak negatif
          if (finalAmount < 0) {
            finalAmount = 0
          }

                     // Debug: log data untuk troubleshooting

                     // Debug: log field mapping yang akan di-return
           const mappedProofOfPayment = enrollment.proof_of_payments || 
                                       payment.proof_of_payment || 
                                       payment.proof_of_payments || 
                                       payment.proof_of_payment_image ||
                                       payment.proof_image ||
                                       payment.proof_of_payment_file || 
                                       null


           // Tentukan enrollment_status berdasarkan payment status dan enrollment status
           let finalEnrollmentStatus = enrollment.status
           
           // Jika payment sudah di-approve, pastikan enrollment status juga approved
           if (payment.status === 'approved' || payment.status === 'paid') {
             finalEnrollmentStatus = 'approved'
           } else if (payment.status === 'rejected') {
             finalEnrollmentStatus = 'rejected'
           } else if (payment.status === 'pending') {
             finalEnrollmentStatus = 'pending'
           }


           return {
             ...payment,
             enrollment: enrollment, // Tambahkan data enrollment lengkap
             // Tambahkan field yang diperlukan untuk UI
             participant_name:
               enrollment.participant_name ||
               payment.payment_details?.participant,
             course_name: enrollment.course || payment.payment_details?.course,
             enrollment_date: enrollment.enrollment_date || payment.payment_date,
             enrollment_status: finalEnrollmentStatus,
             // Update amounts dengan diskon course dan kupon
             original_amount: originalAmount,
             discount_amount: discountAmount,
             coupon_discount: couponDiscount,
             final_amount: finalAmount,
             // Pastikan field bukti pembayaran tersedia - prioritaskan dari enrollment data
             proof_of_payment: mappedProofOfPayment,
           }
                 } else {
           // Jika tidak ada enrollment, gunakan data dari payment_details
           const mappedProofOfPaymentNoEnrollment = payment.proof_of_payment || 
                                                  payment.proof_of_payments || 
                                                  payment.proof_of_payment_image ||
                                                  payment.proof_image ||
                                                  payment.proof_of_payment_file || 
                                                  null


           // Tentukan enrollment_status berdasarkan payment status saja
           let finalEnrollmentStatusNoEnrollment = 'unknown'
           
           if (payment.status === 'approved' || payment.status === 'paid') {
             finalEnrollmentStatusNoEnrollment = 'approved'
           } else if (payment.status === 'rejected') {
             finalEnrollmentStatusNoEnrollment = 'rejected'
           } else if (payment.status === 'pending') {
             finalEnrollmentStatusNoEnrollment = 'pending'
           }


           // Fallback payment_details jika tidak tersedia (mengikuti struktur Postman)
           const fallbackPaymentDetails = payment.payment_details || {
             participant: payment.participant_name,
             mentor: payment.mentor_name,
             course: payment.course_name,
           }

           return {
             ...payment,
             enrollment: null,
             participant_name: payment.participant_name || fallbackPaymentDetails.participant || 'Unknown',
             course_name: payment.course_name || fallbackPaymentDetails.course || 'Unknown Course',
             mentor_name: payment.mentor_name || fallbackPaymentDetails.mentor || '',
             payment_details: fallbackPaymentDetails,
             enrollment_date: payment.payment_date,
             status: payment.status || payment.payment_status || 'pending',
             original_amount: (payment.original_amount !== undefined ? payment.original_amount : (payment.original_price !== undefined ? payment.original_price : (payment.price !== undefined ? payment.price : 0))),
             final_amount: (payment.final_amount !== undefined ? payment.final_amount : (payment.price !== undefined ? payment.price : 0)),
             enrollment_status: finalEnrollmentStatusNoEnrollment,
             // Pastikan field bukti pembayaran tersedia - cek berbagai kemungkinan field
             proof_of_payment: mappedProofOfPaymentNoEnrollment,
           }
         }
      })

      // Normalisasi status: ubah 'paid' -> 'pending' sesuai kebutuhan UI
      const normalizedStatusPayments = mergedPayments.map((p) => ({
        ...p,
        status: (p.status === 'paid' ? 'pending' : p.status) || 'pending',
      }))

      // Filter payments berdasarkan mentor yang login
      let filteredPayments = normalizedStatusPayments.filter((payment) => {
        // Tampilkan semua payment yang punya data minimal dari Postman
        const hasEnrollment = !!(payment.enrollment || payment.payment_details || payment.course_name || payment.participant_name)
        
        // Jika role mentor, filter berdasarkan mentor di payment_details
        if (role === 'mentor' && userId && hasEnrollment) {
          // Cek mentor dari payment_details.mentor atau mentor_name (respons Postman)
          const paymentMentor = (payment.payment_details && payment.payment_details.mentor) || payment.mentor_name
          
          // Bandingkan nama mentor dengan nama user yang sedang login
          const isOwner = paymentMentor && userName && 
                         (paymentMentor.toLowerCase() === userName.toLowerCase() ||
                          paymentMentor.toLowerCase().includes(userName.toLowerCase()) ||
                          userName.toLowerCase().includes(paymentMentor.toLowerCase()))
          
          
          if (!isOwner) {
            return false
          }
          
          return isOwner
        }
        
        // Jika bukan mentor atau tidak ada userId, tampilkan semua
        if (role !== 'mentor' || !userId) {
          return hasEnrollment
        }
        
        return hasEnrollment
      })
      
      
      // Debug: log detail course ownership untuk troubleshooting
      if (role === 'mentor' && userId) {
        // Course ownership debugging logic
      }

      setPayments(filteredPayments)
    } catch (err) {
      setError(err.message)
      setPayments([]) // Set empty array on error
      setFilteredPayments([]) // Set empty array on error
    } finally {
      setLoading(false)
    }
  }

  // Helper function to apply filter to payments
  const applyFilterToPayments = useCallback((paymentsData, filter) => {
    const base = paymentsData.filter((p) => {
      if (!searchQuery) return true
      const q = searchQuery.toLowerCase()
      const course = (p.course_name || p.payment_details?.course || '').toLowerCase()
      const participant = (p.participant_name || p.payment_details?.participant || '').toLowerCase()
      return course.includes(q) || participant.includes(q)
    })

    if (filter === 'all') {
      setFilteredPayments(base)
    } else {
      const filtered = base.filter((payment) => {
        if (filter === 'pending') {
          return payment.enrollment_status === 'pending' || 
                 (payment.status === 'pending' && payment.enrollment_status !== 'approved')
        } else if (filter === 'approved') {
          return payment.enrollment_status === 'approved' || payment.status === 'approved'
        } else if (filter === 'rejected') {
          return payment.enrollment_status === 'rejected' || payment.status === 'rejected'
        }
        return true
      })
      setFilteredPayments(filtered)
    }
  }, [searchQuery])

  // Filter payments berdasarkan status
  const applyFilter = (filter) => {
    setStatusFilter(filter)
    setCurrentPage(1) // Reset ke halaman pertama saat filter berubah
    applyFilterToPayments(payments, filter)
  }

  // Handle search
  const handleSearchChange = (query) => {
    setSearchQuery(query)
    setCurrentPage(1)
    applyFilterToPayments(payments, statusFilter)
  }

  // Handle pagination
  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  // Handle verify payment - show confirmation modal
  const handleVerify = (paymentId, status) => {
    const payment = payments.find((p) => p.id === paymentId)
    const action = status === 'approved' ? 'approve' : 'reject'
    showConfirmation(action, payment)
  }

  // Handle confirm action
  const handleConfirmAction = async () => {
    const { type, payment } = confirmModalData
    
    if (!payment || !payment.id) {
      return
    }

    closeConfirmModal()

    try {
      setVerifyingPayment(payment.id) // Set loading state
      
      // Langsung gunakan payment_id untuk verify payment
      const status = type === 'approve' ? 'approved' : 'rejected'
      await verifyPendaftaran(payment.id, status)

      // Refresh data langsung setelah berhasil verify
      await fetchPayments()
      
      // Filter akan diterapkan otomatis melalui useEffect

      // Trigger payment verified event untuk refresh student dashboard
      if (payment.enrollment_id) {
        const event = new CustomEvent('paymentVerified', {
          detail: {
            paymentId: payment.id,
            enrollmentId: payment.enrollment_id,
            status,
          },
        })
        window.dispatchEvent(event)
      }

      // Tampilkan notifikasi success
      const actionText = status === 'approved' ? 'disetujui' : 'ditolak'
      showNotification(
        'Berhasil!', 
        `Pembayaran berhasil ${actionText}`, 
        'success', 
        payment
      )

    } catch (err) {
      showNotification(
        'Gagal!', 
        `Gagal memverifikasi pembayaran: ${err.message}`, 
        'error', 
        payment
      )
    } finally {
      setVerifyingPayment(null) // Clear loading state
    }
  }

  // Handle view proof
  const handleViewProof = (payment) => {
    setSelectedPaymentDetails(payment)
    setShowProofModal(true)
    setImageLoading(true)
    setImageError(false)

    // Set timeout untuk loading jika gambar tidak dimuat dalam 5 detik
    timeoutRef.current = setTimeout(() => {
      setImageLoading(false)
      setImageError(true)
    }, 5000)
  }

  // Handle close proof modal
  const handleCloseProofModal = () => {
    setShowProofModal(false)
    setSelectedPaymentDetails(null)
    setImageLoading(false)
    setImageError(false)
    clearTimeout(timeoutRef.current)
  }

  // Get status badge class
  const getStatusBadge = (status) => {
    const baseClass = 'px-2 sm:px-3 py-1 rounded-full text-xs font-semibold'
    if (status === 'paid') {
      return `${baseClass} bg-green-100 text-green-800`
    } else if (status === 'pending') {
      return `${baseClass} bg-yellow-100 text-yellow-800`
    } else if (status === 'rejected') {
      return `${baseClass} bg-red-100 text-red-800`
    }
    return `${baseClass} bg-gray-100 text-gray-800`
  }

  // Apply filter when payments change
  useEffect(() => {
    if (payments.length > 0) {
      applyFilterToPayments(payments, statusFilter)
    }
  }, [payments, statusFilter, searchQuery, applyFilterToPayments])

  // Initialize
  useEffect(() => {
    fetchPayments()

    // Event listener untuk refresh data ketika ada perubahan
    const handlePaymentVerified = () => {
      fetchPayments() // Refresh data untuk mendapatkan enrollment status terbaru
    }

    // Event listener untuk refresh data ketika user login/logout
    const handleUserChange = () => {
      fetchPayments()
    }

    window.addEventListener('paymentVerified', handlePaymentVerified)
    window.addEventListener('userLogin', handleUserChange)
    window.addEventListener('userLogout', handleUserChange)

    return () => {
      window.removeEventListener('paymentVerified', handlePaymentVerified)
      window.removeEventListener('userLogin', handleUserChange)
      window.removeEventListener('userLogout', handleUserChange)
    }
  }, [])

  return {
    // State
    payments: safePayments,
    filteredPayments: safeFilteredPayments,
    paginatedPayments,
    loading,
    error,
    showProofModal,
    selectedPaymentDetails,
    imageLoading,
    imageError,
    verifyingPayment,

    // Filter dan pagination state
    statusFilter,
    currentPage,
    totalPages,
    itemsPerPage,
    searchQuery,

    // Modal states
    showConfirmModal,
    showNotificationModal,
    confirmModalData,
    notificationModalData,

    // Handlers
    fetchPayments,
    applyFilter,
    handleSearchChange,
    handlePageChange,
    handleVerify,
    handleViewProof,
    handleCloseProofModal,
    getStatusBadge,
    handleConfirmAction,
    closeConfirmModal,
    closeNotificationModal,
  }
}
