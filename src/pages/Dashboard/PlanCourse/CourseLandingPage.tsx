import React, { useEffect, useRef, useState } from 'react'
import { Save, Upload } from 'lucide-react'
import ReactQuill from 'react-quill'
import 'react-quill/dist/quill.snow.css'
import { useLocation } from 'react-router-dom'
import { toast } from 'react-toastify'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import { getAllCategories, getSubcategoriesByCategory } from '../../../utils/api/content'
import { useLanguages } from '../../../hooks/queries/masterData'
import { getCourseById, updateCourse } from '../../../utils/api/courses'
import { THUMBNAIL_ACCEPT, formatFileSize, prepareThumbnail } from '../../../utils/prepareThumbnail'
import { looksLikeStructuredText, normalizeRichText, plainTextToHtml } from '../../../utils/richText'

interface CourseData {
  id: string | number
  title?: string
  description?: string
  language?: string
  level?: string
  category?: string | { id?: string | number; name?: string }
  category_id?: string | number
  sub_category?: string | { id?: string | number; name?: string }
  sub_category_id?: string | number
  topic?: string
  thumbnail?: string
}

const extractLabel = (
  val?: string | { id?: string | number; name?: string } | null,
  fallbackId?: string | number,
) => {
  if (!val) return fallbackId ? String(fallbackId) : ''
  if (typeof val === 'string') return val
  return val.name || (val.id ? String(val.id) : '')
}

interface OptionItem {
  id: string | number
  name: string
}

const LEVELS = [
  { value: 'beginner', label: 'Pemula' },
  { value: 'intermediate', label: 'Menengah' },
  { value: 'advanced', label: 'Lanjutan' },
]

const QUILL_MODULES = {
  toolbar: [
    [{ header: [1, 2, 3, false] }],
    ['bold', 'italic', 'underline', 'strike'],
    [{ list: 'ordered' }, { list: 'bullet' }],
    ['link'],
    ['clean'],
  ],
}

const resolveThumbUrl = (url?: string | null) => {
  if (!url || typeof url !== 'string' || !url.trim() || url === 'null' || url === 'undefined') {
    return null
  }
  if (url.startsWith('http') || url.startsWith('data:') || url.startsWith('blob:')) return url
  return `${BASE_URL}/storage/${url}`
}

const normalizeLevel = (lvl?: string) => {
  const s = (lvl || '').toLowerCase()
  if (s.includes('pemula') || s === 'beginner') return 'beginner'
  if (s.includes('menengah') || s === 'intermediate') return 'intermediate'
  if (s.includes('lanjut') || s === 'advanced') return 'advanced'
  return 'beginner'
}

