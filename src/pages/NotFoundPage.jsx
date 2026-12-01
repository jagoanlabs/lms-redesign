import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, ArrowLeft, Home, Compass } from 'lucide-react'

export const NotFoundPage = () => {
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')
  const [showSearch, setShowSearch] = useState(false)

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/?search=${encodeURIComponent(searchQuery.trim())}`)
    }
  }

  const toggleSearch = () => {
    setShowSearch((prev) => !prev)
    if (!showSearch) {
      setTimeout(() => {
        document.getElementById('search-input')?.focus()
      }, 100)
    }
  }

  const quickLinks = [
    { label: 'Kursus', path: '#courses' },
    { label: 'Tentang Kami', path: '#about' },
  ]

  const handleQuickLink = (hash) => {
    navigate('/')
    setTimeout(() => {
      const element = document.querySelector(hash)
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' })
      }
    }, 100)
  }

  return (
    <div className="fixed inset-0 z-[9999] bg-[#F7FAF7] text-[#1A1F1A] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="w-full max-w-xl bg-white border border-[#DDEADD] rounded-[24px] shadow-[0_10px_25px_-5px_rgba(8,21,1,0.08)] p-6 sm:p-10 text-center">
        {/* Eyebrow Badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#F4F7EA] border border-[#D6DFBD] text-[#587B18] text-xs font-bold tracking-wider uppercase mb-5">
          <Compass className="w-3.5 h-3.5" />
          <span>Error 404</span>
        </div>

        {/* 404 Display */}
        <div className="text-7xl sm:text-8xl font-extrabold tracking-tight text-[#1A4602] leading-none mb-4">
          4<span className="text-[#587B18]">0</span>4
        </div>

        {/* Heading */}
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1A] tracking-tight mb-3">
          Oops! Halaman Tidak Ditemukan
        </h1>

        {/* Description */}
        <p className="text-sm sm:text-base text-[#4A5A4A] leading-relaxed max-w-md mx-auto mb-7">
          Sepertinya halaman yang Anda cari telah pindah, dihapus, atau URL yang
          Anda masukkan salah. Jangan khawatir, Anda bisa mencari konten yang
          Anda inginkan atau kembali ke beranda.
        </p>

        {/* Interactive Search */}
        <div className="mb-7">
          {showSearch && (
            <form onSubmit={handleSearch} className="mb-3 max-w-md mx-auto">
              <div className="relative">
                <Search className="w-4 h-4 text-[#4A5A4A] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="search-input"
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari kursus, kategori, atau konten..."
                  className="w-full pl-10 pr-12 py-3 bg-[#F7FAF7] border border-[#DDEADD] rounded-full text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15 focus:outline-none transition-all"
                />
                <button
                  type="submit"
                  aria-label="Cari"
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-2 rounded-full text-[#587B18] hover:bg-[#F0F7E0] transition-colors cursor-pointer"
                >
                  <Search className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          <button
            type="button"
            onClick={toggleSearch}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium text-[#587B18] hover:bg-[#F0F7E0] transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{showSearch ? 'Sembunyikan Pencarian' : 'Cari Konten'}</span>
          </button>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center mb-7">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-white border border-[#DDEADD] text-[#1A1F1A] hover:bg-[#F7FAF7] hover:border-[#587B18]/40 font-semibold text-sm transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('/')}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#587B18] hover:bg-[#1A4602] text-white font-semibold text-sm transition-colors cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Beranda</span>
          </button>
        </div>

        {/* Quick Links */}
        <div className="pt-5 border-t border-[#F0F7E0]">
          <p className="text-xs sm:text-sm text-[#4A5A4A] mb-3">
            Atau kunjungi section populer di beranda:
          </p>
          <div className="flex flex-wrap justify-center gap-2">
            {quickLinks.map((link) => (
              <button
                key={link.path}
                type="button"
                onClick={() => handleQuickLink(link.path)}
                className="px-4 py-1.5 text-xs font-semibold rounded-full bg-[#F7FAF7] border border-[#DDEADD] text-[#4A5A4A] hover:bg-[#F0F7E0] hover:border-[#587B18]/40 hover:text-[#1A4602] transition-colors cursor-pointer"
              >
                {link.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotFoundPage
