import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/content/Notification', () => ({ getAllNotifications: vi.fn() }))
vi.mock('../../utils/api/management/userApi', () => ({ getMentorsPending: vi.fn() }))

const { getAllNotifications } = await import('../../utils/api/content/Notification')
const {
  NOTIFICATION_TYPES,
  countUnread,
  filterNotificationsForViewer,
  notificationKeys,
  useNotifications,
} = await import('./notifications')

const mentor = { id: 'a', type: NOTIFICATION_TYPES.newMentor, read_at: null }
const enrollMine = { id: 'b', type: NOTIFICATION_TYPES.newEnrollment, notifiable_id: 42, read_at: null }
const enrollOther = { id: 'c', type: NOTIFICATION_TYPES.newEnrollment, notifiable_id: 7, read_at: '2026-01-01' }
const other = { id: 'd', type: 'App\\Notifications\\Lainnya', read_at: null }
const all = [mentor, enrollMine, enrollOther, other]

describe('filterNotificationsForViewer', () => {
  it('memakai nama kelas notifikasi Laravel yang lengkap', () => {
    expect(NOTIFICATION_TYPES.newMentor).toBe('App\\Notifications\\NewMentorRegister')
  })

  it('admin melihat pendaftaran mentor dan pembayaran', () => {
    expect(filterNotificationsForViewer(all, { role: 'admin' }).map((n) => n.id)).toEqual(['a', 'b', 'c'])
  })

  it('mentor hanya melihat pembayaran', () => {
    expect(filterNotificationsForViewer(all, { role: 'mentor' }).map((n) => n.id)).toEqual(['b', 'c'])
  })

  it('peserta hanya melihat miliknya, walau ID berupa string', () => {
    expect(filterNotificationsForViewer(all, { role: 'participant', userId: '42' }).map((n) => n.id)).toEqual(['b'])
    expect(filterNotificationsForViewer(all, { role: 'participant', userId: null })).toEqual([])
  })

  it('countUnread menghitung yang belum dibaca', () => {
    expect(countUnread(all)).toBe(3)
  })
})

describe('useNotifications', () => {
  let root
  let client
  const latest = {}

  function Probe({ name, role }) {
    latest[name] = useNotifications({ role, userId: 42 })
    return null
  }

  async function settle() {
    const until = Date.now() + 2000
    do {
      await act(() => new Promise((r) => setTimeout(r, 5)))
    } while (client.isFetching() > 0 && Date.now() < until)
  }

  beforeEach(() => {
    root = createRoot(document.createElement('div'))
    client = createQueryClient()
    getAllNotifications.mockResolvedValue(all)
  })

  afterEach(() => {
    act(() => root.unmount())
    vi.clearAllMocks()
  })

  it('header dan halaman berbagi satu request, dan perubahan cache terlihat di keduanya', async () => {
    act(() =>
      root.render(
        <QueryClientProvider client={client}>
          <Probe name="header" role="admin" />
          <Probe name="halaman" role="admin" />
        </QueryClientProvider>,
      ),
    )
    await settle()

    expect(getAllNotifications).toHaveBeenCalledTimes(1)
    expect(countUnread(latest.header.data)).toBe(2)

    // Halaman menandai semua dibaca lewat cache bersama -> badge header ikut 0
    act(() =>
      client.setQueryData(notificationKeys.all, (prev) => prev.map((n) => ({ ...n, read_at: 'baru' }))),
    )
    await settle() // TanStack memberi tahu komponen secara asinkron
    expect(countUnread(latest.header.data)).toBe(0)
    expect(countUnread(latest.halaman.data)).toBe(0)
  })
})
