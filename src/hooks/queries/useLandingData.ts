import { useQueries } from '@tanstack/react-query'
import { getAllCourses } from '../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../utils/api/courses/categoryCourseApi'
import { getAllFAQ, getAllPartners } from '../../utils/api/management'
import { getAllTestimonials } from '../../utils/api/management/testimoni'
import {
  getLandingStats,
  getPublicSystemComponents,
  LandingStats,
  resolveSystemAssetUrl,
} from '../../utils/api/systemComponents/systemComponentApi'
import type { HeroSlideItem } from '../../pages/Homepage/HeroSection'

export interface LandingData {
  heroSlides: HeroSlideItem[]
  courses: any[]
  categories: any[]
  faqs: any[]
  testimonials: any[]
  partners: any[]
  landingStats: LandingStats | null
}

const asArray = (value: unknown): any[] => (Array.isArray(value) ? value : [])

/** Query key data publik homepage; dipakai juga untuk invalidasi/prefetch. */
export const landingKeys = {
  all: ['landing'] as const,
  heroSlides: ['landing', 'hero-slides'] as const,
  courses: ['landing', 'courses'] as const,
  categories: ['landing', 'categories'] as const,
  faqs: ['landing', 'faqs'] as const,
  testimonials: ['landing', 'testimonials'] as const,
  partners: ['landing', 'partners'] as const,
  stats: ['landing', 'stats'] as const,
}

// Setiap queryFn mengembalikan bentuk data yang sudah rapi, sehingga komponen tidak
// perlu tahu variasi bentuk response API (array langsung atau dibungkus { data }).
const landingQueries = [
  {
    queryKey: landingKeys.heroSlides,
    queryFn: async (): Promise<HeroSlideItem[]> =>
      (await getPublicSystemComponents('hero_image'))
        .filter((item) => item.is_active && item.value)
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
        .map((item) => ({
          src: resolveSystemAssetUrl(item.value),
          title: item.title,
          subtitle: item.subtitle,
          description: item.description,
        }))
        .filter((slide) => Boolean(slide.src)),
  },
  {
    queryKey: landingKeys.courses,
    queryFn: async () => {
      const res: any = await getAllCourses()
      return Array.isArray(res?.data) ? res.data : asArray(res)
    },
  },
  { queryKey: landingKeys.categories, queryFn: async () => asArray(await getCourseCategories()) },
  { queryKey: landingKeys.faqs, queryFn: async () => asArray(await getAllFAQ()) },
  {
    queryKey: landingKeys.testimonials,
    queryFn: async () => asArray(((await getAllTestimonials()) as any)?.data),
  },
  { queryKey: landingKeys.partners, queryFn: async () => asArray(await getAllPartners()) },
  { queryKey: landingKeys.stats, queryFn: async () => (await getLandingStats()) ?? null },
] as const

/**
 * Semua data publik homepage.
 *
 * `loading` hanya true saat belum ada data sama sekali. Saat pengunjung kembali ke
 * homepage, data langsung tampil dari cache dan diperbarui di belakang layar.
 * Sumber yang gagal dimuat menjadi kosong, seperti perilaku sebelumnya
 * (Promise.allSettled); tiap section punya tampilan sendiri untuk data kosong.
 */
export function useLandingData(): { data: LandingData; loading: boolean } {
  return useQueries({
    queries: landingQueries,
    combine: (results) => {
      const [hero, courses, categories, faqs, testimonials, partners, stats] = results
      return {
        loading: results.some((r) => r.isPending),
        data: {
          heroSlides: (hero.data as HeroSlideItem[] | undefined) ?? [],
          courses: asArray(courses.data),
          categories: asArray(categories.data),
          faqs: asArray(faqs.data),
          testimonials: asArray(testimonials.data),
          partners: asArray(partners.data),
          landingStats: (stats.data as LandingStats | null | undefined) ?? null,
        },
      }
    },
  })
}
