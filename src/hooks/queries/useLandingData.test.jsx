import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/courses/courseApi', () => ({ getAllCourses: vi.fn() }))
vi.mock('../../utils/api/courses/categoryCourseApi', () => ({ getCourseCategories: vi.fn() }))
vi.mock('../../utils/api/management', () => ({ getAllFAQ: vi.fn(), getAllPartners: vi.fn() }))
vi.mock('../../utils/api/management/testimoni', () => ({ getAllTestimonials: vi.fn() }))
vi.mock('../../utils/api/systemComponents/systemComponentApi', () => ({
  getPublicSystemComponents: vi.fn(),
  getLandingStats: vi.fn(),
  resolveSystemAssetUrl: (v) => `https://cdn.test/${v}`,
}))

const api = {
  courses: await import('../../utils/api/courses/courseApi'),
  categories: await import('../../utils/api/courses/categoryCourseApi'),
  management: await import('../../utils/api/management'),
  testimoni: await import('../../utils/api/management/testimoni'),
  system: await import('../../utils/api/systemComponents/systemComponentApi'),
}
const { useLandingData } = await import('./useLandingData')

let container
let root
let latest

function Probe() {
  latest = useLandingData()
  return null
}

function render(client) {
  act(() =>
    root.render(
      <QueryClientProvider client={client}>
        <Probe />
      </QueryClientProvider>,
    ),
  )
}

// Tunggu sampai semua query selesai (beberapa putaran microtask/timer)
async function flush() {
  const until = Date.now() + 2000
  while (latest?.loading !== false && Date.now() < until) {
    await act(() => new Promise((r) => setTimeout(r, 5)))
  }
}

beforeEach(() => {
  container = document.createElement('div')
  root = createRoot(container)
  api.system.getPublicSystemComponents.mockResolvedValue([
    { is_active: true, value: 'b.jpg', order: 2, title: 'B' },
    { is_active: false, value: 'x.jpg', order: 0, title: 'Nonaktif' },
    { is_active: true, value: 'a.jpg', order: 1, title: 'A' },
  ])
  api.courses.getAllCourses.mockResolvedValue([{ id: 1 }])
  api.categories.getCourseCategories.mockResolvedValue([{ id: 'c' }])
  api.management.getAllFAQ.mockResolvedValue([{ id: 'f' }])
  api.management.getAllPartners.mockResolvedValue([{ id: 'p' }])
  api.testimoni.getAllTestimonials.mockResolvedValue({ data: [{ id: 't' }] })
  api.system.getLandingStats.mockResolvedValue({ total_courses: 5 })
})

afterEach(() => {
  act(() => root.unmount())
})

describe('useLandingData', () => {
  it('merapikan semua data homepage', async () => {
    const client = createQueryClient()
    render(client)
    expect(latest.loading).toBe(true)

    await flush()

    expect(latest.loading).toBe(false)
    expect(latest.data.heroSlides.map((s) => s.title)).toEqual(['A', 'B'])
    expect(latest.data.heroSlides[0].src).toBe('https://cdn.test/a.jpg')
    expect(latest.data.courses).toEqual([{ id: 1 }])
    expect(latest.data.testimonials).toEqual([{ id: 't' }])
    expect(latest.data.landingStats).toEqual({ total_courses: 5 })
  })

  it('sumber yang gagal menjadi kosong tanpa menggagalkan halaman', async () => {
    api.management.getAllFAQ.mockRejectedValue(new Error('server error'))
    const client = createQueryClient()
    client.setDefaultOptions({ queries: { ...client.getDefaultOptions().queries, retry: false } })
    render(client)

    await flush()

    expect(latest.loading).toBe(false)
    expect(latest.data.faqs).toEqual([])
    expect(latest.data.partners).toEqual([{ id: 'p' }])
  })

  it('kunjungan berikutnya langsung memakai cache, tanpa skeleton', async () => {
    const client = createQueryClient()
    render(client)
    await flush()
    act(() => root.unmount())

    root = createRoot(container)
    render(client)

    expect(latest.loading).toBe(false)
    expect(latest.data.faqs).toEqual([{ id: 'f' }])
    expect(api.management.getAllFAQ).toHaveBeenCalledTimes(1)
  })
})
