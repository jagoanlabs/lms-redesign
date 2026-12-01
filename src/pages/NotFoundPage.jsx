import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion'

export const NotFoundPage = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)
  const [floatingElements, setFloatingElements] = useState([])


  // Efek untuk membuat elemen floating yang bergerak
  useEffect(() => {
    const elements = [
      { id: 1, emoji: '📚', delay: 0 },
      { id: 2, emoji: '🎓', delay: 0.5 },
      { id: 3, emoji: '💡', delay: 1 },
      { id: 4, emoji: '🚀', delay: 1.5 },
      { id: 5, emoji: '⭐', delay: 2 },
    ]
    setFloatingElements(elements)
  }, [])

  // Fungsi untuk menangani pencarian
  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      // Redirect ke halaman pencarian atau beranda dengan query
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  // Fungsi untuk menampilkan search bar
  const toggleSearch = () => {
    setShowSearch(!showSearch)
    if (!showSearch) {
      setTimeout(() => {
        document.getElementById('search-input')?.focus()
      }, 300)
    }
  }

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-pink-50 via-pink-100 to-pink-200 flex items-center justify-center p-2 sm:p-4 relative overflow-hidden"
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        width: '100vw',
        height: '100vh',
        margin: 0,
        padding: 0,
      }}
    >
      {/* Floating elements background */}
      <div className="absolute inset-0 pointer-events-none">
        {floatingElements.map((element) => (
          <motion.div
            key={element.id}
            initial={{ opacity: 0, y: 100 }}
            animate={{
              opacity: [0, 1, 0],
              y: [-20, -100, -200],
              x: [0, Math.random() * 100 - 50, Math.random() * 100 - 50],
            }}
            transition={{
              duration: 8,
              delay: element.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="absolute text-4xl"
            style={{
              left: `${Math.random() * 100}%`,
              top: '100%',
            }}
          >
            {element.emoji}
          </motion.div>
        ))}
      </div>

      <div className="max-w-lg w-full text-center relative z-10 px-4 sm:px-6">
        {/* Animasi 404 yang lebih menarik */}
        <motion.div
          initial={{ scale: 0, opacity: 0, rotate: -180 }}
          animate={{ scale: 1, opacity: 1, rotate: 0 }}
          transition={{
            duration: 0.8,
            type: 'spring',
            stiffness: 100,
            damping: 10,
          }}
          className="mb-8"
        >
          <div className="relative">
            {/* Background circles dengan animasi */}
            <motion.div
              className="absolute inset-0 bg-gradient-to-r from-pink-200 to-pink-300 rounded-full blur-xl opacity-30"
              animate={{
                scale: [1, 1.2, 1],
                rotate: [0, 180, 360],
              }}
              transition={{
                duration: 4,
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />
            <motion.div
              className="absolute inset-4 bg-gradient-to-r from-pink-100 to-pink-200 rounded-full blur-lg opacity-20"
              animate={{
                scale: [1.2, 1, 1.2],
                rotate: [360, 180, 0],
              }}
              transition={{
                duration: 3,
                repeat: Infinity,
                ease: 'easeInOut',
                delay: 1,
              }}
            />

            {/* Angka 404 dengan efek glassmorphism */}
            <div className="relative">
              <motion.div
                className="font-bold text-7xl sm:text-8xl md:text-9xl lg:text-[12rem] bg-gradient-to-r from-pink-500 via-pink-600 to-pink-700 bg-clip-text text-transparent"
                animate={{
                  backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'],
                }}
                transition={{
                  duration: 3,
                  repeat: Infinity,
                  ease: 'easeInOut',
                }}
                style={{ backgroundSize: '200% 200%' }}
              >
                404
              </motion.div>

              {/* Glow effect */}
              <div className="absolute inset-0 font-bold text-7xl sm:text-8xl md:text-9xl lg:text-[12rem] bg-gradient-to-r from-pink-500 via-pink-600 to-pink-700 bg-clip-text text-transparent blur-sm opacity-50">
                404
              </div>
            </div>
          </div>
        </motion.div>

        {/* Judul dengan animasi typewriter effect */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="mb-4 text-xl sm:text-2xl md:text-3xl font-bold text-gray-800"
        >
          <motion.span
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5, duration: 0.5 }}
          >
            Oops! Halaman Tidak Ditemukan
          </motion.span>
        </motion.h1>

        {/* Deskripsi yang lebih informatif */}
        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="mb-6 sm:mb-8 text-gray-600 text-xs sm:text-sm md:text-base leading-relaxed px-2 sm:px-0"
        >
          Sepertinya halaman yang Anda cari telah pindah, dihapus, atau URL yang
          Anda masukkan salah. Jangan khawatir, Anda bisa mencari konten yang
          Anda inginkan atau kembali ke beranda.
        </motion.p>

        {/* Search bar yang interaktif */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5, duration: 0.6 }}
          className="mb-6"
        >
          <AnimatePresence>
            {showSearch && (
              <motion.form
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.3 }}
                onSubmit={handleSearch}
                className="mb-4"
              >
                <div className="relative max-w-sm sm:max-w-md mx-auto">
                  <input
                    id="search-input"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari kursus, kategori, atau konten..."
                    className="w-full px-3 sm:px-4 py-2 sm:py-3 pr-12 bg-white border-2 border-gray-200 rounded-xl focus:border-pink-500 focus:outline-none transition-all duration-200 shadow-sm text-sm sm:text-base"
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 p-2 text-gray-400 hover:text-pink-600 transition-colors"
                  >
                    <svg
                      className="w-5 h-5"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                      />
                    </svg>
                  </button>
                </div>
              </motion.form>
            )}
          </AnimatePresence>

          {/* Toggle search button */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={toggleSearch}
            className="inline-flex items-center gap-2 px-3 sm:px-4 py-2 text-xs sm:text-sm text-gray-600 hover:text-pink-600 transition-colors"
          >
            <svg
              className="w-4 h-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            {showSearch ? 'Sembunyikan Pencarian' : 'Cari Konten'}
          </motion.button>
        </motion.div>

        {/* Tombol aksi yang lebih menarik */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center mb-6"
        >
          {/* Tombol Kembali dengan efek hover yang lebih menarik */}
          <motion.button
            whileHover={{
              scale: 1.05,
              boxShadow: '0 10px 25px rgba(0,0,0,0.1)',
            }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate(-1)}
            className="group px-4 sm:px-6 py-2.5 sm:py-3 bg-white text-gray-700 border-2 border-gray-200 rounded-xl hover:bg-gray-50 hover:border-gray-300 transition-all duration-300 font-medium shadow-sm hover:shadow-lg text-sm sm:text-base"
          >
            <div className="flex items-center justify-center gap-2">
              <motion.svg
                className="w-4 h-4 group-hover:text-pink-600 transition-colors"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                whileHover={{ x: -2 }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </motion.svg>
              <span>Kembali</span>
            </div>
          </motion.button>

          {/* Tombol Beranda dengan gradient yang lebih menarik */}
          <motion.button
            whileHover={{
              scale: 1.05,
              boxShadow: '0 10px 25px rgba(236, 72, 153, 0.3)',
            }}
            whileTap={{ scale: 0.95 }}
            onClick={() => navigate('/')}
            className="group px-4 sm:px-6 py-2.5 sm:py-3 bg-gradient-to-r from-pink-500 via-pink-600 to-pink-700 text-white rounded-xl hover:from-pink-600 hover:via-pink-700 hover:to-pink-800 transition-all duration-300 font-medium shadow-sm hover:shadow-lg text-sm sm:text-base"
          >
            <div className="flex items-center justify-center gap-2">
              <motion.svg
                className="w-4 h-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                whileHover={{ y: -2 }}
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
                />
              </motion.svg>
              <span>Beranda</span>
            </div>
          </motion.button>
        </motion.div>

        {/* Quick links untuk navigasi cepat - menggunakan anchor links seperti di Navbar */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.6 }}
          className="mb-6"
        >
          <p className="text-xs sm:text-sm text-gray-500 mb-3">
            Atau kunjungi section populer di beranda:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {[
              { label: 'Kursus', path: '#courses' },
              { label: 'Tentang Kami', path: '#about' },
            ].map((link, index) => (
              <motion.button
                key={link.path}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => {
                  // Navigate ke beranda terlebih dahulu
                  navigate('/')
                  // Tunggu halaman beranda selesai load, lalu scroll ke section yang dituju
                  setTimeout(() => {
                    const element = document.querySelector(link.path)
                    if (element) {
                      element.scrollIntoView({ behavior: 'smooth' })
                    }
                  }, 100)
                }}
                className="px-2 sm:px-3 py-1 text-xs bg-white border border-gray-200 rounded-full hover:bg-pink-50 hover:border-pink-200 transition-all duration-200"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.8 + index * 0.1 }}
              >
                {link.label}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  )
}
