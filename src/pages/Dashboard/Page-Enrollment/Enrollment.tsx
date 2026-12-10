import React, { useEffect, useMemo, useState } from 'react'
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  ClipboardCheck,
  Clock,
  Eye,
  Hourglass,
  ImageIcon,
  RefreshCw,
  Search,
  Ticket,
  X,
  XCircle,
} from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../../components/DashboardLayout'
import getAssetUrl from '../../../utils/url/getAssetUrl'
import ReviewDrawer from './components/ReviewDrawer'
import StatusBadge from './components/StatusBadge'
import { useMentorPayments, useVerifyPayment } from './hooks/useEnrollmentReview'
import {
  approvedRevenue,
  countByStatus,
  filterItems,
  initials,
  isLate,
  relativeTime,
  reviewQueue,
  rupiah,
  sortItems,
  type ReviewFilter,
  type ReviewItem,
  type ReviewSort,
} from './reviewUtils'

const PAGE_SIZE = 8

const FILTERS: { key: ReviewFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'review', label: 'Perlu verifikasi' },
  { key: 'awaiting_proof', label: 'Menunggu bukti' },
  { key: 'approved', label: 'Disetujui' },
  { key: 'rejected', label: 'Ditolak' },
]

const SORTS: { key: ReviewSort; label: string }[] = [
  { key: 'priority', label: 'Prioritas' },
  { key: 'newest', label: 'Terbaru' },
  { key: 'oldest', label: 'Terlama' },
]

function Thumb({ src, title }: { src: string; title: string }) {
  const [failed, setFailed] = useState(false)
  const url = src ? getAssetUrl(src) : ''
  if (!url || failed) {
    return (
      <span className="flex h-10 w-14 shrink-0 items-center justify-center rounded-lg bg-[#F0F7E0] text-[#587B18]" aria-hidden="true">
        <ImageIcon className="h-4 w-4" />
      </span>
    )
  }
  return <img src={url} alt="" title={title} onError={() => setFailed(true)} className="h-10 w-14 shrink-0 rounded-lg object-cover" />
}

function Amount({ item }: { item: ReviewItem }) {
  return (
    <div className="whitespace-nowrap">
      <span className="font-semibold text-[#1A1F1A]">{rupiah(item.finalAmount)}</span>
      {item.discountAmount > 0 && (
        <span className="mt-0.5 flex items-center gap-1 text-[11px] text-[#587B18]">
          <Ticket className="h-3 w-3" aria-hidden="true" />
          <span className="text-[#4A5A4A] line-through">{rupiah(item.originalAmount)}</span>
        </span>
      )}
    </div>
  )
}

function Waited({ item, now }: { item: ReviewItem; now: Date }) {
  const late = isLate(item, now)
  return (
    <span className={`inline-flex items-center gap-1 whitespace-nowrap text-xs ${late ? 'font-semibold text-amber-700' : 'text-[#4A5A4A]'}`}>
      {late && <AlertTriangle className="h-3 w-3" aria-hidden="true" />}
      {item.status === 'awaiting_proof' ? `Daftar ${relativeTime(item.createdAt ?? item.submittedAt, now)}` : relativeTime(item.submittedAt, now)}
    </span>
  )
}

