import React, { useState } from 'react'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import {
  FiAlertCircle,
  FiAlertTriangle,
  FiArrowDown,
  FiArrowLeft,
  FiArrowRight,
  FiArrowUp,
  FiEdit2,
  FiExternalLink,
  FiImage,
  FiLink,
  FiLogIn,
  FiPlus,
  FiRefreshCw,
  FiTrash2,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import { confirmDialog } from '../../../components/ui/confirm-dialog'
import {
  deleteSystemComponent,
  getAdminSystemComponents,
  resolveSystemAssetUrl,
  SystemComponentItem,
  SystemComponentType,
  updateSystemComponent,
} from '../../../utils/api/systemComponents/systemComponentApi'
import { renderSocialIcon } from '../../../utils/socialIcons'
import ComponentFormModal from './ComponentFormModal'
import { itemsOfType, moveItem, nextOrder, summarize } from './systemComponentsModel'

const TABS: Array<{
  key: SystemComponentType
  label: string
  desc: string
  /** Halaman publik tempat komponen ini tampil. */
  sitePath: string
  siteLabel: string
  Icon: React.ComponentType<{ className?: string }>
}> = [
  {
    key: 'hero_image',
    label: 'Hero Beranda',
    desc: 'Slide gambar, judul, dan deskripsi yang berputar di bagian atas beranda.',
    sitePath: '/',
    siteLabel: 'Lihat beranda',
    Icon: FiImage,
  },
  {
    key: 'login_image',
    label: 'Gambar Login',
    desc: 'Gambar dan teks di sisi halaman Masuk dan Daftar. Hanya satu gambar yang dipakai.',
    sitePath: '/login',
    siteLabel: 'Lihat halaman masuk',
    Icon: FiLogIn,
  },
  {
    key: 'social_link',
    label: 'Media Sosial',
    desc: 'Ikon dan tautan media sosial di footer semua halaman publik.',
    sitePath: '/#footer',
    siteLabel: 'Lihat footer',
    Icon: FiLink,
  },
]

const NO_ITEMS: SystemComponentItem[] = []
const QUERY_KEY = ['system-components', 'admin'] as const

/** Gambar komponen; menampilkan keterangan bila file tidak bisa dimuat. */
function AssetImage({ src, className }: { src: string; className?: string }) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null)
  if (!src || failedSrc === src) {
    return (
      <div className={`flex flex-col items-center justify-center gap-1.5 bg-[#F7FAF7] text-center px-4 ${className ?? ''}`}>
        <FiAlertTriangle className="w-6 h-6 text-amber-600" />
        <p className="text-xs font-semibold text-[#1A1F1A]">Gambar tidak bisa dimuat</p>
        <p className="text-[11px] text-[#4A5A4A]">Unggah ulang lewat Edit, atau periksa penyimpanan server.</p>
      </div>
    )
  }
  return <img src={src} alt="" loading="lazy" onError={() => setFailedSrc(src)} className={`object-cover ${className ?? ''}`} />
}

/** Sakelar tampil/sembunyi. */
function VisibilitySwitch({
  checked,
  disabled,
  onChange,
  label,
}: {
  checked: boolean
  disabled?: boolean
  onChange: (next: boolean) => void
  label: string
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className="inline-flex items-center gap-2 text-xs font-semibold text-[#1A1F1A] disabled:opacity-60 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18] rounded-full"
    >
      <span className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${checked ? 'bg-[#587B18]' : 'bg-[#C9CFC9]'}`}>
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform ${checked ? 'translate-x-[18px]' : 'translate-x-0.5'}`}
        />
      </span>
      <span className={`min-w-[88px] text-left ${checked ? 'text-[#1A4602]' : 'text-[#4A5A4A]'}`}>{checked ? 'Tampil' : 'Disembunyikan'}</span>
    </button>
  )
}

const iconButton =
  'inline-flex items-center justify-center w-8 h-8 rounded-lg border border-[#DDEADD] bg-white text-[#4A5A4A] hover:bg-[#F0F7E0] hover:text-[#1A4602] disabled:opacity-40 disabled:hover:bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]'

