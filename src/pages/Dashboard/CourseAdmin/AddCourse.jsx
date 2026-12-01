import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { addCourse } from '../../../utils/api/courses'
import {
  getAllCategories,
  getSubcategoriesByCategory,
} from '../../../utils/api/content'
import Sidebar from '../../../components/Sidebar'
import { getMe } from '../../../utils/api/auth'
import {
  FiUser,
  FiAlertCircle,
  FiArrowRight,
  FiBookOpen,
  FiFileText,
  FiTag,
  FiCheck,
  FiChevronRight,
  FiChevronLeft,
  FiLoader,
} from 'react-icons/fi'

const stepTitles = ['Judul Kursus', 'Deskripsi', 'Kategori']
const stepIcons = [FiBookOpen, FiFileText, FiTag]

const initialForm = {
  title: '',
  description: '',
  category_id: '',
  sub_category_id: '',
}

const AddCourse = () => {
  const navigate = useNavigate()
  const [form, setForm] = useState(initialForm)
  const [addStep, setAddStep] = useState(1)
  const [formError, setFormError] = useState(null)
  const [formLoading, setFormLoading] = useState(false)
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [categoryError, setCategoryError] = useState(null)
  const [subcategoryLoading, setSubcategoryLoading] = useState(false)

  // State untuk profile validation
  const [profileData, setProfileData] = useState(null)
  const [profileLoading, setProfileLoading] = useState(true)

  // Animation states
  const [isStepChanging, setIsStepChanging] = useState(false)

  // Fetch profile data
  const fetchProfile = async () => {
    try {
      const data = await getMe()
      const userData = data.data || data
      setProfileData(userData)
    } catch {
      // Error handling is not needed for profile fetch
    } finally {
      setProfileLoading(false)
    }
  }

  // Helper function untuk mengecek kelengkapan profile mentor
  const isProfileComplete = () => {
    if (!profileData) return false

    const userRole = localStorage.getItem('role') || 'participant'
    if (userRole === 'admin') return true

    if (userRole === 'mentor') {
      const requiredFields = [
        'name',
        'email',
        'phone_number',
        'address',
        'affiliate',
      ]

      const result = requiredFields.every((field) => {
        const value = profileData[field]
        return (
          value && value.trim() !== '' && value !== null && value !== undefined
        )
      })

      return result
    }

    return true
  }

  // Helper function untuk menghitung persentase kelengkapan profile
  const getProfileCompletionPercentage = () => {
    if (!profileData) return 0

    const userRole = localStorage.getItem('role') || 'participant'
    if (userRole === 'admin') return 100

    if (userRole === 'mentor') {
      const requiredFields = [
        'name',
        'email',
        'phone_number',
        'address',
        'affiliate',
      ]

      const completedFields = requiredFields.filter((field) => {
        const value = profileData[field]
        return (
          value && value.trim() !== '' && value !== null && value !== undefined
        )
      }).length

      return Math.round((completedFields / requiredFields.length) * 100)
    }

    return 100
  }

  // Fetch categories from backend
  useEffect(() => {
    getAllCategories()
      .then((data) => setCategories(data || []))
      .catch((err) => {
        setCategories([])
        setCategoryError(err.message || 'Gagal memuat kategori')
      })

    fetchProfile()
  }, [])

  // Fetch subcategories when category changes
  useEffect(() => {
    if (form.category_id) {
      setSubcategoryLoading(true)
      setSubcategories([])
      setForm((prev) => ({ ...prev, sub_category_id: '' }))

      getSubcategoriesByCategory(form.category_id)
        .then((data) => {
          setSubcategories(data || [])
        })
        .catch(() => {
          setSubcategories([])
        })
        .finally(() => {
          setSubcategoryLoading(false)
        })
    } else {
      setSubcategories([])
      setForm((prev) => ({ ...prev, sub_category_id: '' }))
    }
  }, [form.category_id])

  // Step info
  const stepIndex = addStep - 1
  const stepTitle = stepTitles[stepIndex]
  const StepIcon = stepIcons[stepIndex]
  const progress = ((addStep - 1) / (3 - 1)) * 100

  // Handler
  const handleFormChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
    if (formError) setFormError(null)
  }

  const handleNextAddStep = async () => {
    setFormError(null)

    // Validation
    if (addStep === 1 && !form.title.trim()) {
      setFormError('Judul kursus wajib diisi')
      return
    }
    if (addStep === 2 && !form.description.trim()) {
      setFormError('Deskripsi kursus wajib diisi')
      return
    }
    if (addStep === 3) {
      if (!form.category_id) {
        setFormError('Kategori wajib dipilih')
        return
      }
      if (!form.sub_category_id) {
        setFormError('Subkategori wajib dipilih')
        return
      }
    }

    // Step transition animation
    setIsStepChanging(true)
    setTimeout(() => {
      setAddStep((s) => Math.min(3, s + 1))
      setIsStepChanging(false)
    }, 150)
  }

  const handleBackAddStep = () => {
    setFormError(null)
    setIsStepChanging(true)
    setTimeout(() => {
      setAddStep((s) => Math.max(1, s - 1))
      setIsStepChanging(false)
    }, 150)
  }

  const handleFormSubmit = async (e) => {
    e.preventDefault()
    setFormError(null)
    setFormLoading(true)

    try {
      const { title, description, category_id, sub_category_id } = form
      const token = localStorage.getItem('token')

      // Validasi final
      if (!title.trim()) throw new Error('Judul kursus wajib diisi')
      if (!description.trim()) throw new Error('Deskripsi kursus wajib diisi')
      if (!category_id) throw new Error('Kategori wajib dipilih')
      if (!sub_category_id) throw new Error('Subkategori wajib dipilih')
      if (subcategoryLoading)
        throw new Error('Tunggu hingga subkategori selesai dimuat')
      if (subcategories.length === 0 && category_id) {
        throw new Error('Tidak ada subkategori tersedia untuk kategori ini')
      }
      if (!token)
        throw new Error('Token tidak ditemukan. Silakan login kembali.')

      // Siapkan payload
      const formData = new FormData()
      formData.append('title', title.trim())
      formData.append('description', description.trim())
      formData.append('category_id', category_id)
      formData.append('sub_category_id', sub_category_id)
      formData.append('price', '0')
      formData.append('language', 'Indonesia') // Set default language

      // Kirim ke backend
      const response = await addCourse(formData)

      if (response) {
        const courseData = response.data || response
        localStorage.setItem('lastCourse', JSON.stringify(courseData))
        navigate('/plan-course/intended-learners', { state: { course: courseData } })
      } else {
        throw new Error('Response kosong dari server')
      }
    } catch (err) {
      if (err.errors) {
        const errorMessages = []
        for (const [field, messages] of Object.entries(err.errors)) {
          const fieldName =
            {
              category_id: 'Kategori',
              sub_category_id: 'Subkategori',
              title: 'Judul',
              description: 'Deskripsi',
            }[field] || field

          const errorText = Array.isArray(messages)
            ? messages.join(', ')
            : messages
          errorMessages.push(`${fieldName}: ${errorText}`)
        }
        setFormError(
          '❌ Gagal menyimpan course:\n\n' + errorMessages.join('\n'),
        )
      } else if (err.message) {
        setFormError('❌ Gagal menyimpan course:\n\n' + err.message)
      } else {
        setFormError(
          '❌ Gagal menyimpan course:\n\nTerjadi kesalahan yang tidak diketahui',
        )
      }
    } finally {
      setFormLoading(false)
    }
  }

  // Loading state
  if (profileLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex items-center justify-center min-h-screen px-4">
          <div className="text-center">
            <div className="relative">
              <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-200 border-t-pink-600 mx-auto mb-4"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <FiUser className="w-6 h-6 text-pink-600" />
              </div>
            </div>
            <p className="text-gray-600 font-medium">Memuat data profile...</p>
          </div>
        </div>
      </div>
    )
  }

  // Profile incomplete alert
  if (!isProfileComplete()) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
        <div className="flex flex-col justify-center items-center min-h-screen px-4 py-8 sm:px-6 lg:px-8">
          <div className="w-full max-w-3xl">
            <div className="bg-gradient-to-r from-amber-50 via-orange-50 to-yellow-50 border border-amber-200 rounded-lg p-6 sm:p-8 shadow-lg backdrop-blur-sm">
              <div className="flex flex-col sm:flex-row items-start gap-6">
                <div className="flex-shrink-0">
                  <div className="w-16 h-16 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex items-center justify-center shadow-lg">
                    <FiAlertCircle className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="flex-1 w-full">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-3">
                    <h2 className="text-2xl font-bold text-gray-900">
                      Lengkapi Data Profile Anda
                    </h2>
                    <div className="flex items-center gap-2">
                      <div className="w-12 h-12 bg-white rounded-md flex items-center justify-center shadow-sm">
                        <span className="text-lg font-bold text-amber-600">
                          {getProfileCompletionPercentage()}%
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-gray-700 mb-6 text-lg">
                    Untuk dapat menambahkan course, mohon lengkapi data profile
                    Anda terlebih dahulu.
                  </p>

                  {/* Enhanced Progress Bar */}
                  <div className="mb-6">
                    <div className="flex justify-between text-sm font-medium text-gray-700 mb-3">
                      <span>Progres Profile</span>
                      <span>{getProfileCompletionPercentage()}% Selesai</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-md h-4 shadow-inner">
                      <div
                        className="bg-gradient-to-r from-amber-500 to-orange-500 h-4 rounded-md transition-all duration-500 shadow-sm"
                        style={{
                          width: `${getProfileCompletionPercentage()}%`,
                        }}
                      >
                        <div className="h-full bg-gradient-to-r from-white/20 to-transparent rounded-md"></div>
                      </div>
                    </div>
                  </div>

                  {/* Enhanced Missing Fields */}
                  <div className="mb-8">
                    <p className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
                      <FiFileText className="w-5 h-5" />
                      Data yang perlu dilengkapi:
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {[
                        { field: 'name', label: 'Nama Lengkap', icon: FiUser },
                        { field: 'email', label: 'Email', icon: FiFileText },
                        {
                          field: 'phone_number',
                          label: 'Nomor Telepon',
                          icon: FiFileText,
                        },
                        { field: 'address', label: 'Alamat', icon: FiFileText },
                        { field: 'affiliate', label: 'Afiliasi', icon: FiTag },
                      ].map(({ field, label }) => {
                        const value = profileData?.[field]
                        const isComplete =
                          value &&
                          value.trim() !== '' &&
                          value !== null &&
                          value !== undefined

                        return (
                          <div
                            key={field}
                            className={`flex items-center gap-4 p-3 rounded-md transition-all ${
                              isComplete
                                ? 'bg-green-50 border-2 border-green-200'
                                : 'bg-red-50 border-2 border-red-200'
                            }`}
                          >
                            <div
                              className={`w-8 h-8 rounded-md flex items-center justify-center ${
                                isComplete ? 'bg-green-500' : 'bg-red-500'
                              }`}
                            >
                              {isComplete ? (
                                <FiCheck className="w-4 h-4 text-white" />
                              ) : (
                                <Icon className="w-4 h-4 text-white" />
                              )}
                            </div>
                            <span
                              className={`font-medium ${
                                isComplete ? 'text-green-700' : 'text-red-700'
                              }`}
                            >
                              {label}
                            </span>
                          </div>
                        )
                      })}
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={() => navigate('/profile')}
                      className="inline-flex items-center justify-center gap-3 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-8 py-4 rounded-md font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105"
                    >
                      <FiUser className="w-5 h-5" />
                      Lengkapi Profile
                      <FiArrowRight className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => navigate('/dashboard/courses')}
                      className="px-8 py-4 border-2 border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-all duration-200 font-semibold"
                    >
                      Kembali ke Courses
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Main content */}
      <div className="flex flex-col px-2 sm:px-4 lg:px-8 py-8 sm:py-12 lg:py-16 max-w-4xl mx-auto w-full gap-4 sm:gap-6 lg:gap-8">
        {/* Enhanced Steps Indicator */}
        <div className="w-full mb-4 sm:mb-6 lg:mb-8">
          <div className="flex items-center justify-between w-full max-w-2xl lg:max-w-3xl mx-auto mb-2">
            {[1, 2, 3].map((step, index) => {
              const Icon = stepIcons[index];
              const isActive = addStep === step;
              const isCompleted = addStep > step;
              return (
                <React.Fragment key={step}>
                  <div className="flex flex-1 flex-col items-center">
                    <div className={`w-8 h-8 sm:w-10 sm:h-10 rounded-md flex items-center justify-center border-2 transition-all duration-300 mx-auto ${
                      isCompleted ? 'bg-green-500 border-green-500' : isActive ? 'bg-pink-500 border-pink-500' : 'bg-gray-200 border-gray-200'
                    }`}>
                      {isCompleted ? (
                        <FiCheck className="w-3 h-3 sm:w-5 sm:h-5 text-white" />
                      ) : (
                        <Icon className={`w-3 h-3 sm:w-5 sm:h-5 ${isActive ? 'text-white' : 'text-gray-500'}`} />
                      )}
                    </div>
                    <span className={`text-[10px] sm:text-xs mt-1 sm:mt-2 font-semibold text-center ${isActive ? 'text-pink-600' : isCompleted ? 'text-green-600' : 'text-gray-400'}`}>
                      {stepTitles[index]}
                    </span>
                  </div>
                  {index < 2 && (
                    <div className="flex-1 h-1 mx-1 sm:mx-2 bg-gray-200 rounded-md" style={{ minWidth: 16, maxWidth: 80 }} />
                  )}
                </React.Fragment>
              );
            })}
          </div>
          {/* Progress Bar */}
          <div className="mt-2 sm:mt-4 w-full max-w-2xl lg:max-w-3xl mx-auto">
            <div className="flex justify-between text-xs sm:text-sm font-medium text-gray-600 mb-1 sm:mb-2">
              <span>Progres</span>
              <span>{Math.round(progress)}% Selesai</span>
            </div>
            <div className="w-full bg-gray-200 rounded-md h-1.5 sm:h-2 shadow-inner">
              <div
                className="bg-gradient-to-r from-pink-500 to-pink-600 h-1.5 sm:h-2 rounded-md transition-all duration-500 shadow-sm"
                style={{ width: `${progress}%` }}
              >
                <div className="h-full bg-gradient-to-r from-white/30 to-transparent rounded-md"></div>
              </div>
            </div>
          </div>
        </div>

        {/* Enhanced Form Card */}
        <form
          onSubmit={handleFormSubmit}
          className="w-full max-w-2xl lg:max-w-3xl mx-auto bg-white rounded-lg sm:rounded-3xl shadow-xl sm:shadow-2xl backdrop-blur-sm border border-gray-100 overflow-hidden"
        >
          {/* Card Header */}
          <div className="bg-gradient-to-r from-pink-500 to-pink-600 px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
            <div className="flex items-center gap-3 sm:gap-4">
              <StepIcon className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
              <div>
                <h2 className="text-lg sm:text-xl lg:text-2xl font-bold text-white">{stepTitle}</h2>
                <p className="text-pink-100 text-sm sm:text-base">Langkah {addStep} sampai 3</p>
              </div>
            </div>
          </div>

          {/* Card Body */}
          <div
            className={`p-4 sm:p-6 lg:p-8 transition-all duration-300 ${isStepChanging ? 'opacity-50 scale-95' : 'opacity-100 scale-100'}`}
          >
            {/* Step 1: Title */}
            {addStep === 1 && (
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                    Apa judul kursus anda?
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                  Jangan khawatir, judul ini dapat anda ubah nanti. Buatlah judul yang jelas dan menarik
                  </p>
                </div>

                <div className="relative">
                  <input
                    type="text"
                    name="title"
                    value={form.title}
                    onChange={handleFormChange}
                    placeholder="Contoh: Master React Development"
                    className="w-full px-4 sm:px-6 py-3 sm:py-4 text-base sm:text-lg border-2 border-gray-200 rounded-md focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all duration-200 bg-gray-50 focus:bg-white"
                    required
                    autoFocus
                    disabled={formLoading}
                  />
                  <div className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2">
                    <FiBookOpen className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </div>
                </div>

                <div className="bg-blue-50 border-l-4 border-blue-400 p-3 sm:p-4 rounded-r-xl">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="flex-shrink-0">
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 text-blue-400"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-blue-800">
                      Tips membuat judul yang baik :
                      </p>
                      <ul className="mt-1 text-xs sm:text-sm text-blue-700 space-y-1">
                        <li>• Sertakan  keterampilan pertama atau topik</li>
                        <li>
                          • Sebutkan target audiens (pemula, mahir, dll.)
                        </li>
                        <li>
                          • Usahakan tidak  lebih dari 60 karakter agar lebih mudah terlihat.
                        </li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Description */}
            {addStep === 2 && (
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                    Isikan Deskripsi
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                  Berikan deskripsi yang jelas dan menarik mengenai apa yang akan dipelajari peserta dalam kursus ini.
                  </p>
                </div>

                <div className="relative">
                  <textarea
                    name="description"
                    value={form.description}
                    onChange={handleFormChange}
                    placeholder="Jelaskan apa yang dipelajari peserta, keterampilan yang akan di peroleh, serta bagaimana kursus ini membantu mereka mencapai tujuan"
                    className="w-full px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base border-2 border-gray-200 rounded-md focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all duration-200 bg-gray-50 focus:bg-white resize-none"
                    rows={5}
                    required
                    disabled={formLoading}
                  />
                  <div className="absolute right-3 sm:right-4 top-3 sm:top-4">
                    <FiFileText className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400" />
                  </div>
                </div>

                <div className="bg-green-50 border-l-4 border-green-400 p-3 sm:p-4 rounded-r-xl">
                  <div className="flex items-start gap-2 sm:gap-3">
                    <div className="flex-shrink-0">
                      <FiCheck className="w-4 h-4 sm:w-5 sm:h-5 text-green-400" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-green-800">
                      Sertakan dalam deskirpsi anda :
                      </p>
                      <ul className="mt-1 text-xs sm:text-sm text-green-700 space-y-1">
                        <li>• Hasil pembelajaran dan tujuan</li>
                        <li>• Prasyarat atau target audiens</li>
                        <li>• Keterampilan utama yang akan dikembangkan siswa</li>
                        <li>• Bagaimana pengetahuan ini dapat diterapkan</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Category */}
            {addStep === 3 && (
              <div className="space-y-4 sm:space-y-6">
                <div>
                  <h3 className="text-lg sm:text-xl font-semibold text-gray-900 mb-2">
                  Pilih Kategori Kursus
                  </h3>
                  <p className="text-sm sm:text-base text-gray-600 mb-4 sm:mb-6">
                  Pilih kategori dan subkategori yang paling sesuai dengan materi kursus Anda.
                  </p>
                </div>

                {categoryError && (
                  <div className="bg-red-50 border-l-4 border-red-400 p-3 sm:p-4 rounded-r-xl">
                    <p className="text-red-700 font-medium text-sm sm:text-base">{categoryError}</p>
                  </div>
                )}

                <div className="space-y-3 sm:space-y-4">
                  <div className="relative">
                    <select
                      name="category_id"
                      value={form.category_id}
                      onChange={handleFormChange}
                      className="w-full px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base border-2 border-gray-200 rounded-md focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all duration-200 bg-gray-50 focus:bg-white appearance-none cursor-pointer"
                      required
                      disabled={formLoading}
                    >
                      <option value="">Pilih kategori</option>
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                      <svg
                        className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                    </div>
                  </div>

                  {/* Subcategory Selection */}
                  {form.category_id && (
                    <div className="relative">
                      {subcategoryLoading ? (
                        <div className="flex items-center justify-center p-6 sm:p-8 bg-gray-50 rounded-md border-2 border-dashed border-gray-200">
                          <div className="flex items-center gap-2 sm:gap-3">
                            <FiLoader className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500 animate-spin" />
                            <span className="text-gray-600 font-medium text-sm sm:text-base">
                              Memuat subkategori...
                            </span>
                          </div>
                        </div>
                      ) : (
                        <>
                          <select
                            name="sub_category_id"
                            value={form.sub_category_id}
                            onChange={handleFormChange}
                            className="w-full px-4 sm:px-6 py-3 sm:py-4 text-sm sm:text-base border-2 border-gray-200 rounded-md focus:outline-none focus:border-pink-500 focus:ring-4 focus:ring-pink-100 transition-all duration-200 bg-gray-50 focus:bg-white appearance-none cursor-pointer"
                            required
                            disabled={formLoading}
                          >
                            <option value="">Pilih subkategori</option>
                            {subcategories.map((subcat) => (
                              <option key={subcat.id} value={subcat.id}>
                                {subcat.name}
                              </option>
                            ))}
                          </select>
                          <div className="absolute right-3 sm:right-4 top-1/2 transform -translate-y-1/2 pointer-events-none">
                            <svg
                              className="w-4 h-4 sm:w-5 sm:h-5 text-gray-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M19 9l-7 7-7-7"
                              />
                            </svg>
                          </div>

                          {subcategories.length === 0 &&
                            !subcategoryLoading &&
                            form.category_id && (
                              <div className="mt-2 sm:mt-3 bg-yellow-50 border-l-4 border-yellow-400 p-3 sm:p-4 rounded-r-xl">
                                <p className="text-yellow-700 font-medium text-sm sm:text-base">
                                  Tidak ada subkategori tersedia untuk kategori ini.
                                </p>
                              </div>
                            )}
                        </>
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Form Error */}
            {formError && (
              <div className="mt-4 sm:mt-6 bg-red-50 border-l-4 border-red-400 p-4 sm:p-6 rounded-r-xl">
                <div className="flex items-start gap-2 sm:gap-3">
                  <FiAlertCircle className="w-5 h-5 sm:w-6 sm:h-6 text-red-500 flex-shrink-0 mt-0.5" />
                  <div>
                    <h4 className="font-semibold text-red-800 mb-2 text-sm sm:text-base">
                      Terjadi kesalahan:
                    </h4>
                    <div className="text-red-700 whitespace-pre-line text-xs sm:text-sm">
                      {formError}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Card Footer */}
          <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6 bg-gray-50 border-t border-gray-100">
            <div className="flex flex-row justify-between items-center gap-3 sm:gap-4">
              {addStep > 1 ? (
                <button
                  type="button"
                  onClick={handleBackAddStep}
                  disabled={formLoading || isStepChanging}
                  className="inline-flex items-center gap-2 px-4 sm:px-6 py-2.5 sm:py-3 text-gray-600 font-semibold border-2 border-gray-300 rounded-md hover:bg-gray-100 hover:border-gray-400 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                >
                  <FiChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  Kembali
                </button>
              ) : (
                <div />
              )}

              {addStep < 3 ? (
                <button
                  type="button"
                  onClick={handleNextAddStep}
                  disabled={formLoading || isStepChanging}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-md font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm sm:text-base"
                >
                  Lanjutkan
                  <FiChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={formLoading || subcategoryLoading || isStepChanging}
                  className="inline-flex items-center gap-2 sm:gap-3 bg-gradient-to-r from-pink-500 to-pink-600 hover:from-pink-600 hover:to-pink-700 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-md font-semibold transition-all duration-200 shadow-lg hover:shadow-xl transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none text-sm sm:text-base"
                >
                  {formLoading && <FiLoader className="w-4 h-4 sm:w-5 sm:h-5 animate-spin" />}
                  {formLoading ? 'Membuat Kursus...' : 'Buat Kursus'}
                  {!formLoading && <FiArrowRight className="w-4 h-4 sm:w-5 sm:h-5" />}
                </button>
              )}
            </div>
          </div>
        </form>

        {/* Mobile hint */}
        <div className="lg:hidden mt-4 sm:mt-6 lg:mt-8 text-center">
          <p className="text-xs sm:text-sm text-gray-500 bg-white px-3 sm:px-4 py-2 rounded-md shadow-sm">
            💡 Untuk pengalaman terbaik, gunakan desktop atau tablet
          </p>
        </div>
      </div>
    </div>
  );
};

export default AddCourse;