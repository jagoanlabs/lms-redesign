import { keepPreviousData, queryOptions, useQuery } from '@tanstack/react-query'
import { getAllCourses } from '../../utils/api/courses/courseApi'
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
  categories: ['course-categories'] as const,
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
