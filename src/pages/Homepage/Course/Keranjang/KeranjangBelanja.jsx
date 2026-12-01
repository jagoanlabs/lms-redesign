import React, { useState } from 'react'
import { useCart } from '../../../../context/CartContext'
import SuccessModal from '../../../../components/SuccessModal'

const fmtIDR = (v) => 'Rp' + (Number(v) || 0).toLocaleString('id-ID')

const CartItem = ({ item, onRemove, removing }) => {
  return (
    <div className="py-4">
      <div className="flex gap-4">
        <div className="w-32 h-20 sm:w-40 sm:h-24 rounded overflow-hidden bg-gray-100 flex-shrink-0">
          {item.thumbnail && (
            <img src={item.thumbnail} alt={item.title} className="w-full h-full object-cover" />
          )}
        </div>
        
        {/* Grid layout untuk desktop/tablet */}
        <div className="flex-1 min-w-0 hidden sm:grid sm:grid-cols-12 sm:gap-4 sm:items-center">
          {/* Info kiri - 8 kolom */}
          <div className="col-span-8 min-w-0">
            <h3 className="text-gray-900 font-semibold leading-snug line-clamp-2 text-base sm:text-lg">
              {item.title || 'Kursus'}
            </h3>
            <div className="text-base text-gray-600">Oleh {item.mentor || item.author || 'Mentor'}</div>
            {console.log('CartItem data:', item)}
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-700">
              {item.badge && (
                <span className="px-2 py-0.5 rounded bg-pink-100 text-pink-700 font-semibold text-xs">
                  {item.badge}
                </span>
              )}
              {typeof item.rating === 'number' && (
                <span className="font-semibold text-yellow-600 text-sm">{item.rating.toFixed(1)} ★</span>
              )}
              {typeof item.total_enrollments === 'number' && (
                <span className="text-gray-500 text-sm">({item.total_enrollments.toLocaleString('id-ID')} pendaftar)</span>
              )}
            </div>
          </div>

          {/* Kolom tengah: action - 2 kolom */}
          <div className="col-span-2 flex justify-start pl-0">
            <button
              onClick={() => onRemove(item.course_id || item.id)}
              disabled={removing}
              className="text-sm text-red-600 hover:underline text-center disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap font-bold"
            >
              {removing ? 'Menghapus...' : 'Hapus'}
            </button>
          </div>

          {/* Kolom kanan: harga - 2 kolom */}
          <div className="col-span-2 text-right">
            <div className="text-gray-900 font-bold whitespace-nowrap">{fmtIDR(item.price)}</div>
          </div>
        </div>

        {/* Layout mobile */}
        <div className="flex-1 min-w-0 sm:hidden">
          <div className="min-w-0">
            <h3 className="text-gray-900 font-semibold leading-snug line-clamp-2 text-base">
              {item.title || 'Kursus'}
            </h3>
            <div className="text-base text-gray-600">Oleh {item.mentor || item.author || 'Mentor'}</div>
            <div className="mt-1 flex items-center gap-2 text-sm text-gray-700">
              {item.badge && (
                <span className="px-2 py-0.5 rounded bg-pink-100 text-pink-700 font-semibold text-xs">
                  {item.badge}
                </span>
              )}
              {typeof item.rating === 'number' && (
                <span className="font-semibold text-yellow-600 text-sm">{item.rating.toFixed(1)} ★</span>
              )}
              {typeof item.total_enrollments === 'number' && (
                <span className="text-gray-500 text-sm">({item.total_enrollments.toLocaleString('id-ID')} pendaftar)</span>
              )}
            </div>
            
            {/* Actions dan harga untuk mobile */}
            <div className="mt-3 flex items-center justify-between">
              <button 
                onClick={() => onRemove(item.course_id || item.id)} 
                disabled={removing}
                className="text-red-600 hover:underline disabled:opacity-50 disabled:cursor-not-allowed text-sm font-bold"
              >
                {removing ? 'Menghapus...' : 'Hapus'}
              </button>
              <div className="text-gray-900 font-bold">{fmtIDR(item.price)}</div>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-4 h-px bg-gray-200" />
    </div>
  )
}

