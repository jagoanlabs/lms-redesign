import { describe, expect, it } from 'vitest'
import { formatRating, initials, mapTestimonials, ratingSummary } from './testimonialUtils'

describe('testimoni', () => {
  it('memetakan ulasan asli & judul kursus, membuang komentar kosong', () => {
    const items = mapTestimonials(
      [
        { comment: ' sangat bermanfaat ', participant: 'Nguyễn Văn Minh', organization: null, rating: 5, course_id: 'c1' },
        { comment: '', participant: 'X', rating: 4 },
        { comment: 'Oke', participant: '', rating: '9', course_id: 'zz' },
      ],
      [{ id: 'c1', title: 'React Native' }],
    )
    expect(items).toHaveLength(2)
    expect(items[0]).toMatchObject({ text: 'sangat bermanfaat', name: 'Nguyễn Văn Minh', role: 'Peserta kursus', rating: 5, courseTitle: 'React Native' })
    expect(items[1]).toMatchObject({ name: 'Peserta', rating: 5, courseTitle: undefined })
  })

  it('ringkasan rating', () => {
    const s = ratingSummary([{ rating: 5 }, { rating: 4 }, { rating: 5 }, { rating: 0 }])
    expect(s.total).toBe(3)
    expect(formatRating(s.average)).toBe('4,7')
    expect(s.counts[0]).toEqual({ star: 5, count: 2 })
    expect(ratingSummary([]).average).toBe(0)
    expect(initials('Nguyễn Văn Minh')).toBe('NV')
  })
})
