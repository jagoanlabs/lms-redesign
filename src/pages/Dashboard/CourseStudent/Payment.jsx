// src/pages/student/payment/Payment.jsx
import React, { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import Sidebar from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { toast } from 'react-toastify'
import {
  createPayment,
  updatePayment,
  getBankAccountByCourseId,
  createEnrollment,
  testApiConnection,
  applyCoupon,
} from '../../../utils/api/courses/enrollmentApi'
import { getAllBankAccounts, getAllBanks, createBankAccount } from '../../../utils/api/Bank'
import { getCourseById } from '../../../utils/api/courses/courseApi'
import {
  FiArrowLeft,
  FiCreditCard,
  FiUpload,
  FiCheckCircle,
  FiX,
  FiDollarSign,
  FiUser,
  FiBook,
  FiCalendar,
  FiAlertCircle,
  FiCopy, 
  FiPlus,
} from 'react-icons/fi'
import { FaUniversity } from 'react-icons/fa'

const Payment = () => {
  const { isCollapsed } = useSidebar()
  const { courseId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const course = location.state?.course
  const [courseData, setCourseData] = useState(course)
  
  // Get course data from URL params if coming from login redirect
  const urlParams = new URLSearchParams(location.search)
  const courseDataFromUrl = urlParams.get('courseData')
  // Hapus enrollmentIdFromState karena tidak akan dikirim lagi
  // const enrollmentIdFromState = location.state?.enrollmentId

  // State untuk form dan data
  const [formData, setFormData] = useState({
    proof_of_payments: null,
    coupon_code: '',
  })
  const [proofFile, setProofFile] = useState(null)
  const [proofError, setProofError] = useState(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [showCoupon, setShowCoupon] = useState(false)
  const [previewUrl, setPreviewUrl] = useState(null)

  // State untuk coupon validation
  const [couponStatus, setCouponStatus] = useState({
    isValidating: false,
    isValid: false,
    error: null,
    discount: courseData?.discount || 0,
    finalAmount: courseData?.price || 0,
  })

  // --- rekening mentor dari API berdasarkan course_id
  const [bankAccounts, setBankAccounts] = useState([])
  const [loadingBankAccounts, setLoadingBankAccounts] = useState(false)

  // --- rekening participant untuk select
  const [participantBankAccounts, setParticipantBankAccounts] = useState([])
  const [loadingParticipantBankAccounts, setLoadingParticipantBankAccounts] = useState(false)

  // --- state untuk form tambah bank account
  const [showAddBankForm, setShowAddBankForm] = useState(false)
  const [availableBanks, setAvailableBanks] = useState([])
  
  // State untuk form tambah bank account
  const [addBankFormData, setAddBankFormData] = useState({
    bank_id: '',
    account_number: '',
    account_name: '',
  })
  const [addBankFormErrors, setAddBankFormErrors] = useState({})
  const [isAddingBank, setIsAddingBank] = useState(false)

  // State untuk modal error
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorModalMessage, setErrorModalMessage] = useState('')

  // State untuk modal sudah pernah bayar
  const [showAlreadyPaidModal, setShowAlreadyPaidModal] = useState(false)

  // --- selected bank accounts untuk update payment
  const [selectedBankAccounts, setSelectedBankAccounts] = useState({
    bank_account_mentor: '',
    bank_account_participant: ''
  })

  // --- ringkasan pembayaran
  const [paymentDetails, setPaymentDetails] = useState(() => {
    const initialPrice = course?.original_price || course?.price || 0
    const initialDiscount = course?.discount || 0
    const initialDiscountAmount = (initialPrice * initialDiscount) / 100
    const initialFinalAmount = initialPrice - initialDiscountAmount
    
    return {
      participant: localStorage.getItem('name') || 'participant',
      mentor: 'prakosoee',
      course: course?.title || '',
      original_amount: initialPrice,
      discount_amount: initialDiscountAmount,
      final_amount: initialFinalAmount,
      payment_method: 'proof_of_payment',
      status: 'pending',
      payment_date: new Date().toISOString().split('T')[0],
    }
  })

  // State untuk countdown timer
  const [timeLeft, setTimeLeft] = useState('02:59:59')
  const [isTimeExpired, setIsTimeExpired] = useState(false)
  const [isTimeRunningLow, setIsTimeRunningLow] = useState(false)

  // Countdown timer effect
  useEffect(() => {
    if (isTimeExpired) return

    const timer = setInterval(() => {
      setTimeLeft((prevTime) => {
        const [hours, minutes, seconds] = prevTime.split(':').map(Number)
        
        if (hours === 0 && minutes === 0 && seconds === 0) {
          setIsTimeExpired(true)
          return '00:00:00'
        }
        
        let totalSeconds = hours * 3600 + minutes * 60 + seconds - 1
        
        // Check if time is running low (less than 5 minutes)
        if (totalSeconds <= 300) { // 5 minutes = 300 seconds
          setIsTimeRunningLow(true)
        }
        
        const newHours = Math.floor(totalSeconds / 3600)
        const newMinutes = Math.floor((totalSeconds % 3600) / 60)
        const newSeconds = totalSeconds % 60
        
        const newTime = `${newHours.toString().padStart(2, '0')}:${newMinutes.toString().padStart(2, '0')}:${newSeconds.toString().padStart(2, '0')}`
        
        // Countdown continues
        
        return newTime
      })
    }, 1000)

    return () => {
      clearInterval(timer)
    }
  }, [isTimeExpired]) // Remove isTimeRunningLow from dependency

  // Redirect when time expires
  useEffect(() => {
    if (isTimeExpired) {
      toast.warning('Waktu pembayaran telah habis! Anda akan diarahkan kembali ke halaman course.', {
        position: 'top-right',
        autoClose: 3000,
      })
      
      setTimeout(() => {
        navigate('/student/course')
      }, 3000)
    }
  }, [isTimeExpired, navigate])

  // Initialize course data from URL params or fetch from API
  // Initialize course data from URL params or fetch from API
  const loadCourse = useCallback(async () => {
    // If course data is available from URL params (coming from login redirect)
    if (courseDataFromUrl && !course) {
      try {
        const parsedCourseData = JSON.parse(decodeURIComponent(courseDataFromUrl))
        setCourseData(parsedCourseData)
        return
      } catch (error) {
        console.warn('Failed to parse course data from URL:', error)
      }
    }
    
    // If no course data from state or URL, fetch from API
    if (!course && courseId) {
      try {
        const res = await getCourseById(courseId)
        const data = res?.data || res // handle either wrapped or raw
        setCourseData(data)
      } catch {
        toast.error('Course tidak ditemukan atau sudah dihapus.', {
          position: 'top-right',
          autoClose: 3000,
        })
      }
    }
  }, [courseId, courseDataFromUrl, course])

  useEffect(() => {
    loadCourse()
  }, [loadCourse])

  // Check if user has already paid for this course
  useEffect(() => {
    const checkExistingPayment = async () => {
      if (!courseId) return
      
      try {
        const token = localStorage.getItem('token') || sessionStorage.getItem('token')
        if (!token) return

        // Import getAllEnrollments here to avoid circular dependency
        const { getAllEnrollments } = await import('../../../utils/api/courses/enrollmentApi')
        const enrollments = await getAllEnrollments()
        
        if (Array.isArray(enrollments)) {
          const existingEnrollment = enrollments.find(
            (enrollment) => String(enrollment.course_id) === String(courseId)
          )
          
          if (existingEnrollment) {
            // User has already enrolled, show modal
            setShowAlreadyPaidModal(true)
          }
        }
      } catch (error) {
        console.warn('Failed to check existing enrollment:', error)
      }
    }

    checkExistingPayment()
  }, [courseId])

  // Calculate and apply course discount whenever courseData changes
  useEffect(() => {
    if (courseData) {
      // Gunakan original_price jika ada, jika tidak gunakan price sebagai fallback
      const originalPrice = courseData?.original_price || courseData?.price || 0
      const courseDiscount = courseData?.discount || 0
      const courseDiscountAmount = (originalPrice * courseDiscount) / 100
      const priceAfterCourseDiscount = originalPrice - courseDiscountAmount
      
      // Course data updated
      
      // Update payment details with fetched course and discount
      setPaymentDetails((prev) => ({
        ...prev,
        course: courseData?.title || prev.course,
        original_amount: originalPrice,
        discount_amount: courseDiscountAmount,
        final_amount: priceAfterCourseDiscount,
      }))

      // Reset coupon status when course changes
      setCouponStatus({
        isValidating: false,
        isValid: false,
        error: null,
        discount: 0,
        finalAmount: priceAfterCourseDiscount,
      })
    }
  }, [courseData])

  // Handle coupon validation
  const handleCouponValidation = useCallback(async (couponCode) => {
    if (!couponCode.trim()) {
      setCouponStatus({
        isValidating: false,
        isValid: false,
        error: null,
        discount: 0,
        finalAmount: courseData?.price || 0,
      })
      return
    }

    setCouponStatus((prev) => ({ ...prev, isValidating: true, error: null }))

    try {
      const result = await applyCoupon(couponCode, courseId, courseData?.price || 0)

      if (result.success) {
        const discount = result.discount_amount || 0
        const originalPrice = courseData?.original_price || courseData?.price || 0
        const courseDiscount = courseData?.discount || 0
        const courseDiscountAmount = (originalPrice * courseDiscount) / 100
        const priceAfterCourseDiscount = originalPrice - courseDiscountAmount
        const finalAmount = priceAfterCourseDiscount - discount

        setCouponStatus({
          isValidating: false,
          isValid: true,
          error: null,
          discount: discount,
          finalAmount: finalAmount,
        })

        // Update payment details
        setPaymentDetails((prev) => ({
          ...prev,
          final_amount: finalAmount,
        }))

        toast.success(`Kupon valid! Diskon: ${formatCurrency(discount)}`)
      } else {
        const originalPrice = courseData?.original_price || courseData?.price || 0
        const courseDiscount = courseData?.discount || 0
        const courseDiscountAmount = (originalPrice * courseDiscount) / 100
        const priceAfterCourseDiscount = originalPrice - courseDiscountAmount

        setCouponStatus({
          isValidating: false,
          isValid: false,
          error: result.error,
          discount: 0,
          finalAmount: priceAfterCourseDiscount,
        })

        // Reset payment details
        setPaymentDetails((prev) => ({
          ...prev,
          final_amount: priceAfterCourseDiscount,
        }))

        toast.error(result.error || 'Kupon tidak valid')
      }
    } catch {
      const originalPrice = courseData?.original_price || courseData?.price || 0
      const courseDiscount = courseData?.discount || 0
      const courseDiscountAmount = (originalPrice * courseDiscount) / 100
      const priceAfterCourseDiscount = originalPrice - courseDiscountAmount

      setCouponStatus({
        isValidating: false,
        isValid: false,
        error: 'Gagal memvalidasi kupon',
        discount: 0,
        finalAmount: priceAfterCourseDiscount,
      })
      toast.error('Gagal memvalidasi kupon')
    }
  }, [courseId, courseData])

  // Update final amount when coupon changes
  useEffect(() => {
    if (courseData) {
      const originalPrice = courseData?.original_price || courseData?.price || 0
      const courseDiscount = courseData?.discount || 0
      const courseDiscountAmount = (originalPrice * courseDiscount) / 100
      const priceAfterCourseDiscount = originalPrice - courseDiscountAmount
      const couponDiscount = couponStatus.discount || 0
      
      // Calculate final amount: original price - course discount - coupon discount
      const finalAmount = priceAfterCourseDiscount - couponDiscount
      
      setPaymentDetails((prev) => ({
        ...prev,
        final_amount: finalAmount,
      }))
    }
  }, [couponStatus.discount, courseData])

  // Auto-validate coupon when input changes (with debounce)
  useEffect(() => {
    if (!formData.coupon_code.trim()) {
      setCouponStatus((prev) => ({
        ...prev,
        isValid: false,
        error: null,
        discount: 0,
      }))
      return
    }

    const timeoutId = setTimeout(() => {
      if (formData.coupon_code.trim()) {
        handleCouponValidation(formData.coupon_code)
      }
    }, 1000) // 1 second debounce

    return () => clearTimeout(timeoutId)
  }, [formData.coupon_code, handleCouponValidation])

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(Number(amount || 0))

  const handleBack = () => navigate('/student/course')

  // Handle copy account number
  const handleCopyAccountNumber = async (accountNumber) => {
    try {
      await navigator.clipboard.writeText(accountNumber)
      toast.success('Nomor rekening berhasil disalin!', {
        position: 'top-right',
        autoClose: 2000,
      })
    } catch {
      toast.error('Gagal menyalin nomor rekening', {
        position: 'top-right',
        autoClose: 2000,
      })
    }
  }

  // ---------- File upload ----------
  const handleFileChange = (e) => {
    const f = e.target.files?.[0]
    if (!f) return
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(f.type)) {
      setProofError('File harus berupa JPG/PNG')
      setProofFile(null)
      setPreviewUrl(null)
      return
    }
    if (f.size > 8 * 1024 * 1024) {
      setProofError('File terlalu besar. Maksimal 8MB')
      setProofFile(null)
      setPreviewUrl(null)
      return
    }
    setProofError(null)
    setProofFile(f)
    setPreviewUrl(URL.createObjectURL(f))
  }

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  // Handle form input changes
  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }))
  }

  // Handle coupon toggle
  const toggleCoupon = () => {
    setShowCoupon(!showCoupon)
    if (!showCoupon) {
      setFormData((prev) => ({ ...prev, coupon_code: '' }))
      // Reset coupon status
      setCouponStatus({
        isValidating: false,
        isValid: false,
        error: null,
        discount: 0,
        finalAmount: courseData?.original_price || courseData?.price || 0,
      })
      // Reset payment details
      setPaymentDetails((prev) => ({
        ...prev,
        discount_amount: 0,
        final_amount: courseData?.original_price || courseData?.price || 0,
      }))
    }
  }

  // Fetch bank accounts berdasarkan course_id (untuk mentor)
  useEffect(() => {
    const fetchBankAccounts = async () => {
      if (!courseId) {
        return
      }

      setLoadingBankAccounts(true)
      try {
        const response = await getBankAccountByCourseId(courseId)
        // Handle response structure sesuai Postman
        const accounts = response?.data || []
        setBankAccounts(accounts)
        
        // Set default selected mentor bank account
        if (accounts.length > 0) {
          setSelectedBankAccounts(prev => ({
            ...prev,
            bank_account_mentor: accounts[0].id
          }))
        }
       } catch (error) {
         // Handle 404 error specifically
         if (error.response?.status === 404) {
           // Tetap gunakan default bank account jika tidak ada data
           const defaultAccounts = [
             {
               id: '019878f3-6067-7112-81fb-8283f87b0636',
               bank_name: 'Bank BCA',
               bank_code: 'BCA',
               account_number: '6969585530500',
               account_name: 'prakosoee',
               account_type: 'mentor',
             },
           ]
           setBankAccounts(defaultAccounts)
           setSelectedBankAccounts(prev => ({
             ...prev,
             bank_account_mentor: defaultAccounts[0].id
           }))
         } else {
           // For other errors, show empty state
           setBankAccounts([])
           setSelectedBankAccounts(prev => ({
             ...prev,
             bank_account_mentor: ''
           }))
         }
       } finally {
        setLoadingBankAccounts(false)
      }
    }

    fetchBankAccounts()
  }, [courseId])

  // Fetch participant bank accounts menggunakan API yang sudah ada
  useEffect(() => {
    const fetchParticipantBankAccounts = async () => {
      setLoadingParticipantBankAccounts(true)
      
      try {
        const response = await getAllBankAccounts()
        
        // Handle response structure sesuai Postman: { message, data: [...] }
        const accounts = response?.data || []
        
        if (accounts.length > 0) {
          // Get current user ID from localStorage - coba berbagai kemungkinan
          const currentUserId = localStorage.getItem('user_id') || 
                               localStorage.getItem('id') || 
                               localStorage.getItem('userId') ||
                               localStorage.getItem('userID')
          
          // Filter accounts to only show current user's accounts
          const userAccounts = accounts.filter(account => {
            return account.user_id === currentUserId
          })
          
          // Transform data untuk participant bank accounts
          const participantAccounts = userAccounts.map(account => ({
            id: account.id,
            bank_name: account.bank_name,
            bank_code: account.bank_code,
            account_number: account.account_number,
            account_name: account.account_name,
            account_type: 'participant',
            user_id: account.user_id
          }))
          
          setParticipantBankAccounts(participantAccounts)
          
          // Set default selected participant bank account
          if (participantAccounts.length > 0) {
            setSelectedBankAccounts(prev => ({
              ...prev,
              bank_account_participant: participantAccounts[0].id
            }))
          } else {
            // Jika tidak ada user ID atau tidak ada bank account yang cocok,
            // tampilkan semua bank accounts sementara untuk debugging
            if (!currentUserId) {
              const allParticipantAccounts = accounts.map(account => ({
                id: account.id,
                bank_name: account.bank_name,
                bank_code: account.bank_code,
                account_number: account.account_number,
                account_name: account.account_name,
                account_type: 'participant',
                user_id: account.user_id
              }))
              setParticipantBankAccounts(allParticipantAccounts)
              setSelectedBankAccounts(prev => ({
                ...prev,
                bank_account_participant: allParticipantAccounts[0]?.id || ''
              }))
            } else {
              setParticipantBankAccounts([])
              setSelectedBankAccounts(prev => ({
                ...prev,
                bank_account_participant: ''
              }))
            }
          }
        } else {
          setParticipantBankAccounts([])
          setSelectedBankAccounts(prev => ({
            ...prev,
            bank_account_participant: ''
          }))
        }
      } catch {
        // No bank accounts available due to error
        
        // Tidak ada fallback data dummy
        setParticipantBankAccounts([])
        setSelectedBankAccounts(prev => ({
          ...prev,
          bank_account_participant: ''
        }))
      } finally {
        setLoadingParticipantBankAccounts(false)
      }
    }

    fetchParticipantBankAccounts()
  }, [])

  // Fetch available banks untuk modal tambah bank account
  useEffect(() => {
    const fetchAvailableBanks = async () => {
      try {
        const response = await getAllBanks()
        
        const banks = response?.data || []
        setAvailableBanks(banks)
      } catch {
        // Fallback banks untuk dummy
        const fallbackBanks = [
          { id: '1', name: 'Bank BCA', code: 'BCA' },
          { id: '2', name: 'Bank Mandiri', code: 'MANDIRI' },
          { id: '3', name: 'Bank BRI', code: 'BRI' },
          { id: '4', name: 'Bank BNI', code: 'BNI' },
          { id: '5', name: 'Bank CIMB Niaga', code: 'CIMB' },
        ]
        setAvailableBanks(fallbackBanks)
      }
    }

    fetchAvailableBanks()
  }, [])


  // Handle bank account selection
  const handleBankAccountChange = (type, accountId) => {
    setSelectedBankAccounts(prev => ({
      ...prev,
      [type]: accountId
    }))
  }

  // Handle tambah bank account
  const handleAddBankAccount = () => {
    setShowAddBankForm(true)
  }

  // Handle close form tambah bank account
  const handleCloseAddBankForm = () => {
    setShowAddBankForm(false)
    setAddBankFormData({
      bank_id: '',
      account_number: '',
      account_name: '',
    })
    setAddBankFormErrors({})
  }

  // Handle input change untuk form tambah bank account
  const handleAddBankInputChange = (e) => {
    const { name, value } = e.target

    // Khusus untuk account_number, hanya terima angka
    if (name === 'account_number') {
      const numericValue = value.replace(/[^0-9]/g, '')
      setAddBankFormData((prev) => ({
        ...prev,
        [name]: numericValue,
      }))

      // Real-time validation untuk account_number
      if (numericValue.length > 0) {
        if (numericValue.length < 10) {
          setAddBankFormErrors((prev) => ({
            ...prev,
            [name]: 'Nomor rekening minimal 10 digit',
          }))
        } else if (numericValue.length > 16) {
          setAddBankFormErrors((prev) => ({
            ...prev,
            [name]: 'Nomor rekening maksimal 16 digit',
          }))
        } else {
          setAddBankFormErrors((prev) => ({
            ...prev,
            [name]: '',
          }))
        }
      } else {
        setAddBankFormErrors((prev) => ({
          ...prev,
          [name]: '',
        }))
      }
    } else {
      setAddBankFormData((prev) => ({
        ...prev,
        [name]: value,
      }))

      // Clear error when user starts typing
      if (addBankFormErrors[name]) {
        setAddBankFormErrors((prev) => ({
          ...prev,
          [name]: '',
        }))
      }
    }
  }

  // Validate form tambah bank account
  const validateAddBankForm = () => {
    const errors = {}

    if (!addBankFormData.bank_id) {
      errors.bank_id = 'Pilih bank terlebih dahulu'
    }

    if (!addBankFormData.account_number) {
      errors.account_number = 'Nomor rekening wajib diisi'
    } else if (addBankFormData.account_number.length < 10) {
      errors.account_number = 'Nomor rekening minimal 10 digit'
    } else if (addBankFormData.account_number.length > 16) {
      errors.account_number = 'Nomor rekening maksimal 16 digit'
    }

    if (!addBankFormData.account_name) {
      errors.account_name = 'Nama pemilik rekening wajib diisi'
    } else if (addBankFormData.account_name.length < 2) {
      errors.account_name = 'Nama pemilik rekening minimal 2 karakter'
    }

    setAddBankFormErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Handle submit form tambah bank account
  const handleSubmitAddBankForm = async (e) => {
    e.preventDefault()

    if (!validateAddBankForm()) return

    try {
      setIsAddingBank(true)
      
      // Call real API
      const response = await createBankAccount(addBankFormData)
      
      // Extract bank account data from response
      const bankAccountData = response?.data || response
      
      // Transform data untuk konsistensi
      const newBankAccount = {
        id: bankAccountData.id || bankAccountData.bank_account_id,
        bank_id: bankAccountData.bank_id || addBankFormData.bank_id,
        bank_name: availableBanks.find(bank => bank.id === addBankFormData.bank_id)?.name || bankAccountData.bank_name || 'Bank',
        bank_code: availableBanks.find(bank => bank.id === addBankFormData.bank_id)?.code || bankAccountData.bank_code || 'BANK',
        account_number: bankAccountData.account_number || addBankFormData.account_number,
        account_name: bankAccountData.account_name || addBankFormData.account_name,
        account_type: 'participant',
        user_id: bankAccountData.user_id || localStorage.getItem('user_id') || localStorage.getItem('id') || 'current_user',
        created_at: bankAccountData.created_at || new Date().toISOString(),
        updated_at: bankAccountData.updated_at || new Date().toISOString()
      }
      
      // Tambahkan bank account baru ke list participant bank accounts
      setParticipantBankAccounts(prev => {
        const updatedAccounts = [...prev, newBankAccount]
        return updatedAccounts
      })

      // Set bank account baru sebagai selected
      setSelectedBankAccounts(prev => ({
        ...prev,
        bank_account_participant: newBankAccount.id
      }))

      // Reset form dan close form
      setAddBankFormData({
        bank_id: '',
        account_number: '',
        account_name: '',
      })
      setAddBankFormErrors({})
      setShowAddBankForm(false)

      // Show success message
      toast.success('Bank account berhasil ditambahkan!', {
        position: 'top-right',
        autoClose: 3000,
      })
      
    } catch (error) {
      
      // Handle different error types
      let errorMessage = 'Gagal menambahkan bank account. Silakan coba lagi.'
      
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message
      } else if (error.response?.data?.error) {
        errorMessage = error.response.data.error
      } else if (error.message) {
        errorMessage = error.message
      }
      
      // Show error in modal instead of toast
      setErrorModalMessage(errorMessage)
      setShowErrorModal(true)
    } finally {
      setIsAddingBank(false)
    }
  }

  // Handle payment submission - HANYA di sini enrollment dibuat
  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!proofFile) {
      setErrorModalMessage('Silakan upload bukti pembayaran terlebih dahulu')
      setShowErrorModal(true)
      return
    }

    // Validasi rekening participant
    if (!selectedBankAccounts.bank_account_participant) {
      setErrorModalMessage('Rekening bank Anda belum dipilih. Silakan pilih atau tambahkan rekening bank terlebih dahulu')
      setShowErrorModal(true)
      return
    }

    // Validasi coupon sebelum submission
    if (formData.coupon_code.trim() && !couponStatus.isValid) {
      setErrorModalMessage('Silakan validasi kupon terlebih dahulu atau hapus kode kupon')
      setShowErrorModal(true)
      return
    }

    setLoading(true)
    try {
      // Test API endpoint terlebih dahulu

      // Test API connection (bisa di-skip jika ada masalah)
      try {
        const connectionTest = await testApiConnection()
        if (!connectionTest.success) {
          throw new Error(`Koneksi API gagal: ${connectionTest.error}`)
        }

        if (connectionTest.warning) {
          // Continuing with enrollment process
        } else {
          // API connection test successful
        }
      } catch {
        // API connection test failed, but continuing
      }

      // STEP 1: Buat enrollment baru dengan bukti pembayaran

      const enrollmentFormData = new FormData()
      enrollmentFormData.append('course_id', courseId)
      enrollmentFormData.append('proof_of_payment', proofFile) // Sesuai Postman: proof_of_payment (singular)
      if (formData.coupon_code && couponStatus.isValid) {
        enrollmentFormData.append('coupon_code', formData.coupon_code)
      }

      // Form data prepared

      const enrollmentRes = await createEnrollment(courseId, enrollmentFormData)

      // Check if user is already enrolled
      if (enrollmentRes?.alreadyEnrolled) {
        // User is already enrolled, show modal and redirect to course dashboard
        setShowAlreadyPaidModal(true)
        return
      }

      // Enrollment response received

      // Handle response structure sesuai Postman - coba berbagai kemungkinan
      let enrollmentId = null

      if (enrollmentRes?.data?.enrollment_id) {
        enrollmentId = enrollmentRes.data.enrollment_id
      } else if (enrollmentRes?.enrollment_id) {
        enrollmentId = enrollmentRes.enrollment_id
      } else if (enrollmentRes?.data?.id) {
        enrollmentId = enrollmentRes.data.id
      } else if (enrollmentRes?.id) {
        enrollmentId = enrollmentRes.id
      } else if (enrollmentRes?.enrollment?.id) {
        enrollmentId = enrollmentRes.enrollment.id
      } else {

        // Fallback: coba buat enrollment ID manual jika response tidak sesuai
        if (
          enrollmentRes?.message &&
          enrollmentRes.message.includes('success')
        ) {
          // Generate temporary ID untuk testing
          enrollmentId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        } else if (
          enrollmentRes?.message &&
          enrollmentRes.message.includes('berhasil')
        ) {
          // Generate temporary ID untuk testing
          enrollmentId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        } else if (
          enrollmentRes?.message &&
          enrollmentRes.message.includes('successfully')
        ) {
          // Generate temporary ID untuk testing
          enrollmentId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        } else {
          throw new Error(
            `Gagal mendapatkan enrollment ID. Response: ${JSON.stringify(enrollmentRes)}`,
          )
        }
      }

      if (!enrollmentId) {
        throw new Error('Gagal mendapatkan enrollment ID')
      }
      // STEP 2: Buat payment untuk enrollment (sesuai Postman image 5)
      const paymentRes = await createPayment(enrollmentId)

      // Payment response received

      // Handle response structure sesuai Postman - response.data berisi payment data
      let paymentId = null

      // Sesuai Postman: response berisi { message, data } dimana data adalah payment object
      // Payment ID kemungkinan ada di data.id atau data.payment_id
      if (paymentRes?.data?.id) {
        paymentId = paymentRes.data.id
      } else if (paymentRes?.data?.payment_id) {
        paymentId = paymentRes.data.payment_id
      } else if (paymentRes?.data?.enrollment_id) {
        // Fallback: gunakan enrollment_id sebagai reference payment
        paymentId = paymentRes.data.enrollment_id
      } else if (paymentRes?.id) {
        paymentId = paymentRes.id
      } else if (paymentRes?.payment_id) {
        paymentId = paymentRes.payment_id
      } else {

        // Fallback: coba buat payment ID manual jika response tidak sesuai
        if (paymentRes?.message && paymentRes.message.includes('success')) {
          // Generate temporary ID untuk testing
          paymentId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        } else if (
          paymentRes?.message &&
          paymentRes.message.includes('berhasil')
        ) {
          // Generate temporary ID untuk testing
          paymentId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        } else if (
          paymentRes?.message &&
          paymentRes.message.includes('successfully')
        ) {
          // Generate temporary ID untuk testing
          paymentId = `temp_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        } else {
          throw new Error(
            `Gagal mendapatkan payment ID. Response: ${JSON.stringify(paymentRes)}`,
          )
        }
      }

      if (!paymentId) {
        throw new Error('Gagal mendapatkan payment ID')
      }
      // STEP 3: Update payment dengan bukti pembayaran (sesuai Postman image 2-4)
      const updateFormData = new FormData()
      updateFormData.append('proof_of_payment', proofFile) // Sesuai Postman: proof_of_payment (singular)
      if (formData.coupon_code && couponStatus.isValid) {
        updateFormData.append('coupon_code', formData.coupon_code)
      }

      // Tambahkan bank account sesuai Postman
      const bankAccountData = {
        bank_account_mentor: selectedBankAccounts.bank_account_mentor || bankAccounts?.[0]?.id || '01991c25-33dc-7123-945e-98d6f9473d9b',
        bank_account_participant: selectedBankAccounts.bank_account_participant || '019926f8-78db-73da-8e4e-91c7b19b1826'
      }

      await updatePayment(paymentId, updateFormData, bankAccountData)

      setSuccess(true)
      toast.success('Pembayaran berhasil dikirim!')

      // Dispatch event untuk refresh course list di Course.jsx
      const paymentSuccessEvent = new CustomEvent('paymentSuccess', {
        detail: {
          courseId: courseId,
          enrollmentId: enrollmentId,
          paymentId: paymentId,
        },
      })
      window.dispatchEvent(paymentSuccessEvent)

      // Redirect setelah 3 detik
      setTimeout(() => {
        navigate('/student/course')
      }, 3000)
     } catch (error) {

       // Handle specific backend errors
       let errorMessage = 'Gagal mengirim pembayaran'
       
       if (error.response?.data?.message) {
         const backendMessage = error.response.data.message
         
         // Handle specific backend log errors
         if (backendMessage.includes('Writing to the log file failed')) {
           errorMessage = 'Server sedang mengalami masalah teknis. Silakan coba lagi dalam beberapa saat.'
         } else if (backendMessage.includes('log file')) {
           errorMessage = 'Terjadi kesalahan pada server. Silakan coba lagi.'
         } else {
           errorMessage = backendMessage
         }
       } else if (error.response?.data?.error) {
         errorMessage = error.response.data.error
       } else if (error.message) {
         errorMessage = error.message
       }

       // Show user-friendly error message in modal
       setErrorModalMessage(errorMessage)
       setShowErrorModal(true)
       
       // Error handled
     } finally {
      setLoading(false)
    }
  }

  // ---------- RENDER ----------
  if (!courseData) {
    return (
      <div className="flex min-h-screen bg-pink-50">
        <Sidebar />
        <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
          <DashboardHeader />
          <main className="flex-1 p-6">
            <div className="w-full text-center">
              <div className="bg-red-50 border border-red-200 rounded-md p-8">
                <div className="text-red-600 text-4xl mb-4">⚠️</div>
                <h2 className="text-xl font-semibold text-red-800 mb-2">
                  Course Tidak Ditemukan
                </h2>
                <p className="text-red-600 mb-4">
                  Data course tidak tersedia atau telah dihapus.
                </p>
                <button
                  onClick={handleBack}
                  className="bg-red-600 hover:bg-red-700 text-white font-semibold px-6 py-3 rounded-md"
                >
                  Kembali ke Course
                </button>
              </div>
            </div>
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-pink-50">
      <Sidebar />
      <div className={`flex-1 flex flex-col min-h-screen transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className="w-full">
            {/* Back */}
            <div className="mb-6">
              <div className="flex items-center gap-4 mb-6">
                <button
                  onClick={handleBack}
                  className="flex items-center gap-2 text-gray-600 hover:text-gray-800"
                >
                  <FiArrowLeft className="w-5 h-5" />
                  <span className="font-medium">Kembali ke Course</span>
                </button>
              </div>

              {/* Header */}
              <div className="bg-[#d4005a] rounded-md p-6 text-white shadow-lg">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-white/20 rounded-md flex items-center justify-center backdrop-blur-sm">
                    <FiCreditCard className="w-6 h-6" />
                  </div>
                  <div>
                    <h1 className="text-xl font-semibold mb-1">Pembayaran Course</h1>
                    <p className="text-white/80 text-sm">
                      Selesaikan pembayaran untuk mengakses course
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Left: Form */}
              <div className="lg:col-span-2 space-y-6">
                {/* Course Card */}
                <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-6 hover:shadow-md transition-shadow duration-200">
                  <div className="flex items-center gap-3 sm:gap-4">
                    <div className="w-10 h-10 sm:w-12 sm:h-12 bg-pink-50 rounded-md flex items-center justify-center flex-shrink-0">
                      <FiBook className="w-5 h-5 sm:w-6 sm:h-6 text-pink-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900 leading-tight">
                        {courseData.title}
                      </h3>
                    </div>
                  </div>
                </div>

                {/* Form Pembayaran */}
                <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-6">
                  <div className="mb-4 sm:mb-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">Form Pembayaran</h3>
                    <p className="text-sm text-gray-600">Lengkapi informasi pembayaran untuk melanjutkan</p>
                  </div>

                  {/* Warning when time is running low */}
                  {isTimeRunningLow && !isTimeExpired && (
                    <div className="mb-6 bg-orange-50 border border-orange-200 rounded-md p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                          <FiAlertCircle className="w-5 h-5 text-orange-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-orange-800 mb-1">
                            Waktu Pembayaran Hampir Habis!
                          </h4>
                          <p className="text-sm text-orange-700">
                            Sisa waktu: <span className="font-mono font-bold">{timeLeft}</span>. 
                            Silakan segera upload bukti pembayaran untuk menyelesaikan pendaftaran course.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Warning when time expires */}
                  {isTimeExpired && (
                    <div className="mb-6 bg-red-50 border border-red-200 rounded-md p-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-red-100 rounded-full flex items-center justify-center">
                          <FiAlertCircle className="w-5 h-5 text-red-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-red-800 mb-1">
                            Waktu Pembayaran Telah Habis!
                          </h4>
                          <p className="text-sm text-red-700">
                            Anda akan diarahkan kembali ke halaman course dalam beberapa detik.
                          </p>
                        </div>
                      </div>
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Kupon */}
                    <div className="bg-gray-50 rounded-md p-4">
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="text-sm font-semibold text-gray-800">Kode Kupon</h4>
                        <button
                          type="button"
                          onClick={toggleCoupon}
                          disabled={isTimeExpired}
                          className="text-xs text-pink-600 hover:text-pink-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors"
                        >
                          {showCoupon ? 'Sembunyikan' : 'Tambah Kupon'}
                        </button>
                      </div>
                      {showCoupon && (
                        <div className="space-y-3">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              name="coupon_code"
                              value={formData.coupon_code}
                              onChange={handleInputChange}
                              disabled={isTimeExpired}
                              placeholder="Masukkan kode kupon (contoh: DISKON25)"
                              className={`flex-1 px-4 sm:px-5 py-3 sm:py-4 border-2 rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 disabled:bg-gray-50 disabled:cursor-not-allowed text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white ${
                                couponStatus.isValid
                                  ? 'border-green-500 bg-green-50'
                                  : couponStatus.error
                                    ? 'border-red-500 bg-red-50'
                                    : 'border-gray-200'
                              }`}
                            />
                            <button
                              type="button"
                              onClick={() =>
                                handleCouponValidation(formData.coupon_code)
                              }
                              disabled={
                                couponStatus.isValidating ||
                                !formData.coupon_code.trim() ||
                                isTimeExpired
                              }
                              className="px-6 sm:px-8 py-3 sm:py-4 bg-pink-600 hover:bg-pink-700 disabled:bg-gray-400 text-white font-semibold rounded-md transition-all duration-200 disabled:cursor-not-allowed hover:shadow-lg disabled:hover:shadow-none text-sm sm:text-base"
                            >
                              {couponStatus.isValidating ? (
                                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                              ) : (
                                'Validasi'
                              )}
                            </button>
                          </div>

                          {/* Coupon Status Display */}
                          {couponStatus.isValidating && (
                            <div className="flex items-center gap-2 text-sm text-blue-600">
                              <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                              <span>Memvalidasi kupon...</span>
                            </div>
                          )}

                          {couponStatus.isValid && (
                            <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 border border-green-200 rounded-md p-3">
                              <FiCheckCircle className="w-4 h-4" />
                              <span>
                                Kupon valid! Diskon:{' '}
                                {formatCurrency(couponStatus.discount)}
                              </span>
                            </div>
                          )}

                          {couponStatus.error && (
                            <div className="flex items-center gap-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded-md p-3">
                              <FiX className="w-4 h-4" />
                              <span>{couponStatus.error}</span>
                            </div>
                          )}

                          <p className="text-xs text-gray-500">
                            Kupon akan memberikan diskon pada pembayaran Anda
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Bank Account Selection */}
                    <div className="bg-white rounded-md border border-gray-200 p-6">
                      <h4 className="text-lg font-semibold text-gray-800 mb-6">Informasi Rekening</h4>
                      <div className="space-y-6">
                      {/* Mentor Bank Account */}
                          <div className="space-y-2 sm:space-y-3">
                            <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Rekening Mentor
                        </label>
                        {loadingBankAccounts ? (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                            <span>Memuat rekening mentor...</span>
                          </div>
                        ) : (
                          <select
                            value={selectedBankAccounts.bank_account_mentor}
                            onChange={(e) => handleBankAccountChange('bank_account_mentor', e.target.value)}
                            disabled={isTimeExpired}
                            className="w-full px-4 sm:px-5 py-3 sm:py-4 pr-10 border-2 rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white appearance-none disabled:bg-gray-50 disabled:cursor-not-allowed border-gray-200"
                          >
                            {bankAccounts.map((account) => (
                              <option key={account.id} value={account.id}>
                                {account.bank_name} - {account.account_name} ({account.account_number})
                              </option>
                            ))}
                          </select>
                        )}
                      </div>

                      {/* Participant Bank Account */}
                          <div className="space-y-2 sm:space-y-3">
                            <div className="flex items-center justify-between">
                              <label className="block text-sm sm:text-base font-medium text-gray-700">
                          Rekening Anda
                        </label>
                              <button
                                type="button"
                                onClick={handleAddBankAccount}
                                disabled={isTimeExpired}
                                className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm text-pink-600 hover:text-pink-700 font-medium disabled:text-gray-400 disabled:cursor-not-allowed transition-colors px-2 sm:px-3 py-1 rounded-md hover:bg-pink-50"
                              >
                                <FiPlus className="w-3 h-3 sm:w-4 sm:h-4" />
                                <span>Tambah Rekening</span>
                              </button>
                            </div>
                        {loadingParticipantBankAccounts ? (
                          <div className="flex items-center gap-2 text-sm text-gray-500">
                            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin"></div>
                            <span>Memuat rekening Anda...</span>
                          </div>
                        ) : participantBankAccounts.length > 0 ? (
                          <select
                            value={selectedBankAccounts.bank_account_participant}
                            onChange={(e) => handleBankAccountChange('bank_account_participant', e.target.value)}
                            disabled={isTimeExpired}
                              className="w-full px-4 sm:px-5 py-3 sm:py-4 pr-10 border-2 rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm sm:text-base bg-gray-50 hover:bg-white focus:bg-white appearance-none disabled:bg-gray-50 disabled:cursor-not-allowed border-gray-200"
                          >
                            {participantBankAccounts.map((account) => (
                              <option key={account.id} value={account.id}>
                                {account.bank_name} - {account.account_name} ({account.account_number})
                              </option>
                            ))}
                          </select>
                        ) : (
                          <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-md bg-gray-50">
                            <div className="flex items-center justify-center gap-3 text-gray-500">
                              <FiAlertCircle className="w-5 h-5" />
                              <div className="text-center">
                                <p className="text-sm font-medium">Belum ada rekening terdaftar</p>
                                <p className="text-xs mt-1">Silakan tambahkan rekening bank terlebih dahulu</p>
                              </div>
                            </div>
                          </div>
                        )}
                        
                         {/* Form Tambah Bank Account */}
                         {showAddBankForm && (
                           <div className="mt-4 p-4 bg-gray-50 rounded-md border border-gray-200">
                             <div className="flex items-center justify-between mb-4">
                               <h5 className="text-sm font-semibold text-gray-800">Tambah Rekening Baru</h5>
                               <button
                                 type="button"
                                 onClick={handleCloseAddBankForm}
                                 className="text-gray-400 hover:text-gray-600 transition-colors"
                               >
                                 <FiX className="w-4 h-4" />
                               </button>
                       </div>
                             
                             <div onSubmit={handleSubmitAddBankForm} className="space-y-3">
                              {/* Bank Selection */}
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Pilih Bank <span className="text-red-500">*</span>
                                </label>
                                <select
                                  name="bank_id"
                                  value={addBankFormData.bank_id}
                                  onChange={handleAddBankInputChange}
                                  className={`w-full px-3 py-2 pr-8 border-2 rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm bg-white hover:bg-gray-50 focus:bg-white appearance-none ${
                                    addBankFormErrors.bank_id ? 'border-red-300' : 'border-gray-200'
                                  }`}
                                >
                                  <option value="">Pilih bank...</option>
                                  {availableBanks.map((bank) => (
                                    <option key={bank.id} value={bank.id}>
                                      {bank.name}
                                    </option>
                                  ))}
                                </select>
                                {addBankFormErrors.bank_id && (
                                  <p className="mt-1 text-xs text-red-600">
                                    {addBankFormErrors.bank_id}
                                  </p>
                                )}
                    </div>

                              {/* Account Number */}
                    <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Nomor Rekening <span className="text-red-500">*</span>
                      </label>
                                <input
                                  type="text"
                                  name="account_number"
                                  value={addBankFormData.account_number}
                                  onChange={handleAddBankInputChange}
                                  placeholder="Masukkan nomor rekening (hanya angka)"
                                  inputMode="numeric"
                                  pattern="[0-9]*"
                                  maxLength={16}
                                  className={`w-full px-3 py-2 border-2 rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm bg-white hover:bg-gray-50 focus:bg-white ${
                                    addBankFormErrors.account_number
                                      ? 'border-red-300'
                                      : addBankFormData.account_number.length >= 10 &&
                                          addBankFormData.account_number.length <= 16
                                        ? 'border-green-300'
                                        : 'border-gray-200'
                                  }`}
                                />
                                {addBankFormErrors.account_number ? (
                                  <p className="mt-1 text-xs text-red-600">
                                    {addBankFormErrors.account_number}
                                  </p>
                                ) : (
                                  <p className="mt-1 text-xs text-gray-500">
                                    Panjang nomor rekening: {addBankFormData.account_number.length}/16
                                  </p>
                                )}
                              </div>

                              {/* Account Name */}
                              <div>
                                <label className="block text-xs font-medium text-gray-700 mb-1">
                                  Nama Pemilik Rekening <span className="text-red-500">*</span>
                                </label>
                                <input
                                  type="text"
                                  name="account_name"
                                  value={addBankFormData.account_name}
                                  onChange={handleAddBankInputChange}
                                  placeholder="Masukkan nama pemilik rekening"
                                  maxLength={50}
                                  className={`w-full px-3 py-2 border-2 rounded-md focus:ring-4 focus:ring-pink-100 focus:border-pink-500 transition-all duration-200 text-sm bg-white hover:bg-gray-50 focus:bg-white ${
                                    addBankFormErrors.account_name ? 'border-red-300' : 'border-gray-200'
                                  }`}
                                />
                                {addBankFormErrors.account_name && (
                                  <p className="mt-1 text-xs text-red-600">
                                    {addBankFormErrors.account_name}
                                  </p>
                                )}
                              </div>

                               {/* Action Buttons */}
                               <div className="flex gap-2 pt-2">
                                 <button
                                   type="button"
                                   onClick={handleCloseAddBankForm}
                                   className="flex-1 px-3 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md font-medium transition-colors text-sm"
                                 >
                                   Batal
                                 </button>
                                 <button
                                   type="button"
                                   onClick={handleSubmitAddBankForm}
                                   disabled={isAddingBank}
                                   className={`flex-1 px-3 py-2 rounded-md font-medium transition-colors text-sm ${
                                     isAddingBank
                                       ? 'bg-gray-400 cursor-not-allowed text-white'
                                       : 'bg-pink-600 hover:bg-pink-700 text-white'
                                   }`}
                                 >
                                   {isAddingBank ? (
                                     <div className="flex items-center justify-center gap-2">
                                       <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                       <span>Menambahkan...</span>
                                     </div>
                                   ) : (
                                     'Tambah Rekening'
                                   )}
                                 </button>
                               </div>
                             </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                    {/* Upload bukti */}
                    <div className="bg-white rounded-md border border-gray-200 p-6">
                      <h4 className="text-lg font-semibold text-gray-800 mb-4">Bukti Pembayaran</h4>
                      <div className="border-2 border-dashed border-gray-300 rounded-md p-8 text-center hover:border-pink-400 hover:bg-pink-50 transition-all duration-200">
                        <input
                          type="file"
                          accept="image/jpeg,image/png,image/jpg"
                          onChange={handleFileChange}
                          disabled={isTimeExpired}
                          className="hidden"
                          id="proof-upload"
                        />
                        <label
                          htmlFor="proof-upload"
                          className={`cursor-pointer ${isTimeExpired ? 'cursor-not-allowed opacity-50' : ''}`}
                        >
                          {proofFile ? (
                            <div className="space-y-3">
                              <div className="relative inline-block">
                                <img
                                  src={previewUrl}
                                  alt="Preview bukti pembayaran"
                                  className="max-w-full h-48 object-cover rounded-md border border-gray-200"
                                />
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault()
                                    e.stopPropagation()
                                    setProofFile(null)
                                    setProofError(null)
                                    setPreviewUrl(null)
                                  }}
                                  className="absolute -top-2 -right-2 bg-red-500 hover:bg-red-700 text-white rounded-full p-1"
                                  title="Hapus foto"
                                >
                                  <FiX className="w-4 h-4" />
                                </button>
                              </div>
                              <div>
                                <p className="text-sm text-gray-600 font-medium">
                                  {proofFile.name}
                                </p>
                                <p className="text-xs text-gray-500">
                                  Klik untuk ganti foto
                                </p>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <FiUpload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-sm text-gray-600">
                                Klik untuk upload atau drag and drop
                              </p>
                              <p className="text-xs text-gray-500 mt-1">
                                JPG, PNG maksimal 8MB
                              </p>
                            </div>
                          )}
                        </label>
                      </div>

                      {proofError && (
                        <div className="mt-2 bg-red-50 border border-red-200 rounded-md p-3">
                          <div className="flex items-center gap-2">
                            <FiAlertCircle className="w-4 h-4 text-red-600" />
                            <p className="text-red-600 text-sm">{proofError}</p>
                          </div>
                        </div>
                      )}

                      {proofFile && (
                        <div className="mt-3 bg-green-50 border border-green-200 rounded-md p-3">
                          <div className="flex items-center gap-2">
                            <FiCheckCircle className="w-4 h-4 text-green-600" />
                            <p className="text-green-600 text-sm">
                              File berhasil dipilih: {proofFile.name}
                            </p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Submit */}
                    <div className="bg-white rounded-md border border-gray-200 p-6">
                    <button
                      type="submit"
                      disabled={loading || isTimeExpired}
                        className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-4 px-8 rounded-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3 shadow-lg hover:shadow-xl disabled:hover:shadow-lg"
                    >
                      {loading ? (
                        <>
                          <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                          <span>Memproses Pembayaran...</span>
                        </>
                      ) : (
                        <>
                          <FiCheckCircle className="w-5 h-5" />
                          <span>Kirim Pembayaran</span>
                        </>
                      )}
                    </button>
                    </div>
                  </form>
                </div>
              </div>

              {/* Right: Ringkasan Pembayaran */}
              <div className="lg:col-span-1 space-y-6">
                 {/* Informasi Rekening Mentor */}
                 <div className="bg-white rounded-md border border-gray-200 p-6">
                   <h3 className="text-lg font-semibold text-gray-900 mb-6">
                     Rekening Mentor
                  </h3>

                   <div className="space-y-4">
                    {loadingBankAccounts ? (
                      <div className="flex items-center justify-center py-4">
                        <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                        <span className="ml-2 text-sm text-gray-600">
                          Memuat data rekening...
                        </span>
                      </div>
                    ) : bankAccounts.length > 0 ? (
                      (() => {
                        const selectedMentorAccount = bankAccounts.find(acc => acc.id === selectedBankAccounts.bank_account_mentor) || bankAccounts[0]
                        return (
                          <div key={selectedMentorAccount.id} className="space-y-3">
                             <div className="flex items-center gap-3">
                               <FaUniversity className="w-6 h-6 text-blue-600" />
                              <div>
                                <p className="font-semibold text-gray-900">
                                  {selectedMentorAccount.bank_name}
                                </p>
                                <p className="text-sm text-gray-500">
                                  Kode: {selectedMentorAccount.bank_code}
                                </p>
                              </div>
                            </div>
                            <div className="bg-gray-50 rounded-md p-4 space-y-2">
                               <div className="flex items-center justify-between">
                                 <span className="text-sm text-gray-600">
                                   No. Rekening:
                                 </span>
                                 <div className="flex items-center gap-2">
                                   <button
                                     onClick={() => handleCopyAccountNumber(selectedMentorAccount.account_number)}
                                     className="p-1 hover:bg-gray-100 rounded transition-colors"
                                     title="Salin nomor rekening"
                                   >
                                     <FiCopy className="w-4 h-4 text-gray-500 hover:text-gray-700" />
                                   </button>
                                   <span className="font-mono font-semibold text-gray-900">
                                     {selectedMentorAccount.account_number}
                                   </span>
                                 </div>
                               </div>
                              <div className="flex items-center justify-between">
                                <span className="text-sm text-gray-600">
                                  Atas Nama:
                                </span>
                                <span className="font-semibold text-gray-900">
                                  {selectedMentorAccount.account_name}
                                </span>
                              </div>
                            </div>
                          </div>
                        )
                      })()
                    ) : (
                      <div className="text-center py-4 text-gray-500">
                        <div className="flex flex-col items-center gap-2">
                          <FiAlertCircle className="w-8 h-8 text-yellow-500" />
                          <p className="font-medium">
                            Data rekening belum tersedia
                          </p>
                          <p className="text-sm">
                            Sistem akan memuat ulang rekening setelah pembuatan
                            pembayaran.
                          </p>
                        </div>
                      </div>
                    )}

                    <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                      <div className="flex items-center gap-2">
                        <FiAlertCircle className="w-4 h-4 text-yellow-600" />
                        <p className="text-sm text-yellow-800">
                          Pastikan transfer sesuai dengan jumlah yang tertera
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Ringkasan Pembayaran */}
                 <div className="bg-white rounded-md border border-gray-200 p-6">
                   <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Ringkasan Pembayaran
                  </h3>

                   <div className="space-y-4">
                     <div className="flex justify-between items-center py-3 border-b border-gray-200">
                       <span className="text-gray-600">Harga Course</span>
                      <span className="font-semibold text-gray-900">
                         {formatCurrency(courseData?.price || 0)}
                      </span>
                    </div>

                     {couponStatus.isValid && (
                       <div className="flex justify-between items-center py-3 border-b border-gray-200">
                         <span className="text-green-600">Diskon Kupon</span>
                          <span className="font-semibold text-green-600">
                            -{formatCurrency(couponStatus.discount)}
                          </span>
                        </div>
                     )}
                     
                     <div className="flex justify-between items-center py-3 bg-pink-50 rounded-md px-4">
                       <span className="text-lg font-semibold text-gray-900">Total Bayar</span>
                       <span className="text-xl font-bold text-pink-600">
                         {formatCurrency(paymentDetails.final_amount || courseData?.price || 0)}
                          </span>
                        </div>
                          </div>
                        </div>

                {/* Status Pembayaran */}
                <div className="bg-white rounded-md border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-6">
                    Status Pembayaran
                  </h3>

                  <div className="space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                      <span className="text-gray-800 font-medium">Menunggu Pembayaran</span>
                  </div>

                    <div className="bg-gray-50 rounded-md p-4 space-y-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiCalendar className="w-4 h-4" />
                      <span>Tanggal: {paymentDetails.payment_date}</span>
                    </div>
                      <div className="flex items-center gap-2 text-sm text-gray-600">
                      <FiAlertCircle className="w-4 h-4" />
                      <span className={`font-mono ${
                        isTimeExpired 
                          ? 'text-red-600 font-bold' 
                          : isTimeRunningLow 
                            ? 'text-orange-600 font-bold animate-pulse' 
                            : ''
                      }`}>
                        Batas waktu: {timeLeft}
                      </span>
                    </div>
                        </div>

                    <div className="space-y-2 text-sm text-gray-600">
                      <p>• Upload bukti pembayaran untuk verifikasi</p>
                      <p>• Admin akan memverifikasi dalam 1x24 jam</p>
                      <p>• Status akan berubah menjadi "Dibayar" setelah verifikasi</p>
                      </div>
                  </div>
                </div>

                 {/* Jaminan Uang Kembali */}
                 <div className="bg-white rounded-md border border-gray-200 p-6">
                   <h3 className="text-lg font-semibold text-gray-900 mb-6">
                     Jaminan Uang Kembali
                  </h3>

                   <div className="space-y-4">
                    <div className="flex items-center gap-3">
                       <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                         <FiCheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                       <span className="text-gray-800 font-semibold">100% Jaminan Uang Kembali</span>
                        </div>

                       <div className="bg-green-50 rounded-md p-4">
                        <div className="flex items-center gap-2 text-sm text-green-700">
                          <FiCheckCircle className="w-4 h-4" />
                           <span className="font-medium">Garansi 30 hari uang kembali</span>
                        </div>
                      </div>

                     <div className="space-y-2 text-sm text-gray-600">
                       <p>• Proses refund maksimal 3-5 hari kerja</p>
                       <p>• Uang kembali 100% tanpa potongan</p>
                       <p>• Syarat dan ketentuan berlaku</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Success Modal */}
            {success && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md mx-auto text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiCheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Pembayaran Berhasil!
                  </h2>
                  <p className="text-gray-600 mb-6">
                    Bukti pembayaran Anda telah dikirim. Admin akan
                    memverifikasi dalam 1x24 jam.
                  </p>
                  <div className="bg-green-50 border border-green-200 rounded-md p-3 mb-6">
                    <p className="text-sm text-green-800">
                      Anda akan diarahkan ke halaman course dalam beberapa
                      detik...
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Error Modal */}
            {showErrorModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md mx-auto text-center">
                  <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiX className="w-8 h-8 text-red-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    {errorModalMessage.includes('sudah digunakan') ? 'Gagal Menambahkan Rekening' : 
                     errorModalMessage.includes('belum dipilih') ? 'Rekening Belum Dipilih' : 
                     'Terjadi Kesalahan'}
                  </h2>
                  <p className="text-gray-600 mb-6">
                    {errorModalMessage}
                  </p>
                  <div className="bg-red-50 border border-red-200 rounded-md p-3 mb-6">
                    <p className="text-sm text-red-800">
                      {errorModalMessage.includes('sudah digunakan') 
                        ? 'Silakan gunakan nomor rekening yang berbeda atau periksa kembali data yang dimasukkan.'
                        : errorModalMessage.includes('belum dipilih')
                        ? 'Silakan pilih rekening yang sudah ada atau tambahkan rekening baru terlebih dahulu.'
                        : 'Silakan periksa kembali data yang dimasukkan dan coba lagi.'
                      }
                    </p>
                  </div>
                  <button
                    onClick={() => setShowErrorModal(false)}
                    className="w-full bg-red-600 hover:bg-red-700 text-white font-semibold py-3 px-6 rounded-md transition-colors duration-200"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}

            {/* Already Paid Modal */}
            {showAlreadyPaidModal && (
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white rounded-lg shadow-2xl p-8 w-full max-w-md mx-auto text-center">
                  <div className="w-16 h-16 bg-pink-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <FiCheckCircle className="w-8 h-8 text-pink-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4">
                    Pembayaran Sudah Dilakukan
                  </h2>
                  <p className="text-gray-600 mb-6">
                    Anda sudah pernah melakukan pembayaran untuk course ini. Silakan cek status pendaftaran Anda di halaman kursus.
                  </p>
                  <div className="bg-pink-50 border border-pink-200 rounded-md p-3 mb-6">
                    <p className="text-sm text-pink-800">
                      Anda akan diarahkan ke halaman kursus untuk melihat status pendaftaran Anda.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setShowAlreadyPaidModal(false)
                      navigate('/student/course')
                    }}
                    className="w-full bg-pink-600 hover:bg-pink-700 text-white font-semibold py-3 px-6 rounded-md transition-colors duration-200"
                  >
                    Lihat Kursus Saya
                  </button>
                </div>
              </div>
            )}

            {/* Add Bank Account Modal */}
          </div>
        </main>
      </div>
    </div>
  )
}

export default Payment

