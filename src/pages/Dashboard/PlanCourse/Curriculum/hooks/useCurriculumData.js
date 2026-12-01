import { useState, useCallback } from 'react'
import { getChaptersByCourseId } from '../../../../../utils/api/courses/chapterApi'
import { getAllResources } from '../../../../../utils/api/content/ResourceSideApi'
import { sortItemsByOrder } from '../utils/curriculumHelpers.jsx'

export const useCurriculumData = () => {
  const [sections, setSections] = useState([])
  const [availableResources, setAvailableResources] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  // Get course from localStorage
  let course = null
  const saved = localStorage.getItem('lastCourse')
  if (saved) course = JSON.parse(saved)

  // Fetch sections data
  const fetchSections = useCallback(async () => {
    if (!course?.id) return // PERBAIKAN: Early return jika tidak ada course ID
    
    setLoading(true)
    setError(null)
    try {
      // PERBAIKAN: Hanya bersihkan temporary data, jangan hapus data konten individual
      localStorage.removeItem('temp_sub_chapters')
      
      // PERBAIKAN: Selalu fetch dari API untuk data terbaru, jangan gunakan localStorage untuk data curriculum
      // localStorage hanya untuk data konten individual, bukan struktur curriculum
      const response = await getChaptersByCourseId(course.id)
      const chapters = response.data || []
      
      // DEBUG: Log data dari backend
      console.log('📥 DATA DARI BACKEND:', chapters)
      if (chapters.length > 0 && chapters[0].sub_chapters) {
        console.log('📥 SUB CHAPTERS DARI BACKEND:', chapters[0].sub_chapters)
        // DEBUG: Log field is_preview dan content_type dari backend
        chapters[0].sub_chapters.forEach((subChapter, index) => {
          console.log(`📥 SUB CHAPTER ${index} PREVIEW STATUS:`, {
            id: subChapter.id,
            title: subChapter.title,
            is_preview: subChapter.is_preview,
            is_paid: subChapter.is_paid,
            preview: subChapter.preview,
            content_type: subChapter.content_type,
            content_link: subChapter.content_link,
            content_file: subChapter.content_file
          })
        })
      }

      const sectionsWithItems = chapters.map((chapter) => {
        // Sort sub-chapters berdasarkan order yang sudah diperbaiki
        const sortedSubChapters = sortItemsByOrder(chapter.sub_chapters || [])
        
        // PERBAIKAN: Hapus duplikat berdasarkan ID (prioritas utama)
        const uniqueSubChapters = sortedSubChapters.filter((subChapter, index, self) => 
          index === self.findIndex(s => s.id === subChapter.id)
        )
        
        return {
          id: chapter.id,
          title: chapter.title,
          items: uniqueSubChapters.map((subChapter) => {
            
            // PERBAIKAN: Selalu cek local storage untuk data konten yang mungkin hilang dari backend
            const localData = localStorage.getItem(`curriculum_content_${subChapter.id}`)
            const audioData = localStorage.getItem(`curriculum_audio_${subChapter.id}`)
            const previewData = localStorage.getItem(`curriculum_preview_${subChapter.id}`)
            const descriptionData = localStorage.getItem(`curriculum_description_${subChapter.id}`)
            
            if (localData) {
              try {
                const parsedData = JSON.parse(localData)
                
                // PERBAIKAN: Selalu restore content_type dari local storage (prioritas local storage)
                if (parsedData.contentType) {
                  subChapter.content_type = parsedData.contentType
                }
                
                // PERBAIKAN: Selalu restore data konten dari local storage (prioritas local storage)
                // Tapi pastikan content_link sudah dalam format embed untuk video
                if (parsedData.content_link) {
                  let contentLink = parsedData.content_link
                  
                  // PERBAIKAN: Pastikan YouTube link sudah dalam format embed
                  if (subChapter.content_type === 'video' && contentLink.includes('youtube.com/watch')) {
                    const match = contentLink.match(/(?:youtube\.com\/(?:.*v=|v\/|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/)
                    if (match && match[1]) {
                      contentLink = `https://www.youtube.com/embed/${match[1]}`
                    }
                  }
                  
                  subChapter.content_link = contentLink
                }
                
                if (parsedData.content_file) {
                  subChapter.content_file = parsedData.content_file
                }
                
                if (parsedData.content_text) {
                  subChapter.content_text = parsedData.content_text
                }
                
              } catch {
                // Error parsing local storage data
              }
            }
            
            // PERBAIKAN: Cek juga data deskripsi khusus
            if (descriptionData) {
              try {
                const parsedDescriptionData = JSON.parse(descriptionData)
                
                // Restore deskripsi dari data deskripsi khusus
                if (parsedDescriptionData.description) {
                  subChapter.description = parsedDescriptionData.description
                }
                
              } catch {
                // Error parsing description data
              }
            }
            
            // PERBAIKAN: Cek juga data audio khusus
            if (audioData) {
              try {
                const parsedAudioData = JSON.parse(audioData)
                
                // Restore content_type dan content_file dari data audio khusus
                if (parsedAudioData.content_type) {
                  subChapter.content_type = parsedAudioData.content_type
                }
                
                if (parsedAudioData.content_file) {
                  subChapter.content_file = parsedAudioData.content_file
                }
                
              } catch {
                // Error parsing audio data
              }
            }
            
            // PERBAIKAN: Cek juga data preview khusus
            if (previewData) {
              try {
                const parsedPreviewData = JSON.parse(previewData)
                
                // Restore is_preview dari data preview khusus
                if (parsedPreviewData.is_preview !== undefined) {
                  subChapter.is_preview = parsedPreviewData.is_preview
                }
                
              } catch {
                // Error parsing preview data
              }
            }

            // PERBAIKAN: Normalisasi data boolean untuk konsistensi
            const previewNormalized = subChapter.is_preview === true || subChapter.is_preview === 1 || subChapter.is_preview === '1'
            const paidNormalized = subChapter.is_paid === true || subChapter.is_paid === 1 || subChapter.is_paid === '1'

            // PERBAIKAN: Pastikan contentType sudah benar
            let contentType = subChapter.content_type
            
            console.log(`🔍 PROCESSING SUB CHAPTER ${subChapter.title}:`, {
              original_content_type: subChapter.content_type,
              content_link: subChapter.content_link,
              content_file: subChapter.content_file,
              has_content_link: !!(subChapter.content_link && subChapter.content_link.trim()),
              has_content_file: !!(subChapter.content_file && subChapter.content_file.trim())
            })
            
            // PERBAIKAN: Cek apakah ada konten yang sebenarnya
            const hasActualContent = !!(subChapter.content_link && subChapter.content_link.trim()) || 
                                   !!(subChapter.content_file && subChapter.content_file.trim())
            
            // PERBAIKAN: Jika backend mengirim content_type tapi tidak ada konten, abaikan content_type dari backend
            if (!hasActualContent) {
              // Tidak ada konten, set ke null agar menampilkan "+ Konten"
              contentType = null
              console.log(`✅ NO ACTUAL CONTENT: Set to null (no content) - should show +Konten`)
            } else if (!subChapter.content_type || subChapter.content_type === 'null' || subChapter.content_type === null) {
              // Ada konten tapi tidak ada content_type, auto-detect
              if (subChapter.content_link) {
                contentType = 'video'
                console.log(`✅ AUTO-DETECT: Set to video (has content_link)`)
              } else if (subChapter.content_file) {
                // Deteksi berdasarkan ekstensi file
                const fileName = subChapter.content_file.toLowerCase()
                if (fileName.includes('.pdf') || fileName.includes('.ppt')) {
                  contentType = 'slide'
                  console.log(`✅ AUTO-DETECT: Set to slide (PDF/PPT file)`)
                } else if (fileName.includes('.mp3') || fileName.includes('.wav') || fileName.includes('.audio')) {
                  contentType = 'audio'
                  console.log(`✅ AUTO-DETECT: Set to audio (audio file)`)
                } else {
                  contentType = 'slide' // default untuk file
                  console.log(`✅ AUTO-DETECT: Set to slide (default for file)`)
                }
              } else {
                contentType = null
                console.log(`✅ AUTO-DETECT: Set to null (no content) - should show +Konten`)
              }
            } else {
              // Ada konten dan ada content_type dari backend, gunakan content_type dari backend
              contentType = subChapter.content_type
              console.log(`✅ USING ORIGINAL: ${subChapter.content_type} (has actual content)`)
            }
            
            console.log(`🎯 FINAL CONTENT TYPE: ${contentType}`)

            const processedItem = {
              id: subChapter.id,
              title: subChapter.title || 'Untitled',
              order: subChapter.order || 0,
              contentType: contentType,
              content_link: subChapter.content_link || null,
              content_file: subChapter.content_file || null,
              content_text: subChapter.content_text || null,
              description: subChapter.description || null,
              resources: subChapter.resources || [],
              is_preview: previewNormalized,
              is_paid: paidNormalized,
              // PERBAIKAN: Tambahkan isPreview untuk kompatibilitas dengan komponen UI
              isPreview: previewNormalized,
              canEdit: true,
              isExpanded: false,
              showPreview: previewNormalized,
              isPaid: paidNormalized,
              isFree: !paidNormalized,
              canPreview: previewNormalized,
              locked:
                subChapter.is_paid !== undefined &&
                subChapter.is_paid !== null
                  ? !paidNormalized
                  : false,
            }

            return processedItem
          }),
          expanded: false,
          editing: false,
        }
      })

      // Verifikasi urutan semua sections
      sectionsWithItems.forEach(() => {
        // Order verification logic removed
      })
      
      // PERBAIKAN: Hapus semua temporary data karena sudah tidak diperlukan
      // Temporary data hanya untuk UI state, bukan untuk persist data
      localStorage.removeItem('temp_sub_chapters')
      
      // PERBAIKAN: Bersihkan localStorage keys yang tidak diperlukan
      // Hapus data temporary yang sudah tidak valid
      const allItemIds = sectionsWithItems.flatMap(section => 
        section.items.map(item => item.id)
      ).filter(id => id && !id.toString().startsWith('temp-'))
      
      // Bersihkan localStorage keys yang tidak ada di data utama
      Object.keys(localStorage).forEach(key => {
        if (key.startsWith('curriculum_content_') || 
            key.startsWith('curriculum_audio_') || 
            key.startsWith('curriculum_preview_') || 
            key.startsWith('curriculum_description_') ||
            key.startsWith('curriculum_title_')) {
          const itemId = key.split('_').pop()
          if (itemId && !allItemIds.includes(itemId) && !itemId.startsWith('temp-')) {
            localStorage.removeItem(key)
          }
        }
      })
      
      // PERBAIKAN: Log untuk debugging
      console.log('Curriculum Data Loaded:', {
        sectionsCount: sectionsWithItems.length,
        totalItems: sectionsWithItems.reduce((acc, section) => acc + section.items.length, 0),
        localStorageKeys: Object.keys(localStorage).filter(key => key.startsWith('curriculum_'))
      })
      
      // PERBAIKAN: Langsung set sections tanpa temporary data
      setSections(sectionsWithItems)
    } catch (err) {
      setError(err.message)
      setSections([])
    } finally {
      setLoading(false)
    }
  }, [course?.id])

  // Fetch available resources
  const fetchAvailableResources = useCallback(async () => {
    try {
      const resources = await getAllResources()

      if (resources && Array.isArray(resources) && resources.length > 0) {
        setAvailableResources(resources)
      } else {
        setAvailableResources([])
      }
    } catch {
      setAvailableResources([])
    }
  }, [])

  return {
    sections,
    setSections,
    availableResources,
    setAvailableResources,
    loading,
    setLoading,
    error,
    setError,
    fetchSections,
    fetchAvailableResources,
    course,
  }
}