const SystemComponents: React.FC = () => {
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState<SystemComponentType>('hero_image')
  const [form, setForm] = useState<{ item: SystemComponentItem | null } | null>(null)
  // ID item yang sedang disimpan (sakelar/urutan), agar tombolnya dinonaktifkan sementara
  const [busyIds, setBusyIds] = useState<Set<string>>(new Set())

  // Semua tipe dimuat sekali: jumlah di setiap tab langsung tersedia
  const query = useQuery({
    queryKey: QUERY_KEY,
    queryFn: () => getAdminSystemComponents(),
  })
  const all = query.data ?? NO_ITEMS
  const initialLoading = query.isPending
  const refreshing = query.isFetching && !initialLoading

  const tab = TABS.find((t) => t.key === activeTab) ?? TABS[0]
  const items = itemsOfType(all, activeTab)
  const stats = summarize(items)

  const refreshAll = () => {
    queryClient.invalidateQueries({ queryKey: ['system-components'] })
    // Data beranda di sesi ini ikut diperbarui
    queryClient.invalidateQueries({ queryKey: ['landing'] })
  }

  const setBusy = (ids: string[], busy: boolean) =>
    setBusyIds((prev) => {
      const next = new Set(prev)
      ids.forEach((id) => (busy ? next.add(id) : next.delete(id)))
      return next
    })

  const patchCache = (changes: Array<{ id: string } & Partial<SystemComponentItem>>) =>
    queryClient.setQueryData<SystemComponentItem[]>(QUERY_KEY, (prev) =>
      (prev ?? []).map((item) => {
        const change = changes.find((c) => c.id === item.id)
        return change ? { ...item, ...change } : item
      }),
    )

  const handleToggle = async (item: SystemComponentItem, next: boolean) => {
    setBusy([item.id], true)
    patchCache([{ id: item.id, is_active: next }])
    try {
      const fd = new FormData()
      fd.append('is_active', next ? '1' : '0')
      await updateSystemComponent(item.id, fd)
      toast.success(next ? 'Ditampilkan di situs' : 'Disembunyikan dari situs')
    } catch (err: unknown) {
      patchCache([{ id: item.id, is_active: item.is_active }])
      toast.error((err as { message?: string })?.message || 'Gagal mengubah status')
    } finally {
      setBusy([item.id], false)
      refreshAll()
    }
  }

  const handleMove = async (item: SystemComponentItem, direction: -1 | 1) => {
    const changes = moveItem(items, item.id, direction)
    if (changes.length === 0) return
    const ids = changes.map((c) => c.id)
    const previous = items.map(({ id, order }) => ({ id, order }))
    setBusy(ids, true)
    patchCache(changes)
    try {
      await Promise.all(
        changes.map(({ id, order }) => {
          const fd = new FormData()
          fd.append('order', String(order))
          return updateSystemComponent(id, fd)
        }),
      )
    } catch (err: unknown) {
      patchCache(previous)
      toast.error((err as { message?: string })?.message || 'Gagal mengubah urutan')
    } finally {
      setBusy(ids, false)
      refreshAll()
    }
  }

  const handleDelete = async (item: SystemComponentItem) => {
    const name = item.title || item.key || 'komponen ini'
    const ok = await confirmDialog({
      title: 'Hapus komponen?',
      text: `"${name}" akan dihapus permanen${item.type === 'social_link' ? '' : ' beserta gambarnya'}.`,
      confirmText: 'Ya, hapus',
    })
    if (!ok) return
    setBusy([item.id], true)
    try {
      await deleteSystemComponent(item.id)
      queryClient.setQueryData<SystemComponentItem[]>(QUERY_KEY, (prev) => (prev ?? []).filter((i) => i.id !== item.id))
      toast.success('Komponen dihapus')
    } catch (err: unknown) {
      toast.error((err as { message?: string })?.message || 'Gagal menghapus komponen')
    } finally {
      setBusy([item.id], false)
      refreshAll()
    }
  }

  const loginItem = activeTab === 'login_image' ? items[0] : undefined
  const addLabel =
    activeTab === 'hero_image' ? 'Tambah Slide' : activeTab === 'social_link' ? 'Tambah Tautan' : loginItem ? 'Ganti Gambar' : 'Unggah Gambar'

  const statusLine = (() => {
    if (activeTab === 'hero_image') {
      return stats.total === 0
        ? null
        : `${stats.total} slide · ${stats.active} tampil${stats.hidden ? ` · ${stats.hidden} disembunyikan` : ''}${stats.active > 1 ? ' · berganti otomatis' : ''}`
    }
    if (activeTab === 'social_link') {
      return stats.total === 0 ? null : `${stats.total} tautan · ${stats.active} tampil di footer`
    }
    return null
  })()

  const fallbackWarning =
    !initialLoading && !query.isError && stats.active === 0
      ? activeTab === 'hero_image'
        ? stats.total > 0
          ? 'Semua slide disembunyikan. Beranda memakai gambar dan teks bawaan.'
          : 'Belum ada slide. Beranda memakai gambar dan teks bawaan.'
        : activeTab === 'login_image'
          ? loginItem
            ? 'Gambar login disembunyikan. Halaman Masuk memakai gambar bawaan.'
            : 'Belum ada gambar login. Halaman Masuk memakai gambar bawaan.'
          : stats.total > 0
            ? 'Semua tautan disembunyikan. Footer tidak menampilkan ikon media sosial.'
            : 'Belum ada tautan. Footer tidak menampilkan ikon media sosial.'
      : null

  return (
    <DashboardLayout title="Komponen Situs">
      <div className="space-y-5">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">Komponen Situs</h1>
            <p className="text-sm text-[#4A5A4A]">Atur tampilan halaman publik tanpa mengubah kode.</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => query.refetch()}
              disabled={query.isFetching}
              className="inline-flex items-center gap-2 h-9 px-3.5 rounded-lg border border-[#DDEADD] bg-white text-sm font-medium text-[#1A1F1A] hover:bg-[#F0F7E0] disabled:opacity-70"
            >
              <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Memuat…' : 'Muat Ulang'}</span>
            </button>
            <button
              type="button"
              onClick={() => setForm({ item: activeTab === 'login_image' ? (loginItem ?? null) : null })}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
            >
              <FiPlus className="w-4 h-4" />
              <span>{addLabel}</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div role="tablist" aria-label="Jenis komponen" className="flex flex-wrap gap-2">
          {TABS.map(({ key, label, Icon }) => {
            const active = activeTab === key
            const count = itemsOfType(all, key).length
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(key)}
                className={`inline-flex items-center gap-2 h-9 px-4 rounded-lg text-sm font-semibold border transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18] focus-visible:ring-offset-1 ${
                  active
                    ? 'bg-[#587B18] text-white border-[#587B18]'
                    : 'bg-white text-[#4A5A4A] border-[#DDEADD] hover:bg-[#F0F7E0] hover:text-[#1A4602]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
                {!initialLoading && (
                  <span
                    className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] leading-5 text-center ${
                      active ? 'bg-white/20 text-white' : 'bg-[#F0F7E0] text-[#1A4602]'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            )
          })}
        </div>

        {/* Keterangan tab */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 rounded-xl border border-[#DDEADD] bg-white px-4 py-3">
          <div className="min-w-0">
            <p className="text-sm text-[#1A1F1A]">{tab.desc}</p>
            {statusLine && <p className="text-xs text-[#4A5A4A] mt-0.5">{statusLine}</p>}
          </div>
          <a
            href={tab.sitePath}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:text-[#1A4602] hover:underline shrink-0"
          >
            {tab.siteLabel}
            <FiExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {fallbackWarning && (
          <div className="flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            <FiAlertTriangle className="w-4 h-4 mt-0.5 shrink-0" />
            <span>{fallbackWarning}</span>
          </div>
        )}

        {/* Isi */}
        {initialLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[0, 1, 2].map((i) => (
              <div key={i} className="bg-white rounded-xl border border-[#DDEADD] p-4 animate-pulse space-y-3">
                <div className="h-40 bg-[#F0F7E0] rounded-lg" />
                <div className="h-4 bg-[#F0F7E0] rounded w-2/3" />
                <div className="h-3 bg-[#F7FAF7] rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : query.isError && all.length === 0 ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
              <FiAlertCircle className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1A1F1A]">Komponen gagal dimuat</h3>
            <p className="text-sm text-[#4A5A4A]">{(query.error as Error)?.message || 'Periksa koneksi Anda, lalu coba lagi.'}</p>
            <button
              type="button"
              onClick={() => query.refetch()}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
            >
              Coba Lagi
            </button>
          </div>
        ) : items.length === 0 ? (
          <div className="bg-white rounded-xl border border-dashed border-[#C9D8C9] p-10 text-center space-y-3">
            <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
              <tab.Icon className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-[#1A1F1A]">Belum ada {tab.label.toLowerCase()}</h3>
            <p className="text-sm text-[#4A5A4A] max-w-md mx-auto">
              {activeTab === 'social_link'
                ? 'Tambahkan tautan agar pengunjung bisa mengikuti akun resmi dari footer.'
                : 'Unggah gambar untuk menggantikan tampilan bawaan.'}
            </p>
            <button
              type="button"
              onClick={() => setForm({ item: null })}
              className="inline-flex items-center gap-2 h-9 px-4 rounded-lg bg-[#587B18] hover:bg-[#1A4602] text-white text-sm font-semibold"
            >
              <FiPlus className="w-4 h-4" />
              <span>{addLabel}</span>
            </button>
          </div>
        ) : activeTab === 'social_link' ? (
          <div className="space-y-4">
            <div className="bg-white rounded-xl border border-[#DDEADD] divide-y divide-[#DDEADD]">
              {items.map((item, index) => {
                const busy = busyIds.has(item.id)
                return (
                  <div
                    key={item.id}
                    className={`p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 ${item.is_active ? '' : 'bg-[#FAFBFA]'}`}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-lg border flex items-center justify-center shrink-0 ${
                          item.is_active ? 'bg-[#F0F7E0] border-[#DDEADD] text-[#1A4602]' : 'bg-white border-[#DDEADD] text-[#9AA59A]'
                        }`}
                      >
                        {renderSocialIcon(item.icon, item.key, 'w-5 h-5')}
                      </div>
                      <div className="min-w-0">
                        <p className={`text-sm font-bold capitalize ${item.is_active ? 'text-[#1A1F1A]' : 'text-[#4A5A4A]'}`}>
                          {item.key || 'Tautan'}
                        </p>
                        <a
                          href={item.value || '#'}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-xs text-[#587B18] hover:underline inline-flex items-center gap-1 max-w-full"
                        >
                          <span className="truncate">{item.value}</span>
                          <FiExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 self-end md:self-center">
                      <VisibilitySwitch
                        checked={item.is_active}
                        disabled={busy}
                        label={`Tampilkan ${item.key || 'tautan'} di footer`}
                        onChange={(next) => handleToggle(item, next)}
                      />
                      <span className="w-px h-6 bg-[#DDEADD] mx-1" aria-hidden />
                      <button type="button" className={iconButton} disabled={busy || index === 0} onClick={() => handleMove(item, -1)} aria-label="Naikkan urutan" title="Naikkan">
                        <FiArrowUp className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className={iconButton}
                        disabled={busy || index === items.length - 1}
                        onClick={() => handleMove(item, 1)}
                        aria-label="Turunkan urutan"
                        title="Turunkan"
                      >
                        <FiArrowDown className="w-4 h-4" />
                      </button>
                      <button type="button" className={iconButton} disabled={busy} onClick={() => setForm({ item })} aria-label="Edit" title="Edit">
                        <FiEdit2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        className={`${iconButton} hover:!text-red-600 hover:!bg-red-50`}
                        disabled={busy}
                        onClick={() => handleDelete(item)}
                        aria-label="Hapus"
                        title="Hapus"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
            {/* Pratinjau footer */}
            <div className="rounded-xl bg-[#081501] px-5 py-4 flex flex-wrap items-center gap-3">
              <span className="text-xs font-semibold uppercase tracking-wider text-white/70 mr-1">Pratinjau footer</span>
              {items.filter((i) => i.is_active).length === 0 ? (
                <span className="text-xs text-white/70">Tidak ada ikon yang tampil</span>
              ) : (
                items
                  .filter((i) => i.is_active)
                  .map((i) => (
                    <span key={i.id} title={i.key ?? ''} className="w-9 h-9 rounded-full bg-white/10 text-white flex items-center justify-center">
                      {renderSocialIcon(i.icon, i.key, 'w-4 h-4')}
                    </span>
                  ))
              )}
            </div>
          </div>
        ) : activeTab === 'login_image' && loginItem ? (
          <div className="bg-white rounded-xl border border-[#DDEADD] overflow-hidden grid md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
            <div className="relative aspect-[4/3] md:aspect-auto md:min-h-[320px]">
              <AssetImage src={resolveSystemAssetUrl(loginItem.value)} className="absolute inset-0 w-full h-full" />
              {!loginItem.is_active && (
                <span className="absolute top-3 left-3 rounded-full bg-gray-700/90 px-2.5 py-1 text-[11px] font-semibold text-white">Disembunyikan</span>
              )}
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="space-y-1">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">Teks di halaman masuk</p>
                <h3 className="text-lg font-bold text-[#1A1F1A]">{loginItem.title || 'Judul bawaan'}</h3>
                <p className="text-sm text-[#4A5A4A]">{loginItem.subtitle || 'Subjudul bawaan'}</p>
              </div>
              {loginItem.updated_at && (
                <p className="text-xs text-[#4A5A4A]">
                  Diperbarui{' '}
                  {new Date(loginItem.updated_at).toLocaleString('id-ID', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </p>
              )}
              <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#DDEADD]">
                <VisibilitySwitch
                  checked={loginItem.is_active}
                  disabled={busyIds.has(loginItem.id)}
                  label="Tampilkan gambar login"
                  onChange={(next) => handleToggle(loginItem, next)}
                />
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setForm({ item: loginItem })}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DDEADD] text-sm font-semibold text-[#1A1F1A] hover:bg-[#F0F7E0]"
                  >
                    <FiEdit2 className="w-4 h-4" /> Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(loginItem)}
                    disabled={busyIds.has(loginItem.id)}
                    className="inline-flex items-center gap-1.5 h-9 px-3.5 rounded-lg border border-[#DDEADD] text-sm font-semibold text-red-600 hover:bg-red-50 hover:border-red-200"
                  >
                    <FiTrash2 className="w-4 h-4" /> Hapus
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {items.map((item, index) => {
              const busy = busyIds.has(item.id)
              return (
                <article
                  key={item.id}
                  className={`bg-white rounded-xl border overflow-hidden flex flex-col transition-shadow hover:shadow-md ${
                    item.is_active ? 'border-[#DDEADD]' : 'border-dashed border-[#C9D0C9]'
                  }`}
                >
                  {/* Pratinjau seperti di beranda */}
                  <div className={`relative aspect-[16/9] ${item.is_active ? '' : 'grayscale-[60%] opacity-80'}`}>
                    <AssetImage src={resolveSystemAssetUrl(item.value)} className="absolute inset-0 w-full h-full" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent pointer-events-none" />
                    <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold text-[#1A4602]">
                      Slide {index + 1}
                    </span>
                    {!item.is_active && (
                      <span className="absolute top-3 right-3 rounded-full bg-gray-700/90 px-2.5 py-1 text-[11px] font-semibold text-white">
                        Disembunyikan
                      </span>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-4 text-white pointer-events-none">
                      <p className="text-sm font-bold leading-snug line-clamp-2">{item.title || 'Temukan Potensi Anda'}</p>
                      <p className="text-xs text-[#C9D829] line-clamp-1">{item.subtitle || 'di Digital Agtech Indonesia'}</p>
                    </div>
                  </div>
                  <div className="p-4 flex-1 flex flex-col gap-3">
                    <p className={`text-xs line-clamp-2 min-h-[2rem] ${item.description ? 'text-[#4A5A4A]' : 'text-[#4A5A4A]/60 italic'}`}>
                      {item.description || 'Deskripsi bawaan dipakai.'}
                    </p>
                    <div className="mt-auto flex items-center justify-between gap-2 pt-3 border-t border-[#DDEADD]">
                      <VisibilitySwitch
                        checked={item.is_active}
                        disabled={busy}
                        label={`Tampilkan slide ${index + 1}`}
                        onChange={(next) => handleToggle(item, next)}
                      />
                      <div className="flex items-center gap-1.5">
                        <button type="button" className={iconButton} disabled={busy || index === 0} onClick={() => handleMove(item, -1)} aria-label="Geser ke kiri" title="Tampil lebih awal">
                          <FiArrowLeft className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          className={iconButton}
                          disabled={busy || index === items.length - 1}
                          onClick={() => handleMove(item, 1)}
                          aria-label="Geser ke kanan"
                          title="Tampil lebih akhir"
                        >
                          <FiArrowRight className="w-4 h-4" />
                        </button>
                        <button type="button" className={iconButton} disabled={busy} onClick={() => setForm({ item })} aria-label="Edit slide" title="Edit">
                          <FiEdit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          className={`${iconButton} hover:!text-red-600 hover:!bg-red-50`}
                          disabled={busy}
                          onClick={() => handleDelete(item)}
                          aria-label="Hapus slide"
                          title="Hapus"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {form && (
        <ComponentFormModal
          type={activeTab}
          item={form.item}
          newOrder={nextOrder(items)}
          onClose={() => setForm(null)}
          onSaved={() => {
            setForm(null)
            refreshAll()
          }}
        />
      )}
    </DashboardLayout>
  )
}

export default SystemComponents
