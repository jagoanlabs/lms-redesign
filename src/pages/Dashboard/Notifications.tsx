import React, { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiBell,
  FiCheck,
  FiCheckCircle,
  FiCreditCard,
  FiRefreshCw,
  FiTrash2,
  FiUserPlus,
} from 'react-icons/fi'
import { toast } from 'react-toastify'
import DashboardLayout from '../../components/DashboardLayout'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { useAuth } from '../../hook/useAuth'
import {
  clearAllNotifications,
  deleteNotification,
  getAllNotifications,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../../utils/api/content/Notification'

interface NotificationRecord {
  id: string
  type: string
  notifiable_id?: string | number
  data?: {
    title?: string
    message?: string
    mentor_name?: string
    course_title?: string
    student_name?: string
    [key: string]: unknown
  }
  read_at?: string | null
  created_at?: string
}

const Notifications: React.FC = () => {
  const navigate = useNavigate()
  const { user } = useAuth()
  const [notifications, setNotifications] = useState<NotificationRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'all' | 'unread' | 'mentor' | 'payment'>('all')

  const userRole = localStorage.getItem('role') || user?.role || 'participant'
  const isAdmin = userRole === 'admin'
  const isMentor = userRole === 'mentor'

  const fetchNotifications = useCallback(async () => {
    try {
      setLoading(true)
      const raw = await getAllNotifications()
      const list: NotificationRecord[] = Array.isArray(raw) ? raw : []

      let filtered = list
      if (isAdmin) {
        filtered = list.filter(
          (n) =>
            n.type === 'App\\Notifications\\NewMentorRegister' ||
            n.type === 'App\\Notifications\\NewEnrollment',
        )
      } else if (isMentor) {
        filtered = list.filter((n) => n.type === 'App\\Notifications\\NewEnrollment')
      } else {
        const userId = user?.id || localStorage.getItem('userId')
        filtered = list.filter(
          (n) =>
            n.type === 'App\\Notifications\\NewEnrollment' &&
            String(n.notifiable_id) === String(userId),
        )
      }

      setNotifications(filtered)
    } catch {
      toast.error('Gagal memuat notifikasi')
    } finally {
      setLoading(false)
    }
  }, [isAdmin, isMentor, user])

  useEffect(() => {
    fetchNotifications()
  }, [fetchNotifications])

  const unreadCount = notifications.filter((n) => !n.read_at).length

  const visibleNotifications = notifications.filter((n) => {
    if (activeTab === 'unread') return !n.read_at
    if (activeTab === 'mentor') return n.type === 'App\\Notifications\\NewMentorRegister'
    if (activeTab === 'payment') return n.type === 'App\\Notifications\\NewEnrollment'
    return true
  })

  const handleMarkAsRead = async (id: string) => {
    try {
      await markNotificationAsRead(id)
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, read_at: new Date().toISOString() } : n)),
      )
      toast.success('Ditandai sudah dibaca')
    } catch {
      toast.error('Gagal menandai notifikasi')
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteNotification(id)
      setNotifications((prev) => prev.filter((n) => n.id !== id))
      toast.success('Notifikasi dihapus')
    } catch {
      toast.error('Gagal menghapus notifikasi')
    }
  }

  const handleMarkAll = async () => {
    try {
      await markAllNotificationsAsRead()
      setNotifications((prev) =>
        prev.map((n) => ({ ...n, read_at: n.read_at || new Date().toISOString() })),
      )
      toast.success('Semua notifikasi ditandai sudah dibaca')
    } catch {
      toast.error('Gagal memperbarui notifikasi')
    }
  }

  const handleClearAll = async () => {
    try {
      await clearAllNotifications()
      setNotifications([])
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
              {unreadCount > 0 && <Badge variant="primary">{unreadCount} Baru</Badge>}
            </div>
            <p className="text-sm text-[#4A5A4A]">
              Pantau pendaftaran mentor baru dan aktivitas pendaftaran kursus.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" size="sm" onClick={fetchNotifications} disabled={loading}>
              <FiRefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Muat Ulang</span>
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

        <div className="flex flex-wrap gap-2">
          {(
            [
              { key: 'all', label: `Semua (${notifications.length})` },
              { key: 'unread', label: `Belum Dibaca (${unreadCount})` },
              ...(isAdmin ? [{ key: 'mentor' as const, label: 'Pendaftaran Mentor' }] : []),
              { key: 'payment', label: 'Pendaftaran Kursus' },
            ] as Array<{ key: 'all' | 'unread' | 'mentor' | 'payment'; label: string }>
          ).map((tab) => (
            <Button
              key={tab.key}
              size="sm"
              variant={activeTab === tab.key ? 'primary' : 'outline'}
              onClick={() => setActiveTab(tab.key)}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {loading ? (
          <div className="space-y-3">
            {[0, 1, 2].map((i) => (
              <Card key={i}>
                <CardContent className="p-4 animate-pulse flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-[#F0F7E0]" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-[#F0F7E0] rounded w-1/3" />
                    <div className="h-3 bg-[#F7FAF7] rounded w-2/3" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : visibleNotifications.length === 0 ? (
          <Card>
            <CardContent className="p-10 text-center space-y-2">
              <div className="w-12 h-12 mx-auto rounded-full bg-[#F0F7E0] text-[#587B18] flex items-center justify-center">
                <FiBell className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1A1F1A]">Tidak ada notifikasi</h3>
              <p className="text-sm text-[#4A5A4A]">
                Semua pemberitahuan terbaru Anda akan muncul di sini.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {visibleNotifications.map((item) => {
              const isMentorNotif = item.type === 'App\\Notifications\\NewMentorRegister'
              const unread = !item.read_at
              return (
                <Card
                  key={item.id}
                  className={unread ? 'border-[#587B18]/50 bg-[#F7FAF7]' : 'bg-white'}
                >
                  <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3.5 min-w-0">
                      <div className="w-10 h-10 rounded-xl bg-[#F0F7E0] text-[#587B18] flex items-center justify-center shrink-0">
                        {isMentorNotif ? (
                          <FiUserPlus className="w-5 h-5" />
                        ) : (
                          <FiCreditCard className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge variant={isMentorNotif ? 'warning' : 'success'}>
                            {isMentorNotif ? 'Mentor Baru' : 'Pendaftaran'}
                          </Badge>
                          {unread && <Badge variant="primary">Baru</Badge>}
                          {item.created_at && (
                            <span className="text-xs text-[#4A5A4A]">
                              {new Date(item.created_at).toLocaleDateString('id-ID', {
                                day: '2-digit',
                                month: 'short',
                                year: 'numeric',
                              })}
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-[#1A1F1A]">
                          {item.data?.title ||
                            item.data?.message ||
                            (isMentorNotif
                              ? `Pendaftaran mentor baru: ${item.data?.mentor_name || ''}`
                              : `Pendaftaran kursus: ${item.data?.course_title || ''}`)}
                        </p>
                        {item.data?.message && item.data?.title && (
                          <p className="text-xs text-[#4A5A4A]">{item.data.message}</p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <Button
                        size="sm"
                        variant="subtle"
                        onClick={() =>
                          navigate(isMentorNotif ? '/user-management' : '/enrollment-dashboard')
                        }
                      >
                        Lihat
                      </Button>
                      {unread && (
                        <Button
                          size="icon"
                          variant="outline"
                          onClick={() => handleMarkAsRead(item.id)}
                          title="Tandai sudah dibaca"
                        >
                          <FiCheck className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        size="icon"
                        variant="ghost"
                        onClick={() => handleDelete(item.id)}
                        title="Hapus notifikasi"
                        className="text-red-600 hover:bg-red-50 hover:text-red-700"
                      >
                        <FiTrash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Notifications
