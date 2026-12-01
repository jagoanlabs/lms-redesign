import React, { useState, useEffect } from 'react'
import { getAllPartners } from '../../utils/api/management'
import getAssetUrl from '../../utils/url/getAssetUrl'

const Partner = () => {
  const [partners, setPartners] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    const fetchPartners = async () => {
      try {
        setLoading(true)
        const data = await getAllPartners()
        setPartners(data)
        setError(null)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchPartners()
  }, [])

  if (loading) {
    return (
      <section
        id="partner"
        className="w-full py-8 sm:py-12 lg:py-16 bg-gray-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data partner...</p>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section
        id="partner"
        className="w-full py-8 sm:py-12 lg:py-16 bg-gray-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      id="partner"
      className="w-full py-8 sm:py-12 lg:py-16 md:py-20 px-4 md:px-10 lg:px-24 bg-white"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-4 sm:mb-6">
          Partner Kami
        </h2>
        <p className="text-center text-gray-500 mb-6 sm:mb-8 lg:mb-10 max-w-3xl mx-auto text-sm sm:text-base lg:text-lg leading-relaxed px-4 sm:px-0">
          Berikut adalah beberapa mitra yang mendukung program pembelajaran kami
        </p>
        <DoubleRowAutoScrollPartners partners={partners} />
      </div>
    </section>
  )
}

// Komponen auto scroll partner dua baris horizontal
function DoubleRowAutoScrollPartners({ partners }) {
  // Pastikan hooks selalu dipanggil (tanpa early return)
  // Bagi dua baris
  const mid = Math.ceil(partners.length / 2)
  const topRow = partners.slice(0, mid)
  const bottomRow = partners.slice(mid)
  const topRef = React.useRef(null)
  const bottomRef = React.useRef(null)

  // Fungsi untuk menduplikasi array hingga cukup panjang (minimal 12 logo per baris)
  function getFilledItems(row) {
    let items = []
    // Duplikat agar panjang minimal 2x scrollWidth supaya seamless
    const minCount = Math.max(24, row.length * 6)
    while (items.length < minCount) {
      items = items.concat(row)
    }
    // Duplikat sekali lagi agar looping benar-benar seamless
    return [...items, ...items]
  }

  // Inisialisasi state agar logo langsung muncul pada render awal
  const [topItems, setTopItems] = React.useState(() => getFilledItems(topRow))
  const [bottomItems, setBottomItems] = React.useState(() =>
    getFilledItems(bottomRow),
  )

  // Update isi logo saat ukuran window berubah
  React.useEffect(() => {
    setTopItems(getFilledItems(topRow))
    setBottomItems(getFilledItems(bottomRow))
    const handleResize = () => {
      setTopItems(getFilledItems(topRow))
      setBottomItems(getFilledItems(bottomRow))
    }
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
    // eslint-disable-next-line
  }, [partners.length])

  React.useEffect(() => {
    const top = topRef.current
    const bottom = bottomRef.current
    let topPos = 0
    let bottomPos = 0
    let topFrame, bottomFrame
    let bottomStart = 0

    if (top) top.style.transition = 'transform 0.4s linear'
    if (bottom) bottom.style.transition = 'transform 0.4s linear'

    function animate() {
      if (!top || !bottom) return
      const speed = 0.5
      topPos -= speed
      if (bottomStart === 0) {
        bottomStart = -bottom.scrollWidth / 2
        bottomPos = bottomStart
      }
      bottomPos += speed
      // Looping
      if (Math.abs(topPos) >= top.scrollWidth / 2) {
        topPos = 0
      }
      if (bottomPos >= 0) {
        bottomPos = bottomStart
      }
      top.style.transform = `translateX(${topPos}px)`
      bottom.style.transform = `translateX(${bottomPos}px)`
      topFrame = requestAnimationFrame(animate)
    }

    animate()
    return () => {
      if (topFrame) cancelAnimationFrame(topFrame)
      if (bottomFrame) cancelAnimationFrame(bottomFrame)
    }
  }, [topItems, bottomItems])

  return (
    <>
      <style>{`
        .partner-logo-img {
          filter: grayscale(1);
          transition: filter 0.3s;
          width: 160px;
          height: 80px;
          object-fit: contain;
          object-position: center;
        }
        .partner-logo-img:hover {
          filter: grayscale(0);
        }
      `}</style>
      <div className="space-y-4 sm:space-y-6">
        {/* Baris atas scroll ke kiri */}
        <div className="overflow-hidden w-full">
          <div
            ref={topRef}
            className="flex gap-x-16 sm:gap-x-24 lg:gap-x-32 will-change-transform py-2 sm:py-3 min-w-full items-center"
          >
            {topItems.map((item, idx) => (
              <div key={idx} className="flex-shrink-0 flex items-center justify-center">
                <img
                  src={item.logo && item.logo.startsWith('http') ? item.logo : getAssetUrl(item.logo)}
                  alt={item.name}
                  className="partner-logo-img"
                />
              </div>
            ))}
          </div>
        </div>
        {/* Baris bawah scroll ke kanan */}
        <div className="overflow-hidden w-full">
          <div
            ref={bottomRef}
            className="flex gap-x-16 sm:gap-x-24 lg:gap-x-32 will-change-transform py-2 sm:py-3 min-w-full items-center"
          >
            {bottomItems.map((item, idx) => (
              <div key={idx} className="flex-shrink-0 flex items-center justify-center">
                <img
                  src={item.logo && item.logo.startsWith('http') ? item.logo : getAssetUrl(item.logo)}
                  alt={item.name}
                  className="partner-logo-img"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  )
}

export default Partner
