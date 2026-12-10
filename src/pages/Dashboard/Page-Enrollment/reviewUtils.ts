/**
 * Logika murni halaman Pendaftaran (verifikasi pembayaran) mentor:
 * normalisasi data API, status, filter, urutan antrian, dan waktu tunggu.
 */

/** Status dari sudut pandang mentor. */
export type ReviewStatus = 'review' | 'awaiting_proof' | 'approved' | 'rejected'
export type ReviewFilter = 'all' | ReviewStatus
export type ReviewSort = 'priority' | 'newest' | 'oldest'

export interface ReviewItem {
  id: string
  code: string
  course: string
  courseThumbnail: string
  participant: string
  originalAmount: number
  discountAmount: number
  finalAmount: number
  proof: string
  status: ReviewStatus
  /** Waktu bukti dikirim (atau waktu dibuat bila belum ada bukti). */
  submittedAt: Date | null
  createdAt: Date | null
  verifiedAt: Date | null
}

type Raw = Record<string, unknown>

const text = (value: unknown): string => {
  if (value === null || value === undefined) return ''
  const s = String(value).trim()
  return s === '-' ? '' : s
}

const num = (value: unknown): number | null => {
  if (value === null || value === undefined || value === '' || value === '-') return null
  const n = Number(value)
  return Number.isFinite(n) ? n : null
}

/** Backend mengirim "Y-m-d H:i:s" (tanpa zona waktu) atau "-". */
export function parseApiDate(value: unknown): Date | null {
  const s = text(value)
  if (!s) return null
  const d = new Date(s.includes('T') ? s : s.replace(' ', 'T'))
  return Number.isNaN(d.getTime()) ? null : d
}

export function toReviewStatus(raw: unknown): ReviewStatus {
  switch (text(raw).toLowerCase()) {
    case 'paid':
      return 'review'
    case 'approved':
      return 'approved'
    case 'rejected':
      return 'rejected'
    default:
      return 'awaiting_proof'
  }
}

export function normalizePayment(raw: Raw): ReviewItem {
  const price = num(raw.price) ?? 0
  const original = num(raw.original_amount) ?? price
  const final = num(raw.final_amount) ?? price
  const discount = num(raw.discount_amount) ?? Math.max(0, original - final)
  const status = toReviewStatus(raw.payment_status ?? raw.status)
  const createdAt = parseApiDate(raw.created_at)

  return {
    id: String(raw.id ?? ''),
    code: text(raw.payment_code),
    course: text(raw.course_name) || 'Kursus',
    courseThumbnail: text(raw.course_thumbnail),
    participant: text(raw.participant_name) || 'Peserta',
    originalAmount: original,
    discountAmount: discount,
    finalAmount: final,
    proof: text(raw.proof_of_payment),
    status,
    submittedAt: parseApiDate(raw.payment_date) ?? parseApiDate(raw.updated_at) ?? createdAt,
    createdAt,
    verifiedAt: parseApiDate(raw.verified_date),
  }
}

export const STATUS_META: Record<ReviewStatus, { label: string; short: string; hint: string }> = {
  review: { label: 'Perlu verifikasi', short: 'Perlu verifikasi', hint: 'Bukti sudah dikirim, cocokkan dengan mutasi rekening.' },
  awaiting_proof: { label: 'Menunggu bukti', short: 'Menunggu bukti', hint: 'Peserta sudah mendaftar tapi belum mengunggah bukti transfer.' },
  approved: { label: 'Disetujui', short: 'Disetujui', hint: 'Peserta sudah mendapat akses kursus.' },
  rejected: { label: 'Ditolak', short: 'Ditolak', hint: 'Peserta dapat mengunggah bukti ulang.' },
}

export function countByStatus(items: ReviewItem[]): Record<ReviewFilter, number> {
  const counts: Record<ReviewFilter, number> = { all: items.length, review: 0, awaiting_proof: 0, approved: 0, rejected: 0 }
  for (const item of items) counts[item.status] += 1
  return counts
}

/** Total uang dari pembayaran yang sudah disetujui. */
export function approvedRevenue(items: ReviewItem[]): number {
  return items.reduce((sum, item) => (item.status === 'approved' ? sum + item.finalAmount : sum), 0)
}

export function filterItems(items: ReviewItem[], filter: ReviewFilter, query: string): ReviewItem[] {
  const q = query.trim().toLowerCase()
  return items.filter((item) => {
    if (filter !== 'all' && item.status !== filter) return false
    if (!q) return true
    return [item.course, item.participant, item.code].some((v) => v.toLowerCase().includes(q))
  })
}

const time = (d: Date | null) => (d ? d.getTime() : 0)

/**
 * "priority": yang perlu diverifikasi paling atas, terlama dulu (antrian);
 * sisanya terbaru dulu.
 */
export function sortItems(items: ReviewItem[], sort: ReviewSort): ReviewItem[] {
  const list = [...items]
  if (sort === 'newest') return list.sort((a, b) => time(b.submittedAt) - time(a.submittedAt))
  if (sort === 'oldest') return list.sort((a, b) => time(a.submittedAt) - time(b.submittedAt))
  return list.sort((a, b) => {
    const ar = a.status === 'review' ? 0 : 1
    const br = b.status === 'review' ? 0 : 1
    if (ar !== br) return ar - br
    return ar === 0 ? time(a.submittedAt) - time(b.submittedAt) : time(b.submittedAt) - time(a.submittedAt)
  })
}

/** Antrian verifikasi: terlama dulu. */
export function reviewQueue(items: ReviewItem[]): ReviewItem[] {
  return sortItems(
    items.filter((i) => i.status === 'review'),
    'oldest',
  )
}

export function relativeTime(date: Date | null, now: Date = new Date()): string {
  if (!date) return '-'
  const diff = Math.max(0, now.getTime() - date.getTime())
  const min = Math.floor(diff / 60_000)
  if (min < 1) return 'baru saja'
  if (min < 60) return `${min} menit lalu`
  const hours = Math.floor(min / 60)
  if (hours < 24) return `${hours} jam lalu`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days} hari lalu`
  return formatDate(date)
}

/** Bukti yang menunggu lebih dari sehari ditandai agar segera ditinjau. */
export const LATE_AFTER_HOURS = 24

export function isLate(item: ReviewItem, now: Date = new Date()): boolean {
  if (item.status !== 'review' || !item.submittedAt) return false
  return now.getTime() - item.submittedAt.getTime() > LATE_AFTER_HOURS * 3_600_000
}

export function formatDate(date: Date | null, withTime = false): string {
  if (!date) return '-'
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  })
}

export const rupiah = (value: number) => `Rp${Math.round(value || 0).toLocaleString('id-ID')}`

export function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}
