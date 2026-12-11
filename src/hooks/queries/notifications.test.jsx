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
  describeNotification,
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
