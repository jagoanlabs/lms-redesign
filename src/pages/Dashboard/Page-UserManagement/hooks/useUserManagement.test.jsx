import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../../../utils/api/management/userApi', () => ({
  getAllUsers: vi.fn(),
  getUserDetail: vi.fn(),
  createUser: vi.fn(),
  updateUser: vi.fn(),
  deleteUser: vi.fn(),
  deleteUsersBulk: vi.fn(),
  changeUserRole: vi.fn(),
  getMentorsPending: vi.fn(),
  approveMentor: vi.fn(),
  rejectMentor: vi.fn(),
}))
vi.mock('../../../../utils/api/content/Notification', () => ({ getAllNotifications: vi.fn() }))

const userApi = await import('../../../../utils/api/management/userApi')
const { useUserManagement } = await import('./useUserManagement')
const { useMentorsPendingQuery } = await import('../../../../hooks/queries/notifications')

const allUsers = [
  { id: 1, name: 'Budi', email: 'budi@contoh.test', role: 'participant' },
  { id: 2, name: 'Andi', email: 'andi@contoh.test', role: 'mentor' },
  { id: 3, name: 'Citra', email: 'citra@contoh.test', role: 'participant' },
  { id: 4, name: 'Admin', email: 'admin@contoh.test', role: 'admin' },
]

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

const names = (list) => list.map((u) => u.name)

beforeEach(() => {
  localStorage.setItem('role', 'admin')
  root = createRoot(document.createElement('div'))
  client = createQueryClient()
  userApi.getAllUsers.mockResolvedValue(allUsers)
  userApi.getMentorsPending.mockResolvedValue([{ id: 9, name: 'Mentor Baru' }])
})

afterEach(() => {
  act(() => root.unmount())
  vi.clearAllMocks()
  localStorage.clear()
})

describe('useUserManagement', () => {
  it('menyembunyikan admin dan mengurutkan nama naik', async () => {
    render(useUserManagement)
    await settle()
    expect(names(latest.users)).toEqual(['Andi', 'Budi', 'Citra'])
  })

  it('urutan langsung berubah saat handleSort (tidak tertinggal satu klik)', async () => {
    render(useUserManagement)
    await settle()
    act(() => latest.handleSort('name'))
    expect(names(latest.users)).toEqual(['Citra', 'Budi', 'Andi'])
  })

  it('pencarian bisa diperluas lagi dan mengosongkannya mengembalikan semua user', async () => {
    render(useUserManagement)
    await settle()
    act(() => latest.handleSearch('budi'))
    expect(names(latest.users)).toEqual(['Budi'])
    act(() => latest.handleSearch('i'))
    expect(names(latest.users)).toEqual(['Andi', 'Budi', 'Citra'])
    act(() => latest.handleSearch(''))
    expect(latest.users).toHaveLength(3)
  })

  it('filter role tidak memicu request baru', async () => {
    render(useUserManagement)
    await settle()
    act(() => latest.setRoleFilter('participant'))
    expect(names(latest.users)).toEqual(['Budi', 'Citra'])
    expect(userApi.getAllUsers).toHaveBeenCalledTimes(1)
  })

  it('daftar mentor pending berbagi request dengan badge sidebar', async () => {
    render(() => [useUserManagement(), useMentorsPendingQuery({ enabled: true })])
    await settle()
    expect(userApi.getMentorsPending).toHaveBeenCalledTimes(1)
    expect(latest[0].mentorsPending).toEqual([{ id: 9, name: 'Mentor Baru' }])
    expect(latest[1].data).toBe(1)
  })
})
