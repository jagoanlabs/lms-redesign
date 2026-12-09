import React, { useEffect, useRef, useState } from 'react'
import { FiAlertTriangle, FiImage, FiUpload, FiX } from 'react-icons/fi'
import { toast } from 'react-toastify'
import {
  createSystemComponent,
  resolveSystemAssetUrl,
  SystemComponentItem,
  SystemComponentType,
  updateSystemComponent,
} from '../../../utils/api/systemComponents/systemComponentApi'
import { SOCIAL_ICON_OPTIONS } from '../../../utils/socialIcons'
import {
  ACCEPTED_IMAGE_TYPES,
  formatFileSize,
  guessSocialIcon,
  validateImageFile,
} from './systemComponentsModel'

const inputClass =
  'w-full px-3 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/60 focus:outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#C9D829]/50'

const COPY: Record<SystemComponentType, { noun: string; titleHint: string; subtitleHint: string }> = {
  hero_image: {
    noun: 'Slide Hero',
    titleHint: 'Contoh: Temukan Potensi Anda',
    subtitleHint: 'Contoh: di Digital Agtech Indonesia',
  },
  login_image: {
    noun: 'Gambar Login',
    titleHint: 'Contoh: Belajar. Berinovasi. Bertumbuh.',
    subtitleHint: 'Contoh: Bergabung di ekosistem Digital Agtech Indonesia',
  },
  social_link: { noun: 'Media Sosial', titleHint: '', subtitleHint: '' },
}

interface Props {
  type: SystemComponentType
  /** Item yang diedit; null untuk menambah. */
  item: SystemComponentItem | null
  /** Urutan untuk item baru. */
  newOrder: number
  onClose: () => void
  onSaved: () => void
}

