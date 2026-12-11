import React, { useState, useEffect } from 'react'
import { FaVideo, FaFileAlt, FaFilePdf, FaImages, FaFileAudio, FaTimes, FaChalkboardTeacher, FaQuestionCircle, FaTasks, FaCheckCircle, FaClock, FaLightbulb, FaRandom, FaFileUpload, FaBalanceScale, FaCommentDots, FaCalendarAlt } from 'react-icons/fa'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'

const SUBCHAPTER_TYPES = [
  { id: 'lecture', label: 'Materi', icon: FaChalkboardTeacher, description: 'Video, artikel, slide presentasi, atau audio', available: true },
  { id: 'quiz', label: 'Kuis', icon: FaQuestionCircle, description: 'Pilihan ganda, banyak jawaban, benar/salah', available: true },
  { id: 'tugas', label: 'Tugas', icon: FaTasks, description: 'Berkas, tautan, atau teks yang dinilai mentor', available: true }
]

const CONTENT_TYPES = [
    { id: 'video', label: 'Video', icon: FaVideo, description: 'Tautan YouTube' },
  { id: 'text', label: 'Artikel', icon: FaFileAlt, description: 'Teks dengan format (judul, daftar, tautan)' },
  { id: 'slide', label: 'PDF Slide', icon: FaFilePdf, description: 'Unggah file presentasi PDF (maks. 5MB)' },
  { id: 'google_slide', label: 'Google Slide', icon: FaImages, description: 'Tautan presentasi Google Slides' },
  { id: 'audio', label: 'Audio', icon: FaFileAudio, description: 'Unggah file audio (MP3, maks. 50MB)' }
]

