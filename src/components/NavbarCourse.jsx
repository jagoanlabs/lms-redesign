import React, { useState, useRef, useEffect } from 'react'
import { IoChevronDown, IoChevronForward } from 'react-icons/io5'
import { IoArrowBack } from 'react-icons/io5'
import {
  FiShare2,
  FiMoreVertical,
  FiStar,
  FiArchive,
  FiBell,
  FiMail,
} from 'react-icons/fi'

const NavbarCourse = ({
  title,
  progress = 0,
  onLeaveRating,
  onBackToDashboard,
  isNavigatingBack = false,
  onSaveTimeBeforeLeave,
}) => {
  const [showMenu, setShowMenu] = useState(false)
  const menuRef = useRef(null)


  useEffect(() => {
    const handleClick = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target))
        setShowMenu(false)
    }
    if (showMenu) document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [showMenu])

  const progressValue = Math.max(0, Math.min(progress, 1))
  const percent = Math.round(progressValue * 100)

  const handleShare = async () => {
    const shareData = {
      title: title,
      text: `Saya sedang mengikuti kursus "${title}" di Digital Agtech Indonesia. Progress saya sudah ${percent}%!`,
      url: window.location.href,
    }

    try {
      if (navigator.share) {
        await navigator.share(shareData)
      } else {
        const textToShare = `${shareData.text}\n\n${shareData.url}`
        await navigator.clipboard.writeText(textToShare)
        alert('Link kursus telah disalin ke clipboard!')
      }
    } catch {
      try {
        const textToShare = `${shareData.text}\n\n${shareData.url}`
        await navigator.clipboard.writeText(textToShare)
        alert('Link kursus telah disalin ke clipboard!')
      } catch {
        alert('Gagal membagikan kursus. Silakan coba lagi.')
      }
    }
  }

  const handleBackToDashboard = async () => {
    try {
      if (onSaveTimeBeforeLeave) {
        await onSaveTimeBeforeLeave()
      }

      if (onBackToDashboard) {
        onBackToDashboard()
      }
    } catch {
      if (onBackToDashboard) {
        onBackToDashboard()
      }
    }
  }

  return (
    <nav className="w-full bg-white text-gray-900 flex items-center px-2 sm:px-4 lg:px-6 py-2 sm:py-3 shadow-sm z-[999998] relative border-b border-gray-200">
      {/* Tombol Back ke Dashboard */}
      {onBackToDashboard && (
        <button
          onClick={handleBackToDashboard}
          disabled={isNavigatingBack}
          className={`flex items-center justify-center w-6 h-6 sm:w-7 sm:h-7 lg:w-8 lg:h-8 mr-2 sm:mr-3 text-gray-600 transition-all duration-200 rounded-lg hover:text-gray-900 hover:bg-gray-100 group ${
            isNavigatingBack ? 'opacity-50 cursor-not-allowed' : ''
          }`}
          title="Kembali ke Dashboard"
        >
          {isNavigatingBack ? (
            <div className="animate-spin rounded-full h-3 w-3 sm:h-4 sm:w-4 lg:h-5 lg:w-5 border-b-2 border-gray-400"></div>
          ) : (
            <IoArrowBack
              size={16}
              className="sm:w-5 sm:h-5 lg:w-6 lg:h-6 transition-transform duration-200 group-hover:-translate-x-1"
            />
          )}
        </button>
      )}

      {/* Title - lebih responsif */}
      <div className="flex items-center flex-1 min-w-0 mr-2 sm:mr-3">
        <h1 className="text-sm sm:text-base lg:text-lg font-semibold text-gray-900 truncate">
          {title}
        </h1>
      </div>

      {/* Kanan: tombol dengan layout yang sangat responsif */}
      <div className="flex items-center gap-1 sm:gap-2 lg:gap-4">
        {/* Rating button - responsif */}
        <button
          className={`flex items-center gap-1 sm:gap-1.5 lg:gap-2 px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 lg:py-2.5 text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 rounded-lg group ${
            progress >= 1
              ? 'text-yellow-600 hover:text-yellow-700 hover:bg-yellow-50'
              : 'text-gray-400 hover:text-gray-600 hover:bg-gray-50'
          }`}
          onClick={onLeaveRating}
          title={progress >= 1 ? 'Berikan rating & review' : 'Selesaikan kursus terlebih dahulu'}
        >
          <span className={`text-sm sm:text-base lg:text-lg transition-transform duration-200 group-hover:rotate-12 ${
            progress >= 1 ? 'text-yellow-500' : 'text-gray-400'
          }`}>
            ★
          </span>
          <span className="hidden sm:inline text-xs sm:text-sm">
            {progress >= 1 ? 'Rate' : 'Complete'}
          </span>
        </button>

        {/* Progress indicator - responsif */}
        <div className="flex items-center gap-1 sm:gap-2 lg:gap-3 text-xs sm:text-sm lg:text-base font-medium text-gray-600">
          <div className="flex items-center gap-1 sm:gap-2 lg:gap-3">
            <div className="relative flex items-center justify-center w-7 h-7 sm:w-9 sm:h-9 lg:w-12 lg:h-12">
              {/* Mobile progress circle */}
              <svg
                width="28"
                height="28"
                className="sm:hidden absolute transform -rotate-90"
                viewBox="0 0 28 28"
              >
                <circle
                  cx="14"
                  cy="14"
                  r="10"
                  stroke="#e5e7eb"
                  strokeWidth="2.5"
                  fill="none"
                />
                <circle
                  cx="14"
                  cy="14"
                  r="10"
                  stroke="#ec4899"
                  strokeWidth="2.5"
                  fill="none"
                  strokeDasharray={62.83}
                  strokeDashoffset={62.83 * (1 - progressValue)}
                  style={{
                    transition:
                      'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                    strokeLinecap: 'round',
                  }}
                />
              </svg>

              {/* Tablet progress circle */}
              <svg
                width="36"
                height="36"
                className="hidden sm:block lg:hidden absolute transform -rotate-90"
                viewBox="0 0 36 36"
              >
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  stroke="#e5e7eb"
                  strokeWidth="3"
                  fill="none"
                />
                <circle
                  cx="18"
                  cy="18"
                  r="14"
                  stroke="#ec4899"
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={87.96}
                  strokeDashoffset={87.96 * (1 - progressValue)}
                  style={{
                    transition:
                      'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                    strokeLinecap: 'round',
                  }}
                />
              </svg>

              {/* Desktop progress circle */}
              <svg
                width="48"
                height="48"
                className="hidden lg:block absolute transform -rotate-90"
                viewBox="0 0 48 48"
              >
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#e5e7eb"
                  strokeWidth="3.5"
                  fill="none"
                />
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  stroke="#ec4899"
                  strokeWidth="3.5"
                  fill="none"
                  strokeDasharray={125.66}
                  strokeDashoffset={125.66 * (1 - progressValue)}
                  style={{
                    transition:
                      'stroke-dashoffset 0.8s cubic-bezier(0.4, 0, 0.2, 1)',
                    strokeLinecap: 'round',
                  }}
                />
              </svg>

              <span
                className="absolute text-[9px] sm:text-[11px] lg:text-sm font-bold text-pink-600 top-1/2 left-1/2"
                style={{ transform: 'translate(-50%,-50%)' }}
              >
                {percent}
              </span>
            </div>
            <div className="hidden lg:flex flex-col">
              <span className="text-xs text-gray-500">Your progress</span>
              <span className="text-sm font-medium">{percent}% Complete</span>
            </div>
          </div>
        </div>

        {/* Share button - responsif */}
        <button
          className="flex items-center gap-1 sm:gap-1.5 lg:gap-2 px-2 sm:px-3 lg:px-4 py-1.5 sm:py-2 lg:py-2.5 text-xs sm:text-sm lg:text-base font-medium transition-all duration-200 border border-gray-300 rounded-lg hover:bg-gray-50 hover:border-gray-400 group"
          onClick={handleShare}
        >
          <FiShare2 className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 transition-transform duration-200 group-hover:rotate-12" />
          <span className="hidden sm:inline text-xs sm:text-sm">Share</span>
        </button>
      </div>
    </nav>
  )
}

export default NavbarCourse
