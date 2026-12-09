import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/auth', () => ({ getMe: vi.fn() }))
vi.mock('../../utils/api/dashboard/DashboardMentor', () => ({
  DashboardMentorApi: { getDashboardData: vi.fn() },
}))
vi.mock('../../utils/api/content/reviewApi', () => ({ getCourseReviews: vi.fn() }))
vi.mock('../../utils/api/management/studentApi', () => ({ getAllStudents: vi.fn() }))
vi.mock('../../utils/api/Bank', () => ({ getAllBanks: vi.fn(), getAllBankAccounts: vi.fn() }))
vi.mock('../../utils/api/content/languageApi', () => ({ getAllLanguages: vi.fn() }))
vi.mock('../../utils/api/content/ResourceSideApi', () => ({ getAllResources: vi.fn() }))

const { getMe } = await import('../../utils/api/auth')
const { DashboardMentorApi } = await import('../../utils/api/dashboard/DashboardMentor')
const { getCourseReviews } = await import('../../utils/api/content/reviewApi')
const bankApi = await import('../../utils/api/Bank')
const { useCourseReviews, useMe, useMentorDashboard } = await import('./account')
const { useMentorCompleteness } = await import('../useMentorCompleteness')

const fullProfile = {
  name: 'Mentor',
  email: 'm@example.test',
  phone_number: '0812',
  address: 'Jl. Uji',
  date_of_birth: '1990-01-01',
  affiliate: 'Kampus',
}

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
  client.setDefaultOptions({ queries: { retry: false } })
  getMe.mockResolvedValue({ name: 'Mentor', data: fullProfile })
  bankApi.getAllBankAccounts.mockResolvedValue({ data: [{ id: 'rek-1' }] })
})

afterEach(() => {
  act(() => root.unmount())
  vi.clearAllMocks()
})

describe('useMe', () => {
  it('mengembalikan isi data profil', async () => {
    render(useMe)
    await settle()
    expect(latest.data).toEqual(fullProfile)
  })
})

describe('useMentorCompleteness', () => {
  it('profil lengkap dan punya rekening', async () => {
    render(useMentorCompleteness)
    expect(latest.loading).toBe(true)
    expect(latest.profileCompletion).toBeNull()
    await settle()
    expect(latest.profileCompletion).toEqual({ isComplete: true, missingFields: [], completionPercentage: 100 })
    expect(latest.hasBankAccount).toBe(true)
  })

  it('field kosong/spasi dihitung belum lengkap', async () => {
    getMe.mockResolvedValue({ data: { ...fullProfile, address: '  ', affiliate: null } })
    render(useMentorCompleteness)
    await settle()
    expect(latest.profileCompletion.missingFields).toEqual(['address', 'affiliate'])
    expect(latest.profileCompletion.completionPercentage).toBe(67)
  })

  it('profil gagal dimuat dianggap belum lengkap; rekening gagal dianggap belum ada', async () => {
    getMe.mockRejectedValue(new Error('gagal'))
    bankApi.getAllBankAccounts.mockRejectedValue(new Error('gagal'))
    render(useMentorCompleteness)
    await settle()
    expect(latest.error).toBe('Gagal memeriksa kelengkapan data')
    expect(latest.profileCompletion.completionPercentage).toBe(0)
    expect(latest.hasBankAccount).toBe(false)
  })
})

describe('query mentor', () => {
  it('dashboard mentor membuka response axios', async () => {
    DashboardMentorApi.getDashboardData.mockResolvedValue({ data: { data: { total_courses: 3 } } })
    render(useMentorDashboard)
    await settle()
    expect(latest.data).toEqual({ total_courses: 3 })
  })

  it('ulasan tidak dimuat tanpa courseId', async () => {
    render(() => useCourseReviews(null))
    await settle()
    expect(getCourseReviews).not.toHaveBeenCalled()
  })
})
