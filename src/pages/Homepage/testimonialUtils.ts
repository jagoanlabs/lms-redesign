import getAssetUrl from '../../utils/url/getAssetUrl'

export interface TestimonialItem {
  text: string
  name: string
  role: string
  avatar: string
  rating: number
  courseId?: string
  courseTitle?: string
}

const clampRating = (v: unknown) => {
  const n = Math.round(Number(v))
  return Number.isFinite(n) ? Math.min(5, Math.max(0, n)) : 0
}

/** Ulasan asli dari API → item tampilan; ulasan tanpa komentar dibuang. */
export function mapTestimonials(apiItems: unknown[], courses: unknown[] = []): TestimonialItem[] {
  const titles = new Map<string, string>()
  for (const c of courses as Array<Record<string, unknown>>) {
    if (c?.id) titles.set(String(c.id), String(c.title ?? c.course_title ?? ''))
  }
  return (apiItems as Array<Record<string, unknown>>)
    .filter((it) => String(it?.comment ?? '').trim())
    .map((it) => {
      const courseId = it.course_id ? String(it.course_id) : undefined
      return {
        text: String(it.comment).trim(),
        name: String(it.participant ?? '').trim() || 'Peserta',
        role: String(it.organization ?? '').trim() || 'Peserta kursus',
        avatar: typeof it.profile === 'string' && it.profile ? getAssetUrl(it.profile) : '',
        rating: clampRating(it.rating),
        courseId,
        courseTitle: courseId ? titles.get(courseId) || undefined : undefined,
      }
    })
}

export function ratingSummary(items: Pick<TestimonialItem, 'rating'>[]) {
  const rated = items.filter((i) => i.rating > 0)
  const counts = [5, 4, 3, 2, 1].map((star) => ({ star, count: rated.filter((i) => i.rating === star).length }))
  const average = rated.length ? rated.reduce((s, i) => s + i.rating, 0) / rated.length : 0
  return { average, total: rated.length, counts }
}

export const formatRating = (v: number) => v.toFixed(1).replace('.', ',')

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'P'

export const LONG_TESTIMONIAL = 220