const KeranjangBelanja = () => {
  const { 
    items, 
    loading, 
    error, 
    removeItemFromCart, 
    getCartTotal
  } = useCart()
  
  const [removingItems, setRemovingItems] = useState(new Set())
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')

  // Cart items are loaded by CartContext, no need to call loadCartItems here
  // This prevents duplicate API calls and 403 errors

  const total = getCartTotal()

  // Debug logging
  console.log('KeranjangBelanja: Cart items:', items)
  console.log('KeranjangBelanja: Cart total:', total)

  // Check if user is authenticated
  const isAuthenticated = () => {
    const token = localStorage.getItem('token') || sessionStorage.getItem('token')
    console.log('KeranjangBelanja: Authentication check:', token ? 'Authenticated' : 'Not authenticated')
    return !!(token && token.trim() !== '')
  }

  const handleRemove = async (courseId) => {
    try {
      setRemovingItems(prev => new Set([...prev, courseId]))
      console.log('handleRemove: Starting removal for course:', courseId)
      console.log('handleRemove: Current cart items:', items.map(item => ({ id: item.id, course_id: item.course_id, title: item.title })))
      
      const result = await removeItemFromCart(courseId)
      console.log('handleRemove: Removal result:', result)
      
      if (result.success) {
        console.log('handleRemove: Success - item removed')
        // Show success modal
        setSuccessMessage('Item berhasil dihapus dari keranjang!')
        setIsSuccessModalOpen(true)
      } else {
        console.error('handleRemove: Failed to remove from cart:', result.message)
        // Show error message
        alert(`❌ Gagal menghapus item: ${result.message}`)
      }
    } catch (error) {
      console.error('handleRemove: Error removing from cart:', error)
      alert(`❌ Terjadi kesalahan: ${error.message}`)
    } finally {
      setRemovingItems(prev => {
        const newSet = new Set(prev)
        newSet.delete(courseId)
        return newSet
      })
    }
  }

  const handleSave = () => {}
  const handleWishlist = () => {}

  const closeSuccessModal = () => {
    setIsSuccessModalOpen(false)
    setSuccessMessage('')
  }


  return (
    <div className="bg-white min-h-[60vh]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-gray-900 mb-6">Keranjang Belanja</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-10">
          {/* Left: Items */}
          <div className="sm:col-span-2">
            <div className="text-gray-700 font-bold mb-2">
              {items.length} Kursus dalam Keranjang
            </div>

            <div className="border-t border-gray-200">
              {loading ? (
                <div className="py-10 text-center text-gray-600">
                  <div className="flex items-center justify-center gap-2">
                    <div className="w-4 h-4 border-2 border-gray-400 border-t-transparent rounded-full animate-spin" />
                    Memuat keranjang...
                  </div>
                </div>
              ) : error ? (
                <div className="py-10 text-center text-red-600">
                  <p>Gagal memuat keranjang: {error}</p>
                  <button 
                    onClick={() => window.location.reload()}
                    className="mt-2 px-4 py-2 bg-pink-600 text-white rounded-lg hover:bg-pink-700"
                  >
                    Coba Lagi
                  </button>
                </div>
              ) : !isAuthenticated() ? (
                <div className="py-10 text-center text-gray-600">
                  <div className="mb-4">
                    <p className="text-lg font-semibold mb-2">🔒 Keranjang Belanja</p>
                    <p className="mb-2">Silakan login untuk melihat keranjang Anda.</p>
                    <p className="text-sm text-gray-500">
                      Status: <span className="text-red-600 font-semibold">Belum Login</span>
                    </p>
                  </div>
                  <button 
                    onClick={() => window.location.href = '/login'}
                    className="px-6 py-3 bg-pink-600 text-white rounded-lg hover:bg-pink-700 font-semibold transition"
                  >
                    Login Sekarang
                  </button>
                </div>
              ) : items.length === 0 ? (
                <div className="py-10 text-center text-gray-600">
                  Belum ada kursus dalam keranjang belanja anda
                </div>
              ) : (
                items.map((it) => (
                  <CartItem
                    key={it.id}
                    item={it}
                    onRemove={handleRemove}
                    onSave={handleSave}
                    onWishlist={handleWishlist}
                    removing={removingItems.has(it.course_id || it.id)}
                  />
                ))
              )}
            </div>
          </div>

          {/* Right: Summary */}
          <aside className="lg:sticky lg:top-24 self-start mt-6 lg:mt-8">
            <div className="border border-gray-200 rounded-xl p-5">
              <div className="text-gray-700 font-semibold">Total:</div>
              <div className="text-3xl font-extrabold text-gray-900 mt-1">{fmtIDR(total)}</div>

              <button
                className="mt-4 w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-pink-600 text-white font-bold hover:bg-pink-700 transition"
                type="button"
              >
                Lanjutkan ke Checkout
                <span aria-hidden>→</span>
              </button>
              <div className="text-xs text-gray-500 mt-2">Anda belum akan dikenakan biaya</div>
            </div>
          </aside>
        </div>
      </div>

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