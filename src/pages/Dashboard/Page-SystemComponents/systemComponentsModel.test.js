import { describe, expect, it } from 'vitest'
import {
  guessSocialIcon,
  itemsOfType,
  moveItem,
  nextOrder,
  summarize,
  validateImageFile,
} from './systemComponentsModel'

const item = (id, order, extra = {}) => ({
  id,
  type: 'hero_image',
  order,
  is_active: true,
  created_at: `2026-01-0${id.charCodeAt(0) - 96}`,
  ...extra,
})

describe('systemComponentsModel', () => {
  it('mengurutkan per tipe menurut order lalu tanggal dibuat', () => {
    const list = [item('b', 1), item('a', 1), item('c', 0), item('s', 0, { type: 'social_link' })]
    expect(itemsOfType(list, 'hero_image').map((i) => i.id)).toEqual(['c', 'a', 'b'])
  })

  it('summarize menghitung yang tampil dan disembunyikan', () => {
    expect(summarize([item('a', 0), item('b', 1, { is_active: false })])).toEqual({ total: 2, active: 1, hidden: 1 })
  })

  it('moveItem menukar posisi dan menormalkan order', () => {
    const sorted = [item('a', 0), item('b', 1), item('c', 2)]
    expect(moveItem(sorted, 'c', -1)).toEqual([
      { id: 'c', order: 1 },
      { id: 'b', order: 2 },
    ])
    expect(moveItem(sorted, 'a', -1)).toEqual([])
    expect(moveItem(sorted, 'c', 1)).toEqual([])
  })

  it('moveItem tetap bekerja saat semua order bernilai 0 (data lama)', () => {
    const sorted = [item('a', 0), item('b', 0), item('c', 0)]
    expect(moveItem(sorted, 'a', 1)).toEqual([
      { id: 'a', order: 1 },
      { id: 'c', order: 2 },
    ])
  })

  it('nextOrder menaruh item baru di akhir', () => {
    expect(nextOrder([])).toBe(0)
    expect(nextOrder([item('a', 0), item('b', 4)])).toBe(5)
  })

  it('guessSocialIcon mengenali nama platform', () => {
    expect(guessSocialIcon('Instagram Resmi')).toBe('FaInstagram')
    expect(guessSocialIcon('twitter')).toBe('FaXTwitter')
    expect(guessSocialIcon('youtube')).toBe('FaYoutube')
    expect(guessSocialIcon('Mastodon')).toBeNull()
    expect(guessSocialIcon('  ')).toBeNull()
  })

  it('validateImageFile menolak format dan ukuran yang salah', () => {
    expect(validateImageFile({ type: 'image/png', size: 1000 })).toBeNull()
    expect(validateImageFile({ type: 'image/gif', size: 1000 })).toMatch(/Format/)
    expect(validateImageFile({ type: 'image/webp', size: 3 * 1024 * 1024 })).toMatch(/2 MB/)
  })
})
