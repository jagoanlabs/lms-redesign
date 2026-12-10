import { describe, expect, it } from 'vitest'
import { changePct, monthlySeries, shortDate, yearsOf } from './adminOverview'

describe('adminOverview', () => {
  it('menghitung perubahan persen', () => {
    expect(changePct(150, 100)).toBe(50)
    expect(changePct(50, 100)).toBe(-50)
    expect(changePct(10, 0)).toBeNull()
  })

  it('menyusun 12 bulan satu tahun', () => {
    const s = monthlySeries(
      [
        { month: 'March', year: 2026, value: '4' },
        { month: 'March', year: 2025, value: 9 },
      ],
      2026,
    )
    expect(s).toHaveLength(12)
    expect(s[2]).toEqual({ label: 'Mar', value: 4 })
    expect(s[0].value).toBe(0)
  })

  it('hanya menawarkan tahun yang punya data, ditambah tahun ini', () => {
    expect(yearsOf([[{ month: 'May', year: 2024, value: 0 }, { month: 'May', year: 2025, value: 3 }]], 2026)).toEqual([2025, 2026])
  })

  it('memformat tanggal pendek', () => {
    expect(shortDate('2026-12-10')).toBe('10 Des')
  })
})
