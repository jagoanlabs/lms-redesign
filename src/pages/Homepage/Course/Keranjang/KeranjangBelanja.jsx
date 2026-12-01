import React, { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ChevronRight,
  Star,
  Trash2,
  ArrowRight,
  Lock,
  ShoppingBag,
  AlertTriangle,
} from 'lucide-react'
import { useCart } from '../../../../context/CartContext'
import SuccessModal from '../../../../components/SuccessModal'
import { Badge } from '../../../../components/ui/badge'

const fmtIDR = (v) => 'Rp' + (Number(v) || 0).toLocaleString('id-ID')

const CartItem = ({ item, onRemove, removing }) => {
  return (
    <div className="p-4 sm:p-6 transition-colors hover:bg-[#F7FAF7]/60">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        {/* Thumbnail */}
        <div className="w-full sm:w-40 h-40 sm:h-24 rounded-xl overflow-hidden bg-[#F0F7E0] border border-[#DDEADD] flex-shrink-0">
          {item.thumbnail ? (
            <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#587B18]">
              <ShoppingBag className="w-7 h-7 opacity-60" />
            </div>
          )}
        </div>

        {/* Info + Actions */}
        <div className="flex-1 min-w-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-[#1A1F1A] font-bold leading-snug line-clamp-2 text-base sm:text-lg">
              {item.title || 'Kursus'}
            </h3>
            <p className="text-sm text-[#4A5A4A] mt-0.5">
              Oleh {item.mentor || item.author || 'Mentor'}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-2 text-xs sm:text-sm">
              {item.badge && (
                <Badge
                  variant="outline"
                  className="bg-[#F4F7EA] border-[#D6DFBD] text-[#587B18] rounded-full px-2.5 py-0.5 text-xs font-semibold"
                >
                  {item.badge}
                </Badge>
              )}
              {typeof item.rating === 'number' && (
                <span className="inline-flex items-center gap-1 font-semibold text-[#1A4602]">
                  <Star className="w-3.5 h-3.5 fill-[#C9D829] text-[#C9D829]" />
                  {item.rating.toFixed(1)}
                </span>
              )}
              {typeof item.total_enrollments === 'number' && (
                <span className="text-[#4A5A4A]">
                  ({item.total_enrollments.toLocaleString('id-ID')} pendaftar)
                </span>
              )}
            </div>
          </div>

          {/* Price & Remove Action */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 pt-3 sm:pt-0 border-t sm:border-t-0 border-[#F0F7E0] shrink-0">
            <div className="text-base sm:text-lg font-extrabold text-[#1A4602] whitespace-nowrap">
              {fmtIDR(item.price)}
            </div>
            <button
              onClick={() => onRemove(item.course_id || item.id)}
              disabled={removing}
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-red-600 hover:text-red-700 hover:bg-red-50 px-3 py-1.5 rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {removing ? 'Menghapus...' : 'Hapus'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

const KeranjangBelanja = () => {
  const {
    items,
    loading,
    error,
    removeItemFromCart,
    getCartTotal,
  } = useCart()

  const [removingItems, setRemovingItems] = useState(new Set())
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  const total = getCartTotal()

  const isAuthenticated = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    return !!(token && token.trim() !== '')
  }

  const handleRemove = async (courseId) => {
    try {
      setRemovingItems((prev) => new Set([...prev, courseId]))
      const result = await removeItemFromCart(courseId)

      if (result.success) {
        setSuccessMessage('Item berhasil dihapus dari keranjang!')
        setIsSuccessModalOpen(true)
      } else {
        alert(`❌ Gagal menghapus item: ${result.message}`)
      }
    } catch (err) {
      alert(`❌ Terjadi kesalahan: ${err.message}`)
    } finally {
      setRemovingItems((prev) => {
        const newSet = new Set(prev)
        newSet.delete(courseId)
        return newSet
      })
    }
  }

  const closeSuccessModal = () => {
    setIsSuccessModalOpen(false)
    setSuccessMessage('')
  }

  return (
    <div className="bg-white text-[#1A1F1A] min-h-screen flex flex-col">
      {/* Top Page Banner (full-bleed olive green, flush with Navbar) */}
      <section className="w-full bg-[#587B18] text-white">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs sm:text-sm text-white/75 mb-4"
          >
            <Link to="/" className="hover:text-white transition-colors">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <Link to="/courses" className="hover:text-white transition-colors">
              Kursus
            </Link>
            <ChevronRight className="w-3.5 h-3.5 text-white/60 shrink-0" />
            <span className="text-white font-medium">Keranjang Belanja</span>
          </nav>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight">
            Keranjang Belanja
          </h1>
          <p className="text-white/85 text-sm sm:text-base font-medium mt-2">
            {items.length} Kursus dalam Keranjang
          </p>
        </div>
      </section>

      {/* Main Content */}
      <main className="max-w-[1360px] mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 sm:py-10 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Items */}
          <div className="lg:col-span-8">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg sm:text-xl font-bold text-[#1A1F1A]">
                {items.length} Kursus dalam Keranjang
              </h2>
            </div>

            <div className="bg-white border border-[#DDEADD] rounded-[20px] shadow-[0_1px_3px_0_rgba(8,21,1,0.06)] overflow-hidden">
              {loading ? (
                <div className="p-10 text-center text-[#4A5A4A]">
                  <div className="flex items-center justify-center gap-2.5 text-sm font-medium">
                    <div className="w-5 h-5 border-2 border-[#587B18] border-t-transparent rounded-full animate-spin" />
                    Memuat keranjang...
                  </div>
                </div>
              ) : error ? (
                <div className="p-10 text-center">
                  <div className="w-14 h-14 bg-red-50 border border-red-200 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AlertTriangle className="w-7 h-7 text-red-600" />
                  </div>
                  <p className="text-red-600 text-sm font-medium mb-4">
                    Gagal memuat keranjang: {error}
                  </p>
                  <button
                    onClick={() => window.location.reload()}
                    className="px-6 py-2.5 bg-[#587B18] text-white rounded-full hover:bg-[#1A4602] transition-colors text-sm font-semibold cursor-pointer"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : !isAuthenticated() ? (
                <div className="p-10 text-center">
                  <div className="w-14 h-14 bg-[#F0F7E0] border border-[#D6DFBD] rounded-full flex items-center justify-center mx-auto mb-4">
                    <Lock className="w-6 h-6 text-[#587B18]" />
                  </div>
                  <h3 className="text-lg font-bold text-[#1A1F1A] mb-1.5">
                    Keranjang Belanja
                  </h3>
                  <p className="text-[#4A5A4A] text-sm mb-2">
                    Silakan login untuk melihat keranjang Anda.
                  </p>
                  <p className="text-xs text-[#4A5A4A] mb-6">
                    Status: <span className="text-red-600 font-semibold">Belum Login</span>
                  </p>
                  <button
                    onClick={() => (window.location.href = '/login')}
                    className="px-6 py-2.5 bg-[#587B18] text-white rounded-full hover:bg-[#1A4602] font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Login Sekarang
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="p-10 text-center">
                  <div className="w-14 h-14 bg-[#F0F7E0] border border-[#D6DFBD] rounded-full flex items-center justify-center mx-auto mb-4">
                    <ShoppingBag className="w-6 h-6 text-[#587B18]" />
                  </div>
                  <p className="text-[#4A5A4A] text-sm sm:text-base mb-5">
                    Belum ada kursus dalam keranjang belanja anda
                  </p>
                  <Link
                    to="/courses"
                    className="inline-flex items-center gap-2 px-6 py-2.5 bg-[#587B18] text-white rounded-full hover:bg-[#1A4602] font-semibold text-sm transition-colors"
                  >
                    Jelajahi Kursus
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[#F0F7E0]">
                  {items.map((it) => (
                    <CartItem
                      key={it.id}
                      item={it}
                      onRemove={handleRemove}
                      removing={removingItems.has(it.course_id || it.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 self-start">
            <div className="bg-white border border-[#DDEADD] rounded-[20px] p-6 shadow-[0_1px_3px_0_rgba(8,21,1,0.06)]">
              <div className="text-sm font-semibold text-[#4A5A4A]">Total:</div>
              <div className="text-3xl font-extrabold text-[#1A4602] mt-1">
                {fmtIDR(total)}
              </div>

              <button
                className="mt-5 w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#587B18] text-white font-semibold text-sm sm:text-base hover:bg-[#1A4602] transition-colors cursor-pointer"
                type="button"
              >
                Lanjutkan ke Checkout
                <ArrowRight className="w-4 h-4" />
              </button>
              <p className="text-xs text-[#4A5A4A] mt-3 text-center">
                Anda belum akan dikenakan biaya
              </p>
            </div>
          </aside>
        </div>
      </main>

      {/* Success Modal */}
      <SuccessModal
        isOpen={isSuccessModalOpen}
        onClose={closeSuccessModal}
        message={successMessage}
        title="Berhasil!"
      />
    </div>
  )
}

export default KeranjangBelanja
