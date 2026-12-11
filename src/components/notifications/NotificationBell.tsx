import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { AlertCircle, ArrowRight, Bell, BellOff, Check, CheckCheck, PartyPopper, RefreshCw } from 'lucide-react'
import { toast } from 'react-toastify'
import {
  countUnread,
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
import NotificationAvatar from './NotificationAvatar'
import { notificationVisual } from './notificationVisual'

type Filter = 'all' | 'unread' | NotificationKind
const PANEL_LIMIT = 30

/**
 * Lonceng notifikasi di header: badge jumlah belum dibaca, panel pratinjau dengan
 * filter kategori, dan lonceng bergoyang + toast saat notifikasi baru masuk.
 */
const NotificationBell: React.FC<{ enabled: boolean; role: string }> = ({ enabled, role }) => {
  const navigate = useNavigate()
  const query = useNotifications({ enabled })
  const actions = useNotificationActions()
  const [open, setOpen] = useState(false)
  const [filter, setFilter] = useState<Filter>('all')
  const [ringKey, setRingKey] = useState(0)
  const [now, setNow] = useState(() => Date.now())
  const rootRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const seenIds = useRef<Set<string> | null>(null)

  const records = useMemo(() => query.data ?? [], [query.data])
  const items = useMemo(() => records.map((record) => ({ record, view: describeNotification(record) })), [records])
  const unread = countUnread(records)
  const setup = notificationSetup(role)

  // Notifikasi baru sejak pemuatan sebelumnya → lonceng bergoyang + toast singkat
  useEffect(() => {
    if (!query.data) return
    const ids = new Set(query.data.map((n) => n.id))
    if (seenIds.current) {
      const fresh = items.filter(({ record }) => !record.read_at && !seenIds.current!.has(record.id))
      if (fresh.length > 0) {
        setRingKey((k) => k + 1)
        if (!open) {
          const first = fresh[0]
          toast.info(
            <button type="button" className="text-left" onClick={() => setOpen(true)}>
              <span className="block text-sm font-semibold">{fresh.length > 1 ? `${fresh.length} notifikasi baru` : first.view.label}</span>
              <span className="line-clamp-2 block text-xs opacity-80">{first.view.title}</span>
            </button>,
            { icon: <Bell className="h-4 w-4" />, autoClose: 5000 },
          )
        }
      }
    }
    seenIds.current = ids
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hanya saat data berubah
  }, [query.data])

  // Tutup saat klik di luar / Escape; perbarui waktu relatif tiap menit selama terbuka
  useEffect(() => {
    if (!open) return
    setNow(Date.now())
    const tick = window.setInterval(() => setNow(Date.now()), 60_000)
    const onDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      window.clearInterval(tick)
      document.removeEventListener('mousedown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  const unreadOf = (kind: NotificationKind) => items.filter((i) => i.view.kind === kind && !i.record.read_at).length
  const filters: { key: Filter; label: string; count: number }[] = [
    { key: 'all', label: 'Semua', count: 0 },
    { key: 'unread', label: 'Belum dibaca', count: unread },
    ...setup.categories.map((c) => ({ key: c.kind as Filter, label: c.label, count: unreadOf(c.kind) })),
  ]
  const visible = items
    .filter(({ record, view }) => (filter === 'all' ? true : filter === 'unread' ? !record.read_at : view.kind === filter))
    .slice(0, PANEL_LIMIT)
  const groups = groupByDate(visible, (i) => i.record.created_at, now)

  const openItem = (record: NotificationRecord, view: NotificationView) => {
    if (!record.read_at) actions.markRead(record.id).catch(() => {})
    if (view.link) {
      setOpen(false)
      navigate(view.link, view.linkState ? { state: view.linkState } : undefined)
    }
  }

  const markAll = async () => {
    try {
      await actions.markAllRead()
      toast.success('Semua notifikasi ditandai sudah dibaca')
    } catch {
      toast.error('Gagal memperbarui notifikasi')
    }
  }

  return (
    <div className="relative" ref={rootRef}>
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'}
        aria-haspopup="dialog"
        aria-expanded={open}
        className={`relative inline-flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
          open ? 'bg-[#F0F7E0] text-[#1A4602]' : 'text-[#4A5A4A] hover:bg-[#F7FAF7] hover:text-[#1A1F1A]'
        }`}
      >
        <Bell key={ringKey} className={`h-[18px] w-[18px] ${ringKey ? 'animate-bell-ring' : ''}`} />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-white bg-red-500 px-1 text-[10px] font-bold leading-none text-white">
            {unread > 99 ? '99+' : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifikasi"
          className="animate-notif-pop fixed inset-x-2 top-[60px] z-50 flex max-h-[min(78vh,640px)] flex-col overflow-hidden rounded-2xl border border-[#DDEADD] bg-white shadow-[0_16px_48px_-12px_rgba(26,31,26,0.28)] sm:absolute sm:inset-x-auto sm:right-0 sm:top-[calc(100%+10px)] sm:w-[400px]"
        >
          {/* Ekor panah ke lonceng */}
          <span aria-hidden="true" className="absolute -top-[7px] right-3 hidden h-3 w-3 rotate-45 border-l border-t border-[#DDEADD] bg-white sm:block" />

          <header className="flex items-center gap-2 border-b border-[#EEF3EE] px-4 pb-2.5 pt-3.5">
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-[#1A1F1A]">Notifikasi</p>
              <p className="text-[11px] text-[#4A5A4A]">{unread ? `${unread} belum dibaca` : 'Semua sudah dibaca'}</p>
            </div>
            {query.isFetching && !query.isPending && <RefreshCw className="h-3.5 w-3.5 animate-spin text-[#4A5A4A]" aria-label="Memperbarui" />}
            {unread > 0 && (
              <button
                type="button"
                onClick={markAll}
                className="inline-flex h-8 items-center gap-1 rounded-lg px-2 text-xs font-semibold text-[#587B18] hover:bg-[#F0F7E0] hover:text-[#1A4602]"
              >
                <CheckCheck className="h-3.5 w-3.5" /> Tandai semua dibaca
              </button>
            )}
          </header>

          <div className="flex flex-wrap gap-1.5 border-b border-[#EEF3EE] px-4 py-2" role="tablist" aria-label="Saring notifikasi">
            {filters.map((f) => (
              <button
                key={f.key}
                type="button"
                role="tab"
                aria-selected={filter === f.key}
                onClick={() => setFilter(f.key)}
                className={`inline-flex h-7 flex-shrink-0 items-center gap-1 rounded-full border px-2.5 text-[11px] font-semibold transition-colors ${
                  filter === f.key ? 'border-[#587B18] bg-[#587B18] text-white' : 'border-[#DDEADD] bg-white text-[#4A5A4A] hover:border-[#587B18]/50'
                }`}
              >
                {f.label}
                {f.count > 0 && (
                  <span className={`rounded-full px-1.5 text-[10px] leading-4 ${filter === f.key ? 'bg-white/25 text-white' : 'bg-red-500 text-white'}`}>{f.count}</span>
                )}
              </button>
            ))}
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
            {query.isPending ? (
              <ul className="space-y-1 p-3" aria-busy="true">
                {[0, 1, 2].map((i) => (
                  <li key={i} className="flex animate-pulse gap-3 p-2">
                    <span className="h-10 w-10 rounded-xl bg-[#F0F7E0]" />
                    <span className="flex-1 space-y-2 pt-1">
                      <span className="block h-3 w-1/3 rounded bg-[#F0F7E0]" />
                      <span className="block h-3 w-4/5 rounded bg-[#F7FAF7]" />
                    </span>
                  </li>
                ))}
              </ul>
            ) : query.isError && records.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <AlertCircle className="h-8 w-8 text-red-500" />
                <p className="text-sm font-semibold text-[#1A1F1A]">Notifikasi gagal dimuat</p>
                <button type="button" onClick={() => query.refetch()} className="text-xs font-semibold text-[#587B18] underline">
                  Coba lagi
                </button>
              </div>
            ) : visible.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[#F0F7E0] text-[#587B18]">
                  {filter === 'unread' && records.length > 0 ? <PartyPopper className="h-6 w-6" /> : <BellOff className="h-6 w-6" />}
                </span>
                <p className="text-sm font-semibold text-[#1A1F1A]">
                  {filter === 'unread' && records.length > 0 ? 'Semua sudah dibaca' : 'Belum ada notifikasi'}
                </p>
                <p className="max-w-[260px] text-xs text-[#4A5A4A]">
                  {filter === 'all' ? setup.subtitle : 'Tidak ada notifikasi di kategori ini.'}
                </p>
              </div>
            ) : (
              groups.map((g) => (
                <section key={g.label} aria-label={g.label}>
                  <h3 className="sticky top-0 z-[1] bg-white/95 px-4 pb-1 pt-2.5 text-[10px] font-bold uppercase tracking-wider text-[#4A5A4A] backdrop-blur-sm">
                    {g.label}
                  </h3>
                  <ul className="px-2 pb-1">
                    {g.items.map(({ record, view }) => {
                      const isUnread = !record.read_at
                      const { chip } = notificationVisual(view)
                      return (
                        <li key={record.id} className="group relative">
                          <button
                            type="button"
                            onClick={() => openItem(record, view)}
                            className={`flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 pr-9 text-left transition-colors ${
                              isUnread ? 'bg-[#F4F7EA] hover:bg-[#EEF4DC]' : 'hover:bg-[#F7FAF7]'
                            }`}
                          >
                            <NotificationAvatar view={view} unread={isUnread} size="sm" />
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center gap-1.5">
                                <span className={`rounded px-1.5 py-px text-[10px] font-bold uppercase tracking-wide ${chip}`}>{view.label}</span>
                                <span className="ml-auto flex-shrink-0 text-[10px] text-[#4A5A4A]">{relativeTime(record.created_at, now)}</span>
                              </span>
                              <span className={`mt-1 line-clamp-2 block text-[13px] leading-snug text-[#1A1F1A] ${isUnread ? 'font-semibold' : ''}`}>{view.title}</span>
                              {view.body && <span className="mt-0.5 line-clamp-1 block text-xs text-[#4A5A4A]">{view.body}</span>}
                            </span>
                          </button>
                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => actions.markRead(record.id).catch(() => toast.error('Gagal menandai notifikasi'))}
                              title="Tandai sudah dibaca"
                              aria-label="Tandai sudah dibaca"
                              className="absolute right-3 top-1/2 inline-flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full border border-[#D6DFBD] bg-white text-[#587B18] opacity-100 shadow-sm transition-opacity hover:bg-[#F0F7E0] sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
                            >
                              <Check className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </section>
              ))
            )}
          </div>

          <Link
            to="/notifications"
            onClick={() => setOpen(false)}
            className="flex items-center justify-center gap-1.5 border-t border-[#EEF3EE] bg-[#F7FAF7] px-4 py-3 text-xs font-semibold text-[#1A4602] hover:bg-[#F0F7E0]"
          >
            Lihat semua notifikasi
            {records.length > PANEL_LIMIT && <span className="text-[#4A5A4A]">({records.length})</span>}
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      )}
    </div>
  )
}

export default NotificationBell
