import { describe, expect, it } from 'vitest'
import {
  approvedRevenue,
  countByStatus,
  filterItems,
  initials,
  isLate,
  normalizePayment,
  relativeTime,
  reviewQueue,
  sortItems,
} from './reviewUtils'

const raw = (over: Record<string, unknown>) => ({
  id: 'p1',
  course_name: 'Kursus A',
  participant_name: 'Budi Santoso',
  price: 200000,
  payment_status: 'paid',
  payment_date: '2026-12-10 08:00:00',
  proof_of_payment: 'http://x/bukti.png',
  ...over,
})

describe('normalizePayment', () => {
  it('memakai nominal setelah kupon bila tersedia', () => {
    const item = normalizePayment(raw({ original_amount: 200000, discount_amount: 50000, final_amount: 150000 }))
    expect(item).toMatchObject({ originalAmount: 200000, discountAmount: 50000, finalAmount: 150000, status: 'review' })
  })

  it('jatuh ke harga kursus untuk data lama, dan "-" dianggap kosong', () => {
    const item = normalizePayment(raw({ payment_status: 'pending', payment_date: '-', proof_of_payment: null, created_at: '2026-12-09 10:00:00' }))
    expect(item.finalAmount).toBe(200000)
    expect(item.discountAmount).toBe(0)
    expect(item.status).toBe('awaiting_proof')
    expect(item.proof).toBe('')
    expect(item.submittedAt?.getDate()).toBe(9)
  })
})

describe('daftar & antrian', () => {
  const items = [
    normalizePayment(raw({ id: 'a', payment_status: 'approved', final_amount: 100000, payment_date: '2026-12-08 08:00:00' })),
    normalizePayment(raw({ id: 'b', payment_date: '2026-12-10 09:00:00' })),
    normalizePayment(raw({ id: 'c', payment_date: '2026-12-07 09:00:00', participant_name: 'Siti' })),
    normalizePayment(raw({ id: 'd', payment_status: 'rejected', payment_date: '2026-12-09 08:00:00' })),
  ]

  it('menghitung per status dan pendapatan disetujui', () => {
    expect(countByStatus(items)).toMatchObject({ all: 4, review: 2, approved: 1, rejected: 1, awaiting_proof: 0 })
    expect(approvedRevenue(items)).toBe(100000)
  })

  it('prioritas: perlu verifikasi terlama dulu, lalu sisanya terbaru', () => {
    expect(sortItems(items, 'priority').map((i) => i.id)).toEqual(['c', 'b', 'd', 'a'])
    expect(reviewQueue(items).map((i) => i.id)).toEqual(['c', 'b'])
  })

  it('filter status dan pencarian nama', () => {
    expect(filterItems(items, 'review', 'siti').map((i) => i.id)).toEqual(['c'])
    expect(filterItems(items, 'all', '').length).toBe(4)
  })
})

describe('waktu', () => {
  const now = new Date('2026-12-10T12:00:00')
  it('waktu relatif dalam bahasa Indonesia', () => {
    expect(relativeTime(new Date('2026-12-10T11:59:40'), now)).toBe('baru saja')
    expect(relativeTime(new Date('2026-12-10T11:15:00'), now)).toBe('45 menit lalu')
    expect(relativeTime(new Date('2026-12-10T07:00:00'), now)).toBe('5 jam lalu')
    expect(relativeTime(new Date('2026-12-08T12:00:00'), now)).toBe('2 hari lalu')
  })

  it('menandai bukti yang menunggu lebih dari sehari', () => {
    expect(isLate(normalizePayment(raw({ payment_date: '2026-12-09 08:00:00' })), now)).toBe(true)
    expect(isLate(normalizePayment(raw({ payment_date: '2026-12-10 08:00:00' })), now)).toBe(false)
    expect(isLate(normalizePayment(raw({ payment_status: 'approved', payment_date: '2026-12-01 08:00:00' })), now)).toBe(false)
  })

  it('inisial nama', () => {
    expect(initials('Nguyễn Văn Minh')).toBe('NM')
    expect(initials('')).toBe('?')
  })
})
