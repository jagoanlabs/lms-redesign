import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { ConfirmDialogHost } from './ConfirmDialogHost'
import { confirmDialog } from './confirm-dialog'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

let container
let root

const button = (label) => [...container.querySelectorAll('button')].find((b) => b.textContent === label)

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(<ConfirmDialogHost />))
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('confirmDialog', () => {
  it('menampilkan judul dan teks, resolve true saat dikonfirmasi', async () => {
    let result
    await act(async () => {
      confirmDialog({ title: 'Hapus Kupon?', text: 'Tidak bisa dikembalikan', confirmText: 'Ya, Hapus' }).then((r) => (result = r))
    })

    expect(container.querySelector('[role="alertdialog"]')).not.toBeNull()
    expect(container.textContent).toContain('Hapus Kupon?')
    expect(container.textContent).toContain('Tidak bisa dikembalikan')

    await act(async () => button('Ya, Hapus').click())

    expect(result).toBe(true)
    expect(container.querySelector('[role="alertdialog"]')).toBeNull()
  })

  it('resolve false saat Batal atau Escape', async () => {
    let first
    await act(async () => {
      confirmDialog({ title: 'A' }).then((r) => (first = r))
    })
    await act(async () => button('Batal').click())
    expect(first).toBe(false)

    let second
    await act(async () => {
      confirmDialog({ title: 'B' }).then((r) => (second = r))
    })
    await act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })))
    expect(second).toBe(false)
  })

  it('fokus awal di tombol Batal agar Enter tidak langsung menghapus', async () => {
    await act(async () => {
      confirmDialog({ title: 'Hapus?' })
    })
    expect(document.activeElement).toBe(button('Batal'))
  })
})
