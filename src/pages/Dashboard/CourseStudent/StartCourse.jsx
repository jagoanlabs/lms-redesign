import React, { useState, useRef, useEffect, useCallback } from 'react'
import NavbarCourse from '../../../components/NavbarCourse'
import RightBarCourse from './RightBarCourse'
import BottomBar from './BottomBar'
import { getCourseEnroll } from '../../../utils/api/courses'
import {
  completeSubChapterWithTime,
  updateTimeSpent,
  saveIndividualCompletions,
  submitCourseReview,
} from '../../../utils/api/courses/StartCourseApi'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import getAssetUrl from '../../../utils/url/getAssetUrl'

const errorThrottle = new Map()
const ERROR_THROTTLE_TIME = 5000 // 5 detik

const _shouldLogError = (errorKey) => {
  const now = Date.now()
  const lastLogged = errorThrottle.get(errorKey)
  
  if (!lastLogged || now - lastLogged > ERROR_THROTTLE_TIME) {
    errorThrottle.set(errorKey, now)
    return true
  }
  return false
}

import {
  IoChevronForward,
  IoExpand,
  IoContract,
  IoResize,
  IoArrowBack,
  IoClose,
} from 'react-icons/io5'
import { FaPlay, FaRegFileAudio, FaPause, FaStar } from 'react-icons/fa'
import { useParams, useNavigate } from 'react-router-dom'
import ErrorComponent from '../../../components/ErrorComponent'
import DOMPurify from 'dompurify'



// Custom styles untuk audio player dan text content
const audioPlayerStyles = `
  .slider::-webkit-slider-thumb {
    appearance: none;
    height: 12px;
    width: 12px;
    border-radius: 50%;
    background: #ec4899;
    cursor: pointer;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  }
  
  .slider::-moz-range-thumb {
    height: 12px;
    width: 12px;
    border-radius: 50%;
    background: #ec4899;
    cursor: pointer;
    border: none;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
  }
  
  .slider::-webkit-slider-track {
    background: transparent;
  }
  
  .slider::-moz-range-track {
    background: transparent;
  }

  /* Custom styles untuk text content full width */
  .text-content-full-width {
    width: 100% !important;
    max-width: none !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
  }
  
  .text-content-full-width p,
  .text-content-full-width h1,
  .text-content-full-width h2,
  .text-content-full-width h3,
  .text-content-full-width h4,
  .text-content-full-width h5,
  .text-content-full-width h6,
  .text-content-full-width ul,
  .text-content-full-width ol,
  .text-content-full-width li,
  .text-content-full-width blockquote,
  .text-content-full-width pre,
  .text-content-full-width code {
    max-width: none !important;
    width: 100% !important;
    margin-left: 0 !important;
    margin-right: 0 !important;
  }

  /* ReactQuill Text Content Styling - Preserve formatting with HTML support */
  .student-text-content {
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    line-height: 1.6;
    color: #374151;
    text-align: justify;
    text-justify: inter-word;
  }
  
  /* Enhanced HTML support for text content */
  .student-text-content h1, .student-text-content h2, .student-text-content h3, 
  .student-text-content h4, .student-text-content h5, .student-text-content h6 {
    margin-top: 1.5em;
    margin-bottom: 0.5em;
    font-weight: 600;
    line-height: 1.3;
  }
  
  .student-text-content p {
    margin-bottom: 1em;
  }
  
  .student-text-content ul, .student-text-content ol {
    margin: 1em 0;
    padding-left: 2em;
  }
  
  .student-text-content li {
    margin-bottom: 0.5em;
  }
  
  .student-text-content blockquote {
    border-left: 4px solid #e5e7eb;
    margin: 1.5em 0;
    padding-left: 1em;
    color: #6b7280;
    font-style: italic;
  }
  
  .student-text-content code {
    background-color: #f3f4f6;
    padding: 0.125em 0.25em;
    border-radius: 0.25em;
    font-family: "Courier New", monospace;
    font-size: 0.875em;
  }
  
  .student-text-content pre {
    background-color: #f3f4f6;
    padding: 1em;
    border-radius: 0.5em;
    margin: 1em 0;
    overflow-x: auto;
  }
  
  .student-text-content pre code {
    background: none;
    padding: 0;
  }
  
  .student-text-content strong, .student-text-content b {
    font-weight: 600;
  }
  
  .student-text-content em, .student-text-content i {
    font-style: italic;
  }
  
  .student-text-content u {
    text-decoration: underline;
  }
  
  .student-text-content s, .student-text-content strike {
    text-decoration: line-through;
  }
  
  .student-text-content table {
    width: 100%;
    border-collapse: collapse;
    margin: 1em 0;
  }
  
  .student-text-content th, .student-text-content td {
    border: 1px solid #d1d5db;
    padding: 0.5em;
    text-align: left;
  }
  
  .student-text-content th {
    background-color: #f9fafb;
    font-weight: 600;
  }
  
  .student-text-content h1 { font-size: 2em; font-weight: bold; margin: 0.67em 0; }
  .student-text-content h2 { font-size: 1.5em; font-weight: bold; margin: 0.75em 0; }
  .student-text-content h3 { font-size: 1.17em; font-weight: bold; margin: 0.83em 0; }
  .student-text-content h4 { font-size: 1em; font-weight: bold; margin: 1.12em 0; }
  .student-text-content h5 { font-size: 0.83em; font-weight: bold; margin: 1.5em 0; }
  .student-text-content h6 { font-size: 0.75em; font-weight: bold; margin: 1.67em 0; }
  .student-text-content p { margin: 0 0 1em 0; }
  .student-text-content ol, .student-text-content ul { padding-left: 1.5em; margin: 0 0 1em 0; }
  .student-text-content li { margin: 0.25em 0; }
  .student-text-content blockquote { border-left: 4px solid #e5e7eb; margin: 0 0 1em 0; padding-left: 1em; color: #6b7280; }
  .student-text-content code { background-color: #f3f4f6; padding: 0.125em 0.25em; border-radius: 0.25em; font-family: "Courier New", monospace; font-size: 0.875em; }
  .student-text-content pre { background-color: #f3f4f6; padding: 1em; border-radius: 0.5em; margin: 0 0 1em 0; overflow-x: auto; }
  .student-text-content pre code { background: none; padding: 0; }
  .student-text-content strong, .student-text-content b { font-weight: bold; }
  .student-text-content em, .student-text-content i { font-style: italic; }
  .student-text-content u { text-decoration: underline; }
  .student-text-content s, .student-text-content strike { text-decoration: line-through; }
  .student-text-content .ql-size-small { font-size: 0.75em; }
  .student-text-content .ql-size-large { font-size: 1.5em; }
  .student-text-content .ql-size-huge { font-size: 2.5em; }
  .student-text-content .ql-color-white { color: #fff; }
  .student-text-content .ql-color-red { color: #e53e3e; }
  .student-text-content .ql-color-orange { color: #dd6b20; }
  .student-text-content .ql-color-yellow { color: #d69e2e; }
  .student-text-content .ql-color-green { color: #38a169; }
  .student-text-content .ql-color-blue { color: #3182ce; }
  .student-text-content .ql-color-purple { color: #805ad5; }
  .student-text-content .ql-bg-black { background-color: #000; }
  .student-text-content .ql-bg-red { background-color: #e53e3e; }
  .student-text-content .ql-bg-orange { background-color: #dd6b20; }
  .student-text-content .ql-bg-yellow { background-color: #d69e2e; }
  .student-text-content .ql-bg-green { background-color: #38a169; }
  .student-text-content .ql-bg-blue { background-color: #3182ce; }
  .student-text-content .ql-bg-purple { background-color: #805ad5; }
  .student-text-content .ql-align-center { text-align: center; }
  .student-text-content .ql-align-right { text-align: right; }
  .student-text-content .ql-align-justify { text-align: justify; }
  .student-text-content .ql-script[value="sub"] { vertical-align: sub; }
  .student-text-content .ql-script[value="super"] { vertical-align: super; }
`



