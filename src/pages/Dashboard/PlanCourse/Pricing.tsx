import React, { useEffect, useState } from 'react'
import { Coins, Save } from 'lucide-react'
import { useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { getCourseById, updateCourse } from '../../../utils/api/courses/courseApi'

interface CourseData {
  id: string | number
  title?: string
  description?: string
  language?: string
  level?: string
  category_id?: string | number
  sub_category_id?: string | number
  topic?: string
  price?: number | string
  original_price?: number | string
  discount?: number | string
}

const Pricing: React.FC = () => {
  const location = useLocation()
  const course: CourseData | null = (() => {
    const fromState = (location.state as { course?: CourseData } | null)?.course
    if (fromState?.id) {
      localStorage.setItem('lastCourse', JSON.stringify(fromState))
      return fromState
    }
    try {
      const saved = localStorage.getItem('lastCourse')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })()

  const initialIsFree = (() => {
    const num = Number(course?.price || 0)
    return Number.isNaN(num) || num <= 0
  })()

  const [liveCourse, setLiveCourse] = useState<CourseData | null>(course)
  const [priceType, setPriceType] = useState<'free' | 'paid'>(initialIsFree ? 'free' : 'paid')
  const [price, setPrice] = useState<string>(
    initialIsFree ? '' : String(course?.original_price || course?.price || ''),
  )
  const [discount, setDiscount] = useState<string>(
    course?.discount ? String(course.discount) : '',
  )
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    if (!course?.id) return
    let active = true
    getCourseById(course.id)
      .then((res) => {
        if (!active || !res) return
        const fresh: CourseData =
          typeof res === 'object' && 'data' in res && res.data ? res.data : res
        if (!fresh?.id) return
        const merged = { ...course, ...fresh }
        setLiveCourse(merged)
        const num = Number(merged.price || 0)
        const isFree = Number.isNaN(num) || num <= 0
        setPriceType(isFree ? 'free' : 'paid')
        setPrice(isFree ? '' : String(merged.original_price || merged.price || ''))
        setDiscount(merged.discount ? String(merged.discount) : '')
        localStorage.setItem('lastCourse', JSON.stringify(merged))
      })
      .catch(() => {})
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id])

  const numericOriginal = priceType === 'free' ? 0 : Math.max(0, Number(price) || 0)
  const numericDiscount =
    priceType === 'free' ? 0 : Math.min(100, Math.max(0, Number(discount) || 0))
  const finalPrice = Math.max(
    0,
    Math.round(numericOriginal - (numericOriginal * numericDiscount) / 100),
  )

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!course?.id) {
      toast.error('Kursus tidak ditemukan.')
      return
    }
    if (priceType === 'paid' && numericOriginal <= 0) {
      toast.error('Masukkan harga kursus yang valid (> 0).')
      return
    }

    setLoading(true)
    try {
      const base = liveCourse || course
      const levelRaw = (base.level || '').toLowerCase()
      const normalizedLevel = levelRaw.includes('menengah') || levelRaw === 'intermediate'
        ? 'intermediate'
        : levelRaw.includes('lanjut') || levelRaw === 'advanced'
          ? 'advanced'
          : 'beginner'

      const updateData = {
        _method: 'PUT',
        price: finalPrice,
        original_price: numericOriginal,
        discount: numericDiscount,
        title: course.title,
        description: course.description,
        language: course.language || 'Indonesia',
        level: normalizedLevel,
        category_id: course.category_id ? Number(course.category_id) : undefined,
        sub_category_id: course.sub_category_id ? Number(course.sub_category_id) : undefined,
        topic: course.topic || '',
      }

      await updateCourse(course.id, updateData)
      localStorage.setItem(
        `pricingForm_${course.id}`,
        JSON.stringify({ priceType, price, currency: 'IDR', discount }),
      )
      toast.success('Pengaturan harga berhasil disimpan!')
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Gagal menyimpan harga')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PlanCourseLayout title="Harga">
      <form onSubmit={handleSave} className="max-w-3xl mx-auto space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Harga Kursus
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Tentukan apakah kursus ini gratis atau berbayar beserta diskonnya.
            </p>
          </div>
          <Button type="submit" size="sm" disabled={loading} className="gap-1.5 self-start sm:self-auto">
            <Save className="w-4 h-4" />
            <span>{loading ? 'Menyimpan...' : 'Simpan Harga'}</span>
          </Button>
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A] flex items-center gap-2">
              <Coins className="w-4 h-4 text-[#587B18]" />
              <span>Model Harga</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  key: 'free' as const,
                  title: 'Gratis',
                  desc: 'Semua peserta dapat mengakses kursus tanpa biaya.',
                },
                {
                  key: 'paid' as const,
                  title: 'Berbayar',
                  desc: 'Tetapkan harga jual dan diskon opsional (IDR).',
                },
              ].map((opt) => {
                const active = priceType === opt.key
                return (
                  <button
                    key={opt.key}
                    type="button"
                    onClick={() => setPriceType(opt.key)}
                    className={`rounded-xl border p-4 text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#587B18] bg-[#F0F7E0]'
                        : 'border-[#DDEADD] bg-white hover:bg-[#F7FAF7]'
                    }`}
                  >
                    <p className={`text-sm font-bold ${active ? 'text-[#1A4602]' : 'text-[#1A1F1A]'}`}>
                      {opt.title}
                    </p>
                    <p className="text-xs text-[#4A5A4A] mt-1">{opt.desc}</p>
                  </button>
                )
              })}
            </div>

            {priceType === 'paid' && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                    Harga Normal (IDR)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    required
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="Contoh: 250000"
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                    Diskon (%) — Opsional
                  </label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    placeholder="0 - 100"
                    className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                  />
                </div>

                <div className="sm:col-span-2 rounded-xl border border-[#DDEADD] bg-[#F7FAF7] p-4 flex items-center justify-between">
                  <span className="text-xs font-medium text-[#4A5A4A]">Harga Akhir Ditampilkan</span>
                  <span className="text-lg font-extrabold text-[#1A4602]">
                    Rp {finalPrice.toLocaleString('id-ID')}
                  </span>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </form>
    </PlanCourseLayout>
  )
}

export default Pricing
