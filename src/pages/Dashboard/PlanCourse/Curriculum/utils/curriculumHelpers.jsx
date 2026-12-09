import React from 'react'
import {
  FaRegFileAlt,
  FaPlay,
  FaRegFileAudio,
  FaQuestionCircle,
  FaClipboardList,
  FaPlus,
} from 'react-icons/fa'

// Helper untuk reorder array
export const reorder = (list, startIndex, endIndex) => {
  if (!Array.isArray(list)) {
    return list
  }
  
  if (startIndex < 0 || startIndex >= list.length) {
    return list
  }
  
  if (endIndex < 0 || endIndex >= list.length) {
    return list
  }
  
  const result = Array.from(list)
  const [removed] = result.splice(startIndex, 1)
  result.splice(endIndex, 0, removed)
  
  return result
}

// Helper untuk ambil thumbnail YouTube
export const getYouTubeThumbnail = (url) => {
  if (!url) return null
  // Regex ambil video ID dari berbagai format YouTube
  const match = url.match(
    /(?:youtube\.com\/(?:.*v=|v\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/,
  )
  if (match && match[1]) {
    return `https://img.youtube.com/vi/${match[1]}/hqdefault.jpg`
  }
  return null
}

// Helper untuk ambil embed URL YouTube
export const getYouTubeEmbedUrl = (url) => {
  if (!url) return null
  
  // Jika sudah berupa embed URL, return langsung
  if (url.includes('youtube.com/embed/')) {
    return url
  }
  
  // Regex ambil video ID dari berbagai format YouTube
  const match = url.match(
    /(?:youtube\.com\/(?:.*v=|v\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/,
  )
  if (match && match[1]) {
    return `https://www.youtube.com/embed/${match[1]}`
  }
  return null
}

// Helper untuk sort items berdasarkan order secara konsisten
export const sortItemsByOrder = (items) => {
  if (!Array.isArray(items)) return []
  
  // Perbaiki order yang tidak konsisten dengan pendekatan yang lebih sederhana
  const itemsWithFixedOrder = items.map((item, index) => {
    let finalOrder = parseInt(item.order)
    
    // Jika order tidak valid atau 0, coba ekstrak dari title
    if (!finalOrder || finalOrder === 0) {
      const titleNumber = parseInt(item.title)
      if (titleNumber && !isNaN(titleNumber)) {
        finalOrder = titleNumber
      } else {
        finalOrder = index + 1
      }
    }
    
    return {
      ...item,
      order: finalOrder
    }
  })
  
  const sortedItems = [...itemsWithFixedOrder].sort((a, b) => {
    const orderA = parseInt(a.order) || 0
    const orderB = parseInt(b.order) || 0
    
    return orderA - orderB
  })
  
  return sortedItems
}

// Helper function untuk mendapatkan icon dan label tipe konten
export const getContentTypeInfo = (contentType, hasContent = false) => {
  // Jika belum ada konten, tampilkan + Konten
  if (!hasContent) {
    return {
      icon: <FaPlus className="text-gray-400" />,
      label: 'Konten',
      color: 'text-gray-600'
    }
  }
  
  switch (contentType) {
    case 'video':
      return {
        icon: <FaPlay className="text-[#587B18]" />,
        label: 'Video',
        color: 'text-[#1A4602]'
      }
    case 'slide':
      return {
        icon: <FaRegFileAlt className="text-[#587B18]" />,
        label: 'Slide',
        color: 'text-[#1A4602]'
      }
    case 'text':
      return {
        icon: <FaRegFileAlt className="text-green-500" />,
        label: 'Text',
        color: 'text-green-700'
      }
    case 'audio':
      return {
        icon: <FaRegFileAudio className="text-orange-500" />,
        label: 'Audio',
        color: 'text-orange-700'
      }
    default:
      return {
        icon: <FaPlus className="text-gray-400" />,
        label: '+ Konten',
        color: 'text-gray-600'
      }
  }
}

// Helper function untuk mengecek apakah item memiliki konten
export const hasContentFilled = (item) => {
  if (!item) return false
  
  // PERBAIKAN: Jika contentType null, cek apakah ada konten apapun
  if (!item.contentType) {
    return !!(item.content_link && item.content_link.trim()) || 
           !!(item.content_file && item.content_file.trim()) || 
           !!(item.content_text && item.content_text.trim())
  }
  
  switch (item.contentType) {
    case 'video':
      return !!(item.content_link && item.content_link.trim())
    case 'slide':
      return !!(item.content_link && item.content_link.trim()) || !!(item.content_file && item.content_file.trim())
    case 'text':
      return !!(item.content_text && item.content_text.trim())
    case 'audio':
      return !!(item.content_file && item.content_file.trim())
    default:
      return false
  }
}

// Icon sesuai tipe
export const getItemIcon = (type, contentType) => {
  if (type === 'lecture') {
    // Hanya tampilkan icon jika sudah ada content type yang dipilih
    if (!contentType) return null
    
    if (contentType === 'slide')
      return <FaRegFileAlt className="text-[#587B18] text-lg mr-1" />
    if (contentType === 'text')
      return <FaRegFileAlt className="text-green-500 text-lg mr-1" />
    if (contentType === 'audio')
      return <FaRegFileAudio className="text-orange-500 text-lg mr-1" />
    if (contentType === 'video')
      return <FaRegFileAlt className="text-[#587B18] text-lg mr-1" />
    return null
  }
  if (type === 'quiz')
    return <FaQuestionCircle className="text-green-500 text-lg mr-1" />
  if (type === 'assignment')
    return <FaClipboardList className="text-yellow-500 text-lg mr-1" />
  return null
}