// Custom Audio Player Component dengan auto-retry dan multiple URL support
const CustomAudioPlayer = ({ src, onError, onLoadStart, onLoadedData }) => {
  const audioRef = React.useRef(null)
  const [isPlaying, setIsPlaying] = React.useState(false)
  const [currentTime, setCurrentTime] = React.useState(0)
  const [duration, setDuration] = React.useState(0)
  const [volume, setVolume] = React.useState(1)
  const [audioError, setAudioError] = React.useState(null)
  const [isLoading, setIsLoading] = React.useState(false)
  const [currentUrlIndex, setCurrentUrlIndex] = React.useState(0)
  const [urlsToTry, setUrlsToTry] = React.useState([])
  const [isRetrying, setIsRetrying] = React.useState(false)
  const [lastErrorTime, setLastErrorTime] = React.useState(0)

  // Generate multiple URLs untuk berbagai jenis audio
  const generateAudioUrls = (url) => {
    if (!url || url.trim() === '') {
      return []
    }

    // Google Drive URLs
    if (/drive\.google\.com/.test(url)) {
      const byPath = url.match(/\/file\/d\/([^/]+)/)
      const byQuery = url.match(/[?&]id=([^&]+)/)
      const fileId = byPath?.[1] || byQuery?.[1]

      if (fileId) {
        const urls = [
          // Format 1: Direct download (paling reliable untuk streaming)
          `https://drive.google.com/uc?export=download&id=${fileId}`,
          // Format 2: Preview dengan permission bypass
          `https://drive.google.com/file/d/${fileId}/preview`,
          // Format 3: Direct stream (untuk file yang di-share public)
          `https://drive.google.com/uc?export=view&id=${fileId}`,
          // Format 4: Alternative download format
          `https://drive.google.com/uc?id=${fileId}&export=download`,
          // Format 5: Direct file access
          `https://drive.google.com/file/d/${fileId}/view`,
          // Format 6: Original URL sebagai fallback
          url,
        ]
        return urls
      }
    }

    // Direct audio files
    if (url.match(/\.(mp3|wav|ogg|aac|flac|m4a)$/i)) {
      return [url]
    }

    // Blob URLs
    if (url.startsWith('blob:')) {
      return [url]
    }

    // Data URLs
    if (url.startsWith('data:')) {
      return [url]
    }

    // Server storage URLs - coba berbagai format
    if (url.includes('/storage/')) {
      const baseUrl = url.replace('/storage/', '')
      const fileName = url.split('/').pop()
      const urls = [
        url, // Original
        `${baseUrl}/audio/${fileName}`, // Alternative path
        `${baseUrl}/media/${fileName}`, // Another alternative
        `${baseUrl}/files/${fileName}`, // Files path
        url.replace('http://', 'https://'), // HTTPS version
        url.replace('https://', 'http://'), // HTTP version
        // Coba dengan query parameters untuk bypass cache
        `${url}?t=${Date.now()}`,
        `${url}?v=1`,
      ]
      return urls
    }

    // Default fallback
    return [url]
  }

  // Initialize URLs saat component mount
  React.useEffect(() => {
    const urls = generateAudioUrls(src)
    
    if (urls.length === 0) {
      setAudioError(new Error('Invalid audio source URL'))
      setUrlsToTry([])
      setCurrentUrlIndex(0)
      return
    }
    
    setUrlsToTry(urls)
    setCurrentUrlIndex(0)
    setAudioError(null)

    // Reset audio element dengan URL pertama
    if (audioRef.current && urls.length > 0) {
      audioRef.current.src = urls[0]
      audioRef.current.load()
    }
  }, [src])

  const currentUrl = urlsToTry[currentUrlIndex] || src

  // Function untuk coba URL berikutnya
  const tryNextUrl = useCallback(() => {
    if (currentUrlIndex < urlsToTry.length - 1) {
      const nextIndex = currentUrlIndex + 1
      setCurrentUrlIndex(nextIndex)
      setIsRetrying(true)
      setAudioError(null)

      if (audioRef.current) {
        audioRef.current.src = urlsToTry[nextIndex]
        audioRef.current.load()
        // Don't auto-play, let user click play button
      }
    } else {
      setIsRetrying(false)
    }
  }, [currentUrlIndex, urlsToTry])

  // Define audio event handlers outside useEffect
  const updateTime = useCallback(() => {
    if (audioRef.current) {
      setCurrentTime(audioRef.current.currentTime)
    }
  }, [])

  const updateDuration = useCallback(() => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration || 0)
    }
  }, [])

  const handlePlay = useCallback(() => {
    setIsPlaying(true)
    setIsLoading(false) // Reset loading state saat mulai play
  }, [])

  const handlePause = useCallback(() => {
    setIsPlaying(false)
    setIsLoading(false) // Reset loading state saat pause
  }, [])

  const handleError = useCallback(() => {
    const audio = audioRef.current
    if (!audio) return

    // Debounce error handling - prevent multiple rapid error calls
    const now = Date.now()
    if (now - lastErrorTime < 2000) {
      return
    }
    setLastErrorTime(now)

    let shouldRetry = false

    if (audio.error) {
      switch (audio.error.code) {
        case MediaError.MEDIA_ERR_ABORTED:
          // AbortError is normal, don't treat as error
          return
        case MediaError.MEDIA_ERR_NETWORK:
          shouldRetry = true
          break
        case MediaError.MEDIA_ERR_DECODE:
          shouldRetry = true
          break
        case MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED:
          shouldRetry = true
          break
        default:
          shouldRetry = true
      }
    }

    // Jika masih ada URL yang bisa dicoba, coba yang berikutnya
    if (shouldRetry && currentUrlIndex < urlsToTry.length - 1) {
      setTimeout(() => {
        tryNextUrl()
      }, 1500) // Delay 1.5 detik sebelum retry
      return
    }

    // Semua URL sudah dicoba atau tidak ada URL lain
    const finalErrorMessage = urlsToTry.length === 0 
      ? 'No valid audio URLs available' 
      : `All ${urlsToTry.length} audio URLs failed to load`
    
    const error = new Error(finalErrorMessage)
    setAudioError(error)
    setIsLoading(false)
    setIsRetrying(false)
    onError?.(error)
  }, [currentUrlIndex, urlsToTry, tryNextUrl, onError, lastErrorTime])

  const handleLoadStart = useCallback(() => {
    setIsLoading(true)
    setAudioError(null)
    onLoadStart?.()
  }, [onLoadStart])

  const handleLoadedData = useCallback(() => {
    setIsLoading(false)
    onLoadedData?.()
  }, [onLoadedData])

  const handleCanPlay = useCallback(() => {
    setIsLoading(false)
  }, [])

  const handleCanPlayThrough = useCallback(() => {
    // Audio can play through
  }, [])

  const handleWaiting = useCallback(() => {
    setIsLoading(true)
  }, [])

  React.useEffect(() => {
    const audio = audioRef.current
    if (!audio) return


    audio.addEventListener('timeupdate', updateTime)
    audio.addEventListener('loadedmetadata', updateDuration)
    audio.addEventListener('play', handlePlay)
    audio.addEventListener('pause', handlePause)
    audio.addEventListener('error', handleError)
    audio.addEventListener('loadstart', handleLoadStart)
    audio.addEventListener('loadeddata', handleLoadedData)
    audio.addEventListener('canplay', handleCanPlay)
    audio.addEventListener('canplaythrough', handleCanPlayThrough)
    audio.addEventListener('waiting', handleWaiting)

    return () => {
      audio.removeEventListener('timeupdate', updateTime)
      audio.removeEventListener('loadedmetadata', updateDuration)
      audio.removeEventListener('play', handlePlay)
      audio.removeEventListener('pause', handlePause)
      audio.removeEventListener('error', handleError)
      audio.removeEventListener('loadstart', handleLoadStart)
      audio.removeEventListener('loadeddata', handleLoadedData)
      audio.removeEventListener('canplay', handleCanPlay)
      audio.removeEventListener('canplaythrough', handleCanPlayThrough)
      audio.removeEventListener('waiting', handleWaiting)
    }
  }, [updateTime, updateDuration, handlePlay, handlePause, handleError, handleLoadStart, handleLoadedData, handleCanPlay, handleCanPlayThrough, handleWaiting])

  const togglePlay = async () => {
    try {
      const audio = audioRef.current
      if (!audio) {
        return
      }

      if (isPlaying) {
        // Untuk pause, tidak perlu loading state
        audio.pause()
        setIsLoading(false) // Pastikan loading state di-reset
      } else {
        // Untuk play, set loading state
        setIsLoading(true)
        
        // Pastikan audio sudah siap untuk diputar
        if (audio.readyState < 2) {
          setIsLoading(false)
          return
        }
        
        try {
          await audio.play()
        } catch (playError) {
          // Handle AbortError specifically
          if (playError.name === 'AbortError') {
            setIsLoading(false)
            return
          }
          throw playError
        }
      }
    } catch (error) {
      // Don't set error for AbortError as it's expected
      if (error.name !== 'AbortError') {
        setAudioError(error)
      }
      setIsLoading(false)
    }
  }

  const handleSeek = (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    const rect = e.currentTarget.getBoundingClientRect()
    const clickX = e.clientX - rect.left
    const width = rect.width
    const percentage = clickX / width
    const seekTime = percentage * duration
    
    if (audioRef.current && !isNaN(seekTime) && duration > 0) {
      // Pastikan seek time dalam range yang valid
      const clampedSeekTime = Math.max(0, Math.min(seekTime, duration))
      audioRef.current.currentTime = clampedSeekTime
      
      // Update state immediately untuk feedback visual yang cepat
      setCurrentTime(clampedSeekTime)
    }
  }

  const handleVolumeChange = (e) => {
    const newVolume = parseFloat(e.target.value)
    setVolume(newVolume)
    if (audioRef.current) {
      audioRef.current.volume = newVolume
    }
  }

  const formatTime = (time) => {
    if (isNaN(time)) return '00:00'
    const minutes = Math.floor(time / 60)
    const seconds = Math.floor(time % 60)
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`
  }

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
      {/* Audio Card Header */}
      <div className="bg-gradient-to-r from-pink-500 to-rose-600 px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center">
            <svg className="w-6 h-6 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.794L4.5 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.5l3.883-3.794a1 1 0 011.617.794zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828a1 1 0 010-1.415z" clipRule="evenodd" />
            </svg>
          </div>
          <div>
            <h3 className="text-white font-semibold text-lg">Audio Player</h3>
          </div>
        </div>
      </div>

      {/* Audio Card Content */}
      <div className="p-6">
        {/* Hidden audio element */}
        <audio
          ref={audioRef}
          src={currentUrl}
          preload="auto"
          controls={false}
          crossOrigin="anonymous"
          onTimeUpdate={updateTime}
          onDurationChange={updateDuration}
          onPlay={handlePlay}
          onPause={handlePause}
          onError={handleError}
          onLoadStart={handleLoadStart}
          onLoadedData={handleLoadedData}
          onCanPlay={handleCanPlay}
          onCanPlayThrough={handleCanPlayThrough}
          onWaiting={handleWaiting}
        />

        {/* Premium Progress Bar */}
        <div className="mb-6">
          <div
            className="w-full h-4 bg-gray-200 rounded-full cursor-pointer overflow-hidden shadow-inner hover:bg-gray-300 transition-colors duration-200"
            onClick={handleSeek}
            onMouseDown={(e) => {
              // Tambahkan visual feedback saat mouse down
              e.currentTarget.style.backgroundColor = '#d1d5db'
            }}
            onMouseUp={(e) => {
              // Kembalikan warna saat mouse up
              e.currentTarget.style.backgroundColor = '#e5e7eb'
            }}
            onMouseLeave={(e) => {
              // Pastikan warna kembali normal saat mouse leave
              e.currentTarget.style.backgroundColor = '#e5e7eb'
            }}
            title="Click to seek audio position"
          >
            <div
              className="h-full bg-gradient-to-r from-pink-500 to-rose-600 rounded-full transition-all duration-300 shadow-sm relative"
              style={{
                width: `${duration > 0 ? (currentTime / duration) * 100 : 0}%`,
              }}
            >
              {/* Progress indicator dot */}
              <div className="absolute right-0 top-1/2 transform translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full shadow-md border-2 border-pink-500 hover:scale-110 transition-transform duration-200"></div>
            </div>
          </div>
          <div className="flex justify-between text-sm text-gray-600 mt-3 font-medium">
            <span className="bg-gray-100 px-2 py-1 rounded-md">{formatTime(currentTime)}</span>
            <span className="bg-gray-100 px-2 py-1 rounded-md">{formatTime(duration)}</span>
          </div>
        </div>

        {/* Premium Controls */}
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-6">
            {/* Premium Play/Pause Button */}
            <button
              onClick={togglePlay}
              className="w-16 h-16 rounded-full flex items-center justify-center transition-all duration-200 bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 text-white shadow-xl hover:shadow-2xl transform hover:scale-110 active:scale-95"
            >
              {isLoading ? (
                <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
              ) : isPlaying ? (
                <FaPause className="text-xl" />
              ) : (
                <FaPlay className="text-xl ml-1" />
              )}
            </button>

            {/* Premium Volume Control */}
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gray-100 rounded-xl shadow-sm">
                <svg
                  className="w-5 h-5 text-gray-600"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.617.794L4.5 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.5l3.883-3.794a1 1 0 011.617.794zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828a1 1 0 010-1.415z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={handleVolumeChange}
                  className="w-24 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                  style={{
                    background: `linear-gradient(to right, #ec4899 0%, #ec4899 ${volume * 100}%, #e5e7eb ${volume * 100}%, #e5e7eb 100%)`,
                  }}
                />
                <span className="text-sm text-gray-600 font-semibold w-10 text-center bg-gray-100 px-2 py-1 rounded-md">
                  {Math.round(volume * 100)}%
                </span>
              </div>
            </div>
          </div>

          {/* Premium Audio Status */}
          <div className="text-sm">
            {isLoading && (
              <span className="inline-flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-700 rounded-lg font-medium">
                <div className="w-3 h-3 border-2 border-blue-600 border-t-transparent rounded-full animate-spin"></div>
                Memuat...
              </span>
            )}
            {isRetrying && (
              <span className="inline-flex items-center gap-2 px-3 py-2 bg-yellow-100 text-yellow-700 rounded-lg font-medium">
                <div className="w-3 h-3 border-2 border-yellow-600 border-t-transparent rounded-full animate-spin"></div>
                Mencoba format {currentUrlIndex + 1} dari {urlsToTry.length}...
              </span>
            )}
            {audioError && !isRetrying && (
              <span className="inline-flex items-center gap-2 px-3 py-2 bg-red-100 text-red-700 rounded-lg font-medium">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                Error loading
              </span>
            )}
          </div>
        </div>

        {/* Enhanced Error Display dengan Retry */}
        {audioError && !isRetrying && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-xl text-sm text-red-800">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <svg
                    className="w-5 h-5 text-red-600"
                    fill="currentColor"
                    viewBox="0 0 20 20"
                  >
                    <path
                      fillRule="evenodd"
                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                </div>
                <div>
                  <span className="font-semibold block">Error loading audio</span>
                  <span className="text-red-600 text-xs">
                    {urlsToTry.length === 0 
                      ? 'No valid audio URLs available' 
                      : `Mencoba format ${currentUrlIndex + 1} dari ${urlsToTry.length}`
                    }
                  </span>
                </div>
              </div>
              <div className="flex gap-2">
                {currentUrlIndex < urlsToTry.length - 1 && (
                  <button
                    onClick={tryNextUrl}
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                    </svg>
                    Coba Format Lain
                  </button>
                )}
                {src && (
                  <a
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors shadow-sm"
                  >
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M11 3a1 1 0 100 2h2.586l-6.293 6.293a1 1 0 101.414 1.414L15 6.414V9a1 1 0 102 0V4a1 1 0 00-1-1h-5z" />
                      <path d="M5 5a2 2 0 00-2 2v6a2 2 0 002 2h6a2 2 0 002-2v-3a1 1 0 10-2 0v3H5V7h3a1 1 0 000-2H5z" />
                    </svg>
                    Buka External
                  </a>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

const StartCourse = () => {
  const [isExpanded, setIsExpanded] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [isSidebarOpen, setIsSidebarOpen] = useState(true)

  const [activeSection, setActiveSection] = useState(0)
  const [activeLecture, setActiveLecture] = useState(0)
  const [sections, setSections] = useState([])

  const [completedLectures, setCompletedLectures] = useState([])

  const [isLectureRead, setIsLectureRead] = useState(false)

  const [courseData, setCourseData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // State untuk tracking waktu dan progress
  const [sessionStartTime, setSessionStartTime] = useState(Date.now())
  const [totalTimeSpent, setTotalTimeSpent] = useState(0)
  const [pendingCompletions, setPendingCompletions] = useState([])
  const [isSaving, setIsSaving] = useState(false)
  const [autoSaveDisabled, setAutoSaveDisabled] = useState(false)
  const [errorCount, setErrorCount] = useState(0)
  const [hasProgress, setHasProgress] = useState(false)

  const [isNavigatingBack, setIsNavigatingBack] = useState(false)

  // State untuk review modal
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [reviewRating, setReviewRating] = useState(0)
  const [reviewComment, setReviewComment] = useState('')
  const [isSubmittingReview, setIsSubmittingReview] = useState(false)
  const [reviewSubmitted, setReviewSubmitted] = useState(false)
  const [_activeViewer, setActiveViewer] = useState(null) // Track which viewer is currently active

  const { id } = useParams()
  const navigate = useNavigate()

  const contentRef = useRef(null)

  // Mobile responsive: Auto close sidebar on mobile by default
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setIsSidebarOpen(false)
      } else {
        setIsSidebarOpen(true)
      }
    }

    // Set initial state
    handleResize()

    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  // Session start time initialized

  // Effect untuk mengambil data kursus saat komponen mount
  useEffect(() => {
    const fetchCourseData = async () => {
      try {
        setLoading(true)
        const data = await getCourseEnroll(id)
        setCourseData(data)

        // Transform data langsung setelah mendapatkan response
        const transformedSections =
          data?.chapters?.map((chapter) => ({
            id: chapter.id,
            title: chapter.title,
            lectures:
              chapter.sub_chapters?.map((subChapter) => {
                return {
                  id: subChapter.id,
                  title: subChapter.title,
                  content: subChapter.content_type || 'text',
                  videoUrl: (() => {
                    // Untuk video, gunakan content_link atau content_file dengan getAssetUrl
                    if (
                      subChapter.content_type === 'video' ||
                      (subChapter.content_link &&
                        (subChapter.content_link.includes('youtube.com') ||
                          subChapter.content_link.includes('drive.google.com'))) ||
                      (subChapter.content_file &&
                        subChapter.content_file.match(
                          /\.(mp4|avi|mov|webm|mkv)$/i,
                        ))
                    ) {
                      // Convert YouTube URL to embed format
                      if (subChapter.content_link && subChapter.content_link.includes('youtube.com')) {
                        const youtubeId = subChapter.content_link.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/)
                        if (youtubeId) {
                          return `https://www.youtube.com/embed/${youtubeId[1]}?rel=0&modestbranding=1&showinfo=0`
                        }
                      }
                      
                      return (
                        subChapter.content_link ||
                        (subChapter.content_file ? getAssetUrl(subChapter.content_file) : null)
                      )
                    }
                    return null
                  })(),
                  slideUrl: (() => {
                    // Untuk slide, prioritas khusus untuk PPT/PPTX dan PDF
                    if (
                      subChapter.content_type === 'slide' ||
                      subChapter.title.toLowerCase().includes('slide') ||
                      (subChapter.content_file &&
                        subChapter.content_file.match(
                          /\.(pdf|ppt|pptx)$/i,
                        )) ||
                      (subChapter.content_link &&
                        subChapter.content_link.match(
                          /\.(pdf|ppt|pptx)$/i,
                        ))
                    ) {
                      return (
                        subChapter.content_link ||
                        (subChapter.content_file ? getAssetUrl(subChapter.content_file) : null)
                      )
                    }
                    return null
                  })(),
                  audioUrl: (() => {
                    if (
                      subChapter.content_type === 'audio' ||
                      subChapter.title.toLowerCase().includes('audio') ||
                      (subChapter.content_file &&
                        subChapter.content_file.match(
                          /\.(mp3|wav|ogg|aac|flac|m4a)$/i,
                        ))
                    ) {
                      return (
                        subChapter.content_link ||
                        (subChapter.content_file ? getAssetUrl(subChapter.content_file) : null)
                      )
                    }
                    return null
                  })(),
                  contentText: subChapter.content_text,
                  description: subChapter.description,
                  resources: subChapter.resources,
                  order: subChapter.order,
                  originalContentType: subChapter.content_type,
                  originalContentFile: subChapter.content_file ? getAssetUrl(subChapter.content_file) : null,
                  originalContentLink: subChapter.content_link,
                }
              }) || [],
          })) || []

        setSections(transformedSections)

        // Anggap progress tersedia (backend tidak menyediakan endpoint GET progress)
        setHasProgress(true)
        if (data?.time_spent) {
          let savedTimeSpent = 0
          if (typeof data.time_spent === 'string') {
            const timeParts = data.time_spent.split(':')
            if (timeParts.length === 3) {
              const hours = parseInt(timeParts[0]) || 0
              const minutes = parseInt(timeParts[1]) || 0
              const seconds = parseInt(timeParts[2]) || 0
              savedTimeSpent = hours * 3600 + minutes * 60 + seconds
            } else if (timeParts.length === 2) {
              const minutes = parseInt(timeParts[0]) || 0
              const seconds = parseInt(timeParts[1]) || 0
              savedTimeSpent = minutes * 60 + seconds
            }
          } else if (typeof data.time_spent === 'number') {
            savedTimeSpent = data.time_spent
          }
          setTotalTimeSpent(savedTimeSpent)
        } else {
          setTotalTimeSpent(0)
        }
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)

        const newSessionStartTime = Date.now()
        setSessionStartTime(newSessionStartTime)
      }
    }

    fetchCourseData()
  }, [id])

  // Gunakan sections dari state
  const section = sections[activeSection] || {}
  const lecture = section.lectures?.[activeLecture] || {}

  // Reset active viewer when lecture changes
  useEffect(() => {
    setActiveViewer(null)
  }, [lecture.content, lecture.slideUrl, lecture.originalContentFile, lecture.originalContentLink])



  // Current lecture info

  // Hitung progress (0-1) berdasarkan completedLectures unik (hindari duplikasi)
  const totalLectures = sections.reduce(
    (sum, sec) => sum + (sec.lectures?.length || 0),
    0,
  )
  const uniqueCompletedCount = React.useMemo(() => {
    const keySet = new Set(
      (completedLectures || []).map((c) => `${c.section}-${c.lecture}`),
    )
    return keySet.size
  }, [completedLectures])
  const progress = totalLectures > 0 ? uniqueCompletedCount / totalLectures : 0

  // Pastikan lecture pertama otomatis dianggap sudah dibaca
  useEffect(() => {
    if (activeSection === 0 && activeLecture === 0) {
      setIsLectureRead(true)
    }
  }, [activeSection, activeLecture])

  // Reset isLectureRead saat pindah lecture
  useEffect(() => {
    setIsLectureRead(false)
  }, [activeSection, activeLecture])

  // Scroll handler: jika sudah di bawah, mark as read
  const handleContentScroll = (e) => {
    const el = e.target
    if (el.scrollHeight - el.scrollTop - el.clientHeight < 32) {
      setIsLectureRead(true)
    }
  }

  // Auto mark as read untuk berbagai content types
  useEffect(() => {
    if (contentRef.current) {
      const el = contentRef.current
      if (el.scrollHeight <= el.clientHeight + 2) {
        setIsLectureRead(true)
      }
    }

    if (lecture.content === 'video') {
      const timer = setTimeout(() => {
        setIsLectureRead(true)
      }, 3000)
      return () => clearTimeout(timer)
    }

    if (lecture.content === 'audio') {
      const timer = setTimeout(() => {
        setIsLectureRead(true)
      }, 10000)
      return () => clearTimeout(timer)
    }

    if (lecture.content === 'text') {
      const timer = setTimeout(() => {
        setIsLectureRead(true)
      }, 5000)
      return () => clearTimeout(timer)
    }
  }, [activeSection, activeLecture, lecture.content])


  // Fungsi untuk menyimpan completion status ke API
  const SAVE_COMPLETION_STATUS = async (subChapterId, isCompleted) => {
    try {
      let retries = 3
      let lastError = null

      while (retries > 0) {
        try {
          await completeSubChapterWithTime(subChapterId, isCompleted)
          return
        } catch (error) {
          lastError = error
          retries--

          if (retries > 0) {
            await new Promise((resolve) => setTimeout(resolve, 1000))
          }
        }
      }

      throw lastError
    } catch {
      // Error handling for completion status
    }
  }

  // Fungsi untuk menyimpan time spent ke enrollment
  const saveTimeSpent = useCallback(async (timeSpent) => {
    try {
      if (!id) {
        return false
      }

      if (!hasProgress) {
        return false
      }

      // Skip jika timeSpent terlalu kecil (kurang dari 5 detik)
      if (timeSpent < 5) {
        return false
      }

      const result = await updateTimeSpent(id, timeSpent)
      
      // Handle response yang sudah diperbaiki
      if (result && result.success === false) {
        return false
      }
      
      return true
    } catch {
      return false
    }
  }, [id, hasProgress])

  // Fungsi untuk menghitung waktu sesi saat ini
  const calculateSessionTime = useCallback(() => {
    const currentTime = Date.now()
    const sessionTime = Math.floor((currentTime - sessionStartTime) / 1000)
    return sessionTime
  }, [sessionStartTime])

  // Fungsi untuk batch save semua pending completions
  const saveAllPendingCompletions = useCallback(async () => {
    if (pendingCompletions.length === 0 || autoSaveDisabled) return

    try {
      setIsSaving(true)

      const result = await saveIndividualCompletions(pendingCompletions)
      
      // Handle response yang sudah diperbaiki
      if (result && result.success === false) {
        const newErrorCount = errorCount + 1
        setErrorCount(newErrorCount)

        if (newErrorCount >= 3) {
          setAutoSaveDisabled(true)
        }
        return
      }
      
      setHasProgress(true)
      setPendingCompletions([])
      setErrorCount(0)
    } catch {
      const newErrorCount = errorCount + 1
      setErrorCount(newErrorCount)

      if (newErrorCount >= 3) {
        setAutoSaveDisabled(true)
      }
    } finally {
      setIsSaving(false)
    }
  }, [pendingCompletions, autoSaveDisabled, errorCount, setPendingCompletions, setErrorCount, setAutoSaveDisabled, setIsSaving])

  // Mark as completed jika sudah dibaca
  useEffect(() => {
    const alreadyCompleted = completedLectures.some(
      (c) => c.section === activeSection && c.lecture === activeLecture,
    )
    if (isLectureRead && !alreadyCompleted) {
      const newCompletion = { section: activeSection, lecture: activeLecture }
      setCompletedLectures([...completedLectures, newCompletion])

      const currentLecture = section.lectures?.[activeLecture]
      if (currentLecture?.id) {
        const sessionTime = calculateSessionTime()
        const lectureTimeSpent = Math.max(1, Math.floor(sessionTime / 60))

        const completionData = {
          sub_chapter_id: currentLecture.id,
          time_spent: lectureTimeSpent,
          completed_at: new Date().toISOString(),
        }

        setPendingCompletions((prev) => [...prev, completionData])

        setSessionStartTime(Date.now())
      }
    }
  }, [
    isLectureRead,
    activeSection,
    activeLecture,
    completedLectures,
    section.lectures,
    calculateSessionTime,
  ])

  // Cleanup dan save saat component unmount saja
  useEffect(() => {
    return () => {
      const currentSessionTime = calculateSessionTime()
      saveTimeSpent(currentSessionTime)
      if (Object.keys(pendingCompletions).length > 0) {
        saveAllPendingCompletions()
      }
    }
  }, [calculateSessionTime, saveTimeSpent, pendingCompletions, saveAllPendingCompletions])

  // Error recovery mechanism - re-enable auto-save after some time
  useEffect(() => {
    if (autoSaveDisabled && errorCount > 0) {
      const recoveryTimer = setTimeout(() => {
        setAutoSaveDisabled(false)
        setErrorCount(0)
      }, 300000) // 5 menit

      return () => clearTimeout(recoveryTimer)
    }
  }, [autoSaveDisabled, errorCount])

  // Save data saat user benar-benar leave page (beforeunload)
  useEffect(() => {
    const handleBeforeUnload = async () => {
      try {
        const sessionTime = calculateSessionTime()
        const totalTime = totalTimeSpent + sessionTime

        if (courseData?.id && totalTime >= 5) {
          try {
            await saveTimeSpent(totalTime)
          } catch {
            // Error saving time spent
          }
        }

        if (pendingCompletions.length > 0) {
          try {
            await saveAllPendingCompletions()
          } catch {
            // Error saving pending completions
          }
        }
      } catch {
        // Error in beforeunload handler
      }

      try {
        const refreshEvent = new CustomEvent('dashboardDataRefresh', {
          detail: {
            message:
              'Dashboard data should be refreshed after course progress update',
            courseId: id,
            timestamp: new Date().toISOString(),
          },
        })
        window.dispatchEvent(refreshEvent)
      } catch {
        // Failed to dispatch dashboard refresh event
      }
    }

    window.addEventListener('beforeunload', handleBeforeUnload)

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload)
    }
  }, [calculateSessionTime, totalTimeSpent, courseData?.id, saveTimeSpent, pendingCompletions, saveAllPendingCompletions, id])

  // Trigger refresh dashboard setelah menyimpan data
  useEffect(() => {
    const triggerDashboardRefresh = () => {
      const refreshEvent = new CustomEvent('dashboardDataRefresh', {
        detail: {
          message:
            'Dashboard data should be refreshed after course progress update',
          courseId: id,
          timestamp: new Date().toISOString(),
        },
      })
      window.dispatchEvent(refreshEvent)
    }

    if (pendingCompletions.length === 0 && !isSaving) {
      triggerDashboardRefresh()
    }
  }, [pendingCompletions, isSaving, id, courseData?.id, calculateSessionTime, saveAllPendingCompletions, saveTimeSpent, totalTimeSpent])

  // Session time tracking - kurangi frekuensi untuk mengurangi load
  useEffect(() => {
    const interval = setInterval(() => {
      calculateSessionTime()
    }, 5000) // Update setiap 5 detik (dikurangi dari 1 detik)

    return () => clearInterval(interval)
  }, [calculateSessionTime])

  const isCourseCompleted = progress >= 1

  const handleLeaveRating = () => {
    if (!isCourseCompleted) {
      // Tampilkan modal yang mengharuskan menyelesaikan semua chapter
      setShowReviewModal(true)
      return
    }

    // Jika sudah 100%, tampilkan modal review
    setShowReviewModal(true)
  }

  const handleCourseComplete = () => {
    setShowReviewModal(true)
  }

  const reEnableAutoSave = () => {
    setAutoSaveDisabled(false)
    setErrorCount(0)
  }

  const handleManualSave = async () => {
    if (pendingCompletions.length === 0) {
      return
    }

    try {
      await saveAllPendingCompletions()
      reEnableAutoSave()
    } catch {
      // Manual save failed
    }
  }

  // Fungsi untuk handle submit review
  const handleSubmitReview = async () => {
    if (!courseData?.id || reviewRating === 0) {
      alert('Silakan berikan rating terlebih dahulu')
      return
    }

    try {
      setIsSubmittingReview(true)

      const reviewData = {
        rating: reviewRating,
        comment: reviewComment.trim() || 'Sangat bermanfaat',
      }

      await submitCourseReview(courseData.id, reviewData)
      
      setReviewSubmitted(true)
      
      // Modal tidak ditutup otomatis, biarkan user klik "Kembali ke Dashboard"
      
    } catch {
      alert('Gagal mengirim review. Silakan coba lagi.')
    } finally {
      setIsSubmittingReview(false)
    }
  }

  // Fungsi untuk close review modal
  const handleCloseReviewModal = () => {
    setShowReviewModal(false)
    setReviewRating(0)
    setReviewComment('')
    setReviewSubmitted(false)
  }

  const handleBackToDashboard = async () => {
    try {
      setIsNavigatingBack(true)

      const sessionTime = calculateSessionTime()
      const totalTime = totalTimeSpent + sessionTime

      if (courseData?.id && totalTime >= 5) {
        try {
          await saveTimeSpent(totalTime)
        } catch {
          // Warning saving time spent before leaving
        }
      }

      if (pendingCompletions.length > 0) {
        try {
          await saveAllPendingCompletions()
        } catch {
          // Warning saving pending completions before leaving
        }
      }

      const refreshEvent = new CustomEvent('dashboardDataRefresh', {
        detail: {
          message:
            'Dashboard data should be refreshed after course progress update',
          courseId: id,
          timestamp: new Date().toISOString(),
        },
      })
      window.dispatchEvent(refreshEvent)

      navigate('/dashboard-student')
    } catch {
      // Tetap redirect meskipun ada error
      navigate('/dashboard-student')
    } finally {
      setIsNavigatingBack(false)
    }
  }

  const saveProgressToLocalStorage = useCallback(() => {
    try {
      const progressData = {
        courseId: courseData?.id,
        completedLectures: completedLectures || [],
        totalTimeSpent: totalTimeSpent || 0,
        lastUpdated: new Date().toISOString(),
        currentSection: activeSection,
        currentLecture: activeLecture,
      }

      localStorage.setItem(
        `course_progress_${courseData?.id}`,
        JSON.stringify(progressData),
      )
    } catch {
      // Error saving progress to localStorage
    }
  }, [courseData?.id, completedLectures, totalTimeSpent, activeSection, activeLecture])

  useEffect(() => {
    saveProgressToLocalStorage()
  }, [completedLectures, saveProgressToLocalStorage])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-pink-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Memuat konten kursus...</p>
        </div>
      </div>
    )
  }



  if (error) {
    return <ErrorComponent message={error} />
  }

  if (!courseData) {
    return <ErrorComponent message="Kursus tidak ditemukan." />
  }

  return (
    <>
      <style>{audioPlayerStyles}</style>
      <div
        className={`min-h-screen bg-white flex flex-col ${isExpanded ? 'fixed inset-0 z-50' : ''} ${isFullscreen ? 'fixed inset-0 z-50 bg-white' : ''}`}
      >
        {/* Navbar - Mobile responsive */}
        {!isFullscreen && !isExpanded && (
          <div className="fixed top-0 left-0 right-0 z-30">
            <NavbarCourse
              title={courseData?.course_title || courseData?.title || 'Course'}
              progress={progress}
              onLeaveRating={handleLeaveRating}
              onBackToDashboard={handleBackToDashboard}
              isNavigatingBack={isNavigatingBack}
              isSidebarOpen={isSidebarOpen}
              onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
              onSaveTimeBeforeLeave={async () => {
                try {
                  const sessionTime = calculateSessionTime()
                  const totalTime = totalTimeSpent + sessionTime

                  if (!courseData?.id) {
                    // Tetap trigger refresh agar dashboard tetap sinkron
                    const refreshEvent = new CustomEvent('dashboardDataRefresh', {
                      detail: {
                        message: 'Dashboard refresh (no courseId, skip save)',
                        courseId: courseData?.id,
                        timeSpent: totalTime,
                        timestamp: new Date().toISOString(),
                      },
                    })
                    window.dispatchEvent(refreshEvent)
                    return
                  }

                  if (totalTime < 5) {
                    const refreshEvent = new CustomEvent('dashboardDataRefresh', {
                      detail: {
                        message: 'Dashboard refresh (time < 5s, skip save)',
                        courseId: courseData?.id,
                        timeSpent: totalTime,
                        timestamp: new Date().toISOString(),
                      },
                    })
                    window.dispatchEvent(refreshEvent)
                    return
                  }

                  await saveTimeSpent(totalTime)

                  // Selalu dispatch refresh agar dashboard update
                  const refreshEvent = new CustomEvent('dashboardDataRefresh', {
                    detail: {
                      message: 'Dashboard refreshed after time save attempt',
                      courseId: courseData?.id,
                      timeSpent: totalTime,
                      timestamp: new Date().toISOString(),
                    },
                  })
                  window.dispatchEvent(refreshEvent)
                } catch {
                  // Auto-save failed before leave
                }
              }}
            />

            {/* Mobile-friendly indicators */}
            {isSaving && (
              <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-green-500 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs flex items-center gap-1 animate-pulse">
                <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white rounded-full animate-ping"></div>
                <span className="hidden sm:inline">Menyimpan...</span>
                <span className="sm:hidden">Saving</span>
              </div>
            )}
            {autoSaveDisabled && (
              <div className="absolute top-1 right-1 sm:top-2 sm:right-2 bg-yellow-500 text-white px-1.5 py-0.5 sm:px-2 sm:py-1 rounded-full text-[10px] sm:text-xs flex items-center gap-1">
                <div className="w-1 h-1 sm:w-1.5 sm:h-1.5 bg-white rounded-full"></div>
                <span className="hidden sm:inline">
                  Auto-save dinonaktifkan
                </span>
                <span className="sm:hidden">Auto-save off</span>
                <button
                  onClick={handleManualSave}
                  className="ml-1 bg-white text-yellow-600 px-1 py-0.5 rounded text-[8px] sm:text-[10px] hover:bg-yellow-100 transition-colors"
                >
                  <span className="hidden sm:inline">Simpan Manual</span>
                  <span className="sm:hidden">Save</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* Main content area - Mobile responsive */}
        <div className="flex flex-col lg:flex-row flex-1 pt-10 sm:pt-12 lg:pt-16 border-t border-gray-200">
          {/* Main content kiri - Mobile responsive */}
          <div
            className={`flex flex-col min-h-screen transition-all duration-300 ease-in-out ${
              isSidebarOpen ? 'flex-1 lg:mr-80' : 'w-full'
            } ${isExpanded ? 'w-full' : ''} ${isFullscreen ? 'w-full h-full' : ''}`}
          >
            {/* Section/Lecture content - Mobile responsive */}
            <div className="flex flex-col flex-1">
              <div
                className={`flex-1 w-full overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100 flex flex-col justify-between h-full transition-all duration-300 ease-in-out ${isFullscreen ? 'px-0 pt-0 pb-0 h-screen max-h-screen' : 'px-0 pt-0 pb-12 sm:pb-16 lg:pb-20'} ${isExpanded ? 'px-2 sm:px-4 md:px-8 lg:px-12 xl:px-16 2xl:px-24 pt-2 sm:pt-4 pb-12 sm:pb-16 lg:pb-20' : ''} ${!isFullscreen ? 'min-h-[calc(100vh-180px)]' : ''}`}
                ref={contentRef}
                onScroll={handleContentScroll}
              >
                <div
                  className={`${isFullscreen ? 'mt-0 h-full' : 'mt-0 h-full pb-16 sm:pb-20 lg:pb-24'}`}
                >
                  {/* Content rendering - Mobile optimized */}
                  {lecture.content === 'video' ? (
                    <div
                      className={`relative group w-full max-w-none h-full ${isFullscreen ? 'mb-0' : 'mb-12 sm:mb-16 lg:mb-20'}`}
                    >
                      {lecture.videoUrl ? (
                        <div className="relative">
                          {lecture.videoUrl.includes('drive.google.com') ? (
                            <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                              <div className="flex items-start gap-3">
                                <svg className="w-5 h-5 text-yellow-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                </svg>
                                <div>
                                  <p className="text-sm text-yellow-800 font-medium">Konten video Google Drive tidak bisa di-embed karena kebijakan keamanan (CSP).</p>
                                  <p className="text-xs text-yellow-700 mt-1">Silakan buka di tab baru, atau coba pemutar langsung di bawah jika tersedia.</p>
                                  <div className="mt-3 flex flex-wrap gap-2">
                                    <a
                                      href={lecture.videoUrl}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center px-3 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-xs"
                                    >
                                      Buka di Google Drive
                                    </a>
                                    {(() => {
                                      const m = lecture.videoUrl.match(/(?:\/file\/d\/|[?&]id=)([^/&?]+)/)
                                      if (!m) return null
                                      const direct = `https://drive.google.com/uc?export=download&id=${m[1]}`
                                      return (
                                        <details className="w-full sm:w-auto">
                                          <summary className="cursor-pointer inline-flex items-center px-3 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors text-xs">Coba Pemutar Langsung</summary>
                                          <div className="mt-2">
                                            <video
                                              src={direct}
                                              controls
                                              className="w-full rounded-md bg-black"
                                              style={{ maxHeight: 'calc(100vh - 180px)' }}
                                            />
                                            <div className="mt-2 text-[11px] text-gray-500">Jika gagal diputar, file mungkin tidak diizinkan untuk direct streaming oleh Drive. Gunakan tombol "Buka di Google Drive".</div>
                                          </div>
                                        </details>
                                      )
                                    })()}
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : lecture.videoUrl.includes('youtube.com') ? (
                            <div className="relative">
                              {/* YouTube Video dengan fallback */}
                              <iframe
                                width="100%"
                                height={
                                  isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '200px'
                                      : 'calc(100vh - 180px)'
                                }
                                src={lecture.videoUrl}
                                title={lecture.title}
                                frameBorder="0"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                allowFullScreen
                                className="w-full rounded-none shadow-none"
                                style={{
                                  minHeight: isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '200px'
                                      : 'calc(100vh - 180px)',
                                }}
                                onError={(e) => {
                                  console.error('YouTube iframe error:', e)
                                  // Show fallback message
                                  const fallbackDiv = e.target.parentElement.querySelector('.youtube-fallback')
                                  if (fallbackDiv) {
                                    fallbackDiv.style.display = 'block'
                                    e.target.style.display = 'none'
                                  }
                                }}
                                onLoad={() => {
                                  console.log('YouTube video loaded successfully')
                                }}
                                onLoadStart={() => {
                                  console.log('YouTube video loading started')
                                }}
                              />
                              
                              {/* YouTube Fallback */}
                              <div className="youtube-fallback hidden mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
                                <div className="flex items-start gap-3">
                                  <svg className="w-5 h-5 text-red-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                  </svg>
                                  <div>
                                    <p className="text-sm text-red-800 font-medium">Video YouTube tidak dapat diputar di sini</p>
                                    <p className="text-xs text-red-700 mt-1">Kemungkinan karena kebijakan keamanan atau video tidak diizinkan untuk embedding.</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      <a
                                        href={lecture.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-3 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors text-xs"
                                      >
                                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                        Buka di YouTube
                                      </a>
                                      <button
                                        onClick={(e) => {
                                          const iframe = e.target.closest('.relative').querySelector('iframe')
                                          if (iframe) {
                                            iframe.style.display = 'block'
                                            const fallbackDiv = e.target.closest('.relative').querySelector('.youtube-fallback')
                                            if (fallbackDiv) {
                                              fallbackDiv.style.display = 'none'
                                            }
                                          }
                                        }}
                                        className="inline-flex items-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-xs"
                                      >
                                        Coba Lagi
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : lecture.videoUrl.match(/\.(mp4|avi|mov|webm|mkv)$/i) ? (
                            <div className="relative">
                              {/* Direct video file */}
                              <video
                                width="100%"
                                height={
                                  isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '200px'
                                      : 'calc(100vh - 180px)'
                                }
                                src={lecture.videoUrl}
                                controls
                                className="w-full rounded-md bg-black"
                                style={{
                                  minHeight: isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '200px'
                                      : 'calc(100vh - 180px)',
                                }}
                                onError={(e) => {
                                  console.error('Video file error:', e)
                                  // Show fallback message
                                  const fallbackDiv = e.target.parentElement.querySelector('.video-fallback')
                                  if (fallbackDiv) {
                                    fallbackDiv.style.display = 'block'
                                    e.target.style.display = 'none'
                                  }
                                }}
                                onLoadStart={() => {
                                  console.log('Video file loading started')
                                }}
                                onLoadedData={() => {
                                  console.log('Video file loaded successfully')
                                }}
                              />
                              
                              {/* Video File Fallback */}
                              <div className="video-fallback hidden mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
                                <div className="flex items-start gap-3">
                                  <svg className="w-5 h-5 text-orange-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                  </svg>
                                  <div>
                                    <p className="text-sm text-orange-800 font-medium">File video tidak dapat diputar</p>
                                    <p className="text-xs text-orange-700 mt-1">Kemungkinan format tidak didukung atau file rusak.</p>
                                    <div className="mt-3 flex flex-wrap gap-2">
                                      <a
                                        href={lecture.videoUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center px-3 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors text-xs"
                                      >
                                        <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                          <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                        </svg>
                                        Download Video
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <iframe
                              width="100%"
                              height={
                                isFullscreen
                                  ? '100vh'
                                  : window.innerWidth < 768
                                    ? '200px'
                                    : 'calc(100vh - 180px)'
                              }
                              src={lecture.videoUrl}
                              title={lecture.title}
                              frameBorder="0"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                              allowFullScreen
                              className="w-full rounded-none shadow-none"
                              style={{
                                minHeight: isFullscreen
                                  ? '100vh'
                                  : window.innerWidth < 768
                                    ? '200px'
                                    : 'calc(100vh - 180px)',
                              }}
                              onError={(e) => {
                                console.error('Video iframe error:', e)
                                // Show fallback message
                                const fallbackDiv = e.target.parentElement.querySelector('.generic-video-fallback')
                                if (fallbackDiv) {
                                  fallbackDiv.style.display = 'block'
                                  e.target.style.display = 'none'
                                }
                              }}
                              onLoad={() => {
                                console.log('Video iframe loaded successfully')
                              }}
                              onLoadStart={() => {
                                console.log('Video iframe loading started')
                              }}
                            />
                          )}
                          
                          {/* Generic Video Fallback */}
                          <div className="generic-video-fallback hidden mt-4 p-4 bg-gray-50 border border-gray-200 rounded-lg">
                            <div className="flex items-start gap-3">
                              <svg className="w-5 h-5 text-gray-600 mt-0.5" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                              </svg>
                              <div>
                                <p className="text-sm text-gray-800 font-medium">Video tidak dapat diputar</p>
                                <p className="text-xs text-gray-700 mt-1">Kemungkinan karena kebijakan keamanan atau format tidak didukung.</p>
                                <div className="mt-3 flex flex-wrap gap-2">
                                  <a
                                    href={lecture.videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center px-3 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors text-xs"
                                  >
                                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                    Buka di Tab Baru
                                  </a>
                                </div>
                              </div>
                            </div>
                          </div>
                          
                          {/* Video fallback info */}
                          {lecture.videoUrl.includes('youtube.com') && (
                            <div className="mt-3 p-3 bg-blue-50 border border-blue-200 rounded-lg">
                              <div className="flex items-center gap-2 text-sm text-blue-800">
                                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                                <span>Video YouTube - Jika tidak dapat diputar, coba refresh halaman</span>
                              </div>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div className="bg-gray-100 rounded-lg p-8 text-center">
                          <div className="mx-auto w-16 h-16 text-gray-400 mb-4">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          <h3 className="text-lg font-medium text-gray-900 mb-2">
                            Video tidak tersedia
                          </h3>
                          <p className="text-gray-500">
                            Video ini tidak tersedia atau belum diupload
                          </p>
                        </div>
                      )}
                    </div>
                  ) : (() => {
                      // Enhanced audio detection logic
                      const isAudioContent = lecture.content === 'audio'
                      const hasAudioInTitle = lecture.title
                        ?.toLowerCase()
                        ?.includes('audio') || false

                      const hasAudioFile =
                        !!lecture.originalContentFile &&
                        lecture.originalContentFile.match(
                          /\.(mp3|wav|ogg|aac|flac|m4a)$/i,
                        )
                      const hasAudioExtension =
                        lecture.audioUrl &&
                        lecture.audioUrl.match(/\.(mp3|wav|ogg|aac|flac|m4a)$/i)

                      const shouldShowAudio =
                        isAudioContent ||
                        hasAudioInTitle ||
                        hasAudioFile ||
                        hasAudioExtension ||
                        lecture.originalContentType === 'audio'

                      if (hasAudioInTitle || hasAudioFile || isAudioContent) {
                        return true
                      }

                      return shouldShowAudio
                    })() ? (
                    <div className="relative mb-12 sm:mb-16 lg:mb-20">
                      {/* Modern Audio Card */}
                      <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-100 shadow-lg overflow-hidden">


                        {/* Premium Audio Player */}
                        {lecture.audioUrl ? (
                          <div className="p-3 sm:p-6">
                            <CustomAudioPlayer
                              src={lecture.audioUrl}
                              onError={() => {
                                // Audio player error
                              }}
                              onLoadStart={() => {
                                // Audio loading started
                              }}
                              onLoadedData={() => {
                                // Audio loaded successfully
                              }}
                            />
                          </div>
                        ) : (
                          <div className="text-center py-8 sm:py-12">
                            <div className="w-16 h-16 sm:w-20 sm:h-20 mx-auto mb-3 sm:mb-4 bg-gray-100 rounded-full flex items-center justify-center">
                              <FaRegFileAudio className="text-2xl sm:text-3xl text-gray-400" />
                            </div>
                            <p className="text-base sm:text-lg font-medium text-gray-600 mb-1 sm:mb-2">
                              Audio tidak tersedia
                            </p>
                            <p className="text-xs sm:text-sm text-gray-500">
                              File audio akan tersedia segera
                            </p>
                          </div>
                        )}

                        {/* Elegant Tips Section */}
                        {lecture.audioUrl &&
                          lecture.audioUrl.includes('/storage/') && (
                            <div className="px-3 sm:px-6 pb-3 sm:pb-6">
                              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-3 sm:p-4">
                                <div className="flex items-start gap-2 sm:gap-3">
                                  <div className="p-1.5 sm:p-2 bg-blue-100 rounded-lg flex-shrink-0">
                                    <svg
                                      className="w-3 h-3 sm:w-4 sm:h-4 text-blue-600"
                                      fill="currentColor"
                                      viewBox="0 0 20 20"
                                    >
                                      <path
                                        fillRule="evenodd"
                                        d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                        clipRule="evenodd"
                                      />
                                    </svg>
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-semibold text-blue-800 mb-1 text-sm sm:text-base">
                                      Tips Mendengarkan
                                    </h4>
                                    <p className="text-xs sm:text-sm text-blue-700 leading-relaxed">
                                      Jika audio tidak dapat diputar langsung,
                                      gunakan tombol "Buka Audio" untuk membuka
                                      di tab baru atau download file audio untuk
                                      pengalaman yang lebih baik.
                                    </p>
                                  </div>
                                </div>
                              </div>
                            </div>
                          )}
                      </div>
                    </div>
                  ) : lecture.content === 'slide' ||
                    (lecture.title?.toLowerCase()?.includes('slide') &&
                      (lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink)) ||
                    lecture.title?.toLowerCase()?.includes('slide') ||
                    ((lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink) &&
                      (lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink).match(/\.(pdf|ppt|pptx)$/i)) ? (
                    <div
                      className={`w-full max-w-none ${isFullscreen ? 'mb-0' : 'mb-12 sm:mb-16 lg:mb-20'}`}
                    >
                      {/* Slide content - Mobile responsive */}
                      <div
                        className={`relative group bg-gray-50 w-full p-0 rounded-none border-none ${isFullscreen ? 'h-screen' : ''}`}
                      >
                        {(lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink) ? (
                          <div className="">
                            {/* Slide Viewer dengan fallback - Mobile responsive */}
                            <div
                              className={`bg-white overflow-hidden w-full rounded-none shadow-none ${isFullscreen ? 'h-screen' : ''}`}
                            >
                              {/* Loading State */}
                              <div className="pdf-loading bg-gray-50 p-6 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-blue-100 rounded-full flex items-center justify-center animate-pulse">
                                  <svg className="w-8 h-8 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                  Memuat Slide...
                                </h3>
                                <p className="text-gray-600">
                                  Sedang memuat slide PPT/PDF, mohon tunggu sebentar.
                                </p>
                              </div>

                              {/* Primary Slide Viewer - Direct URL */}
                              <iframe
                                src={`${lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink}#toolbar=1&navpanes=1&scrollbar=1`}
                                width="100%"
                                height={
                                  isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '300'
                                      : '600'
                                }
                                title={`Slide: ${lecture.title} (Direct)`}
                                className="border-0 pdf-direct"
                                style={{
                                  minHeight: isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '300px'
                                      : '600px',
                                }}
                                onError={(e) => {
                                  // Only try fallback if there's a real error, not just loading issues
                                  setTimeout(() => {
                                    // Check if iframe is still in error state after a delay
                                    if (e.target.style.display !== 'none') {
                                      const slideUrl = lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink
                                      const isPDF = slideUrl && slideUrl.match(/\.pdf$/i)
                                      const isPowerPoint = slideUrl && slideUrl.match(/\.(ppt|pptx)$/i)
                                      
                                      if (isPDF) {
                                        // For PDF, try Google Docs Viewer directly (PDF.js disabled due to CORS)
                                        const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                        if (googleViewer) {
                                          googleViewer.style.display = 'block'
                                          e.target.style.display = 'none'
                                        } else {
                                          // Show fallback directly
                                          const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                          if (fallbackDiv) {
                                            fallbackDiv.style.display = 'block'
                                          }
                                        }
                                      } else if (isPowerPoint) {
                                        // For PowerPoint, try Google Docs Viewer first
                                        const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                        if (googleViewer) {
                                          googleViewer.style.display = 'block'
                                          e.target.style.display = 'none'
                                        } else {
                                          // Try Office Online Viewer
                                          const officeViewer = e.target.parentElement.querySelector('.pdf-office')
                                          if (officeViewer) {
                                            officeViewer.style.display = 'block'
                                            e.target.style.display = 'none'
                                          }
                                        }
                                      } else {
                                        // For other formats, try Google Docs Viewer
                                        const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                        if (googleViewer) {
                                          googleViewer.style.display = 'block'
                                          e.target.style.display = 'none'
                                        }
                                      }
                                    }
                                  }, 2000) // Wait 2 seconds before trying fallback
                                }}
                                onLoad={(e) => {
                                  setActiveViewer('direct')
                                  
                                  // Hide loading state
                                  const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                  if (loadingDiv) {
                                    loadingDiv.style.display = 'none'
                                  }
                                  // Force hide all other viewers immediately
                                  const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                  const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                  const officeViewer = e.target.parentElement.querySelector('.pdf-office')
                                  
                                  if (fallbackDiv) {
                                    fallbackDiv.style.display = 'none'
                                  }
                                  if (googleViewer) {
                                    googleViewer.style.display = 'none'
                                  }
                                  if (officeViewer) {
                                    officeViewer.style.display = 'none'
                                  }
                                  
                                  // Ensure direct iframe is visible
                                  e.target.style.display = 'block'
                                }}
                              />

                              {/* PDF.js Fallback - Alternative PDF viewer (Disabled due to CORS issues) */}
                              {(() => {
                                // Disable PDF.js viewer due to CORS/SecurityError issues
                                // const slideUrl = lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink
                                // const isPDF = slideUrl && slideUrl.match(/\.pdf$/i)
                                
                                // if (isPDF) {
                                //   return (
                                //     <iframe
                                //       src={`https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(slideUrl)}`}
                                //       width="100%"
                                //       height={
                                //         isFullscreen
                                //           ? '100vh'
                                //           : window.innerWidth < 768
                                //             ? '400'
                                //             : '800'
                                //       }
                                //       title={`Slide: ${lecture.title} (PDF.js Viewer)`}
                                //       className="border-0 pdf-pdfjs hidden"
                                //       style={{
                                //         minHeight: isFullscreen
                                //           ? '100vh'
                                //           : window.innerWidth < 768
                                //             ? '400px'
                                //             : '800px',
                                //       }}
                                //       onError={(e) => {
                                //         '🔴 PDF.js Viewer error:', e)
                                //         // Show manual fallback for PDF
                                //         const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                //         if (fallbackDiv) {
                                //           '🔄 PDF.js Viewer failed, showing fallback...')
                                //           fallbackDiv.style.display = 'block'
                                //         }
                                //         // Hide loading state
                                //         const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                //         if (loadingDiv) {
                                //           loadingDiv.style.display = 'none'
                                //         }
                                //       }}
                                //       onLoad={(e) => {
                                //         .log('✅ PDF.js Viewer loaded successfully')
                                //         // Hide loading state
                                //         const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                //         if (loadingDiv) {
                                //           loadingDiv.style.display = 'none'
                                //         }
                                //         // Hide all fallbacks
                                //         const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                //         const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                //         const officeViewer = e.target.parentElement.querySelector('.pdf-office')
                                //         const directIframe = e.target.parentElement.querySelector('.pdf-direct')
                                //         if (fallbackDiv) fallbackDiv.style.display = 'none'
                                //         if (googleViewer) googleViewer.style.display = 'none'
                                //         if (officeViewer) officeViewer.style.display = 'none'
                                //         if (directIframe) directIframe.style.display = 'none'
                                //       }}
                                //     />
                                //   )
                                // }
                                return null
                              })()}

                              {/* Google Docs Viewer Fallback */}
                              <iframe
                                src={`https://docs.google.com/gview?url=${encodeURIComponent(lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink)}&embedded=true&rm=minimal`}
                                width="100%"
                                height={
                                  isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '300'
                                      : '600'
                                }
                                title={`Slide: ${lecture.title} (Google Viewer)`}
                                className="border-0 pdf-google hidden"
                                style={{
                                  minHeight: isFullscreen
                                    ? '100vh'
                                    : window.innerWidth < 768
                                      ? '300px'
                                      : '600px',
                                }}
                                onError={(e) => {
                                  // Only try fallback if there's a real error, not just loading issues
                                  setTimeout(() => {
                                    // Check if iframe is still in error state after a delay
                                    if (e.target.style.display !== 'none') {
                                      const slideUrl = lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink
                                      const isPDF = slideUrl && slideUrl.match(/\.pdf$/i)
                                      const isPowerPoint = slideUrl && slideUrl.match(/\.(ppt|pptx)$/i)
                                      
                                      if (isPDF) {
                                        // For PDF, show fallback directly (alternative viewer disabled due to CORS)
                                        const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                        if (fallbackDiv) {
                                          fallbackDiv.style.display = 'block'
                                        }
                                      } else if (isPowerPoint) {
                                        // For PowerPoint, try Office Online Viewer
                                        const officeViewer = e.target.parentElement.querySelector('.pdf-office')
                                        if (officeViewer) {
                                          officeViewer.style.display = 'block'
                                          e.target.style.display = 'none'
                                        } else {
                                          // Show fallback directly
                                          const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                          if (fallbackDiv) {
                                            fallbackDiv.style.display = 'block'
                                          }
                                        }
                                      } else {
                                        // For other formats, show fallback directly
                                        const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                        if (fallbackDiv) {
                                          fallbackDiv.style.display = 'block'
                                        }
                                      }
                                    }
                                  }, 2000) // Wait 2 seconds before trying fallback
                                  
                                  // Hide loading state
                                  const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                  if (loadingDiv) {
                                    loadingDiv.style.display = 'none'
                                  }
                                }}
                                onLoad={(e) => {
                                  setActiveViewer('google')
                                  
                                  // Hide loading state
                                  const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                  if (loadingDiv) {
                                    loadingDiv.style.display = 'none'
                                  }
                                  // Force hide all other viewers immediately
                                  const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                  const officeViewer = e.target.parentElement.querySelector('.pdf-office')
                                  const directIframe = e.target.parentElement.querySelector('.pdf-direct')
                                  
                                  if (fallbackDiv) {
                                    fallbackDiv.style.display = 'none'
                                  }
                                  if (officeViewer) {
                                    officeViewer.style.display = 'none'
                                  }
                                  if (directIframe) {
                                    directIframe.style.display = 'none'
                                  }
                                  
                                  // Ensure Google Docs Viewer is visible
                                  e.target.style.display = 'block'
                                }}
                              />

                              {/* Alternative PDF Viewer - Disabled due to CORS issues */}
                              {(() => {
                                // Disable alternative PDF viewer due to CORS/SecurityError issues
                                // const slideUrl = lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink
                                // const isPDF = slideUrl && slideUrl.match(/\.pdf$/i)
                                
                                // if (isPDF) {
                                //   return (
                                //     <iframe
                                //       src={`https://mozilla.github.io/pdf.js/web/viewer.html?file=${encodeURIComponent(slideUrl)}`}
                                //       width="100%"
                                //       height={
                                //         isFullscreen
                                //           ? '100vh'
                                //           : window.innerWidth < 768
                                //             ? '400'
                                //             : '800'
                                //       }
                                //       title={`Slide: ${lecture.title} (Alternative PDF Viewer)`}
                                //       className="border-0 pdf-alt hidden"
                                //       style={{
                                //         minHeight: isFullscreen
                                //           ? '100vh'
                                //           : window.innerWidth < 768
                                //             ? '400px'
                                //             : '800px',
                                //       }}
                                //       onError={(e) => {
                                //         .error('🔴 Alternative PDF Viewer error:', e)
                                //         // Show manual fallback for PDF
                                //         const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                //         if (fallbackDiv) {
                                //           .log('🔄 Alternative PDF Viewer failed, showing fallback...')
                                //           fallbackDiv.style.display = 'block'
                                //         }
                                //         // Hide loading state
                                //         const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                //         if (loadingDiv) {
                                //           loadingDiv.style.display = 'none'
                                //         }
                                //       }}
                                //       onLoad={(e) => {
                                //
                                //         // Hide loading state
                                //         const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                //         if (loadingDiv) {
                                //           loadingDiv.style.display = 'none'
                                //         }
                                //         // Hide all fallbacks
                                //         const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                //         const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                //         const officeViewer = e.target.parentElement.querySelector('.pdf-office')
                                //         const directIframe = e.target.parentElement.querySelector('.pdf-direct')
                                //         if (fallbackDiv) fallbackDiv.style.display = 'none'
                                //         if (googleViewer) googleViewer.style.display = 'none'
                                //         if (officeViewer) officeViewer.style.display = 'none'
                                //         if (directIframe) directIframe.style.display = 'none'
                                //       }}
                                //     />
                                //   )
                                // }
                                return null
                              })()}

                              {/* Office Online Viewer Fallback - Only for PPT/PPTX */}
                              {(() => {
                                const slideUrl = lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink
                                const isPowerPoint = slideUrl && slideUrl.match(/\.(ppt|pptx)$/i)
                                
                                if (isPowerPoint) {
                                  return (
                                    <iframe
                                      src={`https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(slideUrl)}`}
                                      width="100%"
                                      height={
                                        isFullscreen
                                          ? '100vh'
                                          : window.innerWidth < 768
                                            ? '400'
                                            : '800'
                                      }
                                      title={`Slide: ${lecture.title} (Office Viewer)`}
                                      className="border-0 pdf-office hidden"
                                      style={{
                                        minHeight: isFullscreen
                                          ? '100vh'
                                          : window.innerWidth < 768
                                            ? '400px'
                                            : '800px',
                                      }}
                                      onError={(e) => {
                                        // Only try fallback if there's a real error, not just loading issues
                                        setTimeout(() => {
                                          // Check if iframe is still in error state after a delay
                                          if (e.target.style.display !== 'none') {
                                            // Show manual fallback for PowerPoint
                                            const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                            if (fallbackDiv) {
                                              fallbackDiv.style.display = 'block'
                                            }
                                          }
                                        }, 2000) // Wait 2 seconds before trying fallback
                                        
                                        // Hide loading state
                                        const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                        if (loadingDiv) {
                                          loadingDiv.style.display = 'none'
                                        }
                                      }}
                                      onLoad={(e) => {
                                        setActiveViewer('office')
                                        
                                        // Hide loading state
                                        const loadingDiv = e.target.parentElement.querySelector('.pdf-loading')
                                        if (loadingDiv) {
                                          loadingDiv.style.display = 'none'
                                        }
                                        // Force hide all other viewers immediately
                                        const fallbackDiv = e.target.parentElement.querySelector('.pdf-fallback')
                                        const googleViewer = e.target.parentElement.querySelector('.pdf-google')
                                        const directIframe = e.target.parentElement.querySelector('.pdf-direct')
                                        
                                        if (fallbackDiv) {
                                          fallbackDiv.style.display = 'none'
                                        }
                                        if (googleViewer) {
                                          googleViewer.style.display = 'none'
                                        }
                                        if (directIframe) {
                                          directIframe.style.display = 'none'
                                        }
                                        
                                        // Ensure Office Online Viewer is visible
                                        e.target.style.display = 'block'
                                      }}
                                    />
                                  )
                                }
                                return null
                              })()}
                              

                              

                              
                              {/* Fallback Options */}
                              <div className="pdf-fallback hidden bg-gray-50 p-6 text-center">
                                <div className="w-16 h-16 mx-auto mb-4 bg-red-100 rounded-full flex items-center justify-center">
                                  <svg className="w-8 h-8 text-red-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
                                  </svg>
                                </div>
                                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                                  Slide tidak dapat ditampilkan
                                </h3>
                                <p className="text-gray-600 mb-4">
                                  Semua viewer gagal memuat slide. Silakan gunakan opsi di bawah ini untuk melihat atau mengunduh file.
                                </p>
                                <div className="flex flex-col sm:flex-row gap-3 justify-center">
                                  <a
                                    href={lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                                  >
                                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                    Buka di Tab Baru
                                  </a>
                                  <a
                                    href={lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink}
                                    download
                                    className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                                  >
                                    <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                      <path fillRule="evenodd" d="M3 17a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm3.293-7.707a1 1 0 011.414 0L9 10.586V3a1 1 0 112 0v7.586l1.293-1.293a1 1 0 111.414 1.414l-3 3a1 1 0 01-1.414 0l-3-3a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                    Download Slide
                                  </a>
                                </div>
                              </div>
                            </div>

                            {/* Fallback untuk Google Drive - Mobile responsive */}
                            {(lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink)?.includes('drive.google.com') && (
                              <div className="mt-3 sm:mt-4 p-3 sm:p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                                <div className="flex items-center gap-2 mb-2">
                                  <svg
                                    className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-600 flex-shrink-0"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <span className="text-xs sm:text-sm font-medium text-yellow-800">
                                    Slide dari Google Drive
                                  </span>
                                </div>
                                <p className="text-xs sm:text-sm text-yellow-700 mb-3">
                                  Slide ini disimpan di Google Drive. Jika tidak
                                  dapat ditampilkan langsung, silakan klik
                                  tombol di bawah untuk membuka di tab baru.
                                </p>
                                <a
                                  href={lecture.slideUrl || lecture.originalContentFile || lecture.originalContentLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center px-3 sm:px-4 py-2 bg-yellow-600 text-white rounded-lg hover:bg-yellow-700 transition-colors text-xs sm:text-sm"
                                >
                                  <svg
                                    className="w-3 h-3 sm:w-4 sm:h-4 mr-2"
                                    fill="currentColor"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fillRule="evenodd"
                                      d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                                      clipRule="evenodd"
                                    />
                                  </svg>
                                  <span className="hidden sm:inline">
                                    Buka Slide di Google Drive
                                  </span>
                                  <span className="sm:hidden">Buka Slide</span>
                                </a>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="text-center text-gray-500 py-6 sm:py-8">
                            <svg
                              className="mx-auto w-12 h-12 sm:w-16 sm:h-16 text-gray-400 mb-3 sm:mb-4"
                              fill="currentColor"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fillRule="evenodd"
                                d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                                clipRule="evenodd"
                              />
                            </svg>
                            <p className="text-base sm:text-lg font-medium mb-2">
                              Slide tidak tersedia
                            </p>
                            <p className="text-xs sm:text-sm text-gray-400">
                              File slide belum diupload atau tidak dapat diakses
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : lecture.content === 'text' ? (
                    <div className="mb-12 sm:mb-16 lg:mb-20 w-full">
                      {/* Text content - Clean styling with wider margins and HTML support */}
                      <div className="px-4 sm:px-8 lg:px-20 py-4 sm:py-6 lg:py-8 max-w-4xl mx-auto">
                        <div
                          className="student-text-content w-full text-justify prose prose-lg max-w-none"
                          dangerouslySetInnerHTML={{
                            __html: DOMPurify.sanitize(
                              lecture.contentText ||
                                '<div class="text-center py-8 text-gray-500"><p>Konten text tidak tersedia</p></div>',
                            ),
                          }}
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="mb-12 sm:mb-16 lg:mb-20 text-sm sm:text-base lg:text-lg text-justify text-gray-700 whitespace-pre-line px-2 sm:px-4 lg:px-6 w-full">
                      {lecture.content || (
                        <div className="bg-gray-50 rounded-lg p-4 sm:p-6 text-center">
                          <div className="mx-auto w-10 h-10 sm:w-12 sm:h-12 text-gray-400 mb-2 sm:mb-3">
                            <svg fill="currentColor" viewBox="0 0 20 20">
                              <path
                                fillRule="evenodd"
                                d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                                clipRule="evenodd"
                              />
                            </svg>
                          </div>
                          <h3 className="text-base sm:text-lg font-medium text-gray-900 mb-1 sm:mb-2">
                            Konten tidak tersedia
                          </h3>
                          <p className="text-sm text-gray-500">
                            Konten ini belum diupload atau tidak dapat diakses
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Bottom Bar - Mobile responsive */}
            {!isFullscreen && (
              <BottomBar
                sections={sections}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
                activeLecture={activeLecture}
                setActiveLecture={setActiveLecture}
                onAfterNavigate={() => {
                  setTimeout(() => contentRef.current?.scrollTo(0, 0), 0)
                }}
                isCourseCompleted={isCourseCompleted}
                onCourseComplete={handleCourseComplete}
              />
            )}
          </div>

          {/* Sidebar kanan & tombol open - Mobile responsive */}
          {!isExpanded && !isFullscreen && (
            <>
              {/* Floating button untuk buka sidebar - Mobile optimized */}
              {!isSidebarOpen && (
                <button
                  onClick={() => setIsSidebarOpen(true)}
                  className="fixed right-0 top-1/3 z-40 bg-pink-600 text-white rounded-l-lg shadow-lg hover:shadow-xl transition-all duration-200 group"
                  title="Buka sidebar course content"
                >
                  <div className="flex items-center justify-center w-6 h-6 sm:w-8 sm:h-8 lg:w-10 lg:h-10 text-white hover:bg-pink-700">
                    <svg
                      className="w-3 h-3 sm:w-4 sm:h-4 lg:w-5 lg:h-5 transition-transform group-hover:scale-110"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M9 5l7 7-7 7"
                      />
                    </svg>
                  </div>
                </button>
              )}

              {/* Sidebar content - Mobile responsive */}
              <RightBarCourse
                sections={sections}
                activeSection={activeSection}
                setActiveSection={setActiveSection}
                activeLecture={activeLecture}
                setActiveLecture={setActiveLecture}
                completedLectures={completedLectures}
                isLectureRead={isLectureRead}
                isSidebarOpen={isSidebarOpen}
                setIsSidebarOpen={setIsSidebarOpen}
                isSaving={isSaving}
                pendingCompletions={pendingCompletions}
                onLectureComplete={async (
                  sectionIndex,
                  lectureIndex,
                  isCompleted,
                  lecture,
                ) => {
                  try {
                    if (isCompleted) {
                      const newCompletion = {
                        section: sectionIndex,
                        lecture: lectureIndex,
                        sub_chapter_id: lecture.id,
                        completed_at: new Date().toISOString(),
                      }

                      setCompletedLectures((prev) => [...prev, newCompletion])

                      const sessionTime = calculateSessionTime()
                      const lectureTimeSpent = Math.max(
                        1,
                        Math.floor(sessionTime / 60),
                      )

                      try {
                        const result = await completeSubChapterWithTime(
                          lecture.id,
                          lectureTimeSpent,
                        )
                        
                        // Handle response yang sudah diperbaiki
                        if (result && result.success === false) {
                          setCompletedLectures((prev) =>
                            prev.filter(
                              (c) =>
                                !(
                                  c.section === sectionIndex &&
                                  c.lecture === lectureIndex
                                ),
                            ),
                          )
                          return
                        }
                        
                        setHasProgress(true)
                      } catch (apiError) {
                        setCompletedLectures((prev) =>
                          prev.filter(
                            (c) =>
                              !(
                                c.section === sectionIndex &&
                                c.lecture === lectureIndex
                              ),
                          ),
                        )
                        throw apiError
                      }

                      const completionData = {
                        sub_chapter_id: lecture.id,
                        time_spent: lectureTimeSpent,
                        completed_at: new Date().toISOString(),
                      }
                      setPendingCompletions((prev) => [...prev, completionData])

                      setSessionStartTime(Date.now())
                    } else {
                      setCompletedLectures((prev) =>
                        prev.filter(
                          (c) =>
                            !(
                              c.section === sectionIndex &&
                              c.lecture === lectureIndex
                            ),
                        ),
                      )

                      setPendingCompletions((prev) =>
                        prev.filter((c) => c.sub_chapter_id !== lecture.id),
                      )
                    }
                  } catch {

                    if (isCompleted) {
                      setCompletedLectures((prev) =>
                        prev.filter(
                          (c) =>
                            !(
                              c.section === sectionIndex &&
                              c.lecture === lectureIndex
                            ),
                        ),
                      )
                    } else {
                      const newCompletion = {
                        section: sectionIndex,
                        lecture: lectureIndex,
                        sub_chapter_id: lecture.id,
                        completed_at: new Date().toISOString(),
                      }
                      setCompletedLectures((prev) => [...prev, newCompletion])
                    }
                  }
                }}
                colorClass={{
                  activeSection: 'bg-pink-50',
                  activeLecture: 'text-pink-600 font-bold',
                  accent: 'accent-pink-600',
                }}
              />
            </>
          )}
        </div>

        {/* Floating control buttons - Mobile responsive */}
        {(isFullscreen || isExpanded) && (
          <div className="fixed z-50 flex gap-1.5 sm:gap-2 bottom-3 sm:bottom-4 right-3 sm:right-4">
            {isExpanded && (
              <button
                onClick={() => setIsExpanded(false)}
                className="p-1.5 sm:p-2 lg:p-3 text-white transition-colors duration-200 bg-gray-800 rounded shadow-lg hover:bg-gray-700"
                title="Exit expanded view"
              >
                <IoContract size={14} className="sm:w-4 sm:h-4 lg:w-[18px] lg:h-[18px]" />
              </button>
            )}
            {isFullscreen && (
              <button
                onClick={() => setIsFullscreen(false)}
                className="p-1.5 sm:p-2 lg:p-3 text-white transition-colors duration-200 bg-gray-800 rounded shadow-lg hover:bg-gray-700"
                title="Exit fullscreen"
              >
                <IoResize size={14} className="sm:w-4 sm:h-4 lg:w-[18px] lg:h-[18px]" />
              </button>
            )}
          </div>
        )}

        {/* Review Modal */}
        {showReviewModal && (
          <div className="fixed inset-0 flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[95vh] overflow-y-auto">
              {/* Modal Header */}
              <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900">
                  {isCourseCompleted ? 'Berikan Rating & Review' : 'Selesaikan Kursus Terlebih Dahulu'}
                </h2>
                <button
                  onClick={handleCloseReviewModal}
                  className="p-1.5 sm:p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <IoClose className="w-4 h-4 sm:w-5 sm:h-5 text-gray-500" />
                </button>
              </div>

              {/* Modal Content */}
              <div className="p-4 sm:p-6">
                {!isCourseCompleted ? (
                  // Modal untuk kursus belum selesai
                  <div className="text-center">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 mx-auto mb-3 sm:mb-4 bg-yellow-100 rounded-full flex items-center justify-center">
                      <FaStar className="w-6 h-6 sm:w-8 sm:h-8 text-yellow-500" />
                    </div>
                    <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
                      Selesaikan Semua Materi
                    </h3>
                    <p className="text-sm sm:text-base text-gray-600 mb-3 sm:mb-4">
                      Anda harus menyelesaikan semua chapter dan sub-chapter terlebih dahulu sebelum dapat memberikan rating dan review.
                    </p>
                    <div className="bg-gray-50 rounded-lg p-3 sm:p-4 mb-3 sm:mb-4">
                      <div className="flex items-center justify-between text-xs sm:text-sm">
                        <span className="text-gray-600">Progress Anda:</span>
                        <span className="font-semibold text-pink-600">
                          {Math.round(progress * 100)}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 sm:h-2 mt-2">
                        <div
                          className="bg-pink-600 h-1.5 sm:h-2 rounded-full transition-all duration-300"
                          style={{ width: `${progress * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    <button
                      onClick={handleCloseReviewModal}
                      className="w-full bg-pink-600 text-white py-2.5 sm:py-3 px-4 rounded-lg font-medium hover:bg-pink-700 transition-colors text-sm sm:text-base"
                    >
                      Lanjutkan Belajar
                    </button>
                  </div>
                ) : reviewSubmitted ? (
                  // Modal untuk review berhasil dikirim
                  <div className="text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center">
                      <svg className="w-8 h-8 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">
                      Review Berhasil Dikirim!
                    </h3>
                    <p className="text-gray-600 mb-6">
                      Terima kasih atas review Anda. Review akan membantu peserta lain dalam memilih kursus.
                    </p>
                    <button
                      onClick={handleBackToDashboard}
                      className="w-full bg-pink-600 text-white py-3 px-4 rounded-lg font-medium hover:bg-pink-700 transition-colors"
                    >
                      Kembali ke Dashboard
                    </button>
                  </div>
                ) : (
                  // Modal untuk form review
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">
                      Bagaimana pengalaman belajar Anda?
                    </h3>
                    
                    {/* Rating Stars */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-3">
                        Rating *
                      </label>
                      <div className="flex items-center gap-2">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setReviewRating(star)}
                            className={`p-1 transition-colors ${
                              star <= reviewRating
                                ? 'text-yellow-400'
                                : 'text-gray-300 hover:text-yellow-300'
                            }`}
                          >
                            <FaStar className="w-8 h-8" />
                          </button>
                        ))}
                      </div>
                      <p className="text-sm text-gray-500 mt-2">
                        {reviewRating === 0 && 'Pilih rating Anda'}
                        {reviewRating === 1 && 'Sangat Buruk'}
                        {reviewRating === 2 && 'Buruk'}
                        {reviewRating === 3 && 'Biasa'}
                        {reviewRating === 4 && 'Baik'}
                        {reviewRating === 5 && 'Sangat Baik'}
                      </p>
                    </div>

                    {/* Comment */}
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Komentar (Opsional)
                      </label>
                      <textarea
                        value={reviewComment}
                        onChange={(e) => setReviewComment(e.target.value)}
                        placeholder="Bagikan pengalaman belajar Anda..."
                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-pink-500 focus:border-pink-500 resize-none"
                        rows={4}
                        maxLength={500}
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        {reviewComment.length}/500 karakter
                      </p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-3">
                      <button
                        onClick={handleCloseReviewModal}
                        className="flex-1 py-3 px-4 border border-gray-300 text-gray-700 rounded-lg font-medium hover:bg-gray-50 transition-colors"
                      >
                        Batal
                      </button>
                      <button
                        onClick={handleSubmitReview}
                        disabled={reviewRating === 0 || isSubmittingReview}
                        className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors ${
                          reviewRating === 0 || isSubmittingReview
                            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                            : 'bg-pink-600 text-white hover:bg-pink-700'
                        }`}
                      >
                        {isSubmittingReview ? (
                          <div className="flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Mengirim...</span>
                          </div>
                        ) : (
                          'Kirim Review'
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  )
}

export default StartCourse
