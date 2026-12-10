import { act, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

vi.mock('../../../../utils/api/courses/enrollmentApi', () => ({ applyCoupon: vi.fn() }))

const { applyCoupon } = await import('../../../../utils/api/courses/enrollmentApi')
const { default: ValidateCoupon } = await import('./ValidateCoupon')

let container
let root
let latestCoupon

function Harness() {
  const [coupon, setCoupon] = useState(null)
  latestCoupon = coupon
  return (
    <ValidateCoupon
      courseId="course-1"
      basePrice={200000}
      appliedCoupon={coupon}
      onChange={setCoupon}
      formatRupiah={(v) => `Rp${v.toLocaleString('id-ID')}`}
    />
  )
}

const input = () => container.querySelector('input')
const typeAndSubmit = async (value) => {
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set
  act(() => {
    setter.call(input(), value)
    input().dispatchEvent(new Event('input', { bubbles: true }))
  })
  await act(async () => {
    container.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }))
  })
}

beforeEach(() => {
  applyCoupon.mockReset()
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
  act(() => root.render(<Harness />))
})

afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

describe('ValidateCoupon', () => {
  it('memvalidasi kupon untuk kursus ini lalu menampilkan potongan dan bisa dihapus', async () => {
    applyCoupon.mockResolvedValue({
      success: true,
      discount_amount: 50000,
      data: { code: 'DISKON25', name: 'Promo Akhir Tahun', type: 'percentage', discount_value: '25', end_date: '2027-01-09 04:28:06' },
    })

    await typeAndSubmit('diskon25')

    expect(applyCoupon).toHaveBeenCalledWith('DISKON25', 'course-1', 200000)
    expect(latestCoupon).toMatchObject({ code: 'DISKON25', discount_amount: 50000, discount_type: 'percentage' })
    expect(container.textContent).toContain('DISKON25 diterapkan')
    expect(container.textContent).toContain('Promo Akhir Tahun')
    expect(container.textContent).toContain('Potongan 25% · hemat Rp50.000')
    expect(container.textContent).toContain('9 Januari 2027')

    act(() => container.querySelector('button[aria-label="Hapus kupon DISKON25"]').click())
    expect(latestCoupon).toBeNull()
    expect(input()).not.toBeNull()
  })

  it('menampilkan pesan dari backend saat kupon ditolak', async () => {
    applyCoupon.mockResolvedValue({ success: false, error: 'Coupon tidak berlaku untuk course ini.' })

    await typeAndSubmit('LAIN10')

    expect(latestCoupon).toBeNull()
    expect(container.querySelector('[role="alert"]').textContent).toContain('Coupon tidak berlaku untuk course ini.')
    expect(input().getAttribute('aria-invalid')).toBe('true')
  })

  it('tidak memanggil API saat kode kosong', async () => {
    await typeAndSubmit('   ')
    expect(applyCoupon).not.toHaveBeenCalled()
    expect(container.textContent).toContain('Masukkan kode kupon terlebih dahulu.')
  })
})
