import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  AlertCircle,
  ArrowRight,
  BadgeCheck,
  Building2,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  CreditCard,
  ImageUp,
  Info,
  Loader2,
  Plus,
  Receipt,
  ShieldCheck,
  TicketPercent,
  Trash2,
  X,
} from 'lucide-react'
import { toast } from 'react-toastify'
import CheckoutLayout from '../../../components/checkout/CheckoutLayout'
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
import getAssetUrl from '../../../utils/url/getAssetUrl'
import {
  checkoutSteps,
  computeCheckoutPricing,
  formatFileSize,
  submitLabel,
  validateProofFile,
  type CheckoutStepKey,
} from '../../../utils/checkout'

interface CourseInfo {
  id: string | number
  title?: string
  price?: number
  original_price?: number
  discount?: number
  thumbnail?: string
  mentor?: { name?: string } | null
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

const rupiah = (value: number) => `Rp${Math.max(0, Math.round(value)).toLocaleString('id-ID')}`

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

const errorMessage = (err: unknown, fallback: string) =>
  (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
  (err as { message?: string })?.message ||
  fallback

/* ---------- Komponen kecil ---------- */

const StepCard: React.FC<{
  id: string
  index: number
  title: string
  subtitle: string
  done: boolean
  highlight?: boolean
  action?: React.ReactNode
  children: React.ReactNode
}> = ({ id, index, title, subtitle, done, highlight, action, children }) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={`scroll-mt-24 rounded-[20px] border bg-white p-5 transition sm:p-6 ${
      highlight ? 'border-red-300 ring-2 ring-red-100' : 'border-[#DDEADD]'
    }`}
  >
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold transition ${
            done ? 'bg-[#587B18] text-white' : 'border-2 border-[#DDEADD] bg-white text-[#4A5A4A]'
          }`}
          aria-hidden="true"
        >
          {done ? <Check className="h-4 w-4" strokeWidth={3} /> : index}
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-base font-bold text-[#1A1F1A]">
            {title}
            <span className="sr-only">{done ? ' (selesai)' : ' (belum selesai)'}</span>
          </h2>
          <p className="mt-0.5 text-sm text-[#4A5A4A]">{subtitle}</p>
          {highlight && !done && (
            <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-red-600" role="alert">
              <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> Lengkapi langkah ini sebelum mengirim.
            </p>
          )}
        </div>
      </div>
      {action}
    </div>
    <div className="mt-5">{children}</div>
  </section>
)

const CopyButton: React.FC<{ value: string; label: string; copiedLabel?: string }> = ({ value, label, copiedLabel = 'Tersalin' }) => {
  const [copied, setCopied] = useState(false)
  const handle = async (e: React.MouseEvent) => {
    e.stopPropagation()
    try {
      await navigator.clipboard.writeText(value)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Gagal menyalin. Salin secara manual.')
    }
  }
  return (
    <button
      type="button"
      onClick={handle}
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
        copied
          ? 'border-[#587B18] bg-[#587B18] text-white'
          : 'border-[#DDEADD] bg-white text-[#587B18] hover:border-[#587B18]'
      }`}
      aria-live="polite"
    >
      {copied ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : <Copy className="h-3.5 w-3.5" aria-hidden="true" />}
      {copied ? copiedLabel : label}
    </button>
  )
}

