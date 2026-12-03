import React from 'react'
import { IoArrowBack } from 'react-icons/io5'
import { FiShare2, FiSidebar, FiStar } from 'react-icons/fi'
import { toast } from 'react-toastify'

export interface NavbarCourseProps {
  title: string
  progress?: number
  onLeaveRating?: () => void
  onBackToDashboard?: () => void
  isNavigatingBack?: boolean
  isSidebarOpen?: boolean
  onToggleSidebar?: () => void
  onSaveTimeBeforeLeave?: () => Promise<void> | void
}

const NavbarCourse: React.FC<NavbarCourseProps> = ({
  title,
  progress = 0,
  onLeaveRating,
  onBackToDashboard,
  isNavigatingBack = false,
  isSidebarOpen,
  onToggleSidebar,
  onSaveTimeBeforeLeave,
}) => {
  const progressValue = Math.max(0, Math.min(progress, 1))
  const percent = Math.round(progressValue * 100)
  const radius = 15
  const circumference = 2 * Math.PI * radius
  const dashOffset = circumference * (1 - progressValue)

  const handleShare = async () => {
    const shareData = {
      title,
      text: `Saya sedang mengikuti kursus "${title}" di Digital Agtech Indonesia. Progress saya sudah ${percent}%!`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        await navigator.clipboard.writeText(`${shareData.text}\n\n${shareData.url}`)
        toast.success('Link kursus disalin ke clipboard')
      }
    } catch {
      try {
        await navigator.clipboard.writeText(`${shareData.text}\n\n${shareData.url}`)
        toast.success('Link kursus disalin ke clipboard')
      } catch {
        toast.error('Gagal membagikan link kursus')
      }
    }
  }

  const handleBackToDashboard = async () => {
    try {
      if (onSaveTimeBeforeLeave) {
        await onSaveTimeBeforeLeave()
      }
    } finally {
      if (onBackToDashboard) {
        onBackToDashboard()
      }
    }
  }

  return (
    <nav className="w-full bg-white text-[#1A1F1A] flex items-center gap-3 px-3 sm:px-5 py-2.5 border-b border-[#DDEADD] z-40">
      {onBackToDashboard && (
        <button
          type="button"
          onClick={handleBackToDashboard}
          disabled={isNavigatingBack}
          className="flex items-center justify-center w-9 h-9 rounded-lg border border-[#DDEADD] text-[#4A5A4A] hover:text-[#1A4602] hover:bg-[#F0F7E0] transition-colors disabled:opacity-50"
          title="Kembali ke Dashboard"
          aria-label="Kembali ke Dashboard"
        >
          {isNavigatingBack ? (
            <span className="w-4 h-4 border-2 border-[#587B18] border-t-transparent rounded-full animate-spin" />
          ) : (
            <IoArrowBack className="w-4 h-4" />
          )}
        </button>
      )}

      <div className="flex-1 min-w-0">
        <p className="text-[11px] font-medium text-[#4A5A4A] hidden sm:block">
          Ruang Belajar
        </p>
        <h1 className="text-sm sm:text-base font-bold text-[#1A1F1A] truncate">
          {title}
        </h1>
      </div>

      <div className="flex items-center gap-2 sm:gap-3">
        {onLeaveRating && (
          <button
            type="button"
            onClick={onLeaveRating}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-semibold border transition-colors ${
              progress >= 1
                ? 'bg-[#F0F7E0] border-[#DDEADD] text-[#1A4602] hover:bg-[#587B18] hover:text-white'
                : 'bg-white border-[#DDEADD] text-[#4A5A4A] hover:bg-[#F7FAF7]'
            }`}
            title={
              progress >= 1
                ? 'Berikan rating & ulasan'
                : 'Selesaikan kursus untuk memberi ulasan'
            }
          >
            <FiStar className={`w-4 h-4 ${progress >= 1 ? 'fill-amber-400 text-amber-500' : ''}`} />
            <span className="hidden sm:inline">{progress >= 1 ? 'Beri Ulasan' : 'Ulasan'}</span>
          </button>
        )}

        <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-[#F7FAF7] border border-[#DDEADD]">
          <div className="relative flex items-center justify-center w-9 h-9">
            <svg width="36" height="36" className="-rotate-90" viewBox="0 0 36 36">
              <circle
                cx="18"
                cy="18"
                r={radius}
                stroke="#DDEADD"
                strokeWidth="3"
                fill="none"
              />
              <circle
                cx="18"
                cy="18"
                r={radius}
                stroke="#587B18"
                strokeWidth="3"
                fill="none"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.6s ease', strokeLinecap: 'round' }}
              />
            </svg>
            <span className="absolute text-[10px] font-bold text-[#1A4602]">
              {percent}%
            </span>
          </div>
          <div className="hidden md:flex flex-col leading-tight pr-1">
            <span className="text-[11px] text-[#4A5A4A]">Progres</span>
            <span className="text-xs font-bold text-[#1A1F1A]">{percent}% Selesai</span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleShare}
          className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border border-[#DDEADD] text-[#1A1F1A] hover:bg-[#F0F7E0] hover:text-[#1A4602] transition-colors"
          aria-label="Bagikan kursus"
        >
          <FiShare2 className="w-4 h-4" />
          <span className="hidden sm:inline">Bagikan</span>
        </button>

        {onToggleSidebar && (
          <button
            type="button"
            onClick={onToggleSidebar}
            className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs sm:text-sm font-medium border transition-colors ${
              isSidebarOpen
                ? 'bg-[#F0F7E0] border-[#587B18]/40 text-[#1A4602]'
                : 'bg-white border-[#DDEADD] text-[#4A5A4A] hover:bg-[#F7FAF7]'
            }`}
            aria-label="Toggle daftar materi"
          >
            <FiSidebar className="w-4 h-4" />
            <span className="hidden lg:inline">Materi</span>
          </button>
        )}
      </div>
    </nav>
  )
}

export default NavbarCourse
