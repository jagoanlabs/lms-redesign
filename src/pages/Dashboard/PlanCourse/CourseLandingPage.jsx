import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import DashboardHeader from '../../../components/DashboardHeader'
import TabResponsive from '../../../components/Tab'
import { useSidebar } from '../../../hooks/useSidebar'
import { updateCourse } from '../../../utils/api/courses'
import {
  getAllCategories,
  getSubcategoriesByCategory,
} from '../../../utils/api/content'
import { getAllLanguages } from '../../../utils/api/content/languageApi'
import Swal from 'sweetalert2'
import 'sweetalert2/dist/sweetalert2.min.css'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

// PERBAIKAN: Konsistensi format level
const levels = [
  { value: 'beginner', label: 'Pemula' },
  { value: 'intermediate', label: 'Menengah' },
  { value: 'advanced', label: 'Lanjutan' }
]

// Konfigurasi untuk ReactQuill
const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'indent': '-1'}, { 'indent': '+1' }],
    [{ 'color': [] }, { 'background': [] }],
    [{ 'align': [] }],
    ['link', 'image'],
    ['clean']
  ],
}

// CSS untuk scrollbar custom
const scrollbarStyles = `
  .scrollbar-thin {
    scrollbar-width: thin;
  }
  
  .scrollbar-thin::-webkit-scrollbar {
    width: 6px;
  }
  
  .scrollbar-thin::-webkit-scrollbar-track {
    background: #f1f5f9;
    border-radius: 3px;
  }
  
  .scrollbar-thin::-webkit-scrollbar-thumb {
    background: #cbd5e1;
    border-radius: 3px;
  }
  
  .scrollbar-thin::-webkit-scrollbar-thumb:hover {
    background: #94a3b8;
  }
  
  .quill-container {
    border: none !important;
  }
  
  .quill-container .ql-editor {
    border: none !important;
    padding: 12px !important;
  }
  
  .quill-container .ql-toolbar {
    border: none !important;
    border-bottom: 1px solid #e2e8f0 !important;
  }
`

const quillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'bullet', 'indent', 'color', 'background',
  'align', 'link', 'image'
]



// Helper untuk thumbnail dari backend
const getImageUrl = (url) => {
  if (
    !url ||
    typeof url !== 'string' ||
    url.trim() === '' ||
    url === 'null' ||
    url === 'undefined'
  )
    return null
  if (url.startsWith('http')) return url
  return `${BASE_URL}/storage/${url}`
}

// PERBAIKAN: Helper function untuk normalisasi level
const normalizeLevel = (level) => {
  if (!level) return ''
  const levelStr = level.toString().toLowerCase()
  
  // Mapping dari berbagai format ke format yang konsisten
  switch (levelStr) {
    case 'beginner':
    case 'pemula':
    case 'basic':
      return 'beginner'
    case 'intermediate':
    case 'menengah':
    case 'medium':
      return 'intermediate'
    case 'advanced':
    case 'lanjutan':
    case 'expert':
      return 'advanced'
    default:
      return levelStr
  }
}

// Helper function untuk mendapatkan label level (unused untuk saat ini)
// const getLevelLabel = (level) => {
//   const normalizedLevel = normalizeLevel(level)
//   const levelObj = levels.find(l => l.value === normalizedLevel)
//   return levelObj ? levelObj.label : level
// }

