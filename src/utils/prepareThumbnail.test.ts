import { describe, expect, it } from 'vitest'
import { THUMBNAIL_MAX_BYTES, formatFileSize, prepareThumbnail } from './prepareThumbnail'

describe('prepareThumbnail', () => {
  it('meloloskan JPG/PNG yang sudah di bawah 2MB tanpa diubah', async () => {
    const file = new File([new Uint8Array(1024)], 'sampul.png', { type: 'image/png' })
    const res = await prepareThumbnail(file)
    expect(res.file).toBe(file)
    expect(res.converted).toBe(false)
  })

  it('menolak format selain JPG, PNG, atau WebP', async () => {
    const file = new File(['x'], 'dok.pdf', { type: 'application/pdf' })
    await expect(prepareThumbnail(file)).rejects.toThrow('Format thumbnail harus JPG, PNG, atau WebP.')
  })

  it('batas ukuran sama dengan validasi backend (2048 KB)', () => {
    expect(THUMBNAIL_MAX_BYTES).toBe(2048 * 1024)
  })
})

describe('formatFileSize', () => {
  it('menampilkan KB atau MB', () => {
    expect(formatFileSize(512 * 1024)).toBe('512 KB')
    expect(formatFileSize(4.7 * 1024 * 1024)).toBe('4.7 MB')
  })
})