/** Form tambah/edit komponen dengan pratinjau langsung. */
const ComponentFormModal: React.FC<Props> = ({ type, item, newOrder, onClose, onSaved }) => {
  const isSocial = type === 'social_link'
  const copy = COPY[type]

  const [title, setTitle] = useState(item?.title ?? '')
  const [subtitle, setSubtitle] = useState(item?.subtitle ?? '')
  const [description, setDescription] = useState(item?.description ?? '')
  const [platform, setPlatform] = useState(item?.key ?? '')
  const [url, setUrl] = useState(item?.value ?? '')
  const [icon, setIcon] = useState(item?.icon || 'FaGlobe')
  // Ikon mengikuti nama platform sampai admin memilihnya sendiri
  const [iconTouched, setIconTouched] = useState(Boolean(item?.icon))
  const [isActive, setIsActive] = useState(item ? Boolean(item.is_active) : true)
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string>(
    !isSocial && item?.value ? resolveSystemAssetUrl(item.value) : '',
  )
  const [dragging, setDragging] = useState(false)
  // Pratinjau yang gagal dimuat (mis. gambar lama tidak tersedia di server)
  const [brokenPreview, setBrokenPreview] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const firstFieldRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    firstFieldRef.current?.focus()
  }, [])

  // Esc menutup modal (kecuali saat menyimpan)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !submitting) onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose, submitting])

  // Lepas URL objek pratinjau lama
  useEffect(() => {
    if (!preview.startsWith('blob:')) return
    return () => URL.revokeObjectURL(preview)
  }, [preview])

  const pickFile = (picked?: File | null) => {
    if (!picked) return
    const error = validateImageFile(picked)
    if (error) {
      toast.error(error)
      return
    }
    setFile(picked)
    setPreview(URL.createObjectURL(picked))
  }

  const handlePlatformChange = (value: string) => {
    setPlatform(value)
    if (!iconTouched) setIcon(guessSocialIcon(value) ?? 'FaGlobe')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!isSocial && !item && !file) {
      toast.error('Pilih gambar terlebih dahulu')
      return
    }

    const fd = new FormData()
    fd.append('type', type)
    fd.append('is_active', isActive ? '1' : '0')
    if (!item) fd.append('order', String(newOrder))

    if (isSocial) {
      fd.append('key', platform.trim())
      fd.append('value', url.trim())
      fd.append('icon', icon)
    } else {
      if (file) fd.append('image', file)
      // Selalu dikirim agar teks bisa dikosongkan; string kosong disimpan sebagai null
      fd.append('title', title.trim())
      fd.append('subtitle', subtitle.trim())
      if (type === 'hero_image') fd.append('description', description.trim())
    }

    try {
      setSubmitting(true)
      if (item) {
        await updateSystemComponent(item.id, fd)
        toast.success(`${copy.noun} diperbarui`)
      } else {
        await createSystemComponent(fd)
        toast.success(`${copy.noun} ditambahkan`)
      }
      onSaved()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || 'Gagal menyimpan')
    } finally {
      setSubmitting(false)
    }
  }

  const heading = item
    ? `Edit ${copy.noun}`
    : type === 'login_image'
      ? 'Ganti Gambar Login'
      : `Tambah ${copy.noun}`

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !submitting) onClose()
      }}
    >
      <form
        onSubmit={handleSubmit}
        role="dialog"
        aria-modal="true"
        aria-labelledby="component-form-title"
        className="bg-white rounded-2xl border border-[#DDEADD] w-full max-w-2xl max-h-[92vh] flex flex-col shadow-xl"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#DDEADD]">
          <h3 id="component-form-title" className="text-base font-bold text-[#1A1F1A]">
            {heading}
          </h3>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            aria-label="Tutup"
            className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F0F7E0] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]"
          >
            <FiX className="w-5 h-5" />
          </button>
        </div>

        <div className="px-6 py-5 space-y-5 overflow-y-auto">
          {isSocial ? (
            <>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="sc-platform" className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Nama platform <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="sc-platform"
                    ref={firstFieldRef}
                    required
                    maxLength={100}
                    placeholder="Contoh: Instagram"
                    value={platform}
                    onChange={(e) => handlePlatformChange(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sc-url" className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Tautan <span className="text-red-600">*</span>
                  </label>
                  <input
                    id="sc-url"
                    type="url"
                    required
                    placeholder="https://instagram.com/akun"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    className={inputClass}
                  />
                </div>
              </div>
              <fieldset>
                <legend className="block text-xs font-semibold text-[#1A1F1A] mb-1.5">Ikon</legend>
                <div className="grid grid-cols-5 gap-2">
                  {SOCIAL_ICON_OPTIONS.map(({ name, label, Icon }) => {
                    const active = icon === name
                    return (
                      <button
                        key={name}
                        type="button"
                        aria-pressed={active}
                        onClick={() => {
                          setIcon(name)
                          setIconTouched(true)
                        }}
                        className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-lg border text-[11px] transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18] ${
                          active
                            ? 'bg-[#F0F7E0] border-[#587B18] text-[#1A4602] font-semibold'
                            : 'bg-white border-[#DDEADD] text-[#4A5A4A] hover:bg-[#F7FAF7]'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        <span className="truncate w-full text-center">{label}</span>
                      </button>
                    )
                  })}
                </div>
              </fieldset>
            </>
          ) : (
            <div className="grid md:grid-cols-[1fr_1fr] gap-5">
              {/* Unggah + pratinjau */}
              <div className="space-y-2">
                <span className="block text-xs font-semibold text-[#1A1F1A]">
                  Gambar {!item && <span className="text-red-600">*</span>}
                </span>
                <label
                  onDragOver={(e) => {
                    e.preventDefault()
                    setDragging(true)
                  }}
                  onDragLeave={() => setDragging(false)}
                  onDrop={(e) => {
                    e.preventDefault()
                    setDragging(false)
                    pickFile(e.dataTransfer.files?.[0])
                  }}
                  className={`relative block aspect-[4/3] rounded-xl border-2 border-dashed overflow-hidden cursor-pointer transition-colors focus-within:ring-2 focus-within:ring-[#587B18] ${
                    dragging ? 'border-[#587B18] bg-[#F0F7E0]' : 'border-[#DDEADD] bg-[#F7FAF7] hover:border-[#587B18]'
                  }`}
                >
                  <input
                    type="file"
                    accept={ACCEPTED_IMAGE_TYPES.join(',')}
                    className="sr-only"
                    onChange={(e) => {
                      pickFile(e.target.files?.[0])
                      // Kosongkan agar memilih file yang sama tetap memicu onChange
                      e.target.value = ''
                    }}
                  />
                  {preview ? (
                    <>
                      {brokenPreview === preview ? (
                        <div className="absolute inset-0 flex flex-col items-center justify-start gap-1 pt-10 px-4 text-center bg-amber-50">
                          <FiAlertTriangle className="w-6 h-6 text-amber-600" />
                          <p className="text-xs font-semibold text-[#1A1F1A]">Gambar saat ini tidak bisa dimuat</p>
                          <p className="text-[11px] text-[#4A5A4A]">Klik untuk memilih gambar baru</p>
                        </div>
                      ) : (
                        <img
                          src={preview}
                          alt=""
                          onError={() => setBrokenPreview(preview)}
                          className="absolute inset-0 w-full h-full object-cover"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
                      <div className="absolute inset-x-0 bottom-0 p-3 text-white">
                        <p className="text-sm font-bold leading-snug line-clamp-2">
                          {title.trim() || (type === 'hero_image' ? 'Temukan Potensi Anda' : 'Judul bawaan')}
                        </p>
                        {(subtitle.trim() || type === 'hero_image') && (
                          <p className="text-xs text-[#C9D829] line-clamp-1">
                            {subtitle.trim() || 'di Digital Agtech Indonesia'}
                          </p>
                        )}
                      </div>
                      <span className="absolute top-2 right-2 inline-flex items-center gap-1 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[#1A4602]">
                        <FiUpload className="w-3 h-3" /> Ganti
                      </span>
                    </>
                  ) : (
                    <div className="absolute inset-0 flex flex-col items-center justify-center gap-1.5 text-center px-4">
                      <FiImage className="w-7 h-7 text-[#587B18]" />
                      <p className="text-sm font-semibold text-[#1A1F1A]">Klik atau seret gambar ke sini</p>
                      <p className="text-xs text-[#4A5A4A]">JPG, PNG, atau WEBP, maks. 2 MB</p>
                    </div>
                  )}
                </label>
                <p className="text-xs text-[#4A5A4A]">
                  {file
                    ? `${file.name} · ${formatFileSize(file.size)}`
                    : type === 'hero_image'
                      ? 'Disarankan lanskap minimal 1600 × 900 px.'
                      : 'Disarankan potret atau persegi minimal 1000 px.'}
                </p>
              </div>

              {/* Teks */}
              <div className="space-y-4">
                <div>
                  <label htmlFor="sc-title" className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Judul
                  </label>
                  <input
                    id="sc-title"
                    ref={firstFieldRef}
                    maxLength={255}
                    placeholder={copy.titleHint}
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="sc-subtitle" className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Subjudul
                  </label>
                  <input
                    id="sc-subtitle"
                    placeholder={copy.subtitleHint}
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className={inputClass}
                  />
                </div>
                {type === 'hero_image' && (
                  <div>
                    <div className="flex items-baseline justify-between mb-1">
                      <label htmlFor="sc-description" className="block text-xs font-semibold text-[#1A1F1A]">
                        Deskripsi
                      </label>
                      <span className={`text-[11px] ${description.length > 280 ? 'text-amber-700' : 'text-[#4A5A4A]'}`}>
                        {description.length}/280
                      </span>
                    </div>
                    <textarea
                      id="sc-description"
                      rows={4}
                      placeholder="Kalimat pendek di bawah judul hero."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className={inputClass}
                    />
                  </div>
                )}
                <p className="text-xs text-[#4A5A4A]">Kolom kosong memakai teks bawaan situs.</p>
              </div>
            </div>
          )}

          <label className="flex items-start gap-3 rounded-xl border border-[#DDEADD] bg-[#F7FAF7] p-3 cursor-pointer">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="mt-0.5 w-4 h-4 accent-[#587B18]"
            />
            <span>
              <span className="block text-sm font-semibold text-[#1A1F1A]">Tampilkan di situs</span>
              <span className="block text-xs text-[#4A5A4A]">
                {isSocial
                  ? 'Ikon muncul di footer semua halaman publik.'
                  : type === 'hero_image'
                    ? 'Slide ikut diputar di bagian atas beranda.'
                    : 'Gambar dipakai di halaman Masuk dan Daftar.'}
              </span>
            </span>
          </label>
        </div>

        <div className="flex justify-end gap-2 px-6 py-4 border-t border-[#DDEADD]">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="h-9 px-4 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A] hover:bg-[#F7FAF7]"
          >
            Batal
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="h-9 px-5 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold disabled:opacity-60"
          >
            {submitting ? 'Menyimpan…' : 'Simpan'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ComponentFormModal
