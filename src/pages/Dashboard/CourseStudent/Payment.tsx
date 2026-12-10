import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  FiAlertCircle,
  FiArrowLeft,
  FiCheckCircle,
  FiClock,
  FiCopy,
  FiCreditCard,
  FiPlus,
  FiUpload,
  FiX,
} from 'react-icons/fi'
import { FaUniversity } from 'react-icons/fa'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import { createBankAccount, getAllBankAccounts, getAllBanks } from '../../../utils/api/Bank'
import { getCourseById } from '../../../utils/api/courses/courseApi'
import {
  applyCoupon,
  createEnrollment,
  createPayment,
  getAllEnrollments,
  getBankAccountByCourseId,
  updatePayment,
} from '../../../utils/api/courses/enrollmentApi'
import { formatRupiah } from '../../../utils/formatters'

interface CourseInfo {
  id: string | number
  title?: string
  price?: number
  original_price?: number
  discount?: number
  mentor_name?: string
  instructor?: string
  [key: string]: unknown
}

interface BankAccount {
  id: string
  bank_name: string
  bank_code?: string
  account_number: string
  account_name: string
  user_id?: string | number
}

interface BankOption {
  id: string | number
  name: string
  code?: string
}

function computePricing(course: CourseInfo | null | undefined, couponDiscount = 0) {
  const originalPrice = Number(course?.original_price || course?.price || 0)
  const courseDiscountPct = Number(course?.discount || 0)
  const courseDiscountAmount = (originalPrice * courseDiscountPct) / 100
  const afterCourseDiscount = Math.max(0, originalPrice - courseDiscountAmount)
  const finalAmount = Math.max(0, afterCourseDiscount - couponDiscount)
  return {
    originalPrice,
    courseDiscountPct,
    courseDiscountAmount,
    afterCourseDiscount,
    finalAmount,
  }
}

function getCurrentUserId(): string | null {
  try {
    const rawUser = localStorage.getItem('user') || sessionStorage.getItem('user')
    if (rawUser) {
      const parsed = JSON.parse(rawUser)
      if (parsed?.id) return String(parsed.id)
    }
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (token && token.includes('.')) {
      const payload = JSON.parse(atob(token.split('.')[1]))
      return payload?.sub || payload?.user_id || payload?.id || null
    }
  } catch {
    return null
  }
  return null
}

function extractId(res: unknown, keys: string[]): string | null {
  if (!res || typeof res !== 'object') return null
  const r = res as Record<string, unknown>
  const data = (r.data && typeof r.data === 'object' ? r.data : null) as Record<string, unknown> | null
  const enrollment = (r.enrollment && typeof r.enrollment === 'object' ? r.enrollment : null) as Record<string, unknown> | null

  for (const key of keys) {
    if (data?.[key]) return String(data[key])
    if (r[key]) return String(r[key])
    if (enrollment?.[key]) return String(enrollment[key])
  }
  return null
}

