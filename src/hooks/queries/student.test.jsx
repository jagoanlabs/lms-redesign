import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/courses/enrollmentApi', () => ({ getAllEnrollments: vi.fn() }))
vi.mock('../../utils/api/courses/recommendationApi', () => ({ getCourseRecommendations: vi.fn() }))
vi.mock('../../utils/api/dashboard', () => ({ getStudentDashboardProgress: vi.fn() }))

const { getAllEnrollments } = await import('../../utils/api/courses/enrollmentApi')
const { getCourseRecommendations } = await import('../../utils/api/courses/recommendationApi')
const { pickEnrollment, useCourseRecommendations, useEnrollments } = await import('./student')

describe('pickEnrollment', () => {
  const list = [
    { id: 1, course_id: 10, status: 'rejected' },
    { id: 2, course_id: '10', status: 'approved' },
    { id: 3, course_id: 10, status: 'pending' },
    { id: 4, course_id: 20, status: 'pending' },
  ]

  it('mengutamakan approved, lalu pending, walau course_id berbeda tipe', () => {
    expect(pickEnrollment(list, 10)?.id).toBe(2)
    expect(pickEnrollment(list, '20')?.id).toBe(4)
  })

  it('null bila belum terdaftar', () => {
    expect(pickEnrollment(list, 99)).toBeNull()
  })
})

describe('query peserta', () => {
  let root
  let client
  let latest

  function Probe({ hook }) {
    latest = hook()
    return null
  }

  function render(useHook) {
    act(() =>
      root.render(
        <QueryClientProvider client={client}>
          <Probe hook={useHook} />
        </QueryClientProvider>,
      ),
    )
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
    getAllEnrollments.mockResolvedValue([{ id: 1, course_id: 10, status: 'approved' }])
    getCourseRecommendations.mockResolvedValue([{ id: 'reko' }])
  })

  afterEach(() => {
    act(() => root.unmount())
    vi.clearAllMocks()
  })

  it('dashboard dan Kursus Saya berbagi satu request enrollment', async () => {
    render(() => [useEnrollments(), useEnrollments({ poll: true })])
    await settle()
    expect(getAllEnrollments).toHaveBeenCalledTimes(1)
    expect(latest[1].data).toHaveLength(1)
  })

  it('rekomendasi baru dimuat setelah ada kursus yang disetujui', async () => {
    let enabled = false
    const useHook = () => useCourseRecommendations({ enabled })
    render(useHook)
    await settle()
    expect(getCourseRecommendations).not.toHaveBeenCalled()

    enabled = true
    render(useHook)
    await settle()
    expect(getCourseRecommendations).toHaveBeenCalledWith(5)
    expect(latest.data).toEqual([{ id: 'reko' }])
  })
})
