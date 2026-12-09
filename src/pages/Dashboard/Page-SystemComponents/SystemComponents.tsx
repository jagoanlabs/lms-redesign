import React, { useEffect, useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import {
  FiEdit2,
  FiExternalLink,
  FiImage,
  FiLink,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
  FiUpload,
  FiX,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import {
  createSystemComponent,
  deleteSystemComponent,
  getAdminSystemComponents,
  resolveSystemAssetUrl,
  SystemComponentItem,
  SystemComponentType,
  updateSystemComponent,
} from '../../../utils/api/systemComponents/systemComponentApi'
import { renderSocialIcon, SOCIAL_ICON_OPTIONS } from '../../../utils/socialIcons'

const TABS: Array<{
  key: SystemComponentType
  label: string
  desc: string
  Icon: React.ComponentType<{ className?: string }>
}> = [
  {
    key: 'hero_image',
    label: 'Hero Section',
    desc: 'Kelola slide gambar, judul, dan subjudul pada bagian hero halaman utama.',
    Icon: FiImage,
  },
  {
    key: 'login_image',
    label: 'Gambar Login',
    desc: 'Kelola gambar latar halaman login (maksimal 1 gambar; unggahan baru otomatis menggantikan yang lama).',
    Icon: FiImage,
  },
  {
    key: 'social_link',
    label: 'Media Sosial',
    desc: 'Kelola tautan dan ikon media sosial yang tampil pada footer.',
    Icon: FiLink,
  },
]

// Array kosong tetap agar dependensi hook tidak berubah di setiap render
const NO_ITEMS: SystemComponentItem[] = []

const SystemComponents: React.FC = () => {
  const [activeTab, setActiveTab] = useState<SystemComponentType>('hero_image')
  // Item per tab dari TanStack Query; berpindah tab kembali langsung tampil dari cache
  const itemsQuery = useQuery({
    queryKey: ['system-components', 'admin', activeTab],
    queryFn: () => getAdminSystemComponents(activeTab) as Promise<SystemComponentItem[]>,
  })
  const items: SystemComponentItem[] = itemsQuery.data ?? NO_ITEMS
  const loading = itemsQuery.isPending || itemsQuery.isFetching

  const [modalOpen, setModalOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<SystemComponentItem | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<SystemComponentItem | null>(null)
  const [deleting, setDeleting] = useState(false)

  const [title, setTitle] = useState('')
  const [subtitle, setSubtitle] = useState('')
  const [description, setDescription] = useState('')
  const [keyName, setKeyName] = useState('')
  const [valueUrl, setValueUrl] = useState('')
  const [order, setOrder] = useState('0')
  const [isActive, setIsActive] = useState(true)
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [imagePreview, setImagePreview] = useState<string | null>(null)
  const [selectedIcon, setSelectedIcon] = useState<string>('FaInstagram')

  const { refetch: refetchItems, isError: itemsFailed, error: itemsError } = itemsQuery
  const fetchItems = () => {
    refetchItems()
  }
  useEffect(() => {
    if (itemsFailed) {
      toast.error((itemsError as { message?: string })?.message || 'Gagal memuat komponen sistem')
    }
  }, [itemsFailed, itemsError])

  const resetForm = () => {
    setEditingItem(null)
    setTitle('')
    setSubtitle('')
    setDescription('')
    setKeyName('')
    setValueUrl('')
    setOrder('0')
    setIsActive(true)
    setImageFile(null)
    setImagePreview(null)
    setSelectedIcon('FaInstagram')
  }

  const openCreateModal = () => {
    resetForm()
    setOrder(String(items.length))
    setModalOpen(true)
  }

  const openEditModal = (item: SystemComponentItem) => {
    setEditingItem(item)
    setTitle(item.title || '')
    setSubtitle(item.subtitle || '')
    setDescription(item.description || '')
    setKeyName(item.key || '')
    setValueUrl(item.value || '')
    setOrder(String(item.order ?? 0))
    setIsActive(Boolean(item.is_active))
    setImageFile(null)
    setImagePreview(item.type !== 'social_link' ? resolveSystemAssetUrl(item.value) : null)
    setSelectedIcon(item.icon || 'FaInstagram')
    setModalOpen(true)
  }

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (file.size > 2 * 1024 * 1024) {
      toast.error('Ukuran gambar maksimal 2MB')
      return
    }
    setImageFile(file)
    setImagePreview(URL.createObjectURL(file))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (activeTab !== 'social_link' && !editingItem && !imageFile) {
      toast.error('Silakan pilih gambar terlebih dahulu')
      return
    }
    if (activeTab === 'social_link' && (!keyName.trim() || !valueUrl.trim())) {
      toast.error('Nama platform dan URL wajib diisi')
      return
    }

    const fd = new FormData()
    fd.append('type', activeTab)
    fd.append('order', String(Math.max(0, parseInt(order, 10) || 0)))
    fd.append('is_active', isActive ? '1' : '0')

    if (activeTab === 'social_link') {
      fd.append('key', keyName.trim())
      fd.append('value', valueUrl.trim())
      if (selectedIcon) fd.append('icon', selectedIcon)
    } else {
      if (imageFile) fd.append('image', imageFile)
      if (title.trim()) fd.append('title', title.trim())
      if (subtitle.trim()) fd.append('subtitle', subtitle.trim())
      if (activeTab === 'hero_image' && description.trim()) {
        fd.append('description', description.trim())
      }
    }

    try {
      setSubmitting(true)
      if (editingItem) {
        await updateSystemComponent(editingItem.id, fd)
        toast.success('Komponen sistem berhasil diperbarui')
      } else {
        await createSystemComponent(fd)
        toast.success(
          activeTab === 'login_image'
            ? 'Gambar login berhasil diperbarui'
            : 'Komponen sistem berhasil ditambahkan',
        )
      }
      setModalOpen(false)
      resetForm()
      fetchItems()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || 'Gagal menyimpan komponen')
    } finally {
      setSubmitting(false)
    }
  }

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return
    try {
      setDeleting(true)
      await deleteSystemComponent(deleteTarget.id)
      toast.success('Komponen sistem berhasil dihapus')
      setDeleteTarget(null)
      fetchItems()
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || 'Gagal menghapus komponen')
    } finally {
      setDeleting(false)
    }
  }

  const currentTabMeta = TABS.find((t) => t.key === activeTab) || TABS[0]

  return (
    <DashboardLayout title="System Components">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
              System Components
            </h1>
            <p className="text-sm text-[#4A5A4A]">
              {currentTabMeta.desc}
            </p>
          </div>
          <div className="flex items-center gap-2 self-start sm:self-auto">
            <button
              type="button"
              onClick={fetchItems}
              disabled={loading}
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DDEADD] bg-white text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] transition-colors"
            >
              <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold transition-colors"
            >
              <FiPlus className="w-4 h-4" />
              <span>
                {activeTab === 'login_image' && items.length > 0
                  ? 'Ganti Gambar Login'
                  : 'Tambah Komponen'}
              </span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex flex-wrap gap-2">
          {TABS.map(({ key, label, Icon }) => {
            const active = activeTab === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
                  active
                    ? 'bg-[#587B18] text-white border-[#587B18]'
                    : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F0F7E0] hover:text-[#1A4602]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            )
          })}
        </div>

        {/* Content */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="bg-white rounded-xl border border-[#DDEADD] p-4 animate-pulse space-y-3"
              >
                <div className="h-40 bg-[#F0F7E0] rounded-lg" />
                <div className="h-4 bg-[#F0F7E0] rounded w-2/3" />
                <div className="h-3 bg-[#F7FAF7] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
              <currentTabMeta.Icon className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1A1F1A]">
              Belum ada data {currentTabMeta.label}
            </h3>
            <p className="text-sm text-[#4A5A4A]">
              Tambahkan komponen baru untuk mulai menyesuaikan tampilan publik.
            </p>
            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
            >
              <FiPlus className="w-4 h-4" />
              <span>Tambah Sekarang</span>
            </button>
          </div>
        ) : activeTab === 'social_link' ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] divide-y divide-[#DDEADD]">
            {items.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-lg bg-[#F0F7E0] border border-[#DDEADD] text-[#1A4602] flex items-center justify-center shrink-0">
                    {renderSocialIcon(item.icon, item.key, 'w-5 h-5')}
                  </div>
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#1A1F1A] capitalize">
                        {item.key || 'Social'}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.is_active
                            ? 'bg-[#F0F7E0] text-[#1A4602]'
                            : 'bg-gray-100 text-gray-600'
                        }`}
                      >
                        {item.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                      <span className="text-xs text-[#4A5A4A]">Urutan: {item.order}</span>
                    </div>
                    <a
                      href={item.value || '#'}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs text-[#587B18] hover:underline inline-flex items-center gap-1 truncate max-w-full"
                    >
                      <span className="truncate">{item.value}</span>
                      <FiExternalLink className="w-3 h-3 shrink-0" />
                    </a>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDEADD] text-xs font-semibold text-[#1A1F1A] hover:bg-[#F0F7E0]"
                  >
                    <FiEdit2 className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(item)}
                    className="p-2 rounded-lg border border-[#DDEADD] text-[#4A5A4A] hover:text-red-600 hover:bg-red-50 hover:border-red-200"
                    aria-label="Hapus"
                  >
                    <FiTrash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white rounded-xl border border-[#DDEADD] overflow-hidden flex flex-col"
              >
                <div className="relative h-44 bg-[#F7FAF7] border-b border-[#DDEADD]">
                  <img
                    src={resolveSystemAssetUrl(item.value)}
                    alt={item.title || item.type}
                    className="w-full h-full object-cover"
                  />
                  <span
                    className={`absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${
                      item.is_active
                        ? 'bg-[#587B18] text-white'
                        : 'bg-gray-600 text-white'
                    }`}
                  >
                    {item.is_active ? 'Aktif' : 'Nonaktif'}
                  </span>
                </div>
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#1A1F1A] line-clamp-1">
                        {item.title || '(Tanpa Judul)'}
                      </h3>
                      <span className="text-xs text-[#4A5A4A] shrink-0">
                        #{item.order}
                      </span>
                    </div>
                    {item.subtitle && (
                      <p className="text-xs text-[#4A5A4A] line-clamp-2">
                        {item.subtitle}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-3 border-t border-[#DDEADD]">
                    <button
                      type="button"
                      onClick={() => openEditModal(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDEADD] text-xs font-semibold text-[#1A1F1A] hover:bg-[#F0F7E0]"
                    >
                      <FiEdit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#DDEADD] text-xs font-semibold text-red-600 hover:bg-red-50 hover:border-red-200"
                    >
                      <FiTrash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Form Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl border border-[#DDEADD] max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#1A1F1A]">
                {editingItem ? 'Edit' : 'Tambah'} {currentTabMeta.label}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg text-[#4A5A4A] hover:bg-[#F7FAF7]"
              >
                <FiX className="w-5 h-5" />
              </button>
            </div>

            {activeTab === 'social_link' ? (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Nama Platform (key)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: instagram, linkedin, youtube"
                    value={keyName}
                    onChange={(e) => setKeyName(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    URL Tujuan (value)
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://instagram.com/..."
                    value={valueUrl}
                    onChange={(e) => setValueUrl(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1.5">
                    Pilih Ikon (react-icons)
                  </label>
                  <div className="grid grid-cols-5 gap-2">
                    {SOCIAL_ICON_OPTIONS.map(({ name, label, Icon }) => {
                      const active = selectedIcon === name
                      return (
                        <button
                          key={name}
                          type="button"
                          onClick={() => setSelectedIcon(name)}
                          title={label}
                          className={`flex flex-col items-center justify-center gap-1 p-2.5 rounded-lg border text-[11px] transition-colors ${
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
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Gambar {editingItem ? '(opsional saat edit)' : '*'} (JPG/PNG/WEBP maks. 2MB)
                  </label>
                  <label className="block p-4 rounded-lg border-2 border-dashed border-[#DDEADD] bg-[#F7FAF7] text-center cursor-pointer hover:border-[#587B18]">
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/jpg,image/webp"
                      onChange={handleImageChange}
                      className="hidden"
                    />
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Preview"
                        className="max-h-40 mx-auto rounded-lg object-cover"
                      />
                    ) : (
                      <div className="space-y-1 py-3">
                        <FiUpload className="w-6 h-6 text-[#587B18] mx-auto" />
                        <p className="text-xs text-[#4A5A4A]">Klik untuk pilih gambar</p>
                      </div>
                    )}
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Judul (title)
                  </label>
                  <input
                    type="text"
                    placeholder={
                      activeTab === 'login_image'
                        ? 'Contoh: Build. Learn. Grow.'
                        : 'Contoh: Temukan Potensi Anda'
                    }
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                    Subjudul (subtitle)
                  </label>
                  <input
                    type="text"
                    placeholder={
                      activeTab === 'login_image'
                        ? 'Contoh: Bergabung di ekosistem Digital Agtech Indonesia...'
                        : 'Contoh: di Digital Agtech Indonesia'
                    }
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                  />
                </div>
                {activeTab === 'hero_image' && (
                  <div>
                    <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                      Deskripsi (description)
                    </label>
                    <textarea
                      rows={3}
                      placeholder="Deskripsi lengkap hero section..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                    />
                  </div>
                )}
              </>
            )}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-[#1A1F1A] mb-1">
                  Urutan (order)
                </label>
                <input
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-[#DDEADD] text-sm focus:outline-none focus:ring-2 focus:ring-[#587B18]"
                />
              </div>
              <div className="flex items-end pb-2">
                <label className="inline-flex items-center gap-2 text-sm text-[#1A1F1A] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    className="w-4 h-4 accent-[#587B18]"
                  />
                  <span>Tampilkan (Aktif)</span>
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-[#DDEADD]">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                disabled={submitting}
                className="px-4 py-2 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A]"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-4 py-2 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold disabled:opacity-60"
              >
                {submitting ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <div className="bg-white rounded-xl border border-[#DDEADD] max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-bold text-[#1A1F1A]">
              Hapus Komponen Sistem?
            </h3>
            <p className="text-sm text-[#4A5A4A]">
              Komponen{' '}
              <span className="font-semibold text-[#1A1F1A]">
                {deleteTarget.title || deleteTarget.key || deleteTarget.type}
              </span>{' '}
              akan dihapus secara permanen.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                disabled={deleting}
                className="px-4 py-2 rounded-lg border border-[#DDEADD] text-sm font-medium text-[#4A5A4A]"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                disabled={deleting}
                className="px-4 py-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-sm font-semibold disabled:opacity-60"
              >
                {deleting ? 'Menghapus...' : 'Ya, Hapus'}
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default SystemComponents