const Field: React.FC<{ label: string; error?: string; htmlFor: string; children: React.ReactNode }> = ({ label, error, htmlFor, children }) => (
  <div>
    <label htmlFor={htmlFor} className="mb-1.5 block text-xs font-semibold text-[#1A1F1A]">
      {label}
    </label>
    {children}
    {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
  </div>
)

const inputCls =
  'h-11 w-full rounded-xl border border-[#DDEADD] bg-white px-3.5 text-sm text-[#1A1F1A] outline-none transition focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50'

/* ---------- Halaman ---------- */

const Payment: React.FC = () => {
  const { courseId } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const uid = useId()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const stateCourse = (location.state as { course?: CourseInfo } | null)?.course || null

  const [courseData, setCourseData] = useState<CourseInfo | null>(() => {
    if (stateCourse) return stateCourse
    const urlCourseParam = new URLSearchParams(location.search).get('courseData')
    if (!urlCourseParam) return null
    try {
      return JSON.parse(urlCourseParam)
    } catch {
      return null
    }
  })
  const [courseLoading, setCourseLoading] = useState(true)

  // Kupon dari halaman detail kursus (state navigasi atau ?coupon= setelah login)
  const initialCoupon = (
    (location.state as { couponCode?: string } | null)?.couponCode ||
    new URLSearchParams(location.search).get('coupon') ||
    ''
  )
    .trim()
    .toUpperCase()
  const [couponInput, setCouponInput] = useState(initialCoupon)
  const [couponOpen, setCouponOpen] = useState(Boolean(initialCoupon))
  const [coupon, setCoupon] = useState<{ code: string; discount: number } | null>(null)
  const [couponError, setCouponError] = useState<string | null>(null)
  const [couponChecking, setCouponChecking] = useState(false)

  const [proofFile, setProofFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [proofError, setProofError] = useState<string | null>(null)
  const [dragOver, setDragOver] = useState(false)

  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([])
  const [loadingBankAccounts, setLoadingBankAccounts] = useState(true)
  const [participantBankAccounts, setParticipantBankAccounts] = useState<BankAccount[]>([])
  const [loadingParticipantBanks, setLoadingParticipantBanks] = useState(true)
  const [selectedMentorBank, setSelectedMentorBank] = useState('')
  const [selectedParticipantBank, setSelectedParticipantBank] = useState('')

  const [availableBanks, setAvailableBanks] = useState<BankOption[]>([])
  const [showAddBankForm, setShowAddBankForm] = useState(false)
  const [addBankForm, setAddBankForm] = useState({ bank_id: '', account_number: '', account_name: '' })
  const [addBankErrors, setAddBankErrors] = useState<Record<string, string>>({})
  const [isAddingBank, setIsAddingBank] = useState(false)

  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [errorModalMessage, setErrorModalMessage] = useState('')
  const [showAlreadyPaidModal, setShowAlreadyPaidModal] = useState(false)
  const [highlightStep, setHighlightStep] = useState<CheckoutStepKey | null>(null)

  const pricing = useMemo(() => computeCheckoutPricing(courseData, coupon?.discount || 0), [courseData, coupon])
  // Sebelum harga termuat jangan tampilkan "Rp0" yang menyesatkan
  const priceReady = Number(courseData?.price) > 0 || !courseLoading
  const money = (value: number) => (priceReady ? rupiah(value) : "…")
  const steps = checkoutSteps({
    destination: Boolean(selectedMentorBank),
    sender: Boolean(selectedParticipantBank),
    proof: Boolean(proofFile),
  })
  const doneCount = steps.filter((s) => s.done).length
  const allDone = doneCount === steps.length
  const selectedMentor = bankAccounts.find((b) => b.id === selectedMentorBank)
  const backTo = courseId ? `/course/${courseId}` : '/courses'

  // Data instan dari state/URL, lalu selalu segarkan dari server (thumbnail, mentor, harga terbaru)
  useEffect(() => {
    if (!courseId) {
      setCourseLoading(false)
      return
    }
    let active = true
    getCourseById(courseId)
      .then((res: any) => {
        const fresh = res?.data || res
        if (active && fresh?.id) setCourseData((prev) => ({ ...(prev || {}), ...fresh }))
      })
      .catch(() => {})
      .finally(() => active && setCourseLoading(false))
    return () => {
      active = false
    }
  }, [courseId])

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
            String(e.course_id) === String(courseId) && (e.status === 'pending' || e.status === 'approved'),
        )
        if (existing) setShowAlreadyPaidModal(true)
      } catch {
        // abaikan
      }
    }
    checkExisting()
  }, [courseId])

  useEffect(() => {
    if (!courseId) return
    getBankAccountByCourseId(courseId)
      .then((res: any) => {
        const list: BankAccount[] = Array.isArray(res?.data) ? res.data : []
        setBankAccounts(list)
        if (list.length > 0) setSelectedMentorBank(list[0].id)
      })
      .catch(() => setBankAccounts([]))
      .finally(() => setLoadingBankAccounts(false))
  }, [courseId])

  useEffect(() => {
    getAllBankAccounts()
      .then((res: any) => {
        const accounts: BankAccount[] = Array.isArray(res?.data) ? res.data : []
        const userId = getCurrentUserId()
        const filtered = userId ? accounts.filter((a) => String(a.user_id) === userId) : accounts
        setParticipantBankAccounts(filtered)
        if (filtered.length > 0) setSelectedParticipantBank(filtered[0].id)
        else setShowAddBankForm(true)
      })
      .catch(() => setParticipantBankAccounts([]))
      .finally(() => setLoadingParticipantBanks(false))
  }, [])

  useEffect(() => {
    getAllBanks()
      .then((res: any) => setAvailableBanks(Array.isArray(res?.data) ? res.data : []))
      .catch(() =>
        setAvailableBanks([
          { id: '1', name: 'Bank BCA', code: 'BCA' },
          { id: '2', name: 'Bank Mandiri', code: 'MANDIRI' },
          { id: '3', name: 'Bank BRI', code: 'BRI' },
          { id: '4', name: 'Bank BNI', code: 'BNI' },
        ]),
      )
  }, [])

  const applyCouponCode = useCallback(
    async (raw: string, silent = false) => {
      const code = raw.trim().toUpperCase()
      if (!code || !courseId) return
      setCouponChecking(true)
      setCouponError(null)
      try {
        const result: any = await applyCoupon(code, courseId, courseData?.price || 0)
        if (result?.success) {
          setCoupon({ code, discount: Number(result.discount_amount) || 0 })
          if (!silent) toast.success(`Kupon ${code} diterapkan.`)
        } else {
          setCoupon(null)
          setCouponError(result?.error || 'Kupon tidak valid.')
        }
      } catch {
        setCoupon(null)
        setCouponError('Gagal memeriksa kupon. Coba lagi.')
      } finally {
        setCouponChecking(false)
      }
    },
    [courseData?.price, courseId],
  )

  // Kupon yang dibawa dari halaman kursus diperiksa sekali, setelah harga kursus termuat
  // (kupon persentase dihitung dari harga; sebelum termuat hasilnya Rp0)
  const appliedInitial = useRef(false)
  useEffect(() => {
    if (appliedInitial.current || !initialCoupon || !courseId) return
    if (courseLoading || !(Number(courseData?.price) > 0)) return
    appliedInitial.current = true
    applyCouponCode(initialCoupon, true)
  }, [applyCouponCode, courseId, initialCoupon, courseLoading, courseData?.price])

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl)
    }
  }, [previewUrl])

  const acceptFile = (file: File | undefined) => {
    if (!file) return
    const problem = validateProofFile(file)
    if (problem) {
      setProofError(problem)
      return
    }
    setProofError(null)
    setProofFile(file)
    setPreviewUrl(URL.createObjectURL(file))
    if (highlightStep === 'proof') setHighlightStep(null)
  }

  const removeProof = () => {
    setProofFile(null)
    setPreviewUrl(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleAddBankSubmit = async () => {
    const errs: Record<string, string> = {}
    if (!addBankForm.bank_id) errs.bank_id = 'Pilih bank terlebih dahulu.'
    if (addBankForm.account_number.length < 10) errs.account_number = 'Nomor rekening minimal 10 digit.'
    if (!addBankForm.account_name.trim()) errs.account_name = 'Nama pemilik rekening wajib diisi.'
    setAddBankErrors(errs)
    if (Object.keys(errs).length > 0) return

    setIsAddingBank(true)
    try {
      const created: any = await createBankAccount({
        bank_id: addBankForm.bank_id,
        account_number: addBankForm.account_number,
        account_name: addBankForm.account_name.trim(),
      })
      const raw = created?.data || created
      const bankName = raw?.bank_name || availableBanks.find((b) => String(b.id) === addBankForm.bank_id)?.name || 'Bank'
      const newAccount: BankAccount = { ...raw, bank_name: bankName }
      setParticipantBankAccounts((prev) => [...prev, newAccount])
      setSelectedParticipantBank(newAccount.id)
      setAddBankForm({ bank_id: '', account_number: '', account_name: '' })
      setShowAddBankForm(false)
      if (highlightStep === 'sender') setHighlightStep(null)
      toast.success('Rekening disimpan dan dipilih.')
    } catch (err: unknown) {
      setErrorModalMessage(errorMessage(err, 'Gagal menambahkan rekening bank.'))
    } finally {
      setIsAddingBank(false)
    }
  }

  const focusStep = (key: CheckoutStepKey) => {
    setHighlightStep(key)
    document.getElementById(`step-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!courseId) return
    const firstMissing = steps.find((s) => !s.done)
    if (firstMissing) {
      focusStep(firstMissing.key)
      return
    }

    setLoading(true)
    try {
      const enrollmentFormData = new FormData()
      enrollmentFormData.append('course_id', String(courseId))
      enrollmentFormData.append('proof_of_payment', proofFile as File)
      if (coupon) enrollmentFormData.append('coupon_code', coupon.code)

      const enrollmentRes: any = await createEnrollment(courseId, enrollmentFormData)
      if (enrollmentRes?.alreadyEnrolled) {
        setShowAlreadyPaidModal(true)
        return
      }

      const enrollmentId = extractId(enrollmentRes, ['enrollment_id', 'id'])
      if (!enrollmentId) throw new Error('Gagal mendapatkan ID pendaftaran')

      const paymentRes = await createPayment(enrollmentId)
      const paymentId = extractId(paymentRes, ['payment_id', 'id', 'enrollment_id'])
      if (!paymentId) throw new Error('Gagal mendapatkan ID pembayaran')

      const updateFormData = new FormData()
      updateFormData.append('proof_of_payment', proofFile as File)
      if (coupon) updateFormData.append('coupon_code', coupon.code)

      await updatePayment(paymentId, updateFormData, {
        bank_account_mentor: selectedMentorBank || bankAccounts[0]?.id || '',
        bank_account_participant: selectedParticipantBank,
      })

      setSuccess(true)
      window.scrollTo({ top: 0, behavior: 'smooth' })
      window.dispatchEvent(new CustomEvent('paymentSuccess', { detail: { courseId, enrollmentId, paymentId } }))
    } catch (err: unknown) {
      setErrorModalMessage(errorMessage(err, 'Gagal mengirim pembayaran.'))
    } finally {
      setLoading(false)
    }
  }

  /* ---------- Render ---------- */

  if (!courseData && !courseLoading) {
    return (
      <CheckoutLayout backTo="/courses" backLabel="Lihat semua kursus">
        <div className="mx-auto max-w-md rounded-[20px] border border-[#DDEADD] bg-white p-8 text-center">
          <AlertCircle className="mx-auto h-10 w-10 text-red-500" aria-hidden="true" />
          <h1 className="mt-3 text-lg font-bold text-[#1A1F1A]">Kursus tidak ditemukan</h1>
          <p className="mt-1 text-sm text-[#4A5A4A]">Tautan pembayaran mungkin sudah tidak berlaku.</p>
          <Link to="/courses" className="mt-5 inline-flex rounded-full bg-[#587B18] px-5 py-2.5 text-sm font-semibold text-white">
            Jelajahi kursus
          </Link>
        </div>
      </CheckoutLayout>
    )
  }

  const thumbnail = courseData?.thumbnail ? getAssetUrl(courseData.thumbnail) : null
  const mentorName = courseData?.mentor?.name

  const summaryCard = (
    <div className="rounded-[20px] border border-[#DDEADD] bg-white p-5 shadow-[0_12px_40px_rgba(26,70,2,0.06)]">
      <h2 className="text-base font-bold text-[#1A1F1A]">Ringkasan pesanan</h2>
      <div className="mt-4 flex gap-3">
        <div className="h-16 w-24 shrink-0 overflow-hidden rounded-xl bg-[#F0F7E0]">
          {thumbnail && (
            <img
              src={thumbnail}
              alt=""
              className="h-full w-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none'
              }}
            />
          )}
        </div>
        <div className="min-w-0">
          <p className="line-clamp-2 text-sm font-semibold text-[#1A1F1A]">{courseData?.title || 'Memuat kursus…'}</p>
          {mentorName && <p className="mt-0.5 text-xs text-[#4A5A4A]">oleh {mentorName}</p>}
        </div>
      </div>

      {/* Kupon */}
      <div className="mt-4 border-t border-[#DDEADD] pt-4">
        {coupon ? (
          <div className="flex items-center justify-between gap-2 rounded-xl border border-[#D6DFBD] bg-[#F4F7EA] px-3 py-2.5">
            <div className="flex min-w-0 items-center gap-2">
              <TicketPercent className="h-4 w-4 shrink-0 text-[#587B18]" aria-hidden="true" />
              <div className="min-w-0 text-xs">
                <p className="font-bold text-[#1A4602]">{coupon.code}</p>
                <p className="text-[#4A5A4A]">Hemat {money(pricing.couponAmount)}</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setCoupon(null)
                setCouponInput('')
              }}
              className="rounded-full p-1.5 text-[#4A5A4A] hover:bg-white hover:text-red-600"
              aria-label={`Hapus kupon ${coupon.code}`}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        ) : couponOpen ? (
          <div>
            <label htmlFor={`${uid}-coupon`} className="text-xs font-semibold text-[#1A1F1A]">
              Kode kupon
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id={`${uid}-coupon`}
                value={couponInput}
                onChange={(e) => {
                  setCouponInput(e.target.value.toUpperCase())
                  setCouponError(null)
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    applyCouponCode(couponInput)
                  }
                }}
                placeholder="Contoh: HEMAT50K"
                className={`${inputCls} h-10 uppercase`}
                aria-invalid={Boolean(couponError)}
              />
              <button
                type="button"
                onClick={() => applyCouponCode(couponInput)}
                disabled={!couponInput.trim() || couponChecking}
                className="h-10 shrink-0 rounded-xl bg-[#1A4602] px-4 text-xs font-semibold text-white disabled:opacity-50"
              >
                {couponChecking ? <Loader2 className="h-4 w-4 animate-spin" aria-label="Memeriksa" /> : 'Terapkan'}
              </button>
            </div>
            {couponError && <p className="mt-1.5 text-xs text-red-600">{couponError}</p>}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => setCouponOpen(true)}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:text-[#1A4602]"
          >
            <TicketPercent className="h-4 w-4" aria-hidden="true" /> Punya kode kupon?
          </button>
        )}
      </div>

      {/* Rincian */}
      <dl className="mt-4 space-y-2 border-t border-[#DDEADD] pt-4 text-sm">
        <div className="flex justify-between gap-3 text-[#4A5A4A]">
          <dt>Harga kursus</dt>
          <dd>{money(pricing.originalPrice)}</dd>
        </div>
        {pricing.courseDiscountAmount > 0 && (
          <div className="flex justify-between gap-3 text-[#587B18]">
            <dt>Diskon kursus ({pricing.courseDiscountPct}%)</dt>
            <dd>−{money(pricing.courseDiscountAmount)}</dd>
          </div>
        )}
        {pricing.couponAmount > 0 && (
          <div className="flex justify-between gap-3 text-[#587B18]">
            <dt>Kupon {coupon?.code}</dt>
            <dd>−{money(pricing.couponAmount)}</dd>
          </div>
        )}
        <div className="flex items-baseline justify-between gap-3 border-t border-dashed border-[#DDEADD] pt-3">
          <dt className="font-bold text-[#1A1F1A]">Total transfer</dt>
          <dd className="text-2xl font-extrabold text-[#1A4602]">{money(pricing.finalAmount)}</dd>
        </div>
        {pricing.totalSavings > 0 && (
          <p className="text-right text-xs font-semibold text-[#587B18]">Anda hemat {money(pricing.totalSavings)}</p>
        )}
      </dl>

      {/* Progres */}
      <div className="mt-4 rounded-xl bg-[#F7FAF7] p-3">
        <div className="flex items-center justify-between text-xs font-semibold text-[#1A1F1A]">
          <span>Kelengkapan</span>
          <span>
            {doneCount}/{steps.length} langkah
          </span>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#DDEADD]">
          <div className="h-full rounded-full bg-[#587B18] transition-all" style={{ width: `${(doneCount / steps.length) * 100}%` }} />
        </div>
        <ul className="mt-2.5 space-y-1">
          {steps.map((s) => (
            <li key={s.key}>
              <button
                type="button"
                onClick={() => focusStep(s.key)}
                className={`flex w-full items-center gap-2 text-left text-xs ${s.done ? 'text-[#587B18]' : 'text-[#4A5A4A] hover:text-[#1A1F1A]'}`}
              >
                {s.done ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                ) : (
                  <span className="h-3.5 w-3.5 shrink-0 rounded-full border-2 border-[#C9D1C9]" aria-hidden="true" />
                )}
                {s.title}
              </button>
            </li>
          ))}
        </ul>
      </div>

      <button
        type="submit"
        disabled={loading}
        className={`mt-4 hidden w-full items-center justify-center gap-2 rounded-full px-5 py-3.5 text-sm font-semibold transition lg:flex ${
          allDone ? 'bg-[#587B18] text-white hover:bg-[#4A6A12]' : 'bg-[#DDEADD] text-[#1A4602] hover:bg-[#D6DFBD]'
        } disabled:opacity-70`}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
        {submitLabel(steps, loading)}
      </button>
      <p className="mt-3 hidden items-start gap-1.5 text-[11px] leading-relaxed text-[#4A5A4A] lg:flex">
        <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#587B18]" aria-hidden="true" />
        Akses kursus dibuka setelah mentor memverifikasi bukti transfer Anda.
      </p>
    </div>
  )

  if (success) {
    return (
      <CheckoutLayout backTo={backTo}>
        <div className="mx-auto max-w-xl">
          <div className="rounded-[24px] border border-[#DDEADD] bg-white p-6 text-center sm:p-10">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#F0F7E0]">
              <CheckCircle2 className="h-9 w-9 text-[#587B18]" aria-hidden="true" />
            </div>
            <h1 className="mt-4 text-2xl font-bold text-[#1A1F1A]">Bukti pembayaran terkirim</h1>
            <p className="mx-auto mt-2 max-w-md text-sm text-[#4A5A4A]">
              Terima kasih! Mentor akan memeriksa transfer Anda untuk kursus <strong>{courseData?.title}</strong>. Pantau
              statusnya kapan saja di Kursus Saya.
            </p>

            <div className="mt-6 rounded-2xl bg-[#F7FAF7] p-4 text-left text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#4A5A4A]">Total transfer</span>
                <span className="font-bold text-[#1A1F1A]">{money(pricing.finalAmount)}</span>
              </div>
              {selectedMentor && (
                <div className="mt-1.5 flex justify-between gap-3">
                  <span className="text-[#4A5A4A]">Ke rekening</span>
                  <span className="text-right font-semibold text-[#1A1F1A]">
                    {selectedMentor.bank_name} · {selectedMentor.account_number}
                  </span>
                </div>
              )}
              {coupon && (
                <div className="mt-1.5 flex justify-between gap-3">
                  <span className="text-[#4A5A4A]">Kupon</span>
                  <span className="font-semibold text-[#587B18]">{coupon.code}</span>
                </div>
              )}
            </div>

            <ol className="mt-6 space-y-0 text-left">
              {[
                { icon: Check, title: 'Bukti terkirim', text: 'Sudah kami terima.', state: 'done' },
                { icon: Clock, title: 'Verifikasi mentor', text: 'Mentor mencocokkan transfer dengan rekeningnya.', state: 'current' },
                { icon: BadgeCheck, title: 'Akses dibuka', text: 'Kursus muncul aktif di Kursus Saya.', state: 'next' },
              ].map((item, i, arr) => (
                <li key={item.title} className="flex gap-3">
                  <div className="flex flex-col items-center">
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${
                        item.state === 'done'
                          ? 'bg-[#587B18] text-white'
                          : item.state === 'current'
                            ? 'bg-amber-100 text-amber-700'
                            : 'bg-[#F0F7E0] text-[#4A5A4A]'
                      }`}
                    >
                      <item.icon className="h-4 w-4" aria-hidden="true" />
                    </span>
                    {i < arr.length - 1 && <span className="my-1 w-px flex-1 bg-[#DDEADD]" aria-hidden="true" />}
                  </div>
                  <div className="pb-4">
                    <p className="text-sm font-semibold text-[#1A1F1A]">{item.title}</p>
                    <p className="text-xs text-[#4A5A4A]">{item.text}</p>
                  </div>
                </li>
              ))}
            </ol>

            <div className="mt-2 flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => navigate('/student/course')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#587B18] px-5 py-3 text-sm font-semibold text-white hover:bg-[#4A6A12]"
              >
                Ke Kursus Saya <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => navigate('/transaksi')}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-[#587B18] px-5 py-3 text-sm font-semibold text-[#587B18] hover:bg-[#F4F7EA]"
              >
                <Receipt className="h-4 w-4" aria-hidden="true" /> Lihat Transaksi
              </button>
            </div>
          </div>
        </div>
      </CheckoutLayout>
    )
  }

  return (
    <CheckoutLayout backTo={backTo}>
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight text-[#1A1F1A] sm:text-3xl">Selesaikan pembayaran</h1>
        <p className="mt-1 text-sm text-[#4A5A4A]">
          Transfer sesuai total, lalu unggah buktinya. Tiga langkah, sekitar 3 menit.
        </p>
        {/* Indikator langkah */}
        <ol className="mt-5 grid grid-cols-3 gap-2" aria-label="Langkah pembayaran">
          {steps.map((s, i) => (
            <li key={s.key}>
              <button type="button" onClick={() => focusStep(s.key)} className="w-full text-left">
                <span className={`block h-1.5 rounded-full transition ${s.done ? 'bg-[#587B18]' : 'bg-[#DDEADD]'}`} />
                <span className={`mt-1.5 block text-xs font-semibold ${s.done ? 'text-[#1A4602]' : 'text-[#4A5A4A]'}`}>
                  {i + 1}. {s.title}
                </span>
              </button>
            </li>
          ))}
        </ol>
      </div>

      <form onSubmit={handleSubmit} noValidate className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
        <div className="space-y-5">
          {/* Langkah 1 */}
          <StepCard
            id="step-destination"
            index={1}
            title="Transfer ke rekening mentor"
            subtitle="Pilih salah satu rekening, lalu transfer tepat sesuai total."
            done={steps[0].done}
            highlight={highlightStep === 'destination'}
          >
            {loadingBankAccounts ? (
              <div className="h-24 animate-pulse rounded-2xl bg-[#F0F7E0]" />
            ) : bankAccounts.length === 0 ? (
              <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                Mentor belum menambahkan rekening tujuan untuk kursus ini. Hubungi mentor atau coba lagi nanti.
              </p>
            ) : (
              <div role="radiogroup" aria-label="Rekening tujuan" className="grid gap-3 sm:grid-cols-2">
                {bankAccounts.map((acc) => {
                  const active = selectedMentorBank === acc.id
                  return (
                    <div
                      key={acc.id}
                      role="radio"
                      aria-checked={active}
                      tabIndex={0}
                      onClick={() => setSelectedMentorBank(acc.id)}
                      onKeyDown={(e) => {
                        if (e.key === ' ' || e.key === 'Enter') {
                          e.preventDefault()
                          setSelectedMentorBank(acc.id)
                        }
                      }}
                      className={`cursor-pointer rounded-2xl border-2 p-4 outline-none transition focus-visible:ring-2 focus-visible:ring-[#C9D829] ${
                        active ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD] bg-white hover:border-[#9DB85A]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 text-sm font-bold text-[#1A1F1A]">
                          <Building2 className="h-4 w-4 text-[#587B18]" aria-hidden="true" />
                          {acc.bank_name}
                        </span>
                        <span
                          className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                            active ? 'border-[#587B18] bg-[#587B18] text-white' : 'border-[#C9D1C9]'
                          }`}
                          aria-hidden="true"
                        >
                          {active && <Check className="h-3 w-3" strokeWidth={3} />}
                        </span>
                      </div>
                      <p className="mt-2 font-mono text-lg font-bold tracking-wide text-[#1A4602]">{acc.account_number}</p>
                      <div className="mt-1 flex items-center justify-between gap-2">
                        <p className="min-w-0 truncate text-xs text-[#4A5A4A]">a.n. {acc.account_name}</p>
                        <CopyButton value={acc.account_number} label="Salin" />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {bankAccounts.length > 0 && (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#D6DFBD] bg-[#F4F7EA] px-4 py-3">
                <div>
                  <p className="text-xs font-semibold text-[#4A5A4A]">Nominal transfer</p>
                  <p className="text-xl font-extrabold text-[#1A4602]">{money(pricing.finalAmount)}</p>
                </div>
                <CopyButton value={String(Math.round(pricing.finalAmount))} label="Salin nominal" />
                <p className="flex w-full items-start gap-1.5 text-xs text-[#4A5A4A]">
                  <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#587B18]" aria-hidden="true" />
                  Transfer tepat sesuai nominal agar verifikasi lebih cepat.
                </p>
              </div>
            )}
          </StepCard>

          {/* Langkah 2 */}
          <StepCard
            id="step-sender"
            index={2}
            title="Rekening pengirim"
            subtitle="Rekening yang Anda pakai untuk transfer, agar mentor mudah mencocokkan."
            done={steps[1].done}
            highlight={highlightStep === 'sender'}
            action={
              participantBankAccounts.length > 0 && !showAddBankForm ? (
                <button
                  type="button"
                  onClick={() => setShowAddBankForm(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#DDEADD] px-3 py-1.5 text-xs font-semibold text-[#587B18] hover:border-[#587B18]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" /> Rekening lain
                </button>
              ) : null
            }
          >
            {loadingParticipantBanks ? (
              <div className="h-16 animate-pulse rounded-2xl bg-[#F0F7E0]" />
            ) : (
              <>
                {participantBankAccounts.length > 0 && (
                  <div role="radiogroup" aria-label="Rekening pengirim" className="space-y-2">
                    {participantBankAccounts.map((acc) => {
                      const active = selectedParticipantBank === acc.id
                      return (
                        <label
                          key={acc.id}
                          className={`flex cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 transition ${
                            active ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD] bg-white hover:border-[#9DB85A]'
                          }`}
                        >
                          <input
                            type="radio"
                            name="sender-bank"
                            value={acc.id}
                            checked={active}
                            onChange={() => {
                              setSelectedParticipantBank(acc.id)
                              if (highlightStep === 'sender') setHighlightStep(null)
                            }}
                            className="h-4 w-4 accent-[#587B18]"
                          />
                          <CreditCard className="h-5 w-5 shrink-0 text-[#587B18]" aria-hidden="true" />
                          <span className="min-w-0 text-sm">
                            <span className="block font-semibold text-[#1A1F1A]">
                              {acc.bank_name} · <span className="font-mono">{acc.account_number}</span>
                            </span>
                            <span className="block truncate text-xs text-[#4A5A4A]">a.n. {acc.account_name}</span>
                          </span>
                        </label>
                      )
                    })}
                  </div>
                )}

                {showAddBankForm && (
                  <div className={`${participantBankAccounts.length > 0 ? 'mt-4' : ''} rounded-2xl border border-[#DDEADD] bg-[#F7FAF7] p-4`}>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-bold text-[#1A1F1A]">
                        {participantBankAccounts.length > 0 ? 'Tambah rekening' : 'Simpan rekening Anda'}
                      </p>
                      {participantBankAccounts.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowAddBankForm(false)}
                          className="rounded-full p-1 text-[#4A5A4A] hover:bg-white"
                          aria-label="Tutup form rekening"
                        >
                          <X className="h-4 w-4" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                    {participantBankAccounts.length === 0 && (
                      <p className="mt-0.5 text-xs text-[#4A5A4A]">Cukup sekali; untuk pembelian berikutnya tinggal pilih.</p>
                    )}
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                      <Field label="Bank" htmlFor={`${uid}-bank`} error={addBankErrors.bank_id}>
                        <select
                          id={`${uid}-bank`}
                          value={addBankForm.bank_id}
                          onChange={(e) => setAddBankForm((p) => ({ ...p, bank_id: e.target.value }))}
                          className={inputCls}
                        >
                          <option value="">Pilih bank</option>
                          {availableBanks.map((b) => (
                            <option key={b.id} value={b.id}>
                              {b.name}
                            </option>
                          ))}
                        </select>
                      </Field>
                      <Field label="Nomor rekening" htmlFor={`${uid}-accno`} error={addBankErrors.account_number}>
                        <input
                          id={`${uid}-accno`}
                          inputMode="numeric"
                          value={addBankForm.account_number}
                          onChange={(e) => setAddBankForm((p) => ({ ...p, account_number: e.target.value.replace(/\D/g, '') }))}
                          placeholder="Min. 10 digit"
                          className={inputCls}
                        />
                      </Field>
                      <Field label="Nama pemilik" htmlFor={`${uid}-accname`} error={addBankErrors.account_name}>
                        <input
                          id={`${uid}-accname`}
                          value={addBankForm.account_name}
                          onChange={(e) => setAddBankForm((p) => ({ ...p, account_name: e.target.value }))}
                          placeholder="Sesuai buku tabungan"
                          className={inputCls}
                        />
                      </Field>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <button
                        type="button"
                        onClick={handleAddBankSubmit}
                        disabled={isAddingBank}
                        className="inline-flex items-center gap-2 rounded-full bg-[#587B18] px-4 py-2 text-xs font-semibold text-white hover:bg-[#4A6A12] disabled:opacity-60"
                      >
                        {isAddingBank && <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />}
                        {isAddingBank ? 'Menyimpan…' : 'Simpan & pilih rekening'}
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </StepCard>

          {/* Langkah 3 */}
          <StepCard
            id="step-proof"
            index={3}
            title="Unggah bukti transfer"
            subtitle="Screenshot atau foto struk dari aplikasi bank / ATM."
            done={steps[2].done}
            highlight={highlightStep === 'proof'}
          >
            <input
              ref={fileInputRef}
              id={`${uid}-proof`}
              type="file"
              accept="image/png,image/jpeg"
              onChange={(e) => acceptFile(e.target.files?.[0])}
              className="sr-only"
            />
            {proofFile && previewUrl ? (
              <div className="flex flex-col gap-4 rounded-2xl border border-[#DDEADD] bg-[#F7FAF7] p-3 sm:flex-row sm:items-center">
                <img src={previewUrl} alt="Pratinjau bukti transfer" className="h-40 w-full rounded-xl border border-[#DDEADD] bg-white object-contain sm:w-40" />
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-1.5 text-sm font-semibold text-[#1A4602]">
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Bukti siap dikirim
                  </p>
                  <p className="mt-0.5 truncate text-xs text-[#4A5A4A]">
                    {proofFile.name} · {formatFileSize(proofFile.size)}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <label
                      htmlFor={`${uid}-proof`}
                      className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#DDEADD] bg-white px-3 py-1.5 text-xs font-semibold text-[#587B18] hover:border-[#587B18]"
                    >
                      <ImageUp className="h-3.5 w-3.5" aria-hidden="true" /> Ganti
                    </label>
                    <button
                      type="button"
                      onClick={removeProof}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[#DDEADD] bg-white px-3 py-1.5 text-xs font-semibold text-red-600 hover:border-red-300"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Hapus
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <label
                htmlFor={`${uid}-proof`}
                onDragOver={(e) => {
                  e.preventDefault()
                  setDragOver(true)
                }}
                onDragLeave={() => setDragOver(false)}
                onDrop={(e) => {
                  e.preventDefault()
                  setDragOver(false)
                  acceptFile(e.dataTransfer.files?.[0])
                }}
                className={`flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed px-4 py-8 text-center transition ${
                  dragOver ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD] bg-[#F7FAF7] hover:border-[#9DB85A]'
                }`}
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-[#587B18] shadow-sm">
                  <ImageUp className="h-6 w-6" aria-hidden="true" />
                </span>
                <span className="mt-3 text-sm font-semibold text-[#1A1F1A]">Pilih gambar atau seret ke sini</span>
                <span className="mt-0.5 text-xs text-[#4A5A4A]">JPG atau PNG, maksimal 8 MB</span>
              </label>
            )}
            {proofError && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-medium text-red-600" role="alert">
                <AlertCircle className="h-3.5 w-3.5" aria-hidden="true" /> {proofError}
              </p>
            )}
            <ul className="mt-3 grid gap-1.5 text-xs text-[#4A5A4A] sm:grid-cols-3">
              {['Nominal terlihat jelas', 'Tanggal & jam transfer', 'Rekening tujuan terbaca'].map((tip) => (
                <li key={tip} className="flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-[#587B18]" aria-hidden="true" /> {tip}
                </li>
              ))}
            </ul>
          </StepCard>
        </div>

        <aside className="lg:sticky lg:top-24 lg:self-start">{summaryCard}</aside>

        {/* Bar bawah mobile */}
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[#DDEADD] bg-white px-4 py-3 shadow-[0_-4px_20px_rgba(26,70,2,0.08)] lg:hidden">
          <div className="mx-auto flex max-w-[1200px] items-center gap-3">
            <div className="min-w-0">
              <p className="text-[11px] text-[#4A5A4A]">Total transfer</p>
              <p className="text-lg font-extrabold text-[#1A4602]">{money(pricing.finalAmount)}</p>
            </div>
            <button
              type="submit"
              disabled={loading}
              className={`flex flex-1 items-center justify-center gap-2 rounded-full px-4 py-3 text-sm font-semibold ${
                allDone ? 'bg-[#587B18] text-white' : 'bg-[#DDEADD] text-[#1A4602]'
              } disabled:opacity-70`}
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              {submitLabel(steps, loading)}
            </button>
          </div>
        </div>
      </form>

      {errorModalMessage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1F1A]/40 p-4" role="alertdialog" aria-modal="true">
          <div className="w-full max-w-md space-y-4 rounded-[20px] border border-[#DDEADD] bg-white p-6">
            <div className="flex items-center gap-2 text-base font-bold text-red-700">
              <AlertCircle className="h-5 w-5" aria-hidden="true" /> Pembayaran belum terkirim
            </div>
            <p className="text-sm text-[#4A5A4A]">{errorModalMessage}</p>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setErrorModalMessage('')}
                className="rounded-full bg-[#587B18] px-5 py-2 text-sm font-semibold text-white"
              >
                Mengerti
              </button>
            </div>
          </div>
        </div>
      )}

      {showAlreadyPaidModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1F1A]/40 p-4" role="dialog" aria-modal="true">
          <div className="w-full max-w-md space-y-4 rounded-[20px] border border-[#DDEADD] bg-white p-6">
            <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#F0F7E0] text-[#587B18]">
              <Receipt className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="text-lg font-bold text-[#1A1F1A]">Pembayaran kursus ini sudah tercatat</h3>
            <p className="text-sm text-[#4A5A4A]">
              Anda sudah terdaftar atau punya pembayaran yang sedang diverifikasi untuk kursus ini, jadi tidak perlu membayar lagi.
            </p>
            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => navigate('/transaksi')}
                className="rounded-full border border-[#DDEADD] px-4 py-2 text-sm font-semibold text-[#4A5A4A]"
              >
                Cek Transaksi
              </button>
              <button
                type="button"
                onClick={() => navigate('/student/course')}
                className="rounded-full bg-[#587B18] px-4 py-2 text-sm font-semibold text-white"
              >
                Ke Kursus Saya
              </button>
            </div>
          </div>
        </div>
      )}
    </CheckoutLayout>
  )
}

export default Payment