const Payment: React.FC = () => {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const stateCourse = (location.state as { course?: CourseInfo } | null)?.course || null

  const [courseData, setCourseData] = useState<CourseInfo | null>(stateCourse)
  // Kupon yang sudah diterapkan di halaman detail kursus (state navigasi atau ?coupon= setelah login)
  const initialCoupon = (
    (location.state as { couponCode?: string } | null)?.couponCode ||
    new URLSearchParams(location.search).get('coupon') ||
    ''
  )
    .trim()
    .toUpperCase()
  const [couponCode, setCouponCode] = useState(initialCoupon)
  const [showCoupon, setShowCoupon] = useState(Boolean(initialCoupon))
  const [couponStatus, setCouponStatus] = useState<{
    isValidating: boolean
    isValid: boolean
    error: string | null
    discount: number
  }>({
    isValidating: false,
    isValid: false,
    error: null,
    discount: 0,
  })

  const [proofFile, setProofFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [proofError, setProofError] = useState<string | null>(null)

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [loadingBankAccounts, setLoadingBankAccounts] = useState(false)
  const [participantBankAccounts, setParticipantBankAccounts] = useState<BankAccount[]>([])
  const [loadingParticipantBanks, setLoadingParticipantBanks] = useState(false)
  const [selectedMentorBank, setSelectedMentorBank] = useState('')
  const [selectedParticipantBank, setSelectedParticipantBank] = useState('')

  const [availableBanks, setAvailableBanks] = useState<BankOption[]>([])
  const [showAddBankForm, setShowAddBankForm] = useState(false)
  const [addBankForm, setAddBankForm] = useState({
    bank_id: '',
    account_number: '',
    account_name: '',
  })
  const [addBankErrors, setAddBankErrors] = useState<Record<string, string>>({})
  const [isAddingBank, setIsAddingBank] = useState(false)

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorModalMessage, setErrorModalMessage] = useState('')
  const [showAlreadyPaidModal, setShowAlreadyPaidModal] = useState(false)

  const [secondsLeft, setSecondsLeft] = useState(24 * 3600)

  const pricing = useMemo(
    () => computePricing(courseData, couponStatus.isValid ? couponStatus.discount : 0),
    [courseData, couponStatus.isValid, couponStatus.discount],
  )

  useEffect(() => {
    const timer = setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0))
    }, 1000)
    return () => clearInterval(timer)
  }, [])

  const timeFormatted = useMemo(() => {
    const h = Math.floor(secondsLeft / 3600)
    const m = Math.floor((secondsLeft % 3600) / 60)
    const s = secondsLeft % 60
    return [h, m, s].map((v) => String(v).padStart(2, '0')).join(':')
  }, [secondsLeft])

  useEffect(() => {
    const loadCourse = async () => {
      const urlCourseParam = new URLSearchParams(location.search).get('courseData')
      if (urlCourseParam) {
        try {
          setCourseData(JSON.parse(decodeURIComponent(urlCourseParam)))
          return
        } catch {
          // fallback to API
        }
      }
      if (courseData || !courseId) return
      try {
        const res = await getCourseById(courseId)
        setCourseData(res?.data || res || null)
      } catch {
        setCourseData(null)
      }
    }
    loadCourse()
  }, [courseData, courseId, location.search])

  useEffect(() => {
    const checkExisting = async () => {
      if (!courseId) return
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) return
      try {
        const enrollments = await getAllEnrollments()
        const list = Array.isArray(enrollments) ? enrollments : []
        const existing = list.find(
          (e: Record<string, unknown>) =>
            String(e.course_id) === String(courseId) &&
            (e.status === 'pending' || e.status === 'approved'),
        )
        if (existing) setShowAlreadyPaidModal(true)
      } catch {
        // ignore
      }
    }
    checkExisting()
  }, [courseId])

  useEffect(() => {
    const fetchMentorBanks = async () => {
      if (!courseId) return
      setLoadingBankAccounts(true)
      try {
        const res = await getBankAccountByCourseId(courseId)
        const list: BankAccount[] = Array.isArray(res?.data) ? res.data : []
        setBankAccounts(list)
        if (list.length > 0) setSelectedMentorBank(list[0].id)
      } catch {
        setBankAccounts([])
      } finally {
        setLoadingBankAccounts(false)
      }
    }
    fetchMentorBanks()
  }, [courseId])

  useEffect(() => {
    const fetchParticipantBanks = async () => {
      setLoadingParticipantBanks(true)
      try {
        const res = await getAllBankAccounts()
        const accounts: BankAccount[] = Array.isArray(res?.data) ? res.data : []
        const userId = getCurrentUserId()
        const filtered = userId
          ? accounts.filter((a) => String(a.user_id) === userId)
          : accounts
        setParticipantBankAccounts(filtered)
        if (filtered.length > 0) setSelectedParticipantBank(filtered[0].id)
      } catch {
        setParticipantBankAccounts([])
      } finally {
        setLoadingParticipantBanks(false)
      }
    }
    fetchParticipantBanks()
  }, [])

  useEffect(() => {
    const fetchBanks = async () => {
      try {
        const res = await getAllBanks()
        setAvailableBanks(Array.isArray(res?.data) ? res.data : [])
      } catch {
        setAvailableBanks([
          { id: '1', name: 'Bank BCA', code: 'BCA' },
          { id: '2', name: 'Bank Mandiri', code: 'MANDIRI' },
          { id: '3', name: 'Bank BRI', code: 'BRI' },
          { id: '4', name: 'Bank BNI', code: 'BNI' },
        ])
      }
    }
    fetchBanks()
  }, [])

  const validateCoupon = useCallback(
    async (code: string) => {
      if (!code.trim() || !courseId) return
      setCouponStatus((prev) => ({ ...prev, isValidating: true, error: null }))
      try {
        const result = await applyCoupon(code, courseId, courseData?.price || 0)
        if (result?.success) {
          setCouponStatus({
            isValidating: false,
            isValid: true,
            error: null,
            discount: Number(result.discount_amount) || 0,
          })
          toast.success('Kupon berhasil diterapkan!')
        } else {
          setCouponStatus({
            isValidating: false,
            isValid: false,
            error: ('error' in result && result.error) || 'Kupon tidak valid',
            discount: 0,
          })
          toast.error(('error' in result && result.error) || 'Kupon tidak valid')
        }
      } catch {
        setCouponStatus({
          isValidating: false,
          isValid: false,
          error: 'Gagal memvalidasi kupon',
          discount: 0,
        })
      }
    },
    [courseData?.price, courseId],
  )

  useEffect(() => {
    if (!couponCode.trim()) {
      setCouponStatus({ isValidating: false, isValid: false, error: null, discount: 0 })
      return
    }
    const timer = setTimeout(() => validateCoupon(couponCode), 800)
    return () => clearTimeout(timer)
  }, [couponCode, validateCoupon])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!['image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
      setProofError('File harus berupa JPG atau PNG')
      setProofFile(null)
      setPreviewUrl(null)
      return
    }
    if (file.size > 8 * 1024 * 1024) {
      setProofError('Ukuran file maksimal 8MB')
      setProofFile(null)
      setPreviewUrl(null)
      return
    }
    setProofError(null)
    setProofFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleCopy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success('Nomor rekening disalin!')
    } catch {
      toast.error('Gagal menyalin nomor rekening')
    }
  }

  const handleAddBankSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const errs: Record<string, string> = {}
    if (!addBankForm.bank_id) errs.bank_id = 'Pilih bank terlebih dahulu'
    if (addBankForm.account_number.length < 10)
      errs.account_number = 'Nomor rekening minimal 10 digit'
    if (!addBankForm.account_name.trim())
      errs.account_name = 'Nama pemilik rekening wajib diisi'
    if (Object.keys(errs).length > 0) {
      setAddBankErrors(errs)
      return
    }

    setIsAddingBank(true)
    try {
      const created = await createBankAccount({
        bank_id: addBankForm.bank_id,
        account_number: addBankForm.account_number,
        account_name: addBankForm.account_name.trim(),
      })
      const newAccount: BankAccount = created?.data || created
      setParticipantBankAccounts((prev) => [...prev, newAccount])
      setSelectedParticipantBank(newAccount.id)
      setAddBankForm({ bank_id: '', account_number: '', account_name: '' })
      setAddBankErrors({})
      setShowAddBankForm(false)
      toast.success('Rekening bank berhasil ditambahkan!')
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response
          ?.data?.message || 'Gagal menambahkan rekening bank'
      setErrorModalMessage(message)
    } finally {
      setIsAddingBank(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseId) return
    if (!proofFile) {
      setErrorModalMessage('Silakan unggah bukti pembayaran terlebih dahulu.')
      return
    }
    if (!selectedParticipantBank) {
      setErrorModalMessage('Pilih atau tambahkan rekening bank Anda terlebih dahulu.')
      return
    }
    if (couponCode.trim() && !couponStatus.isValid) {
      setErrorModalMessage('Pastikan kode kupon valid atau kosongkan kolom kupon.')
      return
    }

    setLoading(true)
    try {
      const enrollmentFormData = new FormData()
      enrollmentFormData.append('course_id', String(courseId))
      enrollmentFormData.append('proof_of_payment', proofFile)
      if (couponCode && couponStatus.isValid) {
        enrollmentFormData.append('coupon_code', couponCode)
      }

      const enrollmentRes = await createEnrollment(courseId, enrollmentFormData)
      if (enrollmentRes?.alreadyEnrolled) {
        setShowAlreadyPaidModal(true)
        return
      }

      const enrollmentId = extractId(enrollmentRes, ['enrollment_id', 'id'])
      if (!enrollmentId) {
        throw new Error('Gagal mendapatkan ID pendaftaran')
      }

      const paymentRes = await createPayment(enrollmentId)
      const paymentId = extractId(paymentRes, ['payment_id', 'id', 'enrollment_id'])
      if (!paymentId) {
        throw new Error('Gagal mendapatkan ID pembayaran')
      }

      const updateFormData = new FormData()
      updateFormData.append('proof_of_payment', proofFile)
      if (couponCode && couponStatus.isValid) {
        updateFormData.append('coupon_code', couponCode)
      }

      await updatePayment(paymentId, updateFormData, {
        bank_account_mentor: selectedMentorBank || bankAccounts[0]?.id || '',
        bank_account_participant: selectedParticipantBank,
      })

      setSuccess(true)
      toast.success('Pembayaran berhasil dikirim!')
      window.dispatchEvent(
        new CustomEvent('paymentSuccess', {
          detail: { courseId, enrollmentId, paymentId },
        }),
      )
      setTimeout(() => navigate('/student/course'), 2500)
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response
          ?.data?.message ||
        (err as { message?: string })?.message ||
        'Gagal mengirim pembayaran'
      setErrorModalMessage(msg)
    } finally {
      setLoading(false)
    }
  }

  return (
    <DashboardLayout title="Pembayaran Kursus">
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => navigate('/student/course')}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors"
          >
            <FiArrowLeft className="w-4 h-4" />
            <span>Kembali ke Kursus</span>
          </button>

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F0F7E0] border border-[#DDEADD] text-xs font-semibold text-[#1A4602]">
            <FiClock className="w-4 h-4 text-[#587B18]" />
            <span>Batas Pembayaran: {timeFormatted}</span>
          </div>
        </div>

        {!courseData ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-8 text-center space-y-3">
            <FiAlertCircle className="w-8 h-8 text-red-600 mx-auto" />
            <p className="text-sm font-semibold text-[#1A1F1A]">
              Data kursus tidak ditemukan.
            </p>
            <button
              type="button"
              onClick={() => navigate('/student/course')}
              className="px-4 py-2 rounded-lg bg-[#587B18] text-white text-sm font-semibold"
            >
              Lihat Daftar Kursus
            </button>
          </div>
        ) : success ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-10 text-center space-y-3 max-w-xl mx-auto">
            <div className="w-14 h-14 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
              <FiCheckCircle className="w-7 h-7" />
            </div>
            <h2 className="text-xl font-bold text-[#1A1F1A]">
              Bukti Pembayaran Terkirim
            </h2>
            <p className="text-sm text-[#4A5A4A]">
              Tim kami akan segera memverifikasi pembayaran Anda. Anda akan dialihkan ke halaman kursus.
            </p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-6">
              {/* Rekening Tujuan */}
              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <h2 className="text-base font-bold text-[#1A1F1A] flex items-center gap-2">
                  <FaUniversity className="w-4 h-4 text-[#587B18]" />
                  <span>1. Pilih Rekening Tujuan Transfer</span>
                </h2>
                {loadingBankAccounts ? (
                  <p className="text-sm text-[#4A5A4A]">Memuat rekening tujuan...</p>
                ) : bankAccounts.length === 0 ? (
                  <p className="text-sm text-[#4A5A4A]">
                    Belum ada rekening tujuan terdaftar untuk kursus ini.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {bankAccounts.map((acc) => {
                      const active = selectedMentorBank === acc.id
                      return (
                        <div
                          key={acc.id}
                          onClick={() => setSelectedMentorBank(acc.id)}
                          className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                            active
                              ? 'bg-[#F0F7E0] border-[#587B18]'
                              : 'bg-[#F7FAF7] border-[#DDEADD] hover:border-[#587B18]/50'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-bold text-[#1A1F1A]">
                              {acc.bank_name}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                handleCopy(acc.account_number)
                              }}
                              className="p-1.5 rounded-lg bg-white border border-[#DDEADD] text-[#587B18] hover:bg-[#587B18] hover:text-white transition-colors"
                              title="Salin nomor rekening"
                            >
                              <FiCopy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          <p className="text-sm font-mono font-semibold text-[#1A4602] mt-1">
                            {acc.account_number}
                          </p>
                          <p className="text-xs text-[#4A5A4A] mt-0.5">
                            a.n. {acc.account_name}
                          </p>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>

              {/* Rekening Pengirim */}
              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="text-base font-bold text-[#1A1F1A] flex items-center gap-2">
                    <FiCreditCard className="w-4 h-4 text-[#587B18]" />
                    <span>2. Rekening Pengirim (Anda)</span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setShowAddBankForm((v) => !v)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F0F7E0] text-[#1A4602] text-xs font-semibold hover:bg-[#587B18] hover:text-white transition-colors"
                  >
                    <FiPlus className="w-3.5 h-3.5" />
                    <span>{showAddBankForm ? 'Tutup Form' : 'Tambah Rekening'}</span>
                  </button>
                </div>

                {loadingParticipantBanks ? (
                  <p className="text-sm text-[#4A5A4A]">Memuat rekening Anda...</p>
                ) : (
                  <select
                    value={selectedParticipantBank}
                    onChange={(e) => setSelectedParticipantBank(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  >
                    <option value="">-- Pilih Rekening Pengirim --</option>
                    {participantBankAccounts.map((acc) => (
                      <option key={acc.id} value={acc.id}>
                        {acc.bank_name} - {acc.account_number} ({acc.account_name})
                      </option>
                    ))}
                  </select>
                )}

                {showAddBankForm && (
                  <div className="p-4 rounded-xl bg-[#F7FAF7] border border-[#DDEADD] space-y-3">
                    <h3 className="text-sm font-bold text-[#1A1F1A]">
                      Tambah Rekening Baru
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <select
                          value={addBankForm.bank_id}
                          onChange={(e) =>
                            setAddBankForm((p) => ({ ...p, bank_id: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm"
                        >
                          <option value="">Pilih Bank</option>
                          {availableBanks.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                        {addBankErrors.bank_id && (
                          <p className="text-xs text-red-600 mt-1">{addBankErrors.bank_id}</p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          placeholder="Nomor Rekening"
                          value={addBankForm.account_number}
                          onChange={(e) =>
                            setAddBankForm((p) => ({
                              ...p,
                              account_number: e.target.value.replace(/[^0-9]/g, ''),
                            }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm"
                        />
                        {addBankErrors.account_number && (
                          <p className="text-xs text-red-600 mt-1">
                            {addBankErrors.account_number}
                          </p>
                        )}
                      </div>
                      <div>
                        <input
                          type="text"
                          placeholder="Nama Pemilik"
                          value={addBankForm.account_name}
                          onChange={(e) =>
                            setAddBankForm((p) => ({ ...p, account_name: e.target.value }))
                          }
                          className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm"
                        />
                        {addBankErrors.account_name && (
                          <p className="text-xs text-red-600 mt-1">
                            {addBankErrors.account_name}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={handleAddBankSubmit}
                        disabled={isAddingBank}
                        className="px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-xs font-semibold disabled:opacity-60"
                      >
                        {isAddingBank ? 'Menyimpan...' : 'Simpan Rekening'}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Upload Bukti Pembayaran */}
              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4">
                <h2 className="text-base font-bold text-[#1A1F1A] flex items-center gap-2">
                  <FiUpload className="w-4 h-4 text-[#587B18]" />
                  <span>3. Unggah Bukti Pembayaran</span>
                </h2>

                <label className="block border-2 border-dashed border-[#DDEADD] hover:border-[#587B18] rounded-xl p-6 text-center cursor-pointer bg-[#F7FAF7] transition-colors">
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/jpg"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {previewUrl ? (
                    <div className="space-y-3">
                      <img
                        src={previewUrl}
                        alt="Preview bukti pembayaran"
                        className="max-h-56 mx-auto rounded-lg border border-[#DDEADD] object-contain"
                      />
                      <p className="text-xs font-medium text-[#587B18]">
                        {proofFile?.name} (klik untuk ganti)
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <FiUpload className="w-8 h-8 text-[#587B18] mx-auto" />
                      <p className="text-sm font-medium text-[#1A1F1A]">
                        Klik untuk pilih gambar bukti transfer
                      </p>
                      <p className="text-xs text-[#4A5A4A]">Format JPG atau PNG, maks. 8MB</p>
                    </div>
                  )}
                </label>
                {proofError && <p className="text-xs text-red-600">{proofError}</p>}
              </div>
            </div>

            {/* Ringkasan Pembayaran */}
            <div className="space-y-6">
              <div className="bg-white rounded-xl border border-[#DDEADD] p-5 space-y-4 lg:sticky lg:top-6">
                <h2 className="text-base font-bold text-[#1A1F1A]">
                  Ringkasan Pembayaran
                </h2>

                <div className="p-3 rounded-lg bg-[#F7FAF7] border border-[#DDEADD]">
                  <p className="text-xs text-[#4A5A4A]">Kursus</p>
                  <p className="text-sm font-bold text-[#1A1F1A] mt-0.5">
                    {courseData.title || 'Kursus'}
                  </p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => setShowCoupon((v) => !v)}
                    className="text-xs font-semibold text-[#587B18] hover:text-[#1A4602]"
                  >
                    {showCoupon ? 'Tutup kode kupon' : 'Punya kode kupon?'}
                  </button>
                  {showCoupon && (
                    <div className="mt-2 space-y-1.5">
                      <input
                        type="text"
                        placeholder="Masukkan kode kupon"
                        value={couponCode}
                        onChange={(e) => setCouponCode(e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                      />
                      {couponStatus.isValidating && (
                        <p className="text-xs text-[#4A5A4A]">Memeriksa kupon...</p>
                      )}
                      {couponStatus.isValid && (
                        <p className="text-xs text-[#587B18] font-medium">
                          Kupon valid! Potongan {formatRupiah(couponStatus.discount)}
                        </p>
                      )}
                      {couponStatus.error && (
                        <p className="text-xs text-red-600">{couponStatus.error}</p>
                      )}
                    </div>
                  )}
                </div>

                <div className="space-y-2 text-sm pt-2 border-t border-[#DDEADD]">
                  <div className="flex justify-between text-[#4A5A4A]">
                    <span>Harga Normal</span>
                    <span>{formatRupiah(pricing.originalPrice) || 'Rp0'}</span>
                  </div>
                  {pricing.courseDiscountAmount > 0 && (
                    <div className="flex justify-between text-[#587B18]">
                      <span>Diskon Kursus ({pricing.courseDiscountPct}%)</span>
                      <span>-{formatRupiah(pricing.courseDiscountAmount)}</span>
                    </div>
                  )}
                  {couponStatus.isValid && couponStatus.discount > 0 && (
                    <div className="flex justify-between text-[#587B18]">
                      <span>Diskon Kupon</span>
                      <span>-{formatRupiah(couponStatus.discount)}</span>
                    </div>
                  )}
                  <div className="flex justify-between font-bold text-base text-[#1A1F1A] pt-3 border-t border-[#DDEADD]">
                    <span>Total Tagihan</span>
                    <span>{formatRupiah(pricing.finalAmount, 'Gratis') || 'Rp0'}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 px-4 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {loading ? 'Mengirim Pembayaran...' : 'Kirim Bukti Pembayaran'}
                </button>
              </div>
            </div>
          </form>
        )}
      </div>

      {errorModalMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-red-700 flex items-center gap-2">
                <FiAlertCircle className="w-5 h-5" />
                <span>Perhatian</span>
              </h3>
              <button
                type="button"
                onClick={() => setErrorModalMessage('')}
                className="p-1 text-[#4A5A4A] hover:bg-[#F7FAF7] rounded"
              >
                <FiX className="w-4 h-4" />
              </button>
            </div>
            <p className="text-sm text-[#4A5A4A]">{errorModalMessage}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setErrorModalMessage('')}
                className="px-4 py-2 rounded-lg bg-[#587B18] text-white text-sm font-semibold"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {showAlreadyPaidModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1A1F1A]">
              Pendaftaran Sudah Tercatat
            </h3>
            <p className="text-sm text-[#4A5A4A]">
              Anda sudah terdaftar atau memiliki pembayaran yang sedang diproses untuk kursus ini.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => navigate('/transaksi')}
                className="px-4 py-2 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A]"
              >
                Cek Transaksi
              </button>
              <button
                type="button"
                onClick={() => navigate('/student/course')}
                className="px-4 py-2 rounded-lg bg-[#587B18] text-white text-sm font-semibold"
              >
                Ke Kursus Saya
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Payment