// React Quill configuration
const quillModules = {
  toolbar: [
    [{ 'header': [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ 'list': 'ordered'}, { 'list': 'bullet' }],
    [{ 'indent': '-1'}, { 'indent': '+1' }],
    ['link'],
    ['clean']
  ],
}

const quillFormats = [
  'header', 'bold', 'italic', 'underline', 'strike',
  'list', 'bullet', 'indent', 'link'
]

/**
 * @param {{ isOpen: boolean, onClose: () => void, onSubmit: Function, onStartQuiz?: Function, onStartAssignment?: Function, initialData?: any, chapterId?: any, showError?: Function }} props
 */
const SubchapterForm = ({
  isOpen,
  onClose,
  onSubmit,
  onStartQuiz,
  onStartAssignment,
  initialData = null,
  chapterId,
  showError
}) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subchapter_type: 'lecture',
    content_type: '',
    content_link: '',
    content_text: '',
    content_file: null
  })
  const [errors, setErrors] = useState({})
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      if (initialData) {
        setFormData({
          title: initialData.title || '',
          description: initialData.description || '',
          subchapter_type: initialData.subchapter_type || 'lecture',
          content_type: initialData.content_type || '',
          content_link: initialData.content_link || '',
          content_text: initialData.content_text || '',
          content_file: initialData.content_file || null
        })
      } else {
        setFormData({
          title: '',
          description: '',
          subchapter_type: 'lecture',
          content_type: '',
          content_link: '',
          content_text: '',
          content_file: null
        })
      }
      setErrors({})
    }
  }, [isOpen, initialData])

  const validateForm = () => {
    const newErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Judul materi wajib diisi'
    }

    if (!formData.subchapter_type) {
      newErrors.subchapter_type = 'Pilih jenis materi'
    }

    if (formData.subchapter_type === 'quiz' || formData.subchapter_type === 'tugas') {
      setErrors(newErrors)
      return Object.keys(newErrors).length === 0
    }

    if (!formData.content_type) {
      newErrors.content_type = 'Pilih tipe konten'
    }

    if (formData.content_type === 'video' && !formData.content_link.trim()) {
      newErrors.content_link = 'URL video wajib diisi'
    }

    if (formData.content_type === 'text' && !formData.content_text.trim()) {
      newErrors.content_text = 'Isi artikel wajib diisi'
    }

    if (formData.content_type === 'slide' && !formData.content_file) {
      newErrors.content_file = 'File PDF wajib diunggah'
    }

    if (formData.content_type === 'google_slide' && !formData.content_link.trim()) {
      newErrors.content_link = 'URL Google Slide wajib diisi'
    }

    if (formData.content_type === 'audio' && !formData.content_file) {
      newErrors.content_file = 'File audio wajib diunggah'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!validateForm()) {
      return
    }

    if (formData.subchapter_type === 'quiz') {
      // Kuis disusun di penyusun kuis; materi baru dibuat saat kuis disimpan
      onStartQuiz?.({ title: formData.title.trim(), description: formData.description, chapterId })
      return
    }
    if (formData.subchapter_type === 'tugas') {
      onStartAssignment?.({ title: formData.title.trim(), description: formData.description, chapterId })
      return
    }

    setIsSubmitting(true)
    try {
      const submitData = {
        ...formData,
        chapter_id: chapterId
      }
      
      await onSubmit(submitData)
      onClose()
    } catch (error) {
      console.error('Error submitting subchapter:', error)
      alert(`Gagal menyimpan materi: ${error.message || 'Terjadi kesalahan'}`)
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleContentTypeChange = (contentType) => {
    setFormData(prev => ({
      ...prev,
      content_type: contentType,
      content_link: '',
      content_text: '',
      content_file: null
    }))
    setErrors(prev => ({
      ...prev,
      content_link: '',
      content_text: '',
      content_file: ''
    }))
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file based on content type
      if (formData.content_type === 'slide') {
        // Check PDF file type
        if (file.type !== 'application/pdf') {
          setErrors(prev => ({
            ...prev,
            content_file: 'Hanya file PDF yang diperbolehkan untuk slide.'
          }))
          return
        }
        
        // Check PDF file size (max 5MB - lebih konservatif)
        const maxSize = 5 * 1024 * 1024 // 5MB
        if (file.size > maxSize) {
          setErrors(prev => ({
            ...prev,
            content_file: 'File terlalu besar. Maksimal 5MB untuk PDF.'
          }))
          return
        }
        
        // Check for very small files
        if (file.size < 1024) { // Less than 1KB
          setErrors(prev => ({
            ...prev,
            content_file: 'File terlalu kecil. Pastikan file PDF valid.'
          }))
          return
        }
        
      } else if (formData.content_type === 'audio') {
        // Check Audio file type
        const allowedTypes = ['audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg', 'audio/m4a', 'audio/aac']
        if (!allowedTypes.includes(file.type)) {
          setErrors(prev => ({
            ...prev,
            content_file: 'Hanya file MP3, WAV, OGG, M4A, AAC yang diperbolehkan untuk audio.'
          }))
          return
        }
        
        // Check Audio file size (max 50MB)
        const maxSize = 50 * 1024 * 1024 // 50MB
        if (file.size > maxSize) {
          setErrors(prev => ({
            ...prev,
            content_file: 'File terlalu besar. Maksimal 50MB untuk Audio.'
          }))
          return
        }
        
      }
      
      setFormData(prev => ({
        ...prev,
        content_file: file
      }))
      setErrors(prev => ({
        ...prev,
        content_file: ''
      }))
    }
  }

  const handleSubchapterTypeChange = (typeId) => {
    const subchapterType = SUBCHAPTER_TYPES.find(type => type.id === typeId)
    
    if (!subchapterType.available) {
      // Show coming soon notification
      showError?.('Fitur ini akan segera hadir.')
      return
    }
    
    setFormData(prev => ({
      ...prev,
      subchapter_type: typeId
    }))
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/20 backdrop-blur-sm flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-base font-semibold text-gray-900">
              {initialData ? 'Ubah Materi' : 'Tambah Materi Baru'}
            </h2>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <FaTimes className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Judul Materi *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#587B18] ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                placeholder="mis. Mengenal Tantangan Petani Lokal"
              />
              {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title}</p>}
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Deskripsi
              </label>
              <div className="border border-gray-300 rounded focus-within:ring-2 focus-within:ring-[#587B18]">
                <ReactQuill
                  value={formData.description}
                  onChange={(value) => setFormData(prev => ({ ...prev, description: value }))}
                  modules={quillModules}
                  formats={quillFormats}
                  placeholder="Jelaskan singkat apa yang dipelajari di materi ini..."
                  style={{ 
                    minHeight: '120px',
                    backgroundColor: 'white'
                  }}
                  className="quill-editor"
                />
              </div>
            </div>

            {/* Subchapter Type Selection */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Jenis Materi *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {SUBCHAPTER_TYPES.map((type) => {
                  const Icon = type.icon
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleSubchapterTypeChange(type.id)}
                      className={`p-4 border-2 rounded-lg text-left transition-all duration-200 ${
                        formData.subchapter_type === type.id
                          ? 'border-[#587B18] bg-[#F0F7E0] text-[#1A4602]'
                          : type.available
                          ? 'border-gray-200 hover:border-[#587B18]/50 hover:bg-[#F0F7E0]'
                          : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed opacity-60'
                      }`}
                      disabled={!type.available}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className={`w-6 h-6 ${type.available ? 'text-[#587B18]' : 'text-gray-400'}`} />
                        <div>
                          <div className="font-medium">{type.label}</div>
                          <div className="text-sm text-gray-500">{type.description}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
            </div>

            {formData.subchapter_type === 'quiz' && (
              <div className="rounded-lg border border-[#D6DFBD] bg-[#F4F7EA] p-4">
                <p className="text-sm font-semibold text-[#1A4602]">Langkah berikutnya: susun soal</p>
                <p className="mt-1 text-sm text-[#4A5A4A]">
                  Setelah klik <b>Lanjut susun soal</b>, Anda bisa menambah soal, menandai jawaban benar, dan mengatur aturan kuis.
                </p>
                <ul className="mt-3 grid gap-2 text-xs text-[#1A1F1A] sm:grid-cols-2">
                  <li className="flex items-center gap-2"><FaCheckCircle className="h-3.5 w-3.5 text-[#587B18]" /> 3 jenis soal & poin per soal</li>
                  <li className="flex items-center gap-2"><FaClock className="h-3.5 w-3.5 text-[#587B18]" /> Batas waktu & jumlah kesempatan</li>
                  <li className="flex items-center gap-2"><FaLightbulb className="h-3.5 w-3.5 text-[#587B18]" /> Pembahasan setelah dikumpulkan</li>
                  <li className="flex items-center gap-2"><FaRandom className="h-3.5 w-3.5 text-[#587B18]" /> Acak urutan soal</li>
                </ul>
                <p className="mt-3 text-xs text-[#4A5A4A]">Nilai dihitung otomatis. Peserta yang lulus kuis otomatis menyelesaikan materi ini.</p>
              </div>
            )}

            {formData.subchapter_type === 'tugas' && (
              <div className="rounded-lg border border-[#D6DFBD] bg-[#F4F7EA] p-4">
                <p className="text-sm font-semibold text-[#1A4602]">Langkah berikutnya: atur tugas</p>
                <p className="mt-1 text-sm text-[#4A5A4A]">
                  Setelah klik <b>Lanjut atur tugas</b>, tulis instruksi dan tentukan cara pengumpulan, tenggat, serta nilai lulus.
                </p>
                <ul className="mt-3 grid gap-2 text-xs text-[#1A1F1A] sm:grid-cols-2">
                  <li className="flex items-center gap-2"><FaFileUpload className="h-3.5 w-3.5 text-[#587B18]" /> Berkas, tautan, atau jawaban teks</li>
                  <li className="flex items-center gap-2"><FaCalendarAlt className="h-3.5 w-3.5 text-[#587B18]" /> Tenggat & penanda terlambat</li>
                  <li className="flex items-center gap-2"><FaBalanceScale className="h-3.5 w-3.5 text-[#587B18]" /> Rubrik penilaian per kriteria</li>
                  <li className="flex items-center gap-2"><FaCommentDots className="h-3.5 w-3.5 text-[#587B18]" /> Nilai, catatan & permintaan revisi</li>
                </ul>
                <p className="mt-3 text-xs text-[#4A5A4A]">Peserta yang dinilai lulus otomatis menyelesaikan materi ini.</p>
              </div>
            )}

            {/* Content Type Selection */}
            {formData.subchapter_type !== 'quiz' && formData.subchapter_type !== 'tugas' && (
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Tipe Konten *
              </label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {CONTENT_TYPES.map((type) => {
                  const Icon = type.icon
                  return (
                    <button
                      key={type.id}
                      type="button"
                      onClick={() => handleContentTypeChange(type.id)}
                      className={`p-4 border rounded-lg text-left transition-colors ${
                        formData.content_type === type.id
                          ? 'border-[#587B18] bg-[#F0F7E0]'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Icon className="w-6 h-6 text-gray-600" />
                        <div>
                          <div className="font-medium text-gray-900">{type.label}</div>
                          <div className="text-sm text-gray-500">{type.description}</div>
                        </div>
                      </div>
                    </button>
                  )
                })}
              </div>
              {errors.content_type && <p className="text-red-500 text-sm mt-1">{errors.content_type}</p>}
            </div>
            )}

            {/* Content Input Based on Type */}
            {formData.content_type === 'video' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL Video YouTube *
                </label>
                <input
                  type="url"
                  value={formData.content_link}
                  onChange={(e) => setFormData(prev => ({ ...prev, content_link: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#587B18] ${
                    errors.content_link ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="https://www.youtube.com/watch?v=..."
                />
                {errors.content_link && <p className="text-red-500 text-sm mt-1">{errors.content_link}</p>}
              </div>
            )}

            {formData.content_type === 'text' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Isi Artikel *
                </label>
                <div className={`border rounded focus-within:ring-2 focus-within:ring-[#587B18] ${
                  errors.content_text ? 'border-red-500' : 'border-gray-300'
                }`}>
                  <ReactQuill
                    value={formData.content_text}
                    onChange={(value) => setFormData(prev => ({ ...prev, content_text: value }))}
                    modules={quillModules}
                    formats={quillFormats}
                    placeholder="Tulis isi artikel di sini..."
                    style={{ 
                      minHeight: '200px',
                      backgroundColor: 'white'
                    }}
                    className="quill-editor"
                  />
                </div>
                {errors.content_text && <p className="text-red-500 text-sm mt-1">{errors.content_text}</p>}
              </div>
            )}

            {formData.content_type === 'slide' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  File PDF *
                </label>
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#587B18] ${
                    errors.content_file ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.content_file && <p className="text-red-500 text-sm mt-1">{errors.content_file}</p>}
              </div>
            )}

            {formData.content_type === 'google_slide' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL Google Slide *
                </label>
                <input
                  type="url"
                  value={formData.content_link}
                  onChange={(e) => setFormData(prev => ({ ...prev, content_link: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#587B18] ${
                    errors.content_link ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="https://docs.google.com/presentation/d/..."
                />
                {errors.content_link && <p className="text-red-500 text-sm mt-1">{errors.content_link}</p>}
              </div>
            )}

            {formData.content_type === 'audio' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  File Audio *
                </label>
                <input
                  type="file"
                  accept=".mp3,.wav,.ogg,.m4a"
                  onChange={handleFileChange}
                  className={`w-full px-3 py-2 border rounded focus:outline-none focus:ring-2 focus:ring-[#587B18] ${
                    errors.content_file ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.content_file && <p className="text-red-500 text-sm mt-1">{errors.content_file}</p>}
              </div>
            )}


            {/* Submit Buttons */}
            <div className="flex justify-end space-x-3 pt-4 border-t">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-[#587B18] text-white rounded hover:bg-[#1A4602] disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Menyimpan...
                  </>
                ) : (
                  initialData ? 'Simpan Perubahan' : formData.subchapter_type === 'quiz' ? 'Lanjut susun soal' : formData.subchapter_type === 'tugas' ? 'Lanjut atur tugas' : 'Simpan Materi'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default SubchapterForm
