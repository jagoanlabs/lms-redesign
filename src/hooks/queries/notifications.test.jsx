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
  dateGroup,
  describeNotification,
  groupByDate,
  notificationSetup,
  relativeTime,
  notificationKeys,
  useNotifications,
} = await import('./notifications')

const mentor = {
  id: 'a',
  type: NOTIFICATION_TYPES.newMentor,
  data: { mentor_name: 'Sari', mentor_email: 'sari@contoh.test' },
  read_at: null,
}
const enrollPaid = {
  id: 'b',
  type: NOTIFICATION_TYPES.newEnrollment,
  data: { participant_name: 'Budi', course_name: 'Hidroponik', status: 'pending' },
  read_at: null,
}
const enrollFree = {
  id: 'c',
  type: NOTIFICATION_TYPES.newEnrollment,
  data: { participant_name: 'Ani', course_name: 'Kompos', status: 'approved' },
  read_at: '2026-01-01',
}
const statusRejected = {
  id: 'd',
  type: NOTIFICATION_TYPES.enrollmentStatus,
  data: { status: 'rejected', message: 'Mohon maaf, pendaftaran Anda ditolak.' },
  read_at: null,
}
const all = [mentor, enrollPaid, enrollFree, statusRejected]

describe('describeNotification', () => {
  it('memakai nama kelas notifikasi Laravel yang lengkap', () => {
    expect(NOTIFICATION_TYPES.newMentor).toBe('App\\Notifications\\NewMentorRegister')
    expect(NOTIFICATION_TYPES.enrollmentStatus).toBe('App\\Notifications\\StatusEnrollment')
  })

  it('mentor baru membuka tab mentor pending', () => {
    expect(describeNotification(mentor)).toMatchObject({
      kind: 'mentor',
      title: 'Sari mendaftar sebagai mentor',
      link: '/user-management?tab=pending',
    })
  })

  it('pendaftaran kursus menyebut peserta dan kursus, gratis dibedakan', () => {
    expect(describeNotification(enrollPaid)).toMatchObject({
      kind: 'enrollment',
      title: 'Budi mendaftar di Hidroponik',
      body: 'Menunggu pembayaran dan verifikasi',
    })
    expect(describeNotification(enrollFree).title).toBe('Ani bergabung di Kompos')
  })

  it('status pendaftaran peserta (diterima/ditolak) ikut tampil', () => {
    expect(describeNotification(statusRejected)).toMatchObject({
      kind: 'status',
      title: 'Pendaftaran kursus ditolak',
      tone: 'danger',
      link: '/transaksi',
    })
    expect(describeNotification({ ...statusRejected, data: { status: 'approved' } })).toMatchObject({
      title: 'Pendaftaran kursus diterima',
      link: '/student/course',
    })
  })

  it('tugas masuk membuka penilaian di kurikulum, hasil penilaian membuka kursus peserta', () => {
    const submitted = describeNotification({
      id: 't1',
      type: 'App\\Notifications\\AssignmentSubmitted',
      data: { participant_name: 'Budi', assignment_title: 'Analisis', course_id: 'c1', course_name: 'Kompos', sub_chapter_id: 's1', attempt: 2, is_late: true },
    })
    expect(submitted).toMatchObject({
      kind: 'assignment',
      title: 'Budi mengirim tugas "Analisis"',
      link: '/plan-course/curriculum?review=s1',
      linkState: { course: { id: 'c1', title: 'Kompos' } },
      tone: 'warning',
    })
    expect(submitted.body).toContain('kiriman ke-2')
    const reviewed = describeNotification({
      id: 't2',
      type: 'App\\Notifications\\AssignmentReviewed',
      data: { assignment_title: 'Analisis', status: 'passed', score: 88, course_id: 'c1' },
    })
    expect(reviewed).toMatchObject({ title: 'Tugas "Analisis" dinilai: 88', link: '/student/course/c1', tone: 'success' })
  })

  it('tipe tak dikenal tetap tampil dengan pesannya', () => {
    expect(describeNotification({ id: 'x', type: 'App\\Notifications\\Lain', data: { message: 'Halo' } })).toMatchObject({
      kind: 'other',
      title: 'Halo',
    })
  })

  it('countUnread menghitung yang belum dibaca', () => {
    expect(countUnread(all)).toBe(3)
  })
})

describe('waktu & kategori', () => {
  const now = new Date(2026, 11, 11, 15, 0).getTime()
  const at = (d, h, m = 0) => new Date(2026, 11, d, h, m).toISOString()

  it('waktu relatif singkat', () => {
    expect(relativeTime(at(11, 15), now)).toBe('Baru saja')
    expect(relativeTime(at(11, 14, 50), now)).toBe('10 mnt lalu')
    expect(relativeTime(at(11, 9), now)).toBe('6 jam lalu')
    expect(relativeTime(at(10, 20), now)).toMatch(/^Kemarin 20[.:]00$/)
    expect(relativeTime(at(2, 8), now)).toMatch(/^2 Des/)
    expect(relativeTime(undefined, now)).toBe('')
  })

  it('mengelompokkan per tanggal sesuai urutan', () => {
    expect(dateGroup(at(11, 1), now)).toBe('Hari ini')
    expect(dateGroup(at(10, 23), now)).toBe('Kemarin')
    expect(dateGroup(at(6, 9), now)).toBe('7 hari terakhir')
    expect(dateGroup(at(1, 9), now)).toBe('Lebih lama')
    const groups = groupByDate([at(11, 10), at(11, 9), at(10, 9), at(1, 9)], (x) => x, now)
    expect(groups.map((g) => [g.label, g.items.length])).toEqual([['Hari ini', 2], ['Kemarin', 1], ['Lebih lama', 1]])
  })

  it('kategori per role, role tak dikenal memakai peserta', () => {
    expect(notificationSetup('mentor').categories.map((c) => c.kind)).toEqual(['enrollment', 'assignment'])
    expect(notificationSetup('x')).toBe(notificationSetup('participant'))
  })
})

describe('useNotifications', () => {
  let root
  let client
  const latest = {}

  function Probe({ name }) {
    latest[name] = useNotifications()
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
          <Probe name="header" />
          <Probe name="halaman" />
        </QueryClientProvider>,
      ),
    )
    await settle()

    expect(getAllNotifications).toHaveBeenCalledTimes(1)
    expect(latest.header.data.map((n) => n.id)).toEqual(['a', 'b', 'c', 'd'])
    expect(countUnread(latest.header.data)).toBe(3)

    // Halaman menandai semua dibaca lewat cache bersama -> badge header ikut 0
    act(() =>
      client.setQueryData(notificationKeys.all, (prev) => prev.map((n) => ({ ...n, read_at: 'baru' }))),
    )
    await settle() // TanStack memberi tahu komponen secara asinkron
    expect(countUnread(latest.header.data)).toBe(0)
    expect(countUnread(latest.halaman.data)).toBe(0)
  })
})
