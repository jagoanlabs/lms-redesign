import React, { useMemo, useEffect, useState } from 'react'
import { FiX, FiPlus, FiCheckCircle } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { useCart } from '../../../../context/CartContext'

interface CustomAlertModalProps {
  isOpen: boolean
  onClose: () => void
  message: string
}

const CustomAlertModal: React.FC<CustomAlertModalProps> = ({ isOpen, onClose, message }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center">
      {/* Backdrop - Transparent, no blur */}
      <div 
        className="absolute inset-0 bg-transparent"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative bg-white rounded-lg shadow-xl max-w-sm w-full mx-4 transform transition-all border border-gray-200">
        <div className="p-6 text-center">
          {/* Icon */}
          <div className="mx-auto flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <FiCheckCircle className="w-8 h-8 text-green-600" />
          </div>
          
          {/* Message */}
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {message}
          </h3>
          
          {/* OK Button */}
          <button
            onClick={onClose}
            className="mt-4 px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 transition-colors"
          >
            OK
          </button>
        </div>
      </div>
    </div>
  )
}

const noop = () => {}

export interface CartRecommendationItem {
  id: string | number
  course_id?: string | number
  courseId?: string | number
  title?: string
  thumbnail?: string
  mentorName?: string
  price?: number | string
  rating?: number
  totalReviews?: number
  isBestSeller?: boolean
}

interface PopUpTambahKeranjangProps {
  open?: boolean
  onClose?: () => void
  addedItem?: CartRecommendationItem | null
  recommendations?: CartRecommendationItem[]
  onAddRecommendation?: (courseId: string | number) => void
  onAddAll?: () => void
  onOpenCart?: () => void
  formatRupiah?: (value: unknown) => string
}

