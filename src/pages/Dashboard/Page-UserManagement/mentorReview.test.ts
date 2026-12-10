import { describe, expect, it } from 'vitest'
import { mentorChecklist, toList, waitingLabel } from './mentorReview'

describe('toList', () => {
  it('accepts arrays and comma separated strings', () => {
    expect(toList(['IoT', ' Hidroponik ', ''])).toEqual(['IoT', 'Hidroponik'])
    expect(toList('IoT, Drone ,')).toEqual(['IoT', 'Drone'])
    expect(toList(null)).toEqual([])
  })
})

describe('mentorChecklist', () => {
  it('marks required fields that are empty or whitespace', () => {
    const list = mentorChecklist({ id: 1, phone_number: '0812', address: '  ', affiliate: 'IPB', skill: ['IoT'] })
    const missing = list.filter((c) => c.required && !c.ok).map((c) => c.label)
    expect(missing).toEqual(['Alamat', 'Tanggal lahir'])
    expect(list.find((c) => c.label === 'Keahlian')?.ok).toBe(true)
  })
})

describe('waitingLabel', () => {
  const now = new Date(2026, 11, 10, 9, 0)
  it('describes how long the mentor has waited', () => {
    expect(waitingLabel(new Date(2026, 11, 10, 1, 0).toISOString(), now)).toBe('hari ini')
    expect(waitingLabel(new Date(2026, 11, 9, 23, 0).toISOString(), now)).toBe('kemarin')
    expect(waitingLabel(new Date(2026, 11, 3).toISOString(), now)).toBe('7 hari lalu')
  })
  it('returns null for missing or invalid dates', () => {
    expect(waitingLabel(null, now)).toBeNull()
    expect(waitingLabel('bukan tanggal', now)).toBeNull()
  })
})
