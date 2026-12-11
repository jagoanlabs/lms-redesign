import React, { useMemo, useState } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import {
  FiAlertCircle,
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiClipboard,
  FiCreditCard,
  FiRefreshCw,
  FiTrash2,
  FiUserPlus,
  FiXCircle,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../components/DashboardLayout'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { confirmDialog } from '../../components/ui/confirm-dialog'
import {
  clearAllNotifications,
  deleteNotification,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../../utils/api/content/Notification'
import {
  countUnread,
  describeNotification,
  notificationKeys,
  useNotifications,
  type NotificationKind,
  type NotificationRecord,
  type NotificationView,
} from '../../hooks/queries/notifications'

type TabKey = 'all' | 'unread' | NotificationKind

const NO_NOTIFICATIONS: NotificationRecord[] = []

/** Tab jenis notifikasi dan teks pengantar per role. */
const ROLE_SETUP: Record<string, { subtitle: string; kinds: Array<{ kind: NotificationKind; label: string }> }> = {
  admin: {
    subtitle: 'Pendaftaran mentor baru dan pendaftaran kursus di seluruh platform.',
    kinds: [
      { kind: 'mentor', label: 'Mentor Baru' },
      { kind: 'enrollment', label: 'Pendaftaran Kursus' },
    ],
  },
  mentor: {
    subtitle: 'Peserta yang mendaftar dan mengirim tugas di kursus Anda.',
    kinds: [
      { kind: 'enrollment', label: 'Pendaftaran Kursus' },
      { kind: 'assignment', label: 'Tugas Masuk' },
    ],
  },
  participant: {
    subtitle: 'Status pendaftaran, pembayaran, dan penilaian tugas Anda.',
    kinds: [
      { kind: 'status', label: 'Status Pendaftaran' },
      { kind: 'assignment', label: 'Penilaian Tugas' },
    ],
  },
}

const TONE_BADGE: Record<NotificationView['tone'], 'warning' | 'success' | 'destructive' | 'neutral'> = {
  warning: 'warning',
  success: 'success',
  danger: 'destructive',
  neutral: 'neutral',
}

function KindIcon({ view }: { view: NotificationView }) {
  if (view.kind === 'mentor') return <FiUserPlus className="w-5 h-5" />
  if (view.kind === 'enrollment') return <FiCreditCard className="w-5 h-5" />
  if (view.kind === 'assignment') return <FiClipboard className="w-5 h-5" />
  if (view.kind === 'status') return view.tone === 'danger' ? <FiXCircle className="w-5 h-5" /> : <FiCheckCircle className="w-5 h-5" />
  return <FiBell className="w-5 h-5" />
}

function formatTime(iso?: string) {
  if (!iso) return ''
  const date = new Date(iso)
  if (Number.isNaN(date.getTime())) return ''
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

const Notifications: React.FC = () => {
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<TabKey>('all')

  const role = localStorage.getItem('role') || sessionStorage.getItem('role') || 'participant'
  const setup = ROLE_SETUP[role] ?? ROLE_SETUP.participant

  const queryClient = useQueryClient()
  // Query bersama dengan badge di header: perubahan di sini langsung terlihat di badge
  const notificationsQuery = useNotifications()
  const notifications = notificationsQuery.data ?? NO_NOTIFICATIONS
  // Skeleton hanya saat pertama memuat; polling 30 detik tidak membuat daftar berkedip
  const initialLoading = notificationsQuery.isPending
  const refreshing = notificationsQuery.isFetching && !initialLoading

  const items = useMemo(
    () => notifications.map((n) => ({ record: n, view: describeNotification(n) })),
    [notifications],
  )

  // Perbarui cache langsung agar daftar dan badge berubah seketika;
  // query tetap dimuat ulang otomatis setelah mutasi API.
  const updateCache = (update: (list: NotificationRecord[]) => NotificationRecord[]) =>
    queryClient.setQueryData<NotificationRecord[]>(notificationKeys.all, (prev) => update(prev ?? []))

  const markReadInCache = (id: string) =>
    updateCache((prev) => prev.map((n) => (n.id === id ? { ...n, read_at: n.read_at || new Date().toISOString() } : n)))

  const unreadCount = countUnread(notifications)
  const countByKind = (kind: NotificationKind) => items.filter((i) => i.view.kind === kind).length

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: 'all', label: 'Semua', count: items.length },
    { key: 'unread', label: 'Belum Dibaca', count: unreadCount },
    ...setup.kinds.map(({ kind, label }) => ({ key: kind as TabKey, label, count: countByKind(kind) })),
  ]

  const visibleItems = items.filter(({ record, view }) => {
    if (activeTab === 'all') return true
    if (activeTab === 'unread') return !record.read_at
    return view.kind === activeTab
  })

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id)
      markReadInCache(id)
    } catch {
      toast.error('Gagal menandai notifikasi')
    }
  }

  // "Lihat": tandai dibaca lalu buka halaman tujuan
  const handleOpen = (record: NotificationRecord, view: NotificationView) => {
    if (!record.read_at) {
      markReadInCache(record.id)
      markNotificationAsRead(record.id).catch(() => {})
    }
    if (view.link) navigate(view.link, view.linkState ? { state: view.linkState } : undefined)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id)
      updateCache((prev) => prev.filter((n) => n.id !== id))
      toast.success('Notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus notifikasi')
    }
  }

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsAsRead()
      updateCache((prev) => prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })))
      toast.success('Semua notifikasi ditandai sudah dibaca')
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
      await clearAllNotifications()
      updateCache(() => [])
      setActiveTab('all')
      toast.success('Semua notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus semua notifikasi')
    }
  }

  return (
    <DashboardLayout title="Notifikasi">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">Notifikasi</h1>
              {unreadCount > 0 && <Badge variant="primary">{unreadCount} belum dibaca</Badge>}
            </div>
            <p className="text-sm text-[#4A5A4A]">{setup.subtitle}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => notificationsQuery.refetch()}
              disabled={notificationsQuery.isFetching}
            >
              <FiRefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              <span>{refreshing ? 'Memuat…' : 'Muat Ulang'}</span>
            </Button>
            {unreadCount > 0 && (
              <Button variant="subtle" size="sm" onClick={handleMarkAll}>
                <FiCheckCircle className="w-4 h-4" />
                <span>Tandai Semua Dibaca</span>
              </Button>
            )}
            {notifications.length > 0 && (
              <Button variant="destructive" size="sm" onClick={handleClearAll}>
                <FiTrash2 className="w-4 h-4" />
                <span>Hapus Semua</span>
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Saring notifikasi">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              size="sm"
              role="tab"
              aria-selected={activeTab === tab.key}
              variant={activeTab === tab.key ? 'primary' : 'outline'}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label} ({tab.count})
            </Button>
          ))}
        </div>

        {initialLoading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <Card key={i}>
                <CardContent className="p-4 animate-pulse flex items-center gap-4">
                  <div className="w-10 h-10 rounded-xl bg-[#F0F7E0]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#F0F7E0] rounded w-1/3" />
                    <div className="h-3 bg-[#F7FAF7] rounded w-2/3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : notificationsQuery.isError && notifications.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-3">
              <div className="w-12 h-12 mx-auto rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <FiAlertCircle className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1A1F1A]">Notifikasi gagal dimuat</h3>
              <p className="text-sm text-[#4A5A4A]">Periksa koneksi Anda, lalu coba lagi.</p>
              <Button size="sm" onClick={() => notificationsQuery.refetch()}>
                Coba Lagi
              </Button>
            </CardContent>
          </Card>
        ) : visibleItems.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                <FiBell className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1A1F1A]">
                {activeTab === 'unread' && items.length > 0 ? 'Semua sudah dibaca' : 'Tidak ada notifikasi'}
              </h3>
              <p className="text-sm text-[#4A5A4A]">
                {activeTab === 'all'
                  ? 'Pemberitahuan terbaru Anda akan muncul di sini.'
                  : 'Tidak ada notifikasi untuk filter ini.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <ul className="space-y-3">
            {visibleItems.map(({ record, view }) => {
              const unread = !record.read_at
              return (
                <li key={record.id}>
                  <Card className={unread ? 'border-[#587B18]/50 bg-[#F7FAF7]' : 'bg-white'}>
                    <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3.5 min-w-0">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                            view.tone === 'danger' ? 'bg-red-50 text-red-600' : 'bg-[#F0F7E0] text-[#587B18]'
                          }`}
                        >
                          <KindIcon view={view} />
                        </div>
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <Badge variant={TONE_BADGE[view.tone]}>{view.label}</Badge>
                            {unread && (
                              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#587B18]">
                                <span aria-hidden className="w-1.5 h-1.5 rounded-full bg-[#587B18]" />
                                Belum dibaca
                              </span>
                            )}
                            {record.created_at && (
                              <time dateTime={record.created_at} className="text-xs text-[#4A5A4A]">
                                {formatTime(record.created_at)}
                              </time>
                            )}
                          </div>
                          <p className={`text-sm text-[#1A1F1A] ${unread ? 'font-semibold' : 'font-medium'}`}>{view.title}</p>
                          {view.body && <p className="text-xs text-[#4A5A4A]">{view.body}</p>}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        {view.link && (
                          <Button size="sm" variant="subtle" onClick={() => handleOpen(record, view)}>
                            Lihat
                          </Button>
                        )}
                        {unread && (
                          <Button
                            size="icon"
                            variant="outline"
                            onClick={() => handleMarkAsRead(record.id)}
                            title="Tandai sudah dibaca"
                            aria-label="Tandai sudah dibaca"
                          >
                            <FiCheck className="w-4 h-4" />
                          </Button>
                        )}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDelete(record.id)}
                          title="Hapus notifikasi"
                          aria-label="Hapus notifikasi"
                          className="text-red-600 hover:bg-red-50 hover:text-red-700"
                        >
                          <FiTrash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Notifications
