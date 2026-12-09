import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import { getAllCourses, getPublicCourseDetail } from '../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../utils/api/courses/categoryCourseApi'
import { getCoursesByCategory } from '../../utils/api/courses/filterByCategoryApi'

const asArray = (value: unknown): any[] => (Array.isArray(value) ? value : [])

/**
 * Query kursus publik yang dipakai bersama homepage, halaman Semua Kursus, dan pencarian.
 * Karena key-nya sama, pindah antar halaman langsung memakai data dari cache.
 */
export const courseKeys = {
  all: ['courses'] as const,
  list: ['courses', 'list'] as const,
  byCategory: (categoryId: string | number) => ['courses', 'category', String(categoryId)] as const,
  detail: (courseId: string | number) => ['courses', 'detail', String(courseId)] as const,
  categories: ['course-categories'] as const,
}

// 4xx (mis. kursus tidak ditemukan) tidak perlu diulang; gangguan jaringan/5xx diulang sekali
const retryUnlessClientError = (failureCount: number, error: unknown) => {
  const status = (error as { status?: number })?.status
  return !(status && status >= 400 && status < 500) && failureCount < 1
}

export const courseDetailQuery = (courseId: string | number) =>
  queryOptions({
    queryKey: courseKeys.detail(courseId),
    queryFn: () => getPublicCourseDetail(courseId),
    retry: retryUnlessClientError,
  })

export function useCourseDetail(courseId: string | number | undefined) {
  return useQuery({ ...courseDetailQuery(courseId ?? ''), enabled: Boolean(courseId) })
}

export const coursesQuery = queryOptions({
  queryKey: courseKeys.list,
  queryFn: async () => asArray(await getAllCourses()),
})

export const courseCategoriesQuery = queryOptions({
  queryKey: courseKeys.categories,
  queryFn: async () => asArray(await getCourseCategories()),
})

export const coursesByCategoryQuery = (categoryId: string | number) =>
  queryOptions({
    queryKey: courseKeys.byCategory(categoryId),
    queryFn: async () => asArray(await getCoursesByCategory(categoryId)),
  })

export function useCourses() {
  return useQuery(coursesQuery)
}

export function useCourseCategories() {
  return useQuery(courseCategoriesQuery)
}

/**
 * Kursus per kategori; tanpa kategori memakai daftar semua kursus.
 * Saat berganti kategori, daftar sebelumnya tetap tampil sampai data baru datang.
 */
export function useCoursesForCategory(categoryId: string | number | null) {
  const all = useQuery({ ...coursesQuery, enabled: categoryId == null })
  const filtered = useQuery({
    ...coursesByCategoryQuery(categoryId ?? ''),
    enabled: categoryId != null,
    placeholderData: keepPreviousData,
  })
  return categoryId == null ? all : filtered
}
