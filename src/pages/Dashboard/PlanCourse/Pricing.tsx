import React, { useEffect, useId, useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import {
  AlertTriangle,
  ArrowRight,
  BadgePercent,
  Check,
  CircleDollarSign,
  Gift,
  Info,
  Loader2,
  RotateCcw,
  Save,
  TicketPercent,
  Wallet,
} from 'lucide-react'
import { toast } from 'react-toastify'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { getCourseById, updateCourse } from '../../../utils/api/courses/courseApi'
import { getCouponsByCourseId } from '../../../utils/api/management/coupon'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import {
  LOW_PRICE_WARNING,
  clampDiscount,
  computeFinalPrice,
  formatRupiahPlain,
  formatThousands,
  parseRupiahInput,
  pricingPayload,
  readSavedPricing,
  validatePricing,
  type PriceType,
} from '../../../utils/pricing'

interface CourseData {
  id: string | number
  title?: string
  thumbnail?: string
  price?: number | string
  original_price?: number | string
  discount?: number | string
}

interface CouponItem {
  id: string | number
  code?: string
  is_active?: boolean | number
  end_date?: string | null
}

const PRICE_PRESETS = [99000, 149000, 249000, 499000]
const DISCOUNT_PRESETS = [0, 10, 25, 50]

const readStoredCourse = (stateCourse?: CourseData): CourseData | null => {
  if (stateCourse?.id) {
    localStorage.setItem('lastCourse', JSON.stringify(stateCourse))
    return stateCourse
  }
  try {
    const saved = localStorage.getItem('lastCourse')
    return saved ? JSON.parse(saved) : null
  } catch {
    return null
  }
}

const isCouponActive = (c: CouponItem) => {
  if (c.is_active === false || c.is_active === 0) return false
  if (!c.end_date) return true
  const end = new Date(c.end_date.replace(' ', 'T'))
  return Number.isNaN(end.getTime()) || end.getTime() >= Date.now()
}

const ModelOption: React.FC<{
  active: boolean
  onSelect: () => void
  icon: React.ElementType
  title: string
  desc: string
  points: string[]
}> = ({ active, onSelect, icon: Icon, title, desc, points }) => (
  <button
    type="button"
    role="radio"
    aria-checked={active}
    onClick={onSelect}
    className={`group relative flex h-full flex-col rounded-2xl border-2 p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#C9D829] ${
      active ? 'border-[#587B18] bg-[#F4F7EA]' : 'border-[#DDEADD] bg-white hover:border-[#9DB85A] hover:bg-[#F7FAF7]'
    }`}
  >
    <span
      className={`absolute right-4 top-4 flex h-5 w-5 items-center justify-center rounded-full border-2 transition ${
        active ? 'border-[#587B18] bg-[#587B18] text-white' : 'border-[#C9D1C9] bg-white'
      }`}
      aria-hidden="true"
    >
      {active && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
    <span
      className={`flex h-10 w-10 items-center justify-center rounded-xl ${
        active ? 'bg-[#587B18] text-white' : 'bg-[#F4F7EA] text-[#587B18]'
      }`}
    >
      <Icon className="h-5 w-5" aria-hidden="true" />
    </span>
    <span className={`mt-3 text-base font-bold ${active ? 'text-[#1A4602]' : 'text-[#1A1F1A]'}`}>{title}</span>
    <span className="mt-0.5 text-sm text-[#4A5A4A]">{desc}</span>
    <ul className="mt-3 space-y-1.5">
      {points.map((p) => (
        <li key={p} className="flex items-start gap-2 text-xs text-[#4A5A4A]">
          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#587B18]" aria-hidden="true" />
          {p}
        </li>
      ))}
    </ul>
  </button>
)

const Chip: React.FC<{ active: boolean; onClick: () => void; children: React.ReactNode }> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    aria-pressed={active}
    className={`rounded-full border px-3 py-1 text-xs font-bold transition ${
      active
        ? 'border-[#587B18] bg-[#587B18] text-white'
        : 'border-[#DDEADD] bg-white text-[#4A5A4A] hover:border-[#587B18] hover:text-[#587B18]'
    }`}
  >
    {children}
  </button>
)

const Row: React.FC<{ label: string; value: React.ReactNode; tone?: 'muted' | 'accent' | 'strong' }> = ({ label, value, tone }) => (
  <div className="flex items-center justify-between gap-3 text-sm">
    <span className="text-[#4A5A4A]">{label}</span>
    <span
      className={
        tone === 'accent' ? 'font-semibold text-[#587B18]' : tone === 'strong' ? 'text-base font-extrabold text-[#1A4602]' : 'font-semibold text-[#1A1F1A]'
      }
    >
      {value}
    </span>
  </div>
)

const Pricing: React.FC = () => {
  const location = useLocation()
  const [course] = useState<CourseData | null>(() =>
    readStoredCourse((location.state as { course?: CourseData } | null)?.course),
  )
  const courseId = course?.id ? String(course.id) : undefined
  const priceId = useId()
  const discountId = useId()

  const [liveCourse, setLiveCourse] = useState<CourseData | null>(course)
  const [saved, setSaved] = useState(() => readSavedPricing(course))
  const [priceType, setPriceType] = useState<PriceType>(saved.type)
  const [original, setOriginal] = useState<number>(saved.original)
  const [discount, setDiscount] = useState<number>(saved.discount)
  const [touched, setTouched] = useState(false)
  const [loading, setLoading] = useState(false)

  // Selalu pakai data kursus terbaru dari server (localStorage bisa basi)
  useEffect(() => {
    if (!courseId) return
    let active = true
    getCourseById(courseId)
      .then((res: any) => {
        const fresh: CourseData | undefined = res && typeof res === 'object' && 'data' in res && res.data ? res.data : res
        if (!active || !fresh?.id) return
        const merged = { ...course, ...fresh } as CourseData
        setLiveCourse(merged)
        const next = readSavedPricing(merged)
        setSaved(next)
        setPriceType(next.type)
        setOriginal(next.original)
        setDiscount(next.discount)
        localStorage.setItem('lastCourse', JSON.stringify(merged))
      })
      .catch(() => {})
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courseId])

  const couponsQuery = useQuery({
    queryKey: ['coupons', String(courseId)],
    enabled: Boolean(courseId),
    queryFn: async () => {
      const response = await getCouponsByCourseId(courseId)
      return (response?.data || []) as CouponItem[]
    },
  })
  const activeCoupons = (couponsQuery.data ?? []).filter(isCouponActive).length

  const finalPrice = priceType === 'free' ? 0 : computeFinalPrice(original, discount)
  const savings = priceType === 'free' ? 0 : Math.max(0, original - finalPrice)
  const savedFinal = saved.type === 'free' ? 0 : computeFinalPrice(saved.original, saved.discount)
  const issue = validatePricing(priceType, original, discount)
  const dirty = useMemo(() => {
    if (priceType !== saved.type) return true
    if (priceType === 'free') return false
    return original !== saved.original || discount !== saved.discount
  }, [priceType, original, discount, saved])
  const lowPrice = priceType === 'paid' && original > 0 && !issue && finalPrice < LOW_PRICE_WARNING

  const reset = () => {
    setPriceType(saved.type)
    setOriginal(saved.original)
    setDiscount(saved.discount)
    setTouched(false)
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setTouched(true)
    if (!courseId) {
      toast.error('Kursus tidak ditemukan. Buka kembali dari halaman Kursus.')
      return
    }
    if (issue) {
      toast.error(issue.message)
      return
    }
    setLoading(true)
    try {
      const payload = pricingPayload(priceType, original, discount)
      // Hanya kolom harga: field lain dari localStorage bisa basi dan menimpa data terbaru
      await updateCourse(courseId, { _method: 'PUT', ...payload })
      const next = readSavedPricing(payload)
      setSaved(next)
      setTouched(false)
      const merged = { ...(liveCourse || course), ...payload } as CourseData
      setLiveCourse(merged)
      localStorage.setItem('lastCourse', JSON.stringify(merged))
      toast.success(
        priceType === 'free'
          ? 'Kursus sekarang gratis untuk semua peserta.'
          : `Harga disimpan: ${formatRupiahPlain(payload.price)} per peserta.`,
      )
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan harga')
    } finally {
      setLoading(false)
    }
  }

  const showPriceError = touched && issue?.field === 'price'
  const showDiscountError = issue?.field === 'discount'
  const thumbnail = liveCourse?.thumbnail ? getAssetUrl(liveCourse.thumbnail) : null
  const [thumbFailed, setThumbFailed] = useState(false)

  return (
    <PlanCourseLayout title="Harga">
      <form onSubmit={handleSave} className="w-full space-y-6" noValidate>
        <header className="flex flex-col gap-3 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Harga Kursus</h2>
              <Badge variant={saved.type === 'free' ? 'neutral' : 'success'}>
                {saved.type === 'free' ? 'Gratis' : `Tersimpan ${formatRupiahPlain(savedFinal)}`}
              </Badge>
            </div>
            <p className="mt-1 max-w-2xl text-sm text-[#4A5A4A]">
              Pilih model harga, atur harga normal dan diskon, lalu lihat langsung tampilannya di halaman kursus.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2 self-start whitespace-nowrap lg:self-auto">
            {dirty && (
              <span className="hidden items-center gap-1.5 text-xs font-semibold text-amber-700 md:inline-flex">
                <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" /> Belum disimpan
              </span>
            )}
            {dirty && (
              <Button type="button" size="sm" variant="ghost" onClick={reset} disabled={loading}>
                <RotateCcw className="h-4 w-4" aria-hidden="true" /> Batalkan
              </Button>
            )}
            <Button type="submit" size="sm" disabled={loading || !dirty}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : <Save className="h-4 w-4" aria-hidden="true" />}
              {loading ? 'Menyimpan…' : 'Simpan Harga'}
            </Button>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            {/* Model harga */}
            <section aria-labelledby="pricing-model" className="rounded-[20px] border border-[#DDEADD] bg-white p-5">
              <h3 id="pricing-model" className="flex items-center gap-2 text-base font-bold text-[#1A1F1A]">
                <CircleDollarSign className="h-5 w-5 text-[#587B18]" aria-hidden="true" /> Model harga
              </h3>
              <div role="radiogroup" aria-labelledby="pricing-model" className="mt-4 grid gap-3 sm:grid-cols-2">
                <ModelOption
                  active={priceType === 'free'}
                  onSelect={() => setPriceType('free')}
                  icon={Gift}
                  title="Gratis"
                  desc="Siapa pun bisa langsung belajar tanpa biaya."
                  points={['Pendaftaran langsung aktif', 'Tanpa verifikasi pembayaran', 'Cocok untuk menjaring peserta baru']}
                />
                <ModelOption
                  active={priceType === 'paid'}
                  onSelect={() => setPriceType('paid')}
                  icon={Wallet}
                  title="Berbayar"
                  desc="Tetapkan harga jual dalam Rupiah, bisa dengan diskon."
                  points={['Peserta transfer & unggah bukti', 'Anda verifikasi di menu Pendaftaran', 'Bisa dipadukan dengan kupon']}
                />
              </div>
            </section>

            {priceType === 'paid' ? (
              <section aria-labelledby="pricing-amount" className="space-y-6 rounded-[20px] border border-[#DDEADD] bg-white p-5">
                <h3 id="pricing-amount" className="flex items-center gap-2 text-base font-bold text-[#1A1F1A]">
                  <BadgePercent className="h-5 w-5 text-[#587B18]" aria-hidden="true" /> Harga & diskon
                </h3>

                {/* Harga normal */}
                <div className="space-y-2">
                  <label htmlFor={priceId} className="text-sm font-bold text-[#1A1F1A]">
                    Harga normal
                  </label>
                  <div
                    className={`flex h-12 items-center rounded-xl border bg-white transition focus-within:ring-2 ${
                      showPriceError
                        ? 'border-red-400 focus-within:ring-red-200'
                        : 'border-[#DDEADD] focus-within:border-[#587B18] focus-within:ring-[#C9D829]/50'
                    }`}
                  >
                    <span className="pl-4 pr-2 text-sm font-bold text-[#4A5A4A]">Rp</span>
                    <input
                      id={priceId}
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      value={formatThousands(original)}
                      onChange={(e) => setOriginal(parseRupiahInput(e.target.value))}
                      onBlur={() => setTouched(true)}
                      placeholder="250.000"
                      aria-invalid={showPriceError}
                      aria-describedby={`${priceId}-hint`}
                      className="h-full min-w-0 flex-1 bg-transparent pr-4 text-lg font-bold text-[#1A1F1A] outline-none placeholder:font-normal placeholder:text-[#4A5A4A]/50"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs text-[#4A5A4A]">Cepat:</span>
                    {PRICE_PRESETS.map((value) => (
                      <Chip key={value} active={original === value} onClick={() => setOriginal(value)}>
                        {formatRupiahPlain(value)}
                      </Chip>
                    ))}
                  </div>
                  <p
                    id={`${priceId}-hint`}
                    className={`text-xs ${showPriceError ? 'font-medium text-red-600' : 'text-[#4A5A4A]'}`}
                    role={showPriceError ? 'alert' : undefined}
                  >
                    {showPriceError ? issue?.message : 'Harga sebelum diskon. Tampil dicoret bila Anda memberi diskon.'}
                  </p>
                </div>

                {/* Diskon */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-3">
                    <label htmlFor={discountId} className="text-sm font-bold text-[#1A1F1A]">
                      Diskon <span className="font-normal text-[#4A5A4A]">(opsional)</span>
                    </label>
                    <div className="flex h-10 w-24 items-center rounded-xl border border-[#DDEADD] bg-white focus-within:border-[#587B18] focus-within:ring-2 focus-within:ring-[#C9D829]/50">
                      <input
                        id={discountId}
                        type="text"
                        inputMode="numeric"
                        value={discount ? String(discount) : ''}
                        onChange={(e) => setDiscount(clampDiscount(Number(e.target.value.replace(/\D/g, '')) || 0))}
                        placeholder="0"
                        aria-invalid={showDiscountError}
                        aria-describedby={`${discountId}-hint`}
                        className="h-full min-w-0 flex-1 bg-transparent pl-3 text-right text-base font-bold text-[#1A1F1A] outline-none"
                      />
                      <span className="pl-1 pr-3 text-sm font-bold text-[#4A5A4A]">%</span>
                    </div>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={90}
                    step={5}
                    value={Math.min(discount, 90)}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-full accent-[#587B18]"
                    aria-label="Geser untuk mengatur diskon"
                  />
                  <div className="flex flex-wrap items-center gap-2">
                    {DISCOUNT_PRESETS.map((value) => (
                      <Chip key={value} active={discount === value} onClick={() => setDiscount(value)}>
                        {value === 0 ? 'Tanpa diskon' : `${value}%`}
                      </Chip>
                    ))}
                  </div>
                  <p
                    id={`${discountId}-hint`}
                    className={`text-xs ${showDiscountError ? 'font-medium text-red-600' : 'text-[#4A5A4A]'}`}
                    role={showDiscountError ? 'alert' : undefined}
                  >
                    {showDiscountError
                      ? issue?.message
                      : discount > 0 && original > 0
                        ? `Peserta hemat ${formatRupiahPlain(savings)} dari harga normal.`
                        : 'Diskon tampil sebagai label dan harga coret di halaman kursus.'}
                  </p>
                </div>

                {lowPrice && (
                  <p className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    Harga jual di bawah {formatRupiahPlain(LOW_PRICE_WARNING)}. Pastikan nominal sudah benar, peserta tetap harus
                    transfer dan Anda tetap perlu memverifikasi.
                  </p>
                )}
              </section>
            ) : (
              <section className="flex items-start gap-3 rounded-[20px] border border-[#DDEADD] bg-white p-5">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F4F7EA] text-[#587B18]">
                  <Info className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="text-sm text-[#4A5A4A]">
                  <p className="font-bold text-[#1A1F1A]">Kursus akan tampil “FREE”</p>
                  <p className="mt-1">
                    Peserta cukup klik <strong>Dapatkan</strong> untuk mulai belajar. Harga, diskon, dan kupon tidak berlaku untuk
                    kursus gratis.
                  </p>
                </div>
              </section>
            )}
          </div>

          {/* Pratinjau & ringkasan */}
          <aside className="grid items-start gap-4 md:grid-cols-2 xl:sticky xl:top-24 xl:block xl:space-y-4 xl:self-start">
            <div>
              <p className="mb-2 text-xs font-bold uppercase tracking-[0.12em] text-[#4A5A4A]">Tampilan di halaman kursus</p>
              <div className="overflow-hidden rounded-[20px] border border-[#DDEADD] bg-white shadow-[0_12px_40px_rgba(26,70,2,0.08)]">
                <div className="aspect-[16/9] w-full bg-[#F4F7EA]">
                  {thumbnail && !thumbFailed ? (
                    <img src={thumbnail} alt="" className="h-full w-full object-cover" onError={() => setThumbFailed(true)} />
                  ) : (
                    <div className="flex h-full items-center justify-center text-xs text-[#4A5A4A]">{thumbnail ? "Thumbnail tidak dapat dimuat" : "Belum ada thumbnail"}</div>
                  )}
                </div>
                <div className="space-y-3 p-4">
                  <p className="line-clamp-2 text-sm font-semibold text-[#1A1F1A]">{liveCourse?.title || 'Judul kursus'}</p>
                  <div aria-live="polite">
                    {priceType === 'free' || finalPrice === 0 ? (
                      <p className="text-3xl font-bold text-[#1A4602]">FREE</p>
                    ) : (
                      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                        <span className="text-3xl font-bold text-[#1A4602]">{formatRupiahPlain(finalPrice)}</span>
                        {discount > 0 && (
                          <span className="text-base text-[#4A5A4A]/60 line-through">{formatRupiahPlain(original)}</span>
                        )}
                      </div>
                    )}
                    {priceType === 'paid' && discount > 0 && finalPrice > 0 && (
                      <span className="mt-2 inline-block rounded-full bg-[#F4F7EA] px-2.5 py-1 text-xs font-semibold text-[#1A4602]">
                        Diskon {discount}%
                      </span>
                    )}
                  </div>
                  <div className="rounded-full bg-[#587B18] py-3 text-center text-sm font-semibold text-white" aria-hidden="true">
                    {priceType === 'free' ? 'Dapatkan' : 'Beli Sekarang'}
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 rounded-[20px] border border-[#DDEADD] bg-white p-4">
              <p className="text-sm font-bold text-[#1A1F1A]">Rincian</p>
              {priceType === 'free' ? (
                <Row label="Harga jual" value="Gratis" tone="strong" />
              ) : (
                <>
                  <Row label="Harga normal" value={original > 0 ? formatRupiahPlain(original) : '—'} />
                  <Row label={`Diskon ${discount}%`} value={discount > 0 ? `−${formatRupiahPlain(savings)}` : '—'} tone="accent" />
                  <div className="border-t border-dashed border-[#DDEADD]" />
                  <Row label="Harga jual" value={formatRupiahPlain(finalPrice)} tone="strong" />
                </>
              )}
              {dirty && (
                <p className="flex items-center gap-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800">
                  Sebelumnya {saved.type === 'free' ? 'Gratis' : formatRupiahPlain(savedFinal)}
                  <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  <strong>{priceType === 'free' || finalPrice === 0 ? 'Gratis' : formatRupiahPlain(finalPrice)}</strong>
                </p>
              )}
            </div>

            {priceType === 'paid' && (
              <div className="flex items-start gap-3 rounded-[20px] border border-[#DDEADD] bg-white p-4">
                <TicketPercent className="mt-0.5 h-5 w-5 shrink-0 text-[#587B18]" aria-hidden="true" />
                <div className="text-sm">
                  <p className="font-bold text-[#1A1F1A]">
                    {couponsQuery.isPending ? 'Memuat kupon…' : `${activeCoupons} kupon aktif`}
                  </p>
                  <p className="mt-0.5 text-xs text-[#4A5A4A]">Potongan kupon dihitung dari harga jual di atas.</p>
                  <Link
                    to="/plan-course/coupons"
                    className="mt-1.5 inline-flex items-center gap-1 text-xs font-semibold text-[#587B18] hover:text-[#1A4602]"
                  >
                    Kelola kupon <ArrowRight className="h-3 w-3" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            )}
          </aside>
        </div>
      </form>
    </PlanCourseLayout>
  )
}

export default Pricing