const CourseLandingPage: React.FC = () => {
  const location = useLocation()
  const course: CourseData | null = (() => {
    const fromState = (location.state as { course?: CourseData } | null)?.course
    if (fromState?.id) {
      localStorage.setItem('lastCourse', JSON.stringify(fromState))
      return fromState
    }
    try {
      const saved = localStorage.getItem('lastCourse')
      return saved ? JSON.parse(saved) : null
    } catch {
      return null
    }
  })()

  const [title, setTitle] = useState<string>(course?.title || '')
  const [description, setDescription] = useState<string>(normalizeRichText(course?.description))
  const quillRef = useRef<ReactQuill | null>(null)

  // Tempelan teks biasa/Markdown (baris baru, **tebal**, list "1." / "-") dikonversi ke HTML
  // agar tidak dilebur Quill menjadi satu paragraf dengan tanda ** yang tampil apa adanya.
  useEffect(() => {
    const editor = quillRef.current?.getEditor()
    if (!editor) return
    const root = editor.root
    const onPaste = (e: ClipboardEvent) => {
      const data = e.clipboardData
      if (!data) return
      const html = data.getData('text/html')
      const text = data.getData('text/plain')
      if (!text || (html && !/\*\*[^*]+\*\*/.test(html)) || !looksLikeStructuredText(text)) return
      e.preventDefault()
      e.stopPropagation()
      const range = editor.getSelection(true)
      const index = range ? range.index : editor.getLength()
      if (range && range.length) editor.deleteText(range.index, range.length, 'user')
      editor.clipboard.dangerouslyPasteHTML(index, plainTextToHtml(text), 'user')
    }
    root.addEventListener('paste', onPaste, true)
    return () => root.removeEventListener('paste', onPaste, true)
  }, [])
  const [language, setLanguage] = useState<string>(course?.language || 'Indonesia')
  const [level, setLevel] = useState<string>(normalizeLevel(course?.level))
  const [category, setCategory] = useState<string>(
    extractLabel(course?.category, course?.category_id),
  )
  const [subcategory, setSubcategory] = useState<string>(
    extractLabel(course?.sub_category, course?.sub_category_id),
  )
  const [topic, setTopic] = useState<string>(course?.topic || '')
  const [thumbnail, setThumbnail] = useState<File | null>(null)
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
    resolveThumbUrl(course?.thumbnail),
  )
  // Thumbnail yang sudah tersimpan di server; dipakai untuk kembali bila unggahan gagal.
  const [savedThumbnailUrl, setSavedThumbnailUrl] = useState<string | null>(
    resolveThumbUrl(course?.thumbnail),
  )
  const [thumbnailInfo, setThumbnailInfo] = useState<string>('')
  const [processingThumb, setProcessingThumb] = useState(false)
  const [thumbLoadError, setThumbLoadError] = useState(false)

  const [categories, setCategories] = useState<OptionItem[]>([])
  const [subcategories, setSubcategories] = useState<OptionItem[]>([])
  // Bahasa dari cache bersama (sama dengan halaman Bahasa)
  const languages: OptionItem[] = useLanguages().data ?? []
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    getAllCategories()
      .then((res) => setCategories(Array.isArray(res) ? res : []))
      .catch(() => {})
  }, [])

  // Always hydrate latest course fields from backend so edit form is never empty/stale
  useEffect(() => {
    if (!course?.id) return
    let active = true
    getCourseById(course.id)
      .then((res) => {
        if (!active || !res) return
        const fresh: CourseData =
          typeof res === 'object' && 'data' in res && res.data ? res.data : res
        if (!fresh?.id) return
        setTitle(fresh.title || '')
        setDescription(normalizeRichText(fresh.description))
        setLanguage(fresh.language || 'Indonesia')
        setLevel(normalizeLevel(fresh.level))
        setCategory(extractLabel(fresh.category, fresh.category_id))
        setSubcategory(extractLabel(fresh.sub_category, fresh.sub_category_id))
        setTopic(fresh.topic || '')
        setThumbnailPreview(resolveThumbUrl(fresh.thumbnail))
        setSavedThumbnailUrl(resolveThumbUrl(fresh.thumbnail))
        localStorage.setItem('lastCourse', JSON.stringify({ ...course, ...fresh }))
      })
      .catch(() => {})
    return () => {
      active = false
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [course?.id])

  useEffect(() => {
    if (!category || categories.length === 0) {
      setSubcategories([])
      return
    }
    const found = categories.find((c) => c.name === category || String(c.id) === String(category))
    if (!found) return
    getSubcategoriesByCategory(found.id)
      .then((res) => setSubcategories(Array.isArray(res) ? res : []))
      .catch(() => setSubcategories([]))
  }, [category, categories])

  const resetThumbnail = () => {
    setThumbnail(null)
    setThumbnailInfo('')
    setThumbLoadError(false)
    setThumbnailPreview(savedThumbnailUrl)
  }

  const handleThumbChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target
    const file = input.files?.[0]
    // Kosongkan agar memilih file yang sama lagi tetap memicu onChange.
    input.value = ''
    if (!file) return
    setProcessingThumb(true)
    try {
      const prepared = await prepareThumbnail(file)
      setThumbnail(prepared.file)
      setThumbLoadError(false)
      setThumbnailPreview(URL.createObjectURL(prepared.file))
      setThumbnailInfo(
        prepared.converted
          ? `Dikompres otomatis dari ${formatFileSize(prepared.originalSize)} menjadi ${formatFileSize(prepared.file.size)}. Klik "Simpan Perubahan" untuk mengunggah.`
          : `${formatFileSize(prepared.file.size)} · belum disimpan. Klik "Simpan Perubahan" untuk mengunggah.`,
      )
    } catch (err: unknown) {
      resetThumbnail()
      toast.error(err instanceof Error ? err.message : 'Gambar tidak bisa dipakai.')
    } finally {
      setProcessingThumb(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!course?.id) {
      toast.error('Kursus tidak ditemukan.')
      return
    }
    if (!title.trim() || !description.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()) {
      toast.error('Judul dan deskripsi kursus wajib diisi.')
      return
    }

    setSubmitting(true)
    try {
      const formData = new FormData()
      formData.append('_method', 'PUT')
      formData.append('title', title.trim().replace(/\s+/g, ' '))
      formData.append('description', description.trim())
      formData.append('language', language.trim() || 'Indonesia')
      formData.append('level', normalizeLevel(level))
      formData.append('category', category.trim())
      formData.append('sub_category', subcategory ? subcategory.trim() : '')
      formData.append('topic', topic ? topic.trim().replace(/\s+/g, ' ') : '')
      if (thumbnail) {
        formData.append('thumbnail', thumbnail)
      }

      const res = await updateCourse(course.id, formData, categories, subcategories)
      const updated = res?.data || res

      // Nama file thumbnail di server selalu sama per kursus, jadi tambahkan penanda versi
      // agar browser/CDN tidak menampilkan gambar lama dari cache.
      const serverThumb = resolveThumbUrl(updated?.thumbnail)
      const freshThumb =
        serverThumb && thumbnail
          ? `${serverThumb}${serverThumb.includes('?') ? '&' : '?'}v=${Date.now()}`
          : serverThumb
      if (freshThumb) {
        setSavedThumbnailUrl(freshThumb)
        setThumbnailPreview(freshThumb)
        setThumbLoadError(false)
      }
      setThumbnail(null)
      setThumbnailInfo('')

      const savedSnapshot = {
        title: updated?.title || title.trim(),
        description: updated?.description || description.trim(),
        language: updated?.language || language.trim(),
        level: updated?.level || normalizeLevel(level),
        category: updated?.category || category.trim(),
        subcategory: updated?.sub_category || subcategory.trim(),
        topic: updated?.topic || topic.trim(),
        thumbnailPreview: freshThumb || savedThumbnailUrl,
      }

      localStorage.setItem(`landingPageForm_${course.id}_saved`, JSON.stringify(savedSnapshot))
      localStorage.setItem(
        'lastCourse',
        JSON.stringify({ ...course, ...savedSnapshot, sub_category: savedSnapshot.subcategory }),
      )

      window.dispatchEvent(new CustomEvent('courseLandingUpdated', { detail: savedSnapshot }))
      window.dispatchEvent(new CustomEvent('courseDescriptionUpdated', { detail: savedSnapshot }))
      window.dispatchEvent(new CustomEvent('courseThumbnailUpdated', { detail: savedSnapshot }))
      window.dispatchEvent(new CustomEvent('landingPageDataSaved', { detail: { courseId: course.id } }))

      toast.success('Detail kursus berhasil disimpan!')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      if (thumbnail && /thumbnail/i.test(message)) {
        toast.error('Thumbnail gagal diunggah. Gunakan JPG/PNG maksimal 2MB lalu simpan lagi.')
        resetThumbnail()
      } else {
        toast.error(message || 'Gagal menyimpan detail kursus')
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <PlanCourseLayout title="Kursus">
      <form onSubmit={handleSubmit} className="w-full space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
              Informasi & Landing Page Kursus
            </h2>
            <p className="text-sm text-[#4A5A4A] mt-1">
              Lengkapi judul, deskripsi, kategori, dan gambar sampul kursus Anda.
            </p>
          </div>
          <Button type="submit" size="sm" disabled={submitting} className="gap-1.5 self-start sm:self-auto">
            <Save className="w-4 h-4" />
            <span>{submitting ? 'Menyimpan...' : 'Simpan Perubahan'}</span>
          </Button>
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">Informasi Utama</CardTitle>
          </CardHeader>
          <CardContent className="pt-5 space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                Judul Kursus <span className="text-red-500">*</span>
              </label>
              <Input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Contoh: Dasar Pertanian Presisi dengan IoT"
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                Deskripsi Kursus <span className="text-red-500">*</span>
              </label>
              <div className="rounded-lg border border-[#DDEADD] overflow-hidden bg-white">
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={description}
                  onChange={setDescription}
                  modules={QUILL_MODULES}
                />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">Klasifikasi & Pengaturan</CardTitle>
          </CardHeader>
          <CardContent className="pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">Bahasa</label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="Indonesia">Indonesia</option>
                {languages
                  .filter((l) => l.name !== 'Indonesia')
                  .map((l) => (
                    <option key={l.id} value={l.name}>
                      {l.name}
                    </option>
                  ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">Level</label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                {LEVELS.map((lv) => (
                  <option key={lv.value} value={lv.value}>
                    {lv.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">Kategori</label>
              <select
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value)
                  setSubcategory('')
                }}
                className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="">Pilih kategori...</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">Sub Kategori</label>
              <select
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                disabled={subcategories.length === 0}
                className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] disabled:bg-[#F7FAF7] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
              >
                <option value="">Pilih sub kategori...</option>
                {subcategories.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                Topik Utama (Opsional)
              </label>
              <Input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="Contoh: Smart Farming, Hidroponik"
                className="border-[#DDEADD] focus-visible:ring-[#587B18]"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">Thumbnail Kursus</CardTitle>
          </CardHeader>
          <CardContent className="pt-5 flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <div className="w-full sm:w-56 h-32 rounded-xl border border-[#DDEADD] bg-[#F7FAF7] overflow-hidden flex items-center justify-center shrink-0">
              {thumbnailPreview && !thumbLoadError ? (
                <img
                  src={thumbnailPreview}
                  alt="Thumbnail preview"
                  className="w-full h-full object-cover"
                  onError={() => setThumbLoadError(true)}
                />
              ) : (
                <span className="px-3 text-center text-xs text-[#4A5A4A]">
                  {thumbLoadError ? 'Gambar tidak dapat dimuat. Unggah ulang thumbnail.' : 'Belum ada gambar'}
                </span>
              )}
            </div>
            <div className="space-y-2 min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <label
                  className={`inline-flex max-w-full items-center gap-2 rounded-lg border border-[#DDEADD] bg-[#F7FAF7] hover:bg-[#F0F7E0] px-4 py-2 text-xs font-semibold text-[#1A4602] transition-colors ${
                    processingThumb ? 'cursor-wait opacity-70' : 'cursor-pointer'
                  }`}
                >
                  <Upload className="w-4 h-4 shrink-0 text-[#587B18]" />
                  <span className="truncate">
                    {processingThumb ? 'Memproses gambar...' : thumbnail ? thumbnail.name : 'Pilih Gambar Thumbnail'}
                  </span>
                  <input
                    type="file"
                    accept={THUMBNAIL_ACCEPT.join(',')}
                    onChange={handleThumbChange}
                    disabled={processingThumb}
                    className="sr-only"
                  />
                </label>
                {thumbnail && !processingThumb && (
                  <button
                    type="button"
                    onClick={resetThumbnail}
                    className="text-xs font-semibold text-[#4A5A4A] underline-offset-2 hover:text-red-600 hover:underline"
                  >
                    Batalkan
                  </button>
                )}
              </div>
              {thumbnailInfo && (
                <p className="text-xs font-medium text-amber-700" role="status">
                  {thumbnailInfo}
                </p>
              )}
              <p className="text-xs text-[#4A5A4A]">
                Rekomendasi rasio 16:9 (JPG, PNG, atau WebP). Gambar di atas 2MB dikompres otomatis.
              </p>
            </div>
          </CardContent>
        </Card>
      </form>
    </PlanCourseLayout>
  )
}

export default CourseLandingPage
