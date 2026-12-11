import React, { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AlertCircle, BellOff, Check, CheckCheck, ChevronRight, PartyPopper, RefreshCw, Search, Trash2, X } from 'lucide-react'
import { toast } from 'react-toastify'
import DashboardLayout from '../../components/DashboardLayout'
import { Button } from '../../components/ui/button'
import { confirmDialog } from '../../components/ui/confirm-dialog'
import NotificationAvatar from '../../components/notifications/NotificationAvatar'
import { KIND_ICON, notificationVisual } from '../../components/notifications/notificationVisual'
import {
  countUnread,
  dateGroup,
  describeNotification,
  groupByDate,
  notificationSetup,
  relativeTime,
  useNotificationActions,
  useNotifications,
  type NotificationKind,
  type NotificationRecord,
  type NotificationView,
} from '../../hooks/queries/notifications'

type TabKey = 'all' | 'unread' | NotificationKind

const NO_NOTIFICATIONS: NotificationRecord[] = []
const PAGE_SIZE = 20

function fullTime(iso?: string) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

const Notifications: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabKey>('all')
  const [search, setSearch] = useState('')
  const [limit, setLimit] = useState(PAGE_SIZE)
  const [now, setNow] = useState(() => Date.now())

  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || 'participant'
  const setup = notificationSetup(role)

  // Query bersama dengan lonceng di header: perubahan di sini langsung terlihat di badge
  const notificationsQuery = useNotifications()
  const actions = useNotificationActions()
  const notifications = notificationsQuery.data ?? NO_NOTIFICATIONS
  // Skeleton hanya saat pertama memuat; polling 30 detik tidak membuat daftar berkedip
  const initialLoading = notificationsQuery.isPending
  const refreshing = notificationsQuery.isFetching && !initialLoading

  useEffect(() => {
    const tick = window.setInterval(() => setNow(Date.now()), 60_000)
    return () => window.clearInterval(tick)
  }, [])
  useEffect(() => setLimit(PAGE_SIZE), [activeTab, search])

  const items = useMemo(() => notifications.map((n) => ({ record: n, view: describeNotification(n) })), [notifications])

  const unreadCount = countUnread(notifications)
  const todayCount = items.filter((i) => dateGroup(i.record.created_at, now) === 'Hari ini').length
  const countOf = (kind: NotificationKind) => items.filter((i) => i.view.kind === kind).length
  const unreadOf = (kind: NotificationKind) => items.filter((i) => i.view.kind === kind && !i.record.read_at).length

  const menu: Array<{ key: TabKey; label: string; hint: string; total: number; unread: number }> = [
    { key: 'all', label: 'Semua Notifikasi', hint: 'Seluruh pemberitahuan', total: items.length, unread: unreadCount },
    { key: 'unread', label: 'Belum Dibaca', hint: 'Perlu perhatian Anda', total: unreadCount, unread: 0 },
    ...setup.categories.map((c) => ({ key: c.kind as TabKey, label: c.label, hint: c.hint, total: countOf(c.kind), unread: unreadOf(c.kind) })),
  ]
  const active = menu.find((m) => m.key === activeTab) ?? menu[0]

  const q = search.trim().toLowerCase()
  const filtered = items.filter(({ record, view }) => {
    if (activeTab === 'unread' && record.read_at) return false
    if (activeTab !== 'all' && activeTab !== 'unread' && view.kind !== activeTab) return false
    if (!q) return true
    return `${view.title} ${view.body ?? ''} ${view.label}`.toLowerCase().includes(q)
  })
  const shown = filtered.slice(0, limit)
  const groups = groupByDate(shown, (i) => i.record.created_at, now)
  const activeUnread = filtered.filter((i) => !i.record.read_at)

  const handleMarkAsRead = (id: string) => actions.markRead(id).catch(() => toast.error('Gagal menandai notifikasi'))

  // "Lihat rincian": tandai dibaca lalu buka halaman tujuan
  const handleOpen = (record: NotificationRecord, view: NotificationView) => {
    if (!record.read_at) actions.markRead(record.id).catch(() => {})
    if (view.link) navigate(view.link, view.linkState ? { state: view.linkState } : undefined)
  }

  const handleDelete = async (id: string) => {
    try {
      await actions.remove(id)
      toast.success('Notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus notifikasi')
    }
  }

  const handleMarkAll = async () => {
    try {
      // Di kategori tertentu hanya notifikasi kategori itu yang ditandai
      if (activeTab === 'all' || activeTab === 'unread' || activeUnread.length === unreadCount) await actions.markAllRead()
      else await Promise.all(activeUnread.map((i) => actions.markRead(i.record.id)))
      toast.success('Notifikasi ditandai sudah dibaca')
    } catch {
      toast.error('Gagal memperbarui notifikasi')
    }
  }

  const handleClearAll = async () => {
    const confirmed = await confirmDialog({
      title: 'Hapus semua notifikasi?',
      text: `${notifications.length} notifikasi akan dihapus permanen dan tidak bisa dikembalikan.`,
      confirmText: 'Ya, hapus semua',
    })
    if (!confirmed) return
    try {
      await actions.clearAll()
      setActiveTab('all')
      toast.success('Semua notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus semua notifikasi')
    }
  }

  return (
    <DashboardLayout title="Notifikasi">
      <div className="space-y-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-xl font-bold text-[#1A1F1A] sm:text-2xl">Notifikasi</h1>
            <p className="text-sm text-[#4A5A4A]">{setup.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => notificationsQuery.refetch()} disabled={notificationsQuery.isFetching}>
              <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Memuat…' : 'Muat ulang'}</span>
            </Button>
            {notifications.length > 0 && (
              <Button variant="ghost" size="sm" onClick={handleClearAll} className="text-red-600 hover:bg-red-50 hover:text-red-700">
                <Trash2 className="h-4 w-4" />
                <span>Hapus semua</span>
              </Button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-[260px_minmax(0,1fr)]">
          {/* Menu kategori */}
          <aside className="min-w-0 lg:sticky lg:top-20 lg:self-start">
            <nav aria-label="Kategori notifikasi" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1 lg:mx-0 lg:block lg:space-y-1 lg:overflow-visible lg:rounded-2xl lg:border lg:border-[#DDEADD] lg:bg-white lg:p-2">
              {menu.map((m) => {
                const Icon = KIND_ICON[m.key]
                const selected = activeTab === m.key
                return (
                  <button
                    key={m.key}
                    type="button"
                    onClick={() => setActiveTab(m.key)}
                    aria-current={selected ? 'page' : undefined}
                    className={`flex flex-shrink-0 items-center gap-3 rounded-xl border px-3 py-2 text-left transition-colors lg:w-full lg:border-transparent ${
                      selected ? 'border-[#587B18] bg-[#F0F7E0] lg:border-transparent' : 'border-[#DDEADD] bg-white hover:bg-[#F7FAF7]'
                    }`}
                  >
                    <span className={`hidden h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg lg:flex ${selected ? 'bg-[#587B18] text-white' : 'bg-[#F7FAF7] text-[#587B18]'}`}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className={`block whitespace-nowrap text-sm ${selected ? 'font-bold text-[#1A4602]' : 'font-semibold text-[#1A1F1A]'}`}>{m.label}</span>
                      <span className="hidden truncate text-[11px] text-[#4A5A4A] lg:block">{m.hint}</span>
                    </span>
                    {m.unread > 0 ? (
                      <span className="rounded-full bg-red-500 px-1.5 text-[11px] font-bold leading-5 text-white" title={`${m.unread} belum dibaca`}>
                        {m.unread}
                      </span>
                    ) : (
                      <span className="text-xs tabular-nums text-[#4A5A4A]">{m.total}</span>
                    )}
                  </button>
                )
              })}
            </nav>

            <dl className="mt-3 hidden grid-cols-2 gap-2 lg:grid">
              <div className="rounded-xl border border-[#DDEADD] bg-white p-3">
                <dt className="text-[11px] text-[#4A5A4A]">Belum dibaca</dt>
                <dd className="text-lg font-bold tabular-nums text-[#1A1F1A]">{unreadCount}</dd>
              </div>
              <div className="rounded-xl border border-[#DDEADD] bg-white p-3">
                <dt className="text-[11px] text-[#4A5A4A]">Hari ini</dt>
                <dd className="text-lg font-bold tabular-nums text-[#1A1F1A]">{todayCount}</dd>
              </div>
            </dl>
          </aside>

          {/* Daftar */}
          <section className="min-w-0 overflow-hidden rounded-2xl border border-[#DDEADD] bg-white">
            <header className="flex flex-col gap-3 border-b border-[#EEF3EE] p-4 sm:flex-row sm:items-center">
              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-[#1A1F1A]">{active.label}</h2>
                <p className="text-xs text-[#4A5A4A]">
                  {filtered.length} notifikasi{activeUnread.length ? ` · ${activeUnread.length} belum dibaca` : ''}
                </p>
              </div>
              <label className="relative block sm:w-56">
                <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#4A5A4A]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari notifikasi…"
                  aria-label="Cari notifikasi"
                  className="h-9 w-full rounded-lg border border-[#DDEADD] bg-[#F7FAF7] pl-8 pr-8 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#587B18]/40"
                />
                {search && (
                  <button type="button" onClick={() => setSearch('')} aria-label="Hapus pencarian" className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-0.5 text-[#4A5A4A] hover:bg-[#EEF3EE]">
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </label>
              {activeUnread.length > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAll}
                  className="inline-flex h-9 flex-shrink-0 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold text-[#587B18] hover:bg-[#F0F7E0] hover:text-[#1A4602]"
                >
                  <CheckCheck className="h-4 w-4" /> Tandai semua dibaca
                </button>
              )}
            </header>

            {initialLoading ? (
              <ul className="divide-y divide-[#EEF3EE]" aria-busy="true">
                {[0, 1, 2, 3].map((i) => (
                  <li key={i} className="flex animate-pulse gap-4 p-4">
                    <span className="h-12 w-12 rounded-2xl bg-[#F0F7E0]" />
                    <span className="flex-1 space-y-2 pt-1">
                      <span className="block h-3 w-1/4 rounded bg-[#F0F7E0]" />
                      <span className="block h-4 w-2/3 rounded bg-[#F7FAF7]" />
                      <span className="block h-3 w-1/2 rounded bg-[#F7FAF7]" />
                    </span>
                  </li>
                ))}
              </ul>
            ) : notificationsQuery.isError && notifications.length === 0 ? (
              <div className="space-y-3 p-10 text-center">
                <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <AlertCircle className="h-6 w-6" />
                </span>
                <h3 className="text-base font-bold text-[#1A1F1A]">Notifikasi gagal dimuat</h3>
                <p className="text-sm text-[#4A5A4A]">Periksa koneksi Anda, lalu coba lagi.</p>
                <Button size="sm" onClick={() => notificationsQuery.refetch()}>
                  Coba lagi
                </Button>
              </div>
            ) : filtered.length === 0 ? (
              <div className="space-y-2 p-12 text-center">
                <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F7E0] text-[#587B18]">
                  {activeTab === 'unread' && items.length > 0 ? <PartyPopper className="h-6 w-6" /> : <BellOff className="h-6 w-6" />}
                </span>
                <h3 className="text-base font-bold text-[#1A1F1A]">
                  {q ? 'Tidak ditemukan' : activeTab === 'unread' && items.length > 0 ? 'Semua sudah dibaca' : 'Belum ada notifikasi'}
                </h3>
                <p className="text-sm text-[#4A5A4A]">
                  {q ? `Tidak ada notifikasi yang cocok dengan "${search.trim()}".` : activeTab === 'all' ? 'Pemberitahuan terbaru Anda akan muncul di sini.' : 'Tidak ada notifikasi di kategori ini.'}
                </p>
              </div>
            ) : (
              <>
                {groups.map((g) => (
                  <div key={g.label}>
                    <h3 className="border-b border-[#EEF3EE] bg-[#F7FAF7] px-4 py-1.5 text-[11px] font-bold uppercase tracking-wider text-[#4A5A4A]">{g.label}</h3>
                    <ul className="divide-y divide-[#EEF3EE]">
                      {g.items.map(({ record, view }) => {
                        const unread = !record.read_at
                        const { chip } = notificationVisual(view)
                        return (
                          <li key={record.id} className={`group flex flex-col gap-3 p-4 transition-colors sm:flex-row sm:items-center ${unread ? 'bg-[#F4F7EA]/70' : 'hover:bg-[#F7FAF7]'}`}>
                            <div className="flex min-w-0 flex-1 items-start gap-3.5">
                              <NotificationAvatar view={view} unread={unread} />
                              <div className="min-w-0 flex-1 space-y-0.5">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span className={`rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wide ${chip}`}>{view.label}</span>
                                  <time dateTime={record.created_at} title={fullTime(record.created_at)} className="text-xs text-[#4A5A4A]">
                                    {relativeTime(record.created_at, now)}
                                  </time>
                                </div>
                                <p className={`text-sm text-[#1A1F1A] ${unread ? 'font-bold' : 'font-medium'}`}>{view.title}</p>
                                {view.body && <p className="text-xs text-[#4A5A4A]">{view.body}</p>}
                              </div>
                            </div>

                            <div className="flex flex-shrink-0 items-center gap-1.5 self-end pl-[62px] sm:self-center sm:pl-0">
                              {unread && (
                                <button
                                  type="button"
                                  onClick={() => handleMarkAsRead(record.id)}
                                  title="Tandai sudah dibaca"
                                  aria-label="Tandai sudah dibaca"
                                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#587B18] hover:bg-[#F0F7E0] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                                >
                                  <Check className="h-4 w-4" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => handleDelete(record.id)}
                                title="Hapus notifikasi"
                                aria-label="Hapus notifikasi"
                                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#4A5A4A] hover:bg-red-50 hover:text-red-600 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                              >
                                <Trash2 className="h-4 w-4" />
                              </button>
                              {view.link && (
                                <button
                                  type="button"
                                  onClick={() => handleOpen(record, view)}
                                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-[#587B18] px-3 text-xs font-semibold text-[#1A4602] hover:bg-[#587B18] hover:text-white"
                                >
                                  Lihat rincian <ChevronRight className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  </div>
                ))}
                {filtered.length > shown.length && (
                  <div className="border-t border-[#EEF3EE] p-3 text-center">
                    <button type="button" onClick={() => setLimit((l) => l + PAGE_SIZE)} className="text-sm font-semibold text-[#587B18] hover:text-[#1A4602]">
                      Tampilkan lebih banyak ({filtered.length - shown.length} lagi)
                    </button>
                  </div>
                )}
              </>
            )}
          </section>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default Notifications
