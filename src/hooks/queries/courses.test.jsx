import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/courses/courseApi', () => ({ getAllCourses: vi.fn() }))
vi.mock('../../utils/api/courses/categoryCourseApi', () => ({ getCourseCategories: vi.fn() }))
vi.mock('../../utils/api/courses/filterByCategoryApi', () => ({ getCoursesByCategory: vi.fn() }))

const { getAllCourses } = await import('../../utils/api/courses/courseApi')
const { getCoursesByCategory } = await import('../../utils/api/courses/filterByCategoryApi')
const { useCourses, useCoursesForCategory } = await import('./courses')

let container
let root
let client
let latest

function Probe({ hook }) {
  latest = hook()
  return null
}

function render(hook) {
  act(() =>
    root.render(
      <QueryClientProvider client={client}>
        <Probe hook={hook} />
      </QueryClientProvider>,
    ),
  )
}

async function settle() {
  for (let i = 0; i < 20; i++) await act(() => new Promise((r) => setTimeout(r, 5)))
}

beforeEach(() => {
  container = document.createElement('div')
  root = createRoot(container)
  client = createQueryClient()
  getAllCourses.mockResolvedValue([{ id: 'semua' }])
  getCoursesByCategory.mockImplementation(async (id) => [{ id: `kategori-${id}` }])
})

afterEach(() => {
  act(() => root.unmount())
  vi.clearAllMocks()
})

describe('query kursus', () => {
  it('halaman berbeda yang memakai useCourses hanya memicu satu request', async () => {
    render(() => [useCourses(), useCourses()])
    await settle()

    expect(getAllCourses).toHaveBeenCalledTimes(1)
    expect(latest[0].data).toEqual([{ id: 'semua' }])
  })

  it('tanpa kategori memakai daftar semua kursus; dengan kategori memakai filter', async () => {
    let category = null
    const hook = () => useCoursesForCategory(category)
    render(hook)
    await settle()
    expect(latest.data).toEqual([{ id: 'semua' }])
    expect(getCoursesByCategory).not.toHaveBeenCalled()

    category = 7
    render(hook)
    await settle()
    expect(latest.data).toEqual([{ id: 'kategori-7' }])
    expect(getCoursesByCategory).toHaveBeenCalledWith(7)

    // Kembali ke "Semua" memakai cache, tanpa request baru
    category = null
    render(hook)
    expect(latest.data).toEqual([{ id: 'semua' }])
    expect(getAllCourses).toHaveBeenCalledTimes(1)
  })

  it('saat berganti kategori, daftar kategori sebelumnya tetap tampil sambil memuat', async () => {
    let category = 1
    const hook = () => useCoursesForCategory(category)
    render(hook)
    await settle()

    let release
    getCoursesByCategory.mockImplementationOnce(() => new Promise((r) => (release = r)))
    category = 2
    render(hook)

    expect(latest.data).toEqual([{ id: 'kategori-1' }])
    expect(latest.isPlaceholderData).toBe(true)

    await act(async () => release([{ id: 'kategori-2' }]))
    await settle()
    expect(latest.data).toEqual([{ id: 'kategori-2' }])
  })
})