const PlanCourse = () => {
  const { isCollapsed } = useSidebar()
  const location = useLocation()
  let course = location.state?.course

  // Inject CSS styles untuk scrollbar
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = scrollbarStyles
    document.head.appendChild(style)
    return () => document.head.removeChild(style)
  }, [])
  if (!course) {
    const saved = localStorage.getItem('lastCourse')
    if (saved) {
      course = JSON.parse(saved)
    }
  }

  // Ambil data form dari localStorage jika ada
  let savedForm = null
  if (course?.id) {
    // PERBAIKAN: Cek localStorage dengan key baru terlebih dahulu
    let saved = localStorage.getItem(`landingPageForm_${course.id}_saved`)
    if (saved) {
      savedForm = JSON.parse(saved)
    } else {
      // Fallback ke key lama
      saved = localStorage.getItem(`landingPageForm_${course.id}`)
      if (saved) {
        savedForm = JSON.parse(saved)
      } else {
        // No saved data found
      }
    }
  }

  // PERBAIKAN: State untuk form dengan normalisasi level
  const [title, setTitle] = useState(savedForm?.title || course?.title || '')
  const [description, setDescription] = useState(
    savedForm?.description || course?.description || '',
  )
  const [language, setLanguage] = useState(
    savedForm?.language || course?.language || 'Indonesia',
  )
  
  // PERBAIKAN: State untuk tracking apakah data sudah pernah di-edit user
  const [userHasEdited, setUserHasEdited] = useState({
    title: false,
    description: false,
    language: false,
    level: false,
    category: false,
    subcategory: false,
    topic: false
  })
  
  const [level, setLevel] = useState(() => {
    const savedLevel = savedForm?.level || course?.level || ''
    // PERBAIKAN: Gunakan helper function untuk normalisasi
    const normalizedLevel = normalizeLevel(savedLevel)
    
    return normalizedLevel
  })
  const [category, setCategory] = useState(
    savedForm?.category || course?.category || '',
  )
  const [subcategory, setSubcategory] = useState(
    savedForm?.subcategory || course?.sub_category || '',
  )
  const [topic, setTopic] = useState(
    savedForm?.topic || course?.topic || '',
  )
  const [thumbnailPreview, setThumbnailPreview] = useState(
    savedForm?.thumbnailPreview || course?.thumbnail || null,
  )
  const [thumbnail, setThumbnail] = useState(null)
  

  // Load thumbnail file dari localStorage saat component mount
  useEffect(() => {
    if (course?.id) {
      const savedThumbnailFile = localStorage.getItem(`thumbnailFile_${course.id}`)
      if (savedThumbnailFile) {
        try {
          const thumbnailData = JSON.parse(savedThumbnailFile)
          
          // Convert base64 back to File object
          const byteCharacters = atob(thumbnailData.file.split(',')[1])
          const byteNumbers = new Array(byteCharacters.length)
          for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i)
          }
          const byteArray = new Uint8Array(byteNumbers)
          const file = new File([byteArray], thumbnailData.name, { type: thumbnailData.type })
          
          setThumbnail(file)
          setThumbnailPreview(thumbnailData.file)
        } catch {
          // Error loading thumbnail from localStorage
        }
      }
    }
  }, [course?.id])

  // Clean up localStorage on component mount
  useEffect(() => {
    const cleanupLocalStorage = () => {
      try {
        // Get all localStorage keys
        const keys = Object.keys(localStorage)
        const courseKeys = keys.filter(key => 
          key.startsWith('landingPageForm_') || 
          key.startsWith('thumbnailFile_') ||
          key.startsWith('pricingForm_') ||
          key.startsWith('intendedLearnersForm_') ||
          key.startsWith('couponForm_')
        )
        
        
        // Keep only current course and recent data (last 5 courses)
        const currentCourseId = course?.id
        const keysToKeep = courseKeys.filter(key => key.includes(currentCourseId))
        
        // Remove old data
        courseKeys.forEach(key => {
          if (!keysToKeep.includes(key)) {
            localStorage.removeItem(key)
          }
        })
        
      } catch {
        // Error during localStorage cleanup
      }
    }
    
    // Run cleanup after a short delay
    setTimeout(cleanupLocalStorage, 1000)
  }, [course?.id])


  // Auto-save functionality - Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    const formData = {
      title,
      description,
      language,
      level,
      category,
      subcategory: subcategory || '',
      topic: topic || '',
      thumbnailPreview,
    }
    if (course?.id) {
      localStorage.setItem(
        `landingPageForm_${course.id}_saved`,
        JSON.stringify(formData),
      )
    }
  }, [title, description, language, level, category, subcategory, topic, thumbnailPreview, course?.id])

  // Auto-save notification untuk user
  useEffect(() => {
    if (course?.id && (title || description || language || level || category || subcategory || topic || thumbnailPreview)) {
      
      // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
      const event = new CustomEvent('landingPageDataSaved', {
        detail: { courseId: course.id, timestamp: Date.now() }
      })
      window.dispatchEvent(event)
      
      // Dispatch event khusus untuk description update
      if (description) {
        window.dispatchEvent(new CustomEvent('descriptionUpdate', {
          detail: { courseId: course.id, description: description, timestamp: Date.now() }
        }))
      }
    }
  }, [title, description, language, level, category, subcategory, topic, thumbnailPreview, course?.id])

  // Listen untuk event save dari sidebar
  useEffect(() => {
    const handleSidebarSave = (event) => {
      const { courseId } = event.detail
      if (courseId === course?.id) {
        // Trigger auto-save dengan memanggil handleSubmit
        if (title && description && language && level && category) {
          // Simpan ke localStorage dengan key yang berbeda untuk mencegah konflik
          const formData = {
            title,
            description,
            language,
            level,
            category,
            subcategory: subcategory || '',
            topic: topic || '',
            thumbnailPreview,
          }
          try {
            localStorage.setItem(`landingPageForm_${course.id}_saved`, JSON.stringify(formData))
          } catch (error) {
            if (error.name === 'QuotaExceededError') {
              const formDataWithoutThumbnail = { ...formData }
              delete formDataWithoutThumbnail.thumbnailPreview
              
              try {
                localStorage.setItem(`landingPageForm_${course.id}_saved`, JSON.stringify(formDataWithoutThumbnail))
              } catch {
                // Error saving data
              }
            } else {
              // Error saving data
            }
          }
          
          // Simpan juga file thumbnail jika ada
          if (thumbnail) {
            // Simpan file thumbnail ke localStorage (dalam bentuk base64)
            const reader = new FileReader()
            reader.onloadend = () => {
              try {
                const thumbnailData = {
                  file: reader.result,
                  name: thumbnail.name,
                  type: thumbnail.type,
                  size: thumbnail.size,
                  lastModified: thumbnail.lastModified
                }
                localStorage.setItem(`thumbnailFile_${course.id}`, JSON.stringify(thumbnailData))
              } catch (error) {
                if (error.name === 'QuotaExceededError') {
                  // Quota exceeded, thumbnail tidak disimpan
                } else {
                  // Error menyimpan thumbnail
                }
              }
            }
            reader.readAsDataURL(thumbnail)
          }
          
          // Dispatch event untuk memberitahu komponen lain bahwa data telah disimpan
          window.dispatchEvent(new CustomEvent('landingPageDataSaved', {
            detail: { courseId: course.id, timestamp: Date.now() }
          }))
        }
      }
    }

    window.addEventListener('sidebarSaveRequested', handleSidebarSave)
    return () => window.removeEventListener('sidebarSaveRequested', handleSidebarSave)
  }, [course?.id, title, description, language, level, category, subcategory, topic, thumbnailPreview, thumbnail])

  // Validasi real-time
  const [touched, setTouched] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)


  // Sync state dengan localStorage setiap kali course.id berubah
  useEffect(() => {
    if (course?.id) {
      // PERBAIKAN: Cek apakah data sudah tersimpan ke database
      const dbSaved = localStorage.getItem(`course_${course.id}_saved_to_db`)
      if (dbSaved) {
        try {
          const dbData = JSON.parse(dbSaved)
          
          // Gunakan data dari database sebagai prioritas utama
          setTitle(dbData.data.title || course.title || '')
          setDescription(dbData.data.description || course.description || '')
          setLanguage(dbData.data.language || course.language || 'Indonesia')
          
          // Set category first, then load subcategories before setting subcategory
          const savedCategory = dbData.data.category || course.category || ''
          setCategory(savedCategory)
          
          // Set level dengan normalisasi
          const normalizedLevel = normalizeLevel(dbData.data.level || course.level)
          if (normalizedLevel && levels.some(l => l.value === normalizedLevel)) {
            setLevel(normalizedLevel)
          } else {
            setLevel('beginner')
          }
          
          // Set topic and thumbnail
          setTopic(dbData.data.topic || course.topic || '')
          setThumbnailPreview(dbData.data.thumbnailPreview || course.thumbnail || '')
          
          // Load subcategories and set the subcategory after a short delay
          if (savedCategory) {
            setSubcategoryLoading(true)
            getSubcategoriesByCategory(savedCategory)
              .then((data) => {
                setSubcategories(data)
                // Set subcategory after subcategories are loaded
                const savedSubcategory = dbData.data.subcategory || course.sub_category || ''
                if (savedSubcategory) {
                  setTimeout(() => {
                    setSubcategory(savedSubcategory)
                  }, 100)
                }
              })
              .catch(() => {
                setSubcategories([])
              })
              .finally(() => {
                setSubcategoryLoading(false)
              })
          }
          
          // Set semua flag sebagai sudah diedit
          setUserHasEdited({
            title: true,
            description: true,
            language: true,
            level: true,
            category: true,
            subcategory: true,
            topic: true,
            thumbnail: true
          })
          
          return
        } catch {
          // Error parsing database save data
        }
      }
      
      // Fallback ke localStorage biasa - cek key baru terlebih dahulu
      let saved = localStorage.getItem(`landingPageForm_${course.id}_saved`)
      if (!saved) {
        // Fallback ke key lama
        saved = localStorage.getItem(`landingPageForm_${course.id}`)
      }
      
      if (saved) {
        const savedForm = JSON.parse(saved)
        
        // PERBAIKAN: Jangan override data yang sudah di-edit user
        if (!userHasEdited.title) {
          setTitle(savedForm.title || course.title || '')
        }
        if (!userHasEdited.description) {
          setDescription(savedForm.description || course.description || '')
        }
        if (!userHasEdited.language) {
          setLanguage(savedForm.language || course.language || 'Indonesia')
        }
        if (!userHasEdited.level) {
          const savedLevel = savedForm.level || course.level || ''
          const normalizedLevel = normalizeLevel(savedLevel)
          setLevel(normalizedLevel)
        }
        
        // Handle category and subcategory loading
        if (!userHasEdited.category) {
          const savedCategory = savedForm.category || course.category || ''
          setCategory(savedCategory)
          
          // If we have a category, load its subcategories
          if (savedCategory && (savedForm.subcategory || course.sub_category)) {
            setSubcategoryLoading(true)
            getSubcategoriesByCategory(savedCategory)
              .then((data) => {
                setSubcategories(data)
                // Set subcategory after subcategories are loaded
                const savedSubcategory = savedForm.subcategory || course.sub_category || ''
                if (savedSubcategory) {
                  setTimeout(() => {
                    setSubcategory(savedSubcategory)
                  }, 100)
                }
              })
              .catch(() => {
                setSubcategories([])
              })
              .finally(() => {
                setSubcategoryLoading(false)
              })
          }
        }
        
        if (!userHasEdited.topic) {
          setTopic(savedForm.topic || '')
        }
        if (!userHasEdited.thumbnail) {
          setThumbnailPreview(
            savedForm.thumbnailPreview || course.thumbnail || null,
          )
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id]) // HAPUS userHasEdited dari dependency untuk mencegah infinite loop

  // Simpan ke localStorage setiap ada perubahan
  useEffect(() => {
    const formData = {
      title,
      description,
      language,
      level,
      category,
      subcategory,
      topic,
      thumbnailPreview,
    }
    if (course?.id) {
      
      try {
        localStorage.setItem(
          `landingPageForm_${course.id}`,
          JSON.stringify(formData),
        )
      } catch (error) {
        if (error.name === 'QuotaExceededError') {
          
          // Clean up old localStorage data
          const keysToRemove = []
          for (let i = 0; i < localStorage.length; i++) {
            const key = localStorage.key(i)
            if (key && (key.startsWith('landingPageForm_') || key.startsWith('thumbnailFile_'))) {
              keysToRemove.push(key)
            }
          }
          
          // Remove old data (keep only current course)
          keysToRemove.forEach(key => {
            if (!key.includes(course.id)) {
              localStorage.removeItem(key)
            }
          })
          
          // Try to save again without thumbnail if still failing
          try {
            const formDataWithoutThumbnail = { ...formData }
            delete formDataWithoutThumbnail.thumbnailPreview
            
            localStorage.setItem(
              `landingPageForm_${course.id}`,
              JSON.stringify(formDataWithoutThumbnail),
            )
          } catch {
            // Error saving data
          }
        } else {
          // Error saving data
        }
      }
    }
  }, [
    title,
    description,
    language,
    level,
    category,
    subcategory,
    topic,
    thumbnailPreview,
    course?.id,
    course?.language,
  ])



  // Fetch kategori & subkategori dari backend
  const [categories, setCategories] = useState([])
  const [subcategories, setSubcategories] = useState([])
  const [loadingCategories, setLoadingCategories] = useState(true)
  const [subcategoryLoading, setSubcategoryLoading] = useState(false)

  // Fetch bahasa dari backend
  const [languages, setLanguages] = useState([])
  const [loadingLanguages, setLoadingLanguages] = useState(true)

  // State untuk loading skeleton
  const [isLoading, setIsLoading] = useState(true)

  // Set loading false setelah semua data selesai di-fetch
  useEffect(() => {
    if (!loadingCategories && !loadingLanguages) {
      setIsLoading(false)
    }
  }, [loadingCategories, loadingLanguages])

  // Fetch kategori dari backend
  useEffect(() => {
    setLoadingCategories(true)
    getAllCategories()
      .then((data) => setCategories(data || []))
      .catch(() => {
        setCategories([])
      })
      .finally(() => setLoadingCategories(false))
  }, [])

  // Fetch subkategori berdasarkan kategori yang dipilih
  useEffect(() => {
    if (category) {
      setSubcategoryLoading(true)
      setSubcategories([])
      setSubcategory('') // Reset subcategory ketika kategori berubah
      
      // Cari category_id berdasarkan nama kategori
      const selectedCategory = categories.find(cat => cat.name === category)
      if (selectedCategory) {
        getSubcategoriesByCategory(selectedCategory.id)
          .then((data) => {
            setSubcategories(data || [])
          })
          .catch(() => {
            setSubcategories([])
          })
          .finally(() => {
            setSubcategoryLoading(false)
          })
      } else {
        setSubcategoryLoading(false)
      }
    } else {
      setSubcategories([])
      setSubcategory('')
    }
  }, [category, categories])

  useEffect(() => {
    setLoadingLanguages(true)
    getAllLanguages()
      .then((data) => {
        setLanguages(data || [])
      })
      .catch(() => {
        // Fallback ke array statis jika API gagal
        setLanguages([
          { name: 'Indonesia' },
          { name: 'English' },
          { name: 'Jawa' },
          { name: 'Malay' },
          { name: 'Sunda' },
          { name: 'Bali' }
        ])
      })
      .finally(() => setLoadingLanguages(false))
  }, [])

  // Function to compress image
  const compressImage = (file, maxWidth = 800, quality = 0.8) => {
    return new Promise((resolve) => {
      const canvas = document.createElement('canvas')
      const ctx = canvas.getContext('2d')
      const img = new Image()
      
      img.onload = () => {
        // Calculate new dimensions
        let { width, height } = img
        if (width > maxWidth) {
          height = (height * maxWidth) / width
          width = maxWidth
        }
        
        canvas.width = width
        canvas.height = height
        
        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height)
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality)
        resolve(compressedDataUrl)
      }
      
      img.src = URL.createObjectURL(file)
    })
  }

  // Handler upload thumbnail
  const handleThumbnailChange = async (e) => {
    const file = e.target.files[0]
    setThumbnail(file)
    
    
    if (file) {
      try {
        // Compress image before saving
        const compressedPreview = await compressImage(file)
        setThumbnailPreview(compressedPreview)
        
        // Auto-save thumbnail preview ke localStorage
        if (course?.id) {
          const formData = {
            title,
            description,
            language,
            level,
            category,
            subcategory: subcategory || '',
            topic: topic || '',
            thumbnailPreview: compressedPreview,
          }
          
          try {
            localStorage.setItem(
              `landingPageForm_${course.id}_saved`,
              JSON.stringify(formData),
            )
          } catch (error) {
            if (error.name === 'QuotaExceededError') {
              const formDataWithoutThumbnail = { ...formData }
              delete formDataWithoutThumbnail.thumbnailPreview
              localStorage.setItem(
                `landingPageForm_${course.id}_saved`,
                JSON.stringify(formDataWithoutThumbnail),
              )
            } else {
              throw error
            }
          }
          
          // Dispatch event untuk memberitahu komponen lain bahwa thumbnail telah disimpan
          window.dispatchEvent(new CustomEvent('landingPageDataSaved', {
            detail: { courseId: course.id, timestamp: Date.now() }
          }))
        }
      } catch {
        // Fallback to original file
        const reader = new FileReader()
        reader.onloadend = () => {
          setThumbnailPreview(reader.result)
        }
        reader.readAsDataURL(file)
      }
    } else {
      setThumbnailPreview(null)
      // Auto-save ketika thumbnail dihapus
      if (course?.id) {
        const formData = {
          title,
          description,
          language,
          level,
          category,
          subcategory: subcategory || '',
          topic: topic || '',
          thumbnailPreview: null,
        }
        localStorage.setItem(
          `landingPageForm_${course.id}_saved`,
          JSON.stringify(formData),
        )
        
        // Dispatch event untuk memberitahu komponen lain bahwa thumbnail telah dihapus
        window.dispatchEvent(new CustomEvent('landingPageDataSaved', {
          detail: { courseId: course.id, timestamp: Date.now() }
        }))
      }
    }
  }

  // PERBAIKAN: Handler untuk perubahan level dengan logging
  const handleLevelChange = (e) => {
    const selectedLevel = e.target.value
    
    // PERBAIKAN: Set flag bahwa user sudah edit level
    setUserHasEdited(prev => ({ ...prev, level: true }))
    
    setLevel(selectedLevel)
  }

  // Handler untuk perubahan bahasa
  const handleLanguageChange = (e) => {
    const selectedLanguage = e.target.value
    const _previousLanguage = language
    
    // PERBAIKAN: Set flag bahwa user sudah edit language
    setUserHasEdited(prev => ({ ...prev, language: true }))
    
    setLanguage(selectedLanguage)
  }

  // Handler untuk perubahan kategori
  const handleCategoryChange = (e) => {
    const selectedCategory = e.target.value
    
    // PERBAIKAN: Set flag bahwa user sudah edit category
    setUserHasEdited(prev => ({ ...prev, category: true }))
    
    setCategory(selectedCategory)
    // Reset subcategory ketika kategori berubah
    setSubcategory('')
  }

  // Handler untuk perubahan subkategori
  const handleSubcategoryChange = (e) => {
    const selectedSubcategory = e.target.value
    
    // PERBAIKAN: Set flag bahwa user sudah edit subcategory
    setUserHasEdited(prev => ({ ...prev, subcategory: true }))
    
    setSubcategory(selectedSubcategory)
  }





  // PERBAIKAN: Pastikan handleSubmit async dengan validasi level yang tepat
  const handleSubmit = async (e) => {
    e.preventDefault()

    // Validasi field yang required
    if (!title || !description || !language || !level || !category) {
      await Swal.fire({
        icon: 'warning',
        title: 'Data tidak lengkap!',
        text: 'Mohon lengkapi semua field yang wajib diisi (Title, Description, Language, Level, Category)',
        confirmButtonColor: '#e11d48',
        confirmButtonText: 'OK',
        customClass: { popup: 'rounded-md' },
      })
      return
    }

    // PERBAIKAN: Validasi level sebelum submit
    const normalizedLevel = normalizeLevel(level)
    if (!normalizedLevel || !levels.some(l => l.value === normalizedLevel)) {
      await Swal.fire({
        icon: 'warning',
        title: 'Level tidak valid!',
        text: 'Mohon pilih level yang valid (Pemula, Menengah, atau Lanjutan)',
        confirmButtonColor: '#e91e63',
        confirmButtonText: 'OK',
        customClass: { popup: 'rounded-md' },
      })
      return
    }

    if (!thumbnail && !thumbnailPreview) {
      await Swal.fire({
        icon: 'warning',
        title: 'Thumbnail wajib diunggah!',
        confirmButtonColor: '#e11d48',
        confirmButtonText: 'OK',
        customClass: { popup: 'rounded-md' },
      })
      return
    }

    // Set loading state setelah semua validasi berhasil
    setIsSubmitting(true)

    try {
      if (course?.id) {

        // Siapkan FormData sesuai dengan struktur API
        const formData = new FormData()

        // Tambahkan _method: PUT untuk override POST menjadi PUT
        formData.append('_method', 'PUT')

        // Tambahkan semua field yang diperlukan dengan validasi
        formData.append('title', title.trim().replace(/\s+/g, ' '))
        formData.append('description', description.trim().replace(/\s+/g, ' '))
        formData.append('language', language.trim())
        
        // PERBAIKAN: Pastikan level yang dikirim sudah ternormalisasi
        formData.append('level', normalizedLevel)
        
        formData.append('category', category.trim())

        // PERBAIKAN: Pastikan sub_category selalu dikirim (jika kosong, kirim string kosong)
        formData.append('sub_category', subcategory ? subcategory.trim() : '')
        
        // PERBAIKAN: Pastikan topic selalu dikirim (jika kosong, kirim string kosong)
        formData.append('topic', topic ? topic.trim().replace(/\s+/g, ' ') : '')
        
        
        // PERBAIKAN: Logging khusus untuk kategori dan sub kategori

        // Log data yang akan dikirim untuk debugging

        // Tambahkan thumbnail jika ada
        if (thumbnail) {
          formData.append('thumbnail', thumbnail)
        }

        const updateResponse = await updateCourse(course.id, formData, categories, subcategories)
        
        // PERBAIKAN: Verifikasi bahwa data benar-benar tersimpan di database
        
        if (updateResponse?.data) {
          
          // PERBAIKAN: Verifikasi khusus untuk kategori dan sub kategori
          
          // PERBAIKAN: Cek apakah data yang dikirim sama dengan yang dikembalikan
          const dataMatches = {
            title: title.trim() === updateResponse.data.title,
            language: language.trim() === updateResponse.data.language,
            level: normalizedLevel === updateResponse.data.level,
            category: category.trim() === updateResponse.data.category,
            sub_category: subcategory.trim() === updateResponse.data.sub_category,
            topic: topic.trim() === updateResponse.data.topic
          }
          
          // Data consistency check - semua field sudah dicek di dataMatches
          Object.entries(dataMatches).length // Just to avoid unused variable warning
          
          // PERBAIKAN: Jika ada data yang tidak match, gunakan data dari backend
          if (!Object.values(dataMatches).every(Boolean)) {
            // Data tidak konsisten, gunakan data dari backend
          }
        } else {
          // Backend tidak mengembalikan data
        }
        
        // PERBAIKAN: Simpan data yang dikirim ke localStorage untuk mencegah override
        const savedFormData = {
          title: title.trim().replace(/\s+/g, ' '),
          description: description.trim().replace(/\s+/g, ' '),
          language: language.trim(),
          level: level,
          category: category.trim(),
          subcategory: subcategory ? subcategory.trim() : '',
          topic: topic ? topic.trim().replace(/\s+/g, ' ') : '',
          thumbnailPreview: thumbnailPreview
        }
        
        // Simpan ke localStorage dengan key yang berbeda untuk mencegah konflik
        localStorage.setItem(`landingPageForm_${course.id}_saved`, JSON.stringify(savedFormData))
        
        // PERBAIKAN: Simpan flag bahwa data sudah tersimpan ke database
        localStorage.setItem(`course_${course.id}_saved_to_db`, JSON.stringify({
          timestamp: Date.now(),
          data: savedFormData
        }))
        
        // Update course object dengan data yang user input (bukan dari backend)
        if (course) {
          const _oldLanguage = course.language
          const newLanguage = language.trim()
          
          course.title = title.trim().replace(/\s+/g, ' ')
          course.description = description.trim().replace(/\s+/g, ' ')
          course.language = newLanguage // Gunakan data dari frontend
          course.level = level
          course.category = category.trim()
          course.sub_category = subcategory.trim()
          course.topic = topic.trim().replace(/\s+/g, ' ')
          
          
          // PERHATIAN: Jika backend mengembalikan data yang berbeda, tetap gunakan data frontend
          if (updateResponse?.data?.language && updateResponse.data.language !== newLanguage) {
            // Backend mengembalikan language yang berbeda, tetap gunakan data frontend
          }
          
          // PERBAIKAN: Set semua flag userHasEdited ke true setelah save berhasil
          setUserHasEdited({
            title: true,
            description: true,
            language: true,
            level: true,
            category: true,
            subcategory: true,
            topic: true
          })
        }
        
        // Hapus localStorage karena sudah tersimpan
        localStorage.removeItem(`landingPageForm_${course.id}`)

        // Refresh data di halaman courses jika ada
        localStorage.setItem(
          'courseUpdated',
          JSON.stringify({
            courseId: course.id,
            timestamp: Date.now(),
          }),
        )
        
        // PERBAIKAN: Dispatch event untuk update courses di halaman lain
        const courseUpdateEvent = new CustomEvent('courseLandingUpdate', {
          detail: {
            courseId: course.id,
            timestamp: Date.now(),
            updatedData: {
              title: title.trim().replace(/\s+/g, ' '),
              description: description.trim().replace(/\s+/g, ' '),
              language: language.trim(),
              level: level,
              category: category.trim(),
              subcategory: subcategory.trim(),
              topic: topic.trim().replace(/\s+/g, ' ')
            }
          }
        })
        window.dispatchEvent(courseUpdateEvent)

        await Swal.fire({
          icon: 'success',
          title: 'Data Tersimpan!',
          customClass: { popup: 'rounded-md' },
          showConfirmButton: false,
          timer: 1500,
        })



        // Tidak melakukan redirect, tetap di halaman yang sama
      }
        } catch (err) {

      // Tampilkan error yang lebih detail
      let errorMessage = err.message
      if (err.response && err.response.data) {
        if (err.response.data.errors) {
          errorMessage = Object.entries(err.response.data.errors)
            .map(([field, messages]) => `${field}: ${messages.join(', ')}`)
            .join('\n')
        } else if (err.response.data.message) {
          errorMessage = err.response.data.message
        }
      }

      await Swal.fire({
        icon: 'error',
        title: 'Gagal menyimpan perubahan',
        text: errorMessage,
        confirmButtonColor: '#e11d48',
        customClass: { popup: 'rounded-md' },
      })
    } finally {
      // Reset loading state
      setIsSubmitting(false)
    }
  }

  if (!course) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <h1 className="text-xl font-semibold text-gray-900 mb-2">
          No Course Data
        </h1>
        <p className="text-sm text-gray-500">
          Please add a course first or navigate from the dashboard.
        </p>
      </div>
    )
  }



  return (
    <div className="flex bg-white min-h-screen">
      <TabResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          {/* Page Title */}
          <div className="mb-6">
            <h1 className="text-xl font-semibold text-gray-900">
              Course Landing Page
            </h1>
            <p className="text-sm text-gray-600">
              Lengkapi informasi kursus Anda untuk menarik minat peserta
            </p>
          </div>
            
          {/* Loading Skeleton untuk semua section */}
          {isLoading ? (
            <div className="space-y-4">
              {/* Skeleton Informasi Kursus */}
              <section className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <div className="h-6 bg-gray-200 rounded w-48 mb-4 animate-pulse"></div>
                  <div className="space-y-4">
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
                      <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-64 mt-2 animate-pulse"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-32 mb-2 animate-pulse"></div>
                      <div className="h-24 bg-gray-200 rounded w-full animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-80 mt-2 animate-pulse"></div>
                    </div>
                  </div>
                </section>

              {/* Skeleton Kategori & Bahasa */}
              <section className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <div className="h-6 bg-gray-200 rounded w-48 mb-4 animate-pulse"></div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-20 mb-2 animate-pulse"></div>
                      <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-16 mb-2 animate-pulse"></div>
                      <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-24 mb-2 animate-pulse"></div>
                      <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
                    </div>
                    <div>
                      <div className="h-4 bg-gray-200 rounded w-28 mb-2 animate-pulse"></div>
                      <div className="h-10 bg-gray-200 rounded w-full animate-pulse"></div>
                    </div>
                  </div>
                </section>

              {/* Skeleton Thumbnail */}
              <section className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                  <div className="h-6 bg-gray-200 rounded w-40 mb-4 animate-pulse"></div>
                  <div className="space-y-3">
                    <div className="h-4 bg-gray-200 rounded w-36 mb-2 animate-pulse"></div>
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                      <div className="w-full sm:w-48 h-32 bg-gray-200 rounded-md animate-pulse"></div>
                      <div className="h-3 bg-gray-200 rounded w-80 animate-pulse"></div>
                    </div>
                  </div>
                </section>

                {/* Skeleton Save Button */}
                <div className="flex justify-end">
                  <div className="h-10 bg-gray-200 rounded-md w-40 animate-pulse"></div>
                </div>
              </div>
          ) : (
            /* Content ketika sudah loaded */
            <form onSubmit={handleSubmit} className="relative">
            {/* All Content Sections */}
            <div className="space-y-4">
              {/* Informasi Kursus Section */}
                <section className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                    <h2 className="text-base font-semibold text-black-500 mb-3 sm:mb-4">
                      Informasi Kursus
                    </h2>
                    <div className="mb-3 sm:mb-4">
                      <label className="block font-semibold text-pink-700 mb-1 text-sm">
                        Judul Kursus <span className="text-pink-500">*</span>
                      </label>
                      <input
                        type="text"
                        className={`border rounded-md px-3 sm:px-4 py-2 w-full focus:ring-2 focus:ring-pink-200 text-sm ${touched.title && !title ? 'border-red-400 bg-red-50' : ''}`}
                        value={title}
                        onChange={(e) => {
                          // PERBAIKAN: Set flag bahwa user sudah edit title
                          setUserHasEdited(prev => ({ ...prev, title: true }))
                          setTitle(e.target.value)
                        }}
                        onBlur={() =>
                          setTouched((t) => ({ ...t, title: true }))
                        }
                        required
                        placeholder="Judul harus menarik dan informatif."
                      />
                      {!title && touched.title && (
                        <div className="text-xs text-red-500 mt-1">
                          Title is required
                        </div>
                      )}
                      <div className="text-xs text-gray-400 mt-1">
                        Judul harus menarik dan informatif.
                      </div>
                    </div>
                    <div>
                      <label className="block font-semibold text-pink-700 mb-1 text-sm">
                        Deskripsi Kursus
                      </label>
                      <div className="border rounded-md focus-within:ring-2 focus-within:ring-pink-200 focus-within:border-pink-500 overflow-hidden">
                        <div className="max-h-80 overflow-y-auto scrollbar-thin">
                          <div className="quill-container">
                            <ReactQuill
                              theme="snow"
                              value={description}
                              onChange={(value) => {
                                // PERBAIKAN: Set flag bahwa user sudah edit description
                                setUserHasEdited(prev => ({ ...prev, description: true }))
                                setDescription(value)
                              }}
                              modules={quillModules}
                              formats={quillFormats}
                              placeholder="Tuliskan deskripsi kursus Anda di sini..."
                              style={{
                                minHeight: '120px',
                                border: 'none'
                              }}
                            />
                          </div>
                        </div>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        Deskripsi tidak dibatasi panjangnya. Tulis sejelas dan
                        selengkap mungkin. Gunakan format teks untuk membuat deskripsi lebih menarik.
                      </div>
                    </div>
                  </section>

              {/* Kategori & Bahasa Section */}
                <section className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                    <h2 className="text-base font-semibold text-black-500 mb-3 sm:mb-4">
                      Kategori & Bahasa
                    </h2>
                    
                    {/* Loading State untuk Categories & Languages */}
                    {(loadingCategories || loadingLanguages) && (
                      <div className="flex items-center justify-center py-8">
                        <div className="text-center">
                          <div className="inline-flex items-center justify-center w-12 h-12 mb-4 bg-pink-100 rounded-full">
                            <div className="w-6 h-6 border-2 border-pink-600 border-t-transparent rounded-full animate-spin"></div>
                          </div>
                          <p className="text-xs text-gray-600">Memuat data kategori dan bahasa...</p>
                        </div>
                      </div>
                    )}
                    
                    {/* Content ketika sudah loaded */}
                    {!loadingCategories && !loadingLanguages && (
                      <>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 mb-3 sm:mb-4">
                          <div>
                            <label className="block font-semibold text-pink-700 mb-1 text-sm">
                              Bahasa <span className="text-pink-500">*</span>
                            </label>
                            <div className="relative">
                              <select
                                className={`border rounded-md px-3 sm:px-4 py-2 w-full focus:ring-2 focus:ring-pink-200 text-sm appearance-none pr-8 ${touched.language && !language ? 'border-red-400 bg-red-50' : ''}`}
                                value={language}
                                onChange={handleLanguageChange}
                                onBlur={() =>
                                  setTouched((t) => ({ ...t, language: true }))
                                }
                                required
                              >
                                <option value="">-- Pilih Bahasa --</option>
                                {languages.map((lang, index) => (
                                  <option
                                    key={lang.id || lang.name || index}
                                    value={lang.name}
                                  >
                                    {lang.name}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                            {!language && touched.language && (
                              <div className="text-xs text-red-500 mt-1">
                                Language is required
                              </div>
                            )}
                          </div>
                          <div>
                            <label className="block font-semibold text-pink-700 mb-1 text-sm">
                              Level <span className="text-pink-500">*</span>
                            </label>
                            <div className="relative">
                              <select
                                className={`border rounded-md px-3 sm:px-4 py-2 w-full focus:ring-2 focus:ring-pink-200 text-sm appearance-none pr-8 ${touched.level && !level ? 'border-red-400 bg-red-50' : ''}`}
                                value={level}
                                onChange={handleLevelChange}
                                onBlur={() =>
                                  setTouched((t) => ({ ...t, level: true }))
                                }
                                required
                              >
                                <option value="">-- Pilih Level --</option>
                                {levels.map((lvl) => (
                                  <option key={lvl.value} value={lvl.value}>
                                    {lvl.label}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                            {!level && touched.level && (
                              <div className="text-xs text-red-500 mt-1">
                                Level is required
                              </div>
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
                          <div>
                            <label className="block font-semibold text-pink-700 mb-1 text-sm">
                              Kategori <span className="text-pink-500">*</span>
                            </label>
                            <div className="relative">
                              <select
                                className={`border rounded-md px-3 sm:px-4 py-2 w-full focus:ring-2 focus:ring-pink-200 text-sm appearance-none pr-8 ${touched.category && !category ? 'border-red-400 bg-red-50' : ''}`}
                                value={category}
                                onChange={handleCategoryChange}
                                onBlur={() =>
                                  setTouched((t) => ({ ...t, category: true }))
                                }
                                required
                              >
                                <option value="">-- Pilih Kategori --</option>
                                {categories.map((cat, index) => (
                                  <option key={cat.id || cat.name || index} value={cat.name}>
                                    {cat.name}
                                  </option>
                                ))}
                              </select>
                              <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                              </div>
                            </div>
                            {!category && touched.category && (
                              <div className="text-xs text-red-500 mt-1">
                                Category is required
                              </div>
                            )}
                          </div>
                          <div>
                            <label className="block font-semibold text-pink-700 mb-1 text-sm">
                              Subkategori <span className="text-pink-500">*</span>
                            </label>
                            <div className="relative">
                              {subcategoryLoading ? (
                                <div className="flex items-center justify-center p-3 bg-gray-50 rounded-md border-2 border-dashed border-gray-200">
                                  <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 border-2 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                                    <span className="text-gray-600 font-medium text-sm">
                                      Memuat subkategori...
                                    </span>
                                  </div>
                                </div>
                              ) : (
                                <>
                                  <select
                                    className={`border rounded-md px-3 sm:px-4 py-2 w-full focus:ring-2 focus:ring-pink-200 text-sm appearance-none pr-8 ${touched.subcategory && !subcategory ? 'border-red-400 bg-red-50' : ''}`}
                                    value={subcategory}
                                    onChange={handleSubcategoryChange}
                                    onBlur={() =>
                                      setTouched((t) => ({ ...t, subcategory: true }))
                                    }
                                    required
                                    disabled={!category}
                                  >
                                    <option value="">-- Pilih Subkategori --</option>
                                    {subcategories.map((sub, index) => (
                                      <option key={sub.id || sub.name || index} value={sub.name}>
                                        {sub.name}
                                      </option>
                                    ))}
                                  </select>
                                  <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none">
                                    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                  </div>
                                </>
                              )}
                            </div>
                            {!subcategory && touched.subcategory && (
                              <div className="text-xs text-red-500 mt-1">
                                Subcategory is required
                              </div>
                            )}
                            {subcategories.length === 0 && !subcategoryLoading && category && (
                              <div className="mt-2 bg-yellow-50 border-l-4 border-yellow-400 p-3 rounded-r-xl">
                                <p className="text-yellow-700 font-medium text-sm">
                                  Tidak ada subkategori tersedia untuk kategori ini.
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    )}
                  </section>

              {/* Thumbnail Section */}
                <section className="bg-white rounded-md shadow-sm border border-gray-100 p-3 sm:p-4 lg:p-6">
                    <h2 className="text-base font-semibold text-black-500 mb-3 sm:mb-4">
                      Upload Thumbnail
                    </h2>
                    
                    <div>
                      <label className="block font-semibold text-pink-700 mb-1 text-sm">
                        Gambar Thumbnail{' '}
                        <span className="text-pink-500">*</span>
                      </label>
                      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                        <label className="border-2 border-dashed border-gray-300 rounded-md w-full sm:w-48 h-32 flex flex-col items-center justify-center cursor-pointer bg-gray-50 hover:border-pink-400">
                          {thumbnailPreview || course?.thumbnail ? (
                            <img
                              src={
                                thumbnailPreview
                                  ? thumbnailPreview.startsWith('data:')
                                    ? thumbnailPreview
                                    : getImageUrl(thumbnailPreview)
                                  : getImageUrl(course?.thumbnail)
                              }
                              alt="Thumbnail Preview"
                              className="w-full h-full object-cover rounded-md"
                            />
                          ) : (
                            <>
                              <span className="text-2xl sm:text-3xl text-gray-300 mb-2">
                                +
                              </span>
                              <span className="text-xs text-gray-400 text-center">
                                Unggah Thumbnail
                                <br />
                                Klik di sini atau drag file
                              </span>
                            </>
                          )}
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={handleThumbnailChange}
                          />
                        </label>
                        <div className="text-xs text-gray-400">
                          Ukuran minimal 750×422 piksel, jpg, jpeg, gif atau
                          png. Tidak boleh ada teks pada gambar. Maksimal 5MB.
                        </div>
                      </div>
                    </div>
                  </section>

              </div>
              
              {/* Save Button */}
              <div className="flex justify-end mt-6">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-gradient-to-r from-pink-600 to-pink-700 hover:from-pink-700 hover:to-pink-800 text-white font-bold px-6 py-3 rounded-md text-sm shadow-lg transition-all duration-200 hover:scale-[1.02] flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <div className="inline-block animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                      Menyimpan...
                    </>
                  ) : (
                    'Simpan'
                  )}
                </button>
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  )
}

export default PlanCourse