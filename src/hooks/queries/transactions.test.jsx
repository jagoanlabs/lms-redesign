import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { QueryClientProvider } from '@tanstack/react-query'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient } from '../../lib/queryClient'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../utils/api/Transaksi', () => ({ viewTransaksi: vi.fn(), detailTransaksi: vi.fn() }))

const { viewTransaksi, detailTransaksi } = await import('../../utils/api/Transaksi')
const { useTransactionDetail, useTransactions } = await import('./transactions')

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
})

afterEach(() => {
  act(() => root.unmount())
  vi.clearAllMocks()
})

describe('query transaksi', () => {
  it('daftar transaksi dibuka dari { data }', async () => {
    viewTransaksi.mockResolvedValue({ data: [{ id: 'p1' }] })
    render(useTransactions)
    await settle()
    expect(latest.data).toEqual([{ id: 'p1' }])
  })

  it('respons tanpa data dianggap kosong, bukan error', async () => {
    viewTransaksi.mockResolvedValue({ message: 'ok' })
    render(useTransactions)
    await settle()
    expect(latest.data).toEqual([])
  })

  it('detail tanpa data menjadi error "tidak ditemukan"', async () => {
    detailTransaksi.mockResolvedValue({ data: null })
    render(() => useTransactionDetail('p9'))
    await settle()
    expect(latest.isError).toBe(true)
    expect(latest.error.message).toBe('Data tidak ditemukan')
  })

  it('detail tidak dimuat bila id kosong', async () => {
    render(() => useTransactionDetail(undefined))
    await settle()
    expect(detailTransaksi).not.toHaveBeenCalled()
  })
})