const PopUpTambahKeranjang: React.FC<PopUpTambahKeranjangProps> = ({
  open = false,
  onClose = noop,
  addedItem = null,
  recommendations = [],
  onAddRecommendation = noop,
  onAddAll = noop,
  onOpenCart = noop,
  formatRupiah,
}) => {
  const navigate = useNavigate()
  const { 
    addItemToCart, 
    addMultipleItemsToCart, 
    isInCart, 
    getAlreadyInCart, 
    getNotInCart,
    loading 
  } = useCart()
  const [addingItems, setAddingItems] = useState<Set<string | number>>(new Set())
  const [loadingRecommendations, setLoadingRecommendations] = useState(false)
  const [showAlert, setShowAlert] = useState(false)
  const [alertMessage, setAlertMessage] = useState('')

  const handleOpenCart = () => {
    if (onOpenCart && onOpenCart !== noop) {
      onOpenCart()
    } else {
      navigate('/keranjang')
    }
  }

  const showCustomAlert = (message: string) => {
    setAlertMessage(message)
    setShowAlert(true)
  }

  const closeAlert = () => {
    setShowAlert(false)
    setAlertMessage('')
  }

  const handleAddRecommendation = async (courseId: string | number) => {
    try {
      // Check if user is authenticated
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) {
        showCustomAlert('Silakan login terlebih dahulu untuk menambahkan item ke keranjang.')
        return
      }

      // Validate courseId
      if (!courseId || typeof courseId !== 'string' || courseId.trim() === '') {
        console.error('Invalid courseId in handleAddRecommendation:', courseId)
        showCustomAlert('ID kursus tidak valid.')
        return
      }

      // Check if course is already in cart
      if (isInCart(courseId)) {
        showCustomAlert('Kursus ini sudah ada di keranjang Anda.')
        return
      }

      console.log('Adding single course to cart:', courseId)
      console.log('Course ID type:', typeof courseId, 'Value:', courseId)
      setAddingItems(prev => new Set([...prev, courseId]))
      const result = await addItemToCart(courseId)
      
      console.log('Single add result:', result)
      
      if (result.success) {
        // Call the original callback if provided
        if (onAddRecommendation && onAddRecommendation !== noop) {
          onAddRecommendation(courseId)
        }
        showCustomAlert('Berhasil menambahkan ke keranjang!')
      } else {
        console.error('Failed to add to cart:', result.message)
        showCustomAlert(result.message || 'Gagal menambahkan ke keranjang.')
      }
    } catch {
      showCustomAlert('Terjadi kesalahan saat menambahkan ke keranjang.')
    } finally {
      setAddingItems(prev => {
        const newSet = new Set(prev)
        newSet.delete(courseId)
        return newSet
      })
    }
  }

  // Handle adding all recommendations to cart
  const handleAddAll = async () => {
    try {
      // Check if user is authenticated
      const token = localStorage.getItem('token') || sessionStorage.getItem('token')
      if (!token) {
        showCustomAlert('Silakan login terlebih dahulu untuk menambahkan item ke keranjang.')
        return
      }

      // Validate recommendations data
      console.log('Paid recommendations:', paidRecommendations)
      console.log('Recommendations structure check:', paidRecommendations.map(rec => ({
        hasId: 'id' in rec,
        hasCourseId: 'course_id' in rec,
        idValue: rec.id,
        courseIdValue: rec.course_id,
        title: rec.title
      })))
      
      const courseIds = paidRecommendations
        .map(rec => {
          console.log('Processing recommendation:', rec)
          // Try multiple possible ID fields
          const courseId = rec.id || rec.course_id || rec.courseId
          console.log('Extracted course ID:', courseId, 'from fields:', {
            id: rec.id,
            course_id: rec.course_id,
            courseId: rec.courseId
          })
          return courseId
        })
        .filter(Boolean)
        .filter(id => {
          const isValid = typeof id === 'string' && id.trim() !== ''
          if (!isValid) {
            console.warn('Invalid course ID found:', id)
          }
          return isValid
        })

      console.log('Valid course IDs to add:', courseIds)

      if (courseIds.length === 0) {
        showCustomAlert('Tidak ada kursus yang valid untuk ditambahkan ke keranjang.')
        return
      }

      // Check which courses are already in cart
      const alreadyInCart = getAlreadyInCart(courseIds)
      const notInCart = getNotInCart(courseIds)

      console.log('Already in cart:', alreadyInCart)
      console.log('Not in cart:', notInCart)

      // If all courses are already in cart
      if (alreadyInCart.length === courseIds.length) {
        showCustomAlert('Semua kursus sudah ada di keranjang Anda.')
        return
      }

      // If some courses are already in cart, show warning
      if (alreadyInCart.length > 0) {
        const message = `Beberapa kursus sudah ada di keranjang (${alreadyInCart.length} kursus). Hanya akan menambahkan ${notInCart.length} kursus yang belum ada.`
        if (!confirm(message + '\n\nLanjutkan?')) {
          return
        }
      }

      setAddingItems(new Set(notInCart))
      
      // Use the new addMultipleItemsToCart function with only courses not in cart
      const result = await addMultipleItemsToCart(notInCart)
      
      console.log('Add all result:', result)
      
      if (result.success) {
        // Call the original callback if provided
        if (onAddAll && onAddAll !== noop) {
          onAddAll()
        }
        
        let successMessage = `Berhasil menambahkan ${notInCart.length} kursus ke keranjang.`
        if (alreadyInCart.length > 0) {
          successMessage += `\n\n${alreadyInCart.length} kursus sudah ada di keranjang dan tidak ditambahkan lagi.`
        }
        
        showCustomAlert(successMessage)
      } else {
        console.error('Failed to add all to cart:', result.message)
        showCustomAlert(result.message || 'Gagal menambahkan item ke keranjang.')
      }
      
      console.log(`Add all operation completed: ${result.success ? 'Success' : 'Failed'}`)
    } catch {
      showCustomAlert('Terjadi kesalahan saat menambahkan item ke keranjang.')
    } finally {
      setAddingItems(new Set())
    }
  }

  const fmt = (v: unknown) => {
    if (formatRupiah) return formatRupiah(v)
    if (v === null || v === undefined || Number.isNaN(Number(v))) return '-'
    return 'Rp' + Number(v).toLocaleString('id-ID')
  }

  // Filter recommendations to only show paid courses
  const paidRecommendations = useMemo(() => {
    return recommendations.filter(rec => {
      const price = Number(rec.price) || 0
      return price > 0 // Only include courses with price > 0
    })
  }, [recommendations])

  const totalRecs = useMemo(() => {
    return paidRecommendations.reduce((sum, r) => sum + (Number(r.price) || 0), 0)
  }, [paidRecommendations])


  // Lock body scroll ketika modal terbuka
  useEffect(() => {
    const originalOverflow = document?.body?.style?.overflow
    if (open) {
      if (document?.body) document.body.style.overflow = 'hidden'
    }
    return () => {
      if (document?.body) document.body.style.overflow = originalOverflow || ''
    }
  }, [open])

  // Load recommendations when popup opens
  useEffect(() => {
    if (open && recommendations.length === 0) {
      setLoadingRecommendations(true)
      // The recommendations will be loaded by the parent component (DetailCourse)
      // This is just for UI feedback
      const timer = setTimeout(() => {
        setLoadingRecommendations(false)
      }, 2000)
      return () => clearTimeout(timer)
    }
  }, [open, recommendations.length])


  if (!open) return null

  return (
    <>
      {/* Custom Alert Modal */}
      <CustomAlertModal
        isOpen={showAlert}
        onClose={closeAlert}
        message={alertMessage}
      />
      
      <div className="fixed inset-0 z-[100] overflow-y-auto overscroll-contain touch-pan-y">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-white/60 backdrop-blur-sm backdrop-saturate-150"
        onClick={onClose}
        aria-hidden="true"
      />
      {/* Modal */}
      <div className="absolute inset-0 flex items-start justify-center px-3 sm:px-4 pt-16 pb-0">
        <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl relative min-h-[calc(100vh-4rem)]">
          {/* Header */}
          <div className="flex items-center justify-between px-5 pt-5">
            <h3 className="text-lg sm:text-xl font-bold text-gray-900">
              Ditambahkan ke keranjang
            </h3>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-gray-100 text-gray-700"
              aria-label="Tutup"
              type="button"
            >
              <FiX className="w-5 h-5" />
            </button>
          </div>

          {/* Item ditambahkan */}
          {addedItem && (
            <div className="px-5 pt-4">
              <div className="flex items-center gap-3 p-3">
                <FiCheckCircle className="text-green-600 w-6 h-6 flex-shrink-0" />
                <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                  {addedItem.thumbnail ? (
                    <img
                      src={addedItem.thumbnail}
                      alt={addedItem.title}
                      className="w-full h-full object-cover"
                    />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-base font-semibold text-gray-900 leading-tight">
                    {addedItem.title || 'Course Title'}
                  </div>
                  <div className="text-sm text-gray-600 mt-1">
                    {addedItem.mentorName || 'Mentor'}
                  </div>
                </div>
                <div className="ml-auto">
                  <button
                    onClick={handleOpenCart}
                    className="px-3 sm:px-4 py-2 bg-[#587B18] hover:bg-[#1A4602] text-white font-semibold rounded-lg transition text-sm"
                    type="button"
                  >
                    Buka keranjang
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Rekomendasi */}
          <div className="px-5 pt-4">
            <div className="border border-gray-200 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                <div className="font-semibold text-gray-900">Sering Dibeli Bersama</div>
              </div>
              <div className="divide-y divide-gray-200">
                {paidRecommendations.length === 0 ? (
                  <div className="p-4 text-center text-gray-500 text-sm">
                    {loadingRecommendations ? (
                      <div className="flex items-center justify-center gap-2">
                        <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                        Sedang memuat rekomendasi kursus...
                      </div>
                    ) : recommendations.length === 0 ? (
                      'Sedang memuat rekomendasi kursus...'
                    ) : (
                      'Tidak ada kursus berbayar yang tersedia untuk direkomendasikan.'
                    )}
                  </div>
                ) : (
                  paidRecommendations.map((rec) => {
                    const courseId = rec.id || rec.course_id || rec.courseId || ''
                    const isAlreadyInCart = isInCart(courseId)
                    
                    return (
                      <div key={rec.id} className="p-3 sm:p-4 flex items-center gap-3">
                        {/* Tombol plus atau check */}
                        <button
                          type="button"
                          onClick={() => handleAddRecommendation(courseId)}
                          disabled={addingItems.has(courseId) || loading || isAlreadyInCart}
                          className={`flex items-center justify-center w-9 h-9 rounded-full border ${
                            isAlreadyInCart 
                              ? 'border-green-500 bg-green-50 text-green-600' 
                              : 'border-gray-300 text-gray-700 hover:bg-gray-50'
                          } disabled:opacity-50 disabled:cursor-not-allowed`}
                          title={isAlreadyInCart ? "Sudah ada di keranjang" : "Tambahkan rekomendasi"}
                          aria-label={isAlreadyInCart ? "Sudah ada di keranjang" : "Tambahkan rekomendasi"}
                        >
                          {addingItems.has(courseId) ? (
                            <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                          ) : isAlreadyInCart ? (
                            <FiCheckCircle className="w-5 h-5" />
                          ) : (
                            <FiPlus className="w-5 h-5" />
                          )}
                        </button>

                      {/* Thumbnail */}
                      <div className="w-16 h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                        {rec.thumbnail ? (
                          <img
                            src={rec.thumbnail}
                            alt={rec.title}
                            className="w-full h-full object-cover"
                          />
                        ) : null}
                      </div>

                      {/* Info */}
                      <div className="min-w-0 flex-1">
                        <div className="font-semibold text-gray-900 leading-snug line-clamp-2">
                          {rec.title}
                        </div>
                        <div className="text-sm text-gray-600">{rec.mentorName || 'Mentor'}</div>

                        <div className="mt-1 flex items-center gap-2 text-xs text-gray-700">
                          {typeof rec.rating === 'number' && (
                            <span className="text-yellow-600 font-semibold">{rec.rating.toFixed(1)} â˜…</span>
                          )}
                          {typeof rec.totalReviews === 'number' && (
                            <span className="text-gray-500">({rec.totalReviews.toLocaleString('id-ID')})</span>
                          )}
                          {rec.isBestSeller && (
                            <span className="px-2 py-0.5 bg-[#F0F7E0] text-[#1A4602] rounded-md">Terlaris</span>
                          )}
                          {isAlreadyInCart && (
                            <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded-md font-semibold">Sudah di Keranjang</span>
                          )}
                        </div>
                      </div>

                      {/* Harga */}
                      <div className="ml-auto text-sm font-semibold text-gray-900 whitespace-nowrap">{fmt(rec.price)}</div>
                    </div>
                    )
                  })
                )}
              </div>
              <div className="px-4 pb-5">
                <div className="flex flex-col sm:flex-row items-start sm:items-center sm:justify-between gap-3 sm:-mt-1">
                  <div className="text-lg text-gray-700 font-semibold">
                    Total: <span className="text-gray-900 font-extrabold">{fmt(totalRecs)}</span>
                  </div>
                  <button
                    type="button"
                    onClick={handleAddAll}
                    disabled={loading || addingItems.size > 0}
                    className="px-4 sm:px-6 py-2 sm:py-3 bg-[#587B18] hover:bg-[#1A4602] text-white font-bold rounded-lg transition whitespace-nowrap disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading || addingItems.size > 0 ? (
                      <div className="flex items-center gap-2">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Menambahkan...
                      </div>
                    ) : (
                      'Tambahkan semua ke keranjang'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
    </>
  )
}

export default PopUpTambahKeranjang