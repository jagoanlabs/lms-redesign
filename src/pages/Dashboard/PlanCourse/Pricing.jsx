import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardHeader from '../../../components/DashboardHeader'
import TabResponsive from '../../../components/Tab'
import { useSidebar } from '../../../hooks/useSidebar'
import { FaCoins, FaCheck, FaTimes, FaInfoCircle } from 'react-icons/fa'
import { updateCourse } from '../../../utils/api/courses/courseApi'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'

const Pricing = () => {
  const { isCollapsed } = useSidebar()
  const location = useLocation()
  let course = location.state?.course

  // Ambil course dari localStorage jika tidak ada di location.state
  if (!course) {
    const saved = localStorage.getItem('lastCourse')
    if (saved) {
      course = JSON.parse(saved)
    }
  }

  // Ambil data pricing dari localStorage jika ada - GANTI BAGIAN INI
const getInitialPricingData = () => {
  if (course?.id) {
    const saved = localStorage.getItem(`pricingForm_${course.id}`)
    if (saved) return JSON.parse(saved)
  }
  return null
}

const savedPricing = getInitialPricingData()

// Default ke 'free' untuk course baru yang belum memiliki harga
const getDefaultPriceType = () => {
  // Jika ada data tersimpan, gunakan data tersimpan
  if (savedPricing?.priceType) {
    return savedPricing.priceType
  }
  
  // Jika course sudah ada, cek apakah gratis atau berbayar
  if (course?.price !== undefined && course?.price !== null) {
    const numericPrice = Number(course.price)
    const isFree = isNaN(numericPrice) || numericPrice === 0 || course.price === '0' || course.price === ''
    
    
    return isFree ? 'free' : 'paid'
  }
  
  // Default untuk course baru atau course tanpa harga
  return 'free'
}

const [priceType, setPriceType] = useState(getDefaultPriceType())

// Inisialisasi price berdasarkan status course
const getInitialPrice = () => {
  if (savedPricing?.price) {
    return savedPricing.price
  }
  
  // Jika course gratis, set price kosong
  if (course?.price !== undefined && course?.price !== null) {
    const numericPrice = Number(course.price)
    const isFree = isNaN(numericPrice) || numericPrice === 0 || course.price === '0' || course.price === ''
    
    if (isFree) {
      return ''
    } else {
      return course.price
    }
  }
  
  return ''
}

const [price, setPrice] = useState(getInitialPrice())
const [currency, setCurrency] = useState(savedPricing?.currency || 'IDR')
const [discount, setDiscount] = useState(savedPricing?.discount || '')
  const [showDiscount, setShowDiscount] = useState(false)
  const [loading, setLoading] = useState(false)

  // State untuk tracking apakah user sudah mulai mengedit
  const [hasUserEdited, setHasUserEdited] = useState(false)

  // Update state hanya saat pertama kali load, tidak saat user sedang mengedit
  useEffect(() => {
    if (course?.price !== undefined && course?.price !== null && !hasUserEdited) {
      const numericPrice = Number(course.price)
      const isFree = isNaN(numericPrice) || numericPrice === 0 || course.price === '0' || course.price === ''
      
      
      // Update priceType hanya jika belum ada data tersimpan dan user belum mengedit
      const correctPriceType = isFree ? 'free' : 'paid'
      if (priceType !== correctPriceType && !savedPricing?.priceType) {
        setPriceType(correctPriceType)
      }
      
      // Update price hanya jika belum ada data tersimpan dan user belum mengedit
      if (!savedPricing?.price) {
        if (isFree) {
          setPrice('')
        } else {
          setPrice(course.price)
        }
      }
    }
  }, [course?.price, hasUserEdited, priceType, savedPricing?.price, savedPricing?.priceType])

  // Track ketika user mulai mengedit
  const handlePriceTypeChange = (newPriceType) => {
    setHasUserEdited(true)
    setPriceType(newPriceType)
    
    // Jika pindah ke free, clear price
    if (newPriceType === 'free') {
      setPrice('')
      setDiscount('')
    }
  }

  const handlePriceChange = (newPrice) => {
    setHasUserEdited(true)
    setPrice(newPrice)
  }

  // Auto-save functionality - Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    const pricingData = {
      priceType,
      price,
      currency,
      discount,
    }
    if (course?.id) {
      localStorage.setItem(
        `pricingForm_${course.id}`,
        JSON.stringify(pricingData),
      )
    }
  }, [priceType, price, currency, discount, course?.id])

  // Auto-save notification untuk user
  useEffect(() => {
    if (course?.id && (priceType || price || currency || discount)) {
      // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
      window.dispatchEvent(new CustomEvent('pricingDataSaved', {
        detail: { courseId: course.id, timestamp: Date.now() }
      }))
    }
  }, [priceType, price, currency, discount, course?.id])

  // Listen untuk event save dari sidebar
  useEffect(() => {
    const handleSidebarSave = (event) => {
      const { courseId } = event.detail
      if (courseId === course?.id) {
        // Trigger auto-save dengan memanggil handleSubmit
        if (priceType && (priceType === 'free' || (priceType === 'paid' && price))) {
          // Simpan ke localStorage dengan key yang berbeda untuk mencegah konflik
          const pricingData = {
            priceType,
            price,
            currency,
            discount,
          }
          localStorage.setItem(`pricingForm_${course.id}`, JSON.stringify(pricingData))
          
          // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
          window.dispatchEvent(new CustomEvent('pricingDataSaved', {
            detail: { courseId: course.id, timestamp: Date.now() }
          }))
        }
      }
    }

    window.addEventListener('sidebarSaveRequested', handleSidebarSave)
    return () => window.removeEventListener('sidebarSaveRequested', handleSidebarSave)
  }, [course?.id, priceType, price, currency, discount])

  const handleSubmit = async (e) => {
    e.preventDefault()

    if (priceType === 'paid' && !price) {
      await Swal.fire({
        icon: 'warning',
        title: 'Harga wajib diisi!',
        text: 'Untuk course berbayar, harga harus diisi',
        confirmButtonColor: '#e11d48',
        confirmButtonText: 'OK',
        customClass: { popup: 'rounded-md' },
      })
      return
    }

    setLoading(true)

    try {
      if (course?.id) {
         
         // Normalize level value to lowercase
         const normalizedLevel = course.level
           ? course.level.toLowerCase()
           : 'beginner'
           

         // Siapkan data object sesuai dengan struktur API Postman
         let finalPrice = priceType === 'free' ? '0' : price
         let originalPrice = priceType === 'free' ? '0' : price
         let finalDiscount = priceType === 'free' ? '0' : '0'

         // Jika course berbayar dengan diskon
         if (priceType === 'paid' && discount && discount > 0) {
           const numericPrice = Number(String(price).replace(/[^\d]/g, ''))
           const numericDiscount = Number(discount)
           if (numericPrice && numericDiscount) {
             // originalPrice = harga asli sebelum diskon (yang diinput user)
             originalPrice = numericPrice.toString()
             // finalPrice = harga setelah diskon (yang akan ditampilkan ke siswa)
             finalPrice = (numericPrice - (numericPrice * numericDiscount) / 100).toString()
             finalDiscount = discount
           }
         } else if (priceType === 'paid' && !discount) {
           // Jika course berbayar tanpa diskon
           const numericPrice = Number(String(price).replace(/[^\d]/g, ''))
           if (numericPrice) {
             originalPrice = numericPrice.toString()
             finalPrice = numericPrice.toString()
             finalDiscount = '0'
           }
         }


          // Validasi: pastikan data yang dikirim sesuai dengan yang diharapkan
          if (priceType === 'paid' && discount && discount > 0) {
            const _expectedFinalPrice = Number(originalPrice) - (Number(originalPrice) * Number(finalDiscount) / 100)
          }

        // Validasi data sebelum membuat updateData
        if (!course.title || !course.description) {
          throw new Error('Data course tidak lengkap. Pastikan title dan description sudah diisi.')
        }
        
        if (!course.category_id && !course.category) {
          throw new Error('Kategori course belum dipilih.')
        }
        
        if (!course.sub_category_id && !course.sub_category) {
          throw new Error('Sub kategori course belum dipilih.')
        }

        // Pastikan semua data numeric dikonversi ke number
        const numericPrice = Number(finalPrice) || 0
        const numericOriginalPrice = Number(originalPrice) || 0
        const numericDiscount = Number(finalDiscount) || 0
        const numericCategoryId = Number(course.category_id || course.category) || null
        const numericSubCategoryId = Number(course.sub_category_id || course.sub_category) || null
        
        // Validasi data numeric
        if (isNaN(numericPrice) || numericPrice < 0) {
          throw new Error('Harga tidak valid. Pastikan harga berupa angka positif.')
        }
        
        if (isNaN(numericOriginalPrice) || numericOriginalPrice < 0) {
          throw new Error('Harga original tidak valid.')
        }
        
        if (isNaN(numericDiscount) || numericDiscount < 0 || numericDiscount > 100) {
          throw new Error('Diskon tidak valid. Pastikan diskon antara 0-100%.')
        }
        
        if (numericCategoryId && isNaN(numericCategoryId)) {
          throw new Error('ID kategori tidak valid.')
        }
        
        if (numericSubCategoryId && isNaN(numericSubCategoryId)) {
          throw new Error('ID sub kategori tidak valid.')
        }

        const updateData = {
          _method: 'PUT',
          price: numericPrice,
          original_price: numericOriginalPrice,
          discount: numericDiscount,
          title: course.title,
          description: course.description,
          language: course.language || 'Indonesia',
          level: normalizedLevel,
          category_id: numericCategoryId,
          sub_category_id: numericSubCategoryId,
          topic: course.topic || '',
        }


        
        // Validasi perhitungan
        if (priceType === 'paid' && finalDiscount !== '0') {
          const original = Number(originalPrice)
          const discountPercent = Number(finalDiscount)
          const _calculatedPrice = original - (original * discountPercent / 100)
        }


        await updateCourse(course.id, updateData)

        // JANGAN hapus data dari localStorage setelah berhasil - biar state tetap konsisten
// localStorage.removeItem(`pricingForm_${course.id}`)

// Atau kalau mau tetap hapus, update dulu localStorage dengan state final sebelum hapus
localStorage.setItem(
  `pricingForm_${course.id}`,
  JSON.stringify({
    priceType,
    price,
    currency,
    discount,
  })
)

        localStorage.setItem(
          'courseUpdated',
          JSON.stringify({
            courseId: course.id,
            timestamp: Date.now(),
          }),
        )

        await Swal.fire({
          icon: 'success',
          title:
            priceType === 'free'
              ? 'Course disimpan sebagai FREE!'
              : 'Harga berhasil disimpan!',
          text:
            priceType === 'free'
              ? 'Course Anda sekarang tersedia gratis untuk semua siswa'
              : 'Harga course berhasil disimpan',
          showConfirmButton: false,
          timer: 2000,
          customClass: { popup: 'rounded-md' },
          position: 'center',
        })

        // Redirect ke halaman courses dengan refresh
        // setTimeout(() => {
        //   window.location.href = '/courses-dashboard'
        // }, 2100)
      }
    } catch (err) {
      
      let errorMessage = 'Terjadi kesalahan saat menyimpan pricing'
      
      if (err.response?.status === 500) {
        errorMessage = 'Server error (500). Silakan coba lagi atau hubungi administrator.'
      } else if (err.response?.status === 422) {
        errorMessage = 'Data tidak valid. Periksa kembali input Anda.'
      } else if (err.response?.data?.message) {
        errorMessage = err.response.data.message
      } else if (err.message) {
        errorMessage = err.message
      }
      
      await Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan Harga',
        text: errorMessage,
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
    } finally {
      setLoading(false)
    }
  }

  const formatPrice = (value) => {
    if (!value) return ''
    // Pastikan value adalah string sebelum menggunakan replace
    const stringValue = String(value)
    const numericValue = stringValue.replace(/\D/g, '')
    if (numericValue === '') return ''
    const price = Number(numericValue)
    return price === 0 ? 'FREE' : price.toLocaleString('id-ID')
  }

  const calculateDiscountedPrice = () => {
    if (!price || !discount) return null
    // Pastikan price adalah string sebelum menggunakan replace
    const stringPrice = String(price)
    const numericPrice = parseInt(stringPrice.replace(/\D/g, ''))
    const numericDiscount = parseInt(discount)
    if (numericPrice && numericDiscount) {
      return numericPrice - (numericPrice * numericDiscount) / 100
    }
    return null
  }

  const discountedPrice = calculateDiscountedPrice()

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
          No Course Data
        </h1>
        <p className="text-sm sm:text-base text-gray-500">
          Please add a course first or navigate from the dashboard.
        </p>
      </div>
    )
  }

  return (
    <div className="flex bg-white min-h-screen">
      <TabResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Header Section */}
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-gray-900">
              Harga Kursus
            </h1>
            <p className="text-sm text-gray-600">
              Atur harga yang tepat untuk kursus Anda agar pendaftaran maksimal
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Pricing Type Selection */}
            <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                <div className="flex items-center gap-3 mb-4 sm:mb-6">
                  <div className="w-8 h-8 sm:w-10 sm:h-10 bg-pink-100 rounded-md flex items-center justify-center">
                    <FaCoins className="w-4 h-4 sm:w-5 sm:h-5 text-pink-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                      Pilih Tipe Harga
                    </h3>
                    <p className="text-xs text-gray-500">
                      Pilih apakah kursus Anda gratis atau berbayar
                    </p>
                  </div>
                </div>

                {/* Pricing Type Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 mb-6">
                  <button
                    type="button"
                    onClick={() => handlePriceTypeChange('free')}
                    className={`p-4 sm:p-6 rounded-md border-2 transition-all duration-200 ${
                      priceType === 'free'
                        ? 'border-green-500 bg-green-50 text-green-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-green-300 hover:bg-green-25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          priceType === 'free' ? 'bg-green-500' : 'bg-gray-200'
                        }`}
                      >
                        <FaCheck
                          className={`w-4 h-4 ${
                            priceType === 'free'
                              ? 'text-white'
                              : 'text-gray-400'
                          }`}
                        />
                      </div>
                      <div className="text-left">
                        <div className="font-semibold text-lg">Kursus Gratis</div>
                        <div className="text-sm opacity-75">
                          Gratis untuk peserta
                        </div>
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => handlePriceTypeChange('paid')}
                    className={`p-4 sm:p-6 rounded-md border-2 transition-all duration-200 ${
                      priceType === 'paid'
                        ? 'border-pink-500 bg-pink-50 text-pink-700'
                        : 'border-gray-200 bg-white text-gray-600 hover:border-pink-300 hover:bg-pink-25'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-8 h-8 rounded-full flex items-center justify-center ${
                          priceType === 'paid' ? 'bg-pink-500' : 'bg-gray-200'
                        }`}
                      >
                        <FaCoins
                          className={`w-4 h-4 ${
                            priceType === 'paid'
                              ? 'text-white'
                              : 'text-gray-400'
                          }`}
                        />
                      </div>
                      <div className="text-left">
                        <div className="font-semibold text-lg">Kursus Berbayar</div>
                        <div className="text-sm opacity-75">
                          Tentukan harga sendiri
                        </div>
                      </div>
                    </div>
                  </button>
                </div>
              </div>

              {/* Pricing Form - Only show for paid courses */}
              {priceType === 'paid' && (
                <div className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <div className="flex items-center gap-3 mb-3 sm:mb-4">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-pink-100 rounded-md flex items-center justify-center">
                      <FaCoins className="w-4 h-4 sm:w-5 sm:h-5 text-pink-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        Detail Harga
                      </h3>
                      <p className="text-xs text-gray-500">
                        Tentukan harga dan opsi diskon untuk kursus Anda
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                    {/* Price Input */}
                    <div>
                      <label className="block font-semibold text-gray-900 mb-2 text-sm">
                        Course Price <span className="text-red-500">*</span>
                      </label>
                      <div className="relative">
                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                          <span className="text-gray-500 text-sm">
                            Rp
                          </span>
                        </div>
                        <input
                          type="text"
                          value={formatPrice(price)}
                          onChange={(e) => {
                            const raw = e.target.value.replace(/\D/g, '')
                            handlePriceChange(raw)
                          }}
                          className="w-full pl-8 pr-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                          placeholder="150000"
                          required
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Masukkan harga dalam Rupiah (IDR)
                      </p>
                    </div>

                    {/* Mata Uang Selector */}
                    <div>
                      <label className="block font-semibold text-gray-900 mb-2 text-sm">
                        Mata Uang
                      </label>
                      <select
                        value={currency}
                        onChange={(e) => {
                          setHasUserEdited(true)
                          setCurrency(e.target.value)
                        }}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                      >
                        <option value="IDR">Indonesian Rupiah (IDR)</option>
                        <option value="USD">Dolar Amerika (USD)</option>
                        <option value="EUR">Euro (EUR)</option>
                      </select>
                    </div>
                  </div>

                  {/* Discount Section */}
                  <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="text-base font-semibold text-gray-900">
                          Opsi Diskon
                        </h4>
                        <p className="text-xs text-gray-500">
                          Tawarkan diskon untuk menarik lebih banyak peserta
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setShowDiscount(!showDiscount)}
                        className="text-pink-600 hover:text-yellow-700 font-medium text-sm"
                      >
                        {showDiscount ? 'Sembunyikan Diskon' : 'Tambah Diskon'}
                      </button>
                    </div>

                    {showDiscount && (
                      <div className="bg-gray-50 rounded-md p-4 sm:p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
                          <div>
                            <label className="block font-semibold text-gray-900 mb-2 text-sm">
                              Persentase Diskon
                            </label>
                            <div className="relative">
                              <input
                                type="number"
                                value={discount}
                                onChange={(e) => {
                                  setHasUserEdited(true)
                                  setDiscount(e.target.value)
                                }}
                                className="w-full pr-8 pl-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-200 focus:border-pink-500 transition-colors text-sm"
                                placeholder="10"
                                min="0"
                                max="100"
                              />
                              <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                <span className="text-gray-500 text-sm">
                                  %
                                </span>
                              </div>
                            </div>
                          </div>

                          {discountedPrice && (
                            <div>
                              <label className="block font-semibold text-gray-900 mb-2 text-sm">
                                Harga Setelah Diskon
                              </label>
                              <div className="bg-white border border-gray-300 rounded-md px-3 py-2">
                                <span className="text-lg font-bold text-green-600">
                                  Rp {discountedPrice.toLocaleString('id-ID')}
                                </span>
                                <span className="text-xs text-gray-500 ml-2">
                                  (Hemat Rp{' '}
                                  {(
                                    parseInt(String(price).replace(/\D/g, '')) -
                                    discountedPrice
                                  ).toLocaleString('id-ID')}
                                  )
                                </span>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}


            {/* Pratinjau Harga */}
            <div
              className={`rounded-md p-3 sm:p-4 border ${
                priceType === 'free'
                  ? 'bg-green-50 border-green-200'
                  : 'bg-pink-50 border-pink-200'
              }`}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">
                Pratinjau Harga
              </h3>
                <div
                  className={`rounded-md p-4 border ${
                    priceType === 'free'
                      ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-200'
                      : 'bg-gradient-to-r from-pink-50 to-pink-100 border-pink-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-base font-semibold text-gray-900">
                        Course Price
                      </h4>
                      <p className="text-xs text-gray-500">
                        Tampilan harga untuk peserta
                      </p>
                    </div>
                    <div className="text-right">
                      {priceType === 'free' ? (
                        <div className="text-2xl font-bold text-green-600">
                          FREE
                        </div>
                      ) : price ? (
                        <>
                          {discountedPrice ? (
                            <>
                              <div className="text-2xl font-bold text-gray-900">
                                Rp {discountedPrice.toLocaleString('id-ID')}
                              </div>
                              <div className="text-sm text-gray-500 line-through">
                                Rp {formatPrice(price)}
                              </div>
                              <div className="text-sm text-green-600 font-medium">
                                {discount}% off
                              </div>
                            </>
                          ) : (
                            <>
                              <div className="text-2xl font-bold text-gray-900">
                                Rp {formatPrice(price)}
                              </div>
                            </>
                          )}
                        </>
                      ) : (
                        <div className="text-lg text-gray-400">
                          Tentukan harga
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            {/* Tips Strategi Harga */}
            <div
              className={`rounded-md p-3 sm:p-4 border mb-0 ${
                priceType === 'free'
                  ? 'bg-gradient-to-r from-green-50 to-emerald-50 border-green-100'
                  : 'bg-gradient-to-r from-blue-50 to-purple-50 border-blue-100'
              }`}
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                💡{' '}
                {priceType === 'free'
                  ? 'Kursus Gratis Strategy'
                  : 'Tips Strategi Harga'}
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-2 text-xs text-gray-600">
                  {priceType === 'free' ? (
                    <>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Kursus gratis menarik lebih banyak peserta di awal</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Bagus untuk membangun reputasi mengajar Anda</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Fokus pada konten berkualitas untuk mendapatkan ulasan</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Gunakan sebagai magnet untuk kursus berbayar</p>
                    </div>
                    </>
                  ) : (
                    <>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Riset harga pesaing di bidang Anda</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Pertimbangkan durasi dan kualitas konten kursus</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Mulai dengan harga bersaing untuk membangun ulasan</p>
                    </div>
                    <div className="flex items-start gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-500 rounded-full mt-1.5 flex-shrink-0"></div>
                      <p>Gunakan diskon secara strategis untuk meningkatkan pendaftaran</p>
                    </div>
                    </>
                  )}
                </div>
              </div>

            {/* Save Button */}
            <div className="flex justify-end mt-6">
              <button
                type="submit"
                disabled={loading}
                className={`font-bold px-6 py-3 rounded-md text-sm shadow-lg transition-all duration-200 hover:scale-[1.02] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed ${
                  loading
                    ? 'bg-gray-400 cursor-not-allowed'
                    : priceType === 'free'
                      ? 'bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white'
                      : 'bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white'
                }`}
              >
                {loading ? (
                  <>
                    <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    Menyimpan...
                  </>
                ) : (
                  <>
                    {priceType === 'free' ? (
                      <FaCheck className="w-4 h-4" />
                    ) : (
                      <FaCoins className="w-4 h-4" />
                    )}
                    {priceType === 'free'
                      ? 'Save as Kursus Gratis'
                      : 'Simpan'}
                  </>
                )}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  )
}

export default Pricing
