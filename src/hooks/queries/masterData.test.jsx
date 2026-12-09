import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/Bank', () => ({ getAllBanks: vi.fn(), getAllBankAccounts: vi.fn() }))
vi.mock('../../utils/api/content/languageApi', () => ({ getAllLanguages: vi.fn() }))
vi.mock('../../utils/api/content/ResourceSideApi', () => ({ getAllResources: vi.fn() }))

const bankApi = await import('../../utils/api/Bank')
const { getAllLanguages } = await import('../../utils/api/content/languageApi')
const { getAllResources } = await import('../../utils/api/content/ResourceSideApi')
const { useBankData } = await import('../../pages/Dashboard/Page-Bank/hooks/useBankData')
const { useResourceData } = await import('../../pages/Dashboard/Page-Resources/hooks/useResourceData')
const { useLanguage } = await import('../../pages/Dashboard/Page-Language/hooks/useLanguage')
const { useLanguages } = await import('./masterData')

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
  bankApi.getAllBankAccounts.mockResolvedValue({ data: [{ id: 'rek-1' }] })
  bankApi.getAllBanks.mockResolvedValue({ data: [{ id: 'bca' }] })
  getAllLanguages.mockResolvedValue([{ id: 1, name: 'Indonesia' }])
  getAllResources.mockResolvedValue([{ id: 'file-1' }])
})

afterEach(() => {
  act(() => root.unmount())
  vi.clearAllMocks()
})

describe('useBankData', () => {
  it('membuka { data } dari API dan loadData memuat ulang rekening serta bank', async () => {
    render(useBankData)
    expect(latest.loading).toBe(true)
    await settle()

    expect(latest.loading).toBe(false)
    expect(latest.bankAccounts).toEqual([{ id: 'rek-1' }])
    expect(latest.banks).toEqual([{ id: 'bca' }])

    await act(() => latest.loadData())
    expect(bankApi.getAllBankAccounts).toHaveBeenCalledTimes(2)
    expect(bankApi.getAllBanks).toHaveBeenCalledTimes(2)
  })

  it('error API tampil sebagai daftar kosong, seperti sebelumnya', async () => {
    client.setDefaultOptions({ queries: { retry: false } }) // tanpa jeda retry 1 detik
    bankApi.getAllBankAccounts.mockRejectedValue(new Error('gagal'))
    render(useBankData)
    await settle()
    expect(latest.bankAccounts).toEqual([])
    expect(latest.loading).toBe(false)
  })
})

describe('useResourceData', () => {
  it('menampilkan pesan error dari API', async () => {
    client.setDefaultOptions({ queries: { retry: false } })
    getAllResources.mockRejectedValue(new Error('Server sibuk'))
    render(useResourceData)
    await settle()
    expect(latest.error).toBe('Server sibuk')
    expect(latest.resources).toEqual([])
  })
})

describe('useLanguage', () => {
  it('memakai cache bersama dengan form kursus dan fetchLanguages memuat ulang', async () => {
    render(() => [useLanguage(), useLanguages()])
    await settle()

    expect(getAllLanguages).toHaveBeenCalledTimes(1)
    expect(latest[0].languages).toEqual([{ id: 1, name: 'Indonesia' }])
    expect(latest[1].data).toEqual([{ id: 1, name: 'Indonesia' }])

    getAllLanguages.mockResolvedValue([{ id: 1, name: 'Indonesia' }, { id: 2, name: 'English' }])
    await act(() => latest[0].fetchLanguages())
    await settle()

    expect(getAllLanguages).toHaveBeenCalledTimes(2)
    expect(latest[1].data).toHaveLength(2)
  })
})