const Enrollment: React.FC = () => {
  const { data: items = [], isLoading, isFetching, error, refetch, dataUpdatedAt } = useMentorPayments()
  const verify = useVerifyPayment()

  const [filter, setFilter] = useState<ReviewFilter>('all')
  const [sort, setSort] = useState<ReviewSort>('priority')
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(1)
  const [openId, setOpenId] = useState<string | null>(null)
  const [now, setNow] = useState(() => new Date())

  // Waktu relatif ("5 menit lalu") ikut bergerak
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 30_000)
    return () => clearInterval(t)
  }, [])

  const counts = useMemo(() => countByStatus(items), [items])
  const revenue = useMemo(() => approvedRevenue(items), [items])
  const queue = useMemo(() => reviewQueue(items), [items])
  const visible = useMemo(() => sortItems(filterItems(items, filter, query), sort), [items, filter, query, sort])

  const totalPages = Math.max(1, Math.ceil(visible.length / PAGE_SIZE))
  const currentPage = Math.min(page, totalPages)
  const pageItems = visible.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE)

  useEffect(() => setPage(1), [filter, query, sort])

  const openItem = openId ? items.find((i) => i.id === openId) ?? null : null
  const navList = openItem && visible.some((i) => i.id === openItem.id) ? visible : openItem ? [openItem] : []
  const openIndex = openItem ? navList.findIndex((i) => i.id === openItem.id) : -1

  // Halaman ikut pindah saat menelusuri lewat panel
  useEffect(() => {
    if (openIndex >= 0 && navList === visible) setPage(Math.floor(openIndex / PAGE_SIZE) + 1)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openIndex])

  const oldest = queue[0]

  const startReview = () => {
    if (!oldest) return
    setFilter('review')
    setSort('priority')
    setQuery('')
    setOpenId(oldest.id)
  }

  const handleVerify = async (status: 'approved' | 'rejected') => {
    if (!openItem) return
    const current = openItem
    const next = queue.find((i) => i.id !== current.id)
    try {
      await verify.mutateAsync({ id: current.id, status })
      const done =
        status === 'approved'
          ? `Pembayaran ${current.participant} disetujui, akses kursus dibuka.`
          : `Pembayaran ${current.participant} ditolak, peserta dapat mengunggah bukti ulang.`
      // Kiri bawah agar tidak menutupi tombol di panel tinjau
      toast.success(next ? `${done} Lanjut ke ${next.participant}.` : `${done} Semua pembayaran sudah ditinjau.`, {
        position: 'bottom-left',
      })
      setOpenId(next ? next.id : null)
    } catch (err) {
      toast.error((err as Error).message || 'Gagal memverifikasi pembayaran', { position: 'bottom-left' })
    }
  }

  const stats: { key: ReviewFilter; label: string; value: number; sub: string; Icon: typeof Clock; tone: string }[] = [
    {
      key: 'review',
      label: 'Perlu verifikasi',
      value: counts.review,
      sub: counts.review ? `Terlama ${relativeTime(oldest?.submittedAt ?? null, now)}` : 'Tidak ada antrian',
      Icon: Clock,
      tone: counts.review ? 'bg-amber-50 text-amber-700' : 'bg-[#F0F7E0] text-[#587B18]',
    },
    { key: 'awaiting_proof', label: 'Menunggu bukti', value: counts.awaiting_proof, sub: 'Belum mengunggah transfer', Icon: Hourglass, tone: 'bg-[#F7FAF7] text-[#4A5A4A]' },
    { key: 'approved', label: 'Disetujui', value: counts.approved, sub: `${rupiah(revenue)} diterima`, Icon: CheckCircle2, tone: 'bg-[#F0F7E0] text-[#587B18]' },
    { key: 'rejected', label: 'Ditolak', value: counts.rejected, sub: 'Bisa unggah ulang', Icon: XCircle, tone: 'bg-red-50 text-red-600' },
  ]

  return (
    <DashboardLayout title="Pendaftaran">
      <div className="w-full space-y-6">
        {/* Judul */}
        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#1A1F1A] sm:text-2xl">Verifikasi Pendaftaran & Pembayaran</h2>
            <p className="mt-1 text-sm text-[#4A5A4A]">Cocokkan bukti transfer dengan mutasi rekening, lalu buka akses kursus peserta.</p>
          </div>
          <div className="flex items-center gap-3 self-start sm:self-auto">
            {dataUpdatedAt > 0 && (
              <span className="text-xs text-[#4A5A4A]" aria-live="polite">
                Diperbarui {relativeTime(new Date(dataUpdatedAt), now)}
              </span>
            )}
            <button
              type="button"
              onClick={() => refetch()}
              disabled={isFetching}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#DDEADD] bg-white px-3 py-2 text-sm font-semibold text-[#1A1F1A] hover:bg-[#F7FAF7] disabled:opacity-60"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#587B18] ${isFetching ? 'animate-spin' : ''}`} />
              Segarkan
            </button>
          </div>
        </div>

        {/* Ajakan tindakan */}
        {!isLoading && !error && (
          counts.review > 0 ? (
            <div className="flex flex-col gap-4 rounded-2xl bg-gradient-to-br from-[#1A4602] to-[#587B18] p-5 text-white sm:flex-row sm:items-center">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
                <ClipboardCheck className="h-5 w-5 text-[#C9D829]" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">
                  {counts.review} pembayaran menunggu verifikasi Anda
                </p>
                <p className="mt-0.5 text-sm text-white/80">
                  Terlama dari {oldest?.participant} · {relativeTime(oldest?.submittedAt ?? null, now)}. Peserta baru bisa belajar setelah Anda menyetujui.
                </p>
              </div>
              <button
                type="button"
                onClick={startReview}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#C9D829] px-4 py-2.5 text-sm font-semibold text-[#1A1F1A] hover:bg-[#d6e23f]"
              >
                Mulai tinjau <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          ) : items.length > 0 ? (
            <div className="flex items-center gap-3 rounded-2xl border border-[#D6DFBD] bg-[#F4F7EA] px-5 py-4">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-[#587B18]" />
              <p className="text-sm text-[#1A1F1A]">
                <span className="font-semibold">Semua beres.</span> Tidak ada bukti transfer yang menunggu verifikasi.
              </p>
            </div>
          ) : null
        )}

        {/* Ringkasan (bisa diklik untuk memfilter) */}
        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          {stats.map(({ key, label, value, sub, Icon, tone }) => {
            const active = filter === key
            return (
              <button
                key={key}
                type="button"
                onClick={() => setFilter(active ? 'all' : key)}
                aria-pressed={active}
                className={`rounded-2xl border bg-white p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18] ${
                  active ? 'border-[#587B18] ring-1 ring-[#587B18]' : 'border-[#DDEADD]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`flex h-8 w-8 items-center justify-center rounded-lg ${tone}`}>
                    <Icon className="h-4 w-4" />
                  </span>
                  {active && <span className="text-[11px] font-semibold text-[#587B18]">Difilter</span>}
                </div>
                <p className="mt-3 text-2xl font-bold text-[#1A1F1A]">{isLoading ? '–' : value}</p>
                <p className="text-sm font-medium text-[#1A1F1A]">{label}</p>
                <p className="mt-0.5 truncate text-xs text-[#4A5A4A]">{isLoading ? ' ' : sub}</p>
              </button>
            )
          })}
        </div>

        {/* Daftar */}
        <section className="rounded-2xl border border-[#DDEADD] bg-white shadow-sm">
          <div className="flex flex-col gap-3 border-b border-[#DDEADD] p-4 sm:p-5">
            <div className="flex flex-col gap-3 xl:flex-row xl:items-center xl:justify-between">
              <div className="-mx-1 flex gap-1 overflow-x-auto px-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" role="tablist" aria-label="Filter status">
                {FILTERS.map((f) => {
                  const active = filter === f.key
                  return (
                    <button
                      key={f.key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setFilter(f.key)}
                      className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                        active ? 'bg-[#F0F7E0] text-[#1A4602]' : 'text-[#4A5A4A] hover:bg-[#F7FAF7]'
                      }`}
                    >
                      {f.label}
                      <span
                        className={`rounded-full px-1.5 text-[10px] ${
                          active ? 'bg-[#587B18] text-white' : f.key === 'review' && counts.review ? 'bg-amber-100 text-amber-800' : 'bg-[#F7FAF7] text-[#4A5A4A]'
                        }`}
                      >
                        {counts[f.key]}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="flex gap-2">
                <div className="relative flex-1 xl:w-64 xl:flex-none">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#4A5A4A]" aria-hidden="true" />
                  <input
                    type="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Cari peserta, kursus, kode…"
                    aria-label="Cari pembayaran"
                    className="h-9 w-full rounded-xl border border-[#DDEADD] pl-9 pr-8 text-sm outline-none focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/20"
                  />
                  {query && (
                    <button type="button" onClick={() => setQuery('')} className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-[#4A5A4A] hover:bg-[#F7FAF7]" aria-label="Hapus pencarian">
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value as ReviewSort)}
                  aria-label="Urutkan"
                  className="h-9 rounded-xl border border-[#DDEADD] bg-white px-2.5 text-sm text-[#1A1F1A] outline-none focus:border-[#587B18]"
                >
                  {SORTS.map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-5">
            {error ? (
              <div className="flex flex-col items-center rounded-xl border border-amber-200 bg-amber-50/70 px-4 py-10 text-center">
                <AlertTriangle className="h-7 w-7 text-amber-600" />
                <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">Data pembayaran gagal dimuat</p>
                <p className="mt-1 text-xs text-[#4A5A4A]">{(error as Error).message}</p>
                <button type="button" onClick={() => refetch()} className="mt-3 rounded-xl border border-[#DDEADD] bg-white px-3 py-1.5 text-xs font-semibold hover:bg-[#F7FAF7]">
                  Coba lagi
                </button>
              </div>
            ) : isLoading ? (
              <div className="space-y-2" aria-busy="true" aria-label="Memuat data pembayaran">
                {Array.from({ length: 4 }).map((_, i) => (
                  <div key={i} className="h-16 animate-pulse rounded-xl bg-[#F7FAF7]" />
                ))}
              </div>
            ) : pageItems.length === 0 ? (
              <div className="flex flex-col items-center rounded-xl border border-dashed border-[#DDEADD] bg-[#F7FAF7] px-4 py-12 text-center">
                <ClipboardCheck className="h-8 w-8 text-[#587B18]/60" />
                <p className="mt-2 text-sm font-semibold text-[#1A1F1A]">
                  {items.length === 0 ? 'Belum ada pendaftaran berbayar' : 'Tidak ada yang cocok'}
                </p>
                <p className="mt-1 max-w-sm text-xs text-[#4A5A4A]">
                  {items.length === 0
                    ? 'Saat peserta membeli kursus Anda dan mengunggah bukti transfer, pembayarannya muncul di sini untuk diverifikasi.'
                    : 'Coba ubah filter atau kata pencarian.'}
                </p>
                {items.length > 0 && (filter !== 'all' || query) && (
                  <button
                    type="button"
                    onClick={() => {
                      setFilter('all')
                      setQuery('')
                    }}
                    className="mt-3 text-xs font-semibold text-[#587B18] underline"
                  >
                    Tampilkan semua
                  </button>
                )}
              </div>
            ) : (
              <>
                {/* Layar lebar */}
                <div className="hidden overflow-hidden rounded-xl border border-[#DDEADD] lg:block">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="border-b border-[#DDEADD] bg-[#F7FAF7] text-[11px] font-semibold uppercase tracking-wider text-[#4A5A4A]">
                        <th className="px-4 py-3">Peserta & kursus</th>
                        <th className="px-4 py-3">Nominal</th>
                        <th className="px-4 py-3">Waktu</th>
                        <th className="px-4 py-3">Status</th>
                        <th className="px-4 py-3 text-right">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DDEADD] text-sm">
                      {pageItems.map((item) => {
                        const isReview = item.status === 'review'
                        return (
                          <tr
                            key={item.id}
                            onClick={() => setOpenId(item.id)}
                            className={`cursor-pointer transition-colors hover:bg-[#F7FAF7] ${isReview ? 'bg-amber-50/30' : ''} ${openId === item.id ? 'bg-[#F0F7E0]' : ''}`}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <Thumb src={item.courseThumbnail} title={item.course} />
                                <div className="min-w-0">
                                  <p className="flex items-center gap-2 font-semibold text-[#1A1F1A]">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#F0F7E0] text-[10px] font-bold text-[#1A4602]" aria-hidden="true">
                                      {initials(item.participant)}
                                    </span>
                                    <span className="truncate">{item.participant}</span>
                                  </p>
                                  <p className="mt-0.5 line-clamp-1 text-xs text-[#4A5A4A]">{item.course}</p>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3">
                              <Amount item={item} />
                            </td>
                            <td className="px-4 py-3">
                              <Waited item={item} now={now} />
                            </td>
                            <td className="px-4 py-3">
                              <StatusBadge status={item.status} />
                            </td>
                            <td className="px-4 py-3 text-right">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation()
                                  setOpenId(item.id)
                                }}
                                className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold ${
                                  isReview ? 'bg-[#587B18] text-white hover:bg-[#1A4602]' : 'text-[#587B18] hover:bg-[#F0F7E0]'
                                }`}
                              >
                                {isReview ? <ClipboardCheck className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                                {isReview ? 'Tinjau' : 'Detail'}
                              </button>
                            </td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Layar sempit: kartu */}
                <ul className="grid gap-2 sm:grid-cols-2 lg:hidden">
                  {pageItems.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setOpenId(item.id)}
                        className={`w-full rounded-xl border p-3 text-left transition-colors hover:bg-[#F7FAF7] ${
                          item.status === 'review' ? 'border-amber-200 bg-amber-50/30' : 'border-[#DDEADD]'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <Thumb src={item.courseThumbnail} title={item.course} />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-start justify-between gap-2">
                              <p className="truncate font-semibold text-[#1A1F1A]">{item.participant}</p>
                              <StatusBadge status={item.status} />
                            </div>
                            <p className="mt-0.5 line-clamp-1 text-xs text-[#4A5A4A]">{item.course}</p>
                            <div className="mt-2 flex items-end justify-between gap-2">
                              <Amount item={item} />
                              <Waited item={item} now={now} />
                            </div>
                          </div>
                        </div>
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="flex flex-col items-center justify-between gap-2 pt-4 text-xs text-[#4A5A4A] sm:flex-row">
                  <span>
                    Menampilkan {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, visible.length)} dari {visible.length} pembayaran
                  </span>
                  {totalPages > 1 && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={currentPage <= 1}
                        onClick={() => setPage(currentPage - 1)}
                        className="rounded-lg border border-[#DDEADD] p-1.5 hover:bg-[#F7FAF7] disabled:opacity-40"
                        aria-label="Halaman sebelumnya"
                      >
                        <ChevronLeft className="h-4 w-4" />
                      </button>
                      <span className="px-2">
                        {currentPage} / {totalPages}
                      </span>
                      <button
                        type="button"
                        disabled={currentPage >= totalPages}
                        onClick={() => setPage(currentPage + 1)}
                        className="rounded-lg border border-[#DDEADD] p-1.5 hover:bg-[#F7FAF7] disabled:opacity-40"
                        aria-label="Halaman berikutnya"
                      >
                        <ChevronRight className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </section>
      </div>

      {openItem && openIndex >= 0 && (
        <ReviewDrawer
          item={openItem}
          position={{ index: openIndex, total: navList.length }}
          onPrev={openIndex > 0 ? () => setOpenId(navList[openIndex - 1].id) : undefined}
          onNext={openIndex < navList.length - 1 ? () => setOpenId(navList[openIndex + 1].id) : undefined}
          onClose={() => setOpenId(null)}
          onVerify={handleVerify}
          verifying={verify.isPending}
        />
      )}
    </DashboardLayout>
  )
}

export default Enrollment
