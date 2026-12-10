import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiAlertCircle,
  FiArrowRight,
  FiBookOpen,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiFileText,
  FiLoader,
  FiTag,
  FiUser,
} from 'react-icons/fi'
import DashboardLayout from '../../../components/DashboardLayout'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { Textarea } from '../../../components/ui/textarea'
import { getMe } from '../../../utils/api/auth'
import {
  getAllCategories,
  getSubcategoriesByCategory,
} from '../../../utils/api/content'
import { addCourse } from '../../../utils/api/courses'
import { toast } from 'react-toastify'
import { useMentorApproval } from '../../../hooks/useMentorApproval'
import { plainTextToHtml } from '../../../utils/richText'

interface CategoryOption {
  id: string | number
  name: string
}

const STEP_META = [
  { title: 'Judul Kursus', desc: 'Tentukan judul yang jelas dan mudah dipahami.', Icon: FiBookOpen },
  { title: 'Deskripsi', desc: 'Jelaskan secara singkat apa yang akan dipelajari peserta.', Icon: FiFileText },
  { title: 'Kategori', desc: 'Pilih kategori dan subkategori kursus Anda.', Icon: FiTag },
]

const REQUIRED_MENTOR_FIELDS = ['name', 'email', 'phone_number', 'address', 'affiliate'] as const

const AddCourse: React.FC = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState({
    title: '',
    description: '',
    category_id: '',
    sub_category_id: '',
  })
  const [step, setStep] = useState(1)
  const [formError, setFormError] = useState<string | null>(null)
  const [formLoading, setFormLoading] = useState(false)
  const [categories, setCategories] = useState<CategoryOption[]>([])
  const [subcategories, setSubcategories] = useState<CategoryOption[]>([])
  const [categoryError, setCategoryError] = useState<string | null>(null)
  const [subcategoryLoading, setSubcategoryLoading] = useState(false)
  const [profileData, setProfileData] = useState<Record<string, unknown> | null>(null)
  const [profileLoading, setProfileLoading] = useState(true)
  const approval = useMentorApproval()

  // Dibuka lewat URL langsung oleh mentor yang belum disetujui: kembali ke daftar kursus
  useEffect(() => {
    if (approval.isMentor && !approval.loading && !approval.canCreateCourse) {
      toast.info('Akun mentor Anda masih ditinjau admin. Kursus bisa dibuat setelah akun disetujui.', {
        toastId: 'mentor-awaiting-approval',
      })
      navigate('/courses-dashboard', { replace: true })
    }
  }, [approval.isMentor, approval.loading, approval.canCreateCourse, navigate])

  useEffect(() => {
    getAllCategories()
      .then((data) => setCategories(Array.isArray(data) ? data : []))
      .catch((err: unknown) => {
        setCategories([])
        setCategoryError((err as { message?: string })?.message || 'Gagal memuat kategori')
      })

    getMe()
      .then((res) => setProfileData(res?.data || res || null))
      .catch(() => setProfileData(null))
      .finally(() => setProfileLoading(false))
  }, [])

  useEffect(() => {
    if (!form.category_id) {
      setSubcategories([])
      setForm((prev) => ({ ...prev, sub_category_id: '' }))
      return
    }
    setSubcategoryLoading(true)
    setSubcategories([])
    setForm((prev) => ({ ...prev, sub_category_id: '' }))
    getSubcategoriesByCategory(form.category_id)
      .then((data) => setSubcategories(Array.isArray(data) ? data : []))
      .catch(() => setSubcategories([]))
      .finally(() => setSubcategoryLoading(false))
  }, [form.category_id])

  const userRole = localStorage.getItem('role') || 'participant'
  const profileCompletion = (() => {
    if (userRole !== 'mentor') return 100
    if (!profileData) return 0
    const filled = REQUIRED_MENTOR_FIELDS.filter((f) => {
      const val = profileData[f]
      return typeof val === 'string' && val.trim() !== ''
    }).length
    return Math.round((filled / REQUIRED_MENTOR_FIELDS.length) * 100)
  })()
  const profileComplete = profileCompletion === 100

  const handleNextStep = () => {
    setFormError(null)
    if (step === 1 && !form.title.trim()) {
      setFormError('Judul kursus wajib diisi')
      return
    }
    if (step === 2 && !form.description.trim()) {
      setFormError('Deskripsi kursus wajib diisi')
      return
    }
    setStep((s) => Math.min(3, s + 1))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!form.title.trim()) return setFormError('Judul kursus wajib diisi')
    if (!form.description.trim()) return setFormError('Deskripsi kursus wajib diisi')
    if (!form.category_id) return setFormError('Kategori wajib dipilih')
    if (!form.sub_category_id) return setFormError('Subkategori wajib dipilih')
    if (subcategoryLoading) return setFormError('Tunggu hingga subkategori selesai dimuat')

    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    if (!token) return setFormError('Sesi habis. Silakan login kembali.')

    try {
      setFormLoading(true)
      const formData = new FormData()
      formData.append('title', form.title.trim())
      formData.append('description', plainTextToHtml(form.description.trim()))
      formData.append('category_id', form.category_id)
      formData.append('sub_category_id', form.sub_category_id)
      formData.append('price', '0')
      formData.append('language', 'Indonesia')

      const response = await addCourse(formData)
      const courseData = response?.data || response
      if (!courseData) throw new Error('Response kosong dari server')
      localStorage.setItem('lastCourse', JSON.stringify(courseData))
      navigate('/plan-course/intended-learners', { state: { course: courseData } })
    } catch (err: unknown) {
      const eObj = err as { errors?: Record<string, string | string[]>; message?: string }
      if (eObj?.errors) {
        const msg = Object.values(eObj.errors).flat().join(', ')
        setFormError(msg || 'Validasi gagal')
      } else {
        setFormError(eObj?.message || 'Gagal membuat kursus')
      }
    } finally {
      setFormLoading(false)
    }
  }

  const currentMeta = STEP_META[step - 1]
  const StepIcon = currentMeta.Icon

  return (
    <DashboardLayout title="Tambah Kursus">
      <div className="w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <Badge variant="eyebrow">COURSE BUILDER</Badge>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A] mt-1">
              Buat Kursus Baru
            </h1>
            <p className="text-sm text-[#4A5A4A]">
              Lengkapi informasi dasar sebelum menyusun kurikulum dan harga kursus.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={() => navigate('/courses-dashboard')}>
            <FiChevronLeft className="w-4 h-4" />
            <span>Kembali</span>
          </Button>
        </div>

        {profileLoading ? (
          <Card>
            <CardContent className="p-8 text-center text-sm text-[#4A5A4A]">
              <FiLoader className="w-6 h-6 animate-spin text-[#587B18] mx-auto mb-2" />
              Memeriksa kelengkapan profil...
            </CardContent>
          </Card>
        ) : !profileComplete ? (
          <Card className="border-amber-200 bg-amber-50/40">
            <CardContent className="p-6 space-y-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
                  <FiUser className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-[#1A1F1A]">
                    Lengkapi Profil Mentor Terlebih Dahulu ({profileCompletion}%)
                  </h2>
                  <p className="text-sm text-[#4A5A4A]">
                    Sebelum membuat kursus baru, pastikan nama, email, nomor HP, alamat, dan afiliasi Anda sudah terisi lengkap.
                  </p>
                </div>
              </div>
              <Button variant="primary" onClick={() => navigate('/profile')}>
                <span>Lengkapi Profil</span>
                <FiArrowRight className="w-4 h-4" />
              </Button>
            </CardContent>
          </Card>
        ) : (
          <>
            {/* Step Indicator */}
            <div className="grid grid-cols-3 gap-3">
              {STEP_META.map((item, idx) => {
                const sNum = idx + 1
                const done = sNum < step
                const active = sNum === step
                return (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => sNum < step && setStep(sNum)}
                    disabled={sNum > step}
                    className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                      active
                        ? 'bg-[#F0F7E0] border-[#587B18] text-[#1A4602]'
                        : done
                          ? 'bg-white border-[#DDEADD] text-[#1A1F1A] hover:bg-[#F7FAF7]'
                          : 'bg-[#F7FAF7] border-[#DDEADD] text-[#4A5A4A] opacity-70'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        done || active
                          ? 'bg-[#587B18] text-white'
                          : 'bg-[#DDEADD] text-[#4A5A4A]'
                      }`}
                    >
                      {done ? <FiCheck className="w-3.5 h-3.5" /> : sNum}
                    </span>
                    <span className="text-xs sm:text-sm font-semibold truncate">
                      {item.title}
                    </span>
                  </button>
                )
              })}
            </div>

            <Card>
              <CardContent className="p-6">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="flex items-center gap-3 pb-4 border-b border-[#DDEADD]">
                    <div className="w-10 h-10 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                      <StepIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="text-base font-bold text-[#1A1F1A]">
                        Langkah {step}: {currentMeta.title}
                      </h2>
                      <p className="text-xs text-[#4A5A4A]">{currentMeta.desc}</p>
                    </div>
                  </div>

                  {formError && (
                    <div className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
                      <FiAlertCircle className="w-4 h-4 shrink-0" />
                      <span>{formError}</span>
                    </div>
                  )}

                  {step === 1 && (
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-[#1A1F1A]">
                        Judul Kursus *
                      </label>
                      <Input
                        name="title"
                        placeholder="Contoh: Dasar Budidaya Hidroponik Modern"
                        value={form.title}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, title: e.target.value }))
                          if (formError) setFormError(null)
                        }}
                      />
                    </div>
                  )}

                  {step === 2 && (
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-[#1A1F1A]">
                        Deskripsi Kursus *
                      </label>
                      <Textarea
                        name="description"
                        rows={5}
                        placeholder="Jelaskan target belajar, materi utama, dan manfaat kursus..."
                        value={form.description}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, description: e.target.value }))
                          if (formError) setFormError(null)
                        }}
                      />
                    </div>
                  )}

                  {step === 3 && (
                    <div className="space-y-4">
                      {categoryError && (
                        <p className="text-xs text-red-600">{categoryError}</p>
                      )}
                      <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-[#1A1F1A]">
                          Kategori *
                        </label>
                        <select
                          name="category_id"
                          value={form.category_id}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, category_id: e.target.value }))
                            if (formError) setFormError(null)
                          }}
                          className="w-full h-11 px-3.5 rounded-xl border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                        >
                          <option value="">-- Pilih Kategori --</option>
                          {categories.map((cat) => (
                            <option key={cat.id} value={String(cat.id)}>
                              {cat.name}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1.5">
                        <label className="block text-sm font-semibold text-[#1A1F1A]">
                          Subkategori *
                        </label>
                        <select
                          name="sub_category_id"
                          value={form.sub_category_id}
                          disabled={!form.category_id || subcategoryLoading}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, sub_category_id: e.target.value }))
                            if (formError) setFormError(null)
                          }}
                          className="w-full h-11 px-3.5 rounded-xl border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] disabled:bg-[#F7FAF7] focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                        >
                          <option value="">
                            {subcategoryLoading
                              ? 'Memuat subkategori...'
                              : '-- Pilih Subkategori --'}
                          </option>
                          {subcategories.map((sub) => (
                            <option key={sub.id} value={String(sub.id)}>
                              {sub.name}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-4 border-t border-[#DDEADD]">
                    <Button
                      type="button"
                      variant="outline"
                      disabled={step === 1 || formLoading}
                      onClick={() => {
                        setFormError(null)
                        setStep((s) => Math.max(1, s - 1))
                      }}
                    >
                      <FiChevronLeft className="w-4 h-4" />
                      <span>Sebelumnya</span>
                    </Button>

                    {step < 3 ? (
                      <Button type="button" variant="primary" onClick={handleNextStep}>
                        <span>Lanjutkan</span>
                        <FiChevronRight className="w-4 h-4" />
                      </Button>
                    ) : (
                      <Button type="submit" variant="primary" disabled={formLoading}>
                        {formLoading ? (
                          <>
                            <FiLoader className="w-4 h-4 animate-spin" />
                            <span>Menyimpan...</span>
                          </>
                        ) : (
                          <>
                            <FiCheck className="w-4 h-4" />
                            <span>Buat Kursus</span>
                          </>
                        )}
                      </Button>
                    )}
                  </div>
                </form>
              </CardContent>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default AddCourse
