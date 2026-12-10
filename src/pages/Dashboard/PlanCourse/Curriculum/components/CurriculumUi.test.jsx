import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { IconButton, getContentTypeMeta, getFileName, hasContent, isPersisted, resolveFileUrl } from './CurriculumUi'

globalThis.IS_REACT_ACT_ENVIRONMENT = true

describe('hasContent', () => {
  it('mendeteksi konten sesuai tipe', () => {
    expect(hasContent({ content_type: 'video', content_link: 'https://youtu.be/abc' })).toBe(true)
    expect(hasContent({ content_type: 'video', content_link: '  ' })).toBe(false)
    expect(hasContent({ content_type: 'slide', content_file: 'content-sub-chapters/a.pdf' })).toBe(true)
    expect(hasContent({ content_type: 'text', content_text: '<p></p>' })).toBe(false)
    expect(hasContent({ content_type: 'text', content_text: '<p>Halo</p>' })).toBe(true)
    expect(hasContent({ content_type: 'audio' })).toBe(false)
    expect(hasContent({})).toBe(false)
  })
})

describe('helper file & id', () => {
  it('membiarkan URL absolut dan melengkapi path relatif', () => {
    expect(resolveFileUrl('https://x.test/storage/a.pdf')).toBe('https://x.test/storage/a.pdf')
    expect(resolveFileUrl('storage/content/a.pdf')).toMatch(/\/storage\/content\/a\.pdf$/)
    expect(resolveFileUrl(null)).toBeNull()
  })

  it('mengambil nama file dari URL', () => {
    expect(getFileName('https://x.test/storage/dir/slide%20satu.pdf?v=1')).toBe('slide satu.pdf')
  })

  it('mengenali id sementara', () => {
    expect(isPersisted('temp_123')).toBe(false)
    expect(isPersisted(42)).toBe(true)
    expect(isPersisted('01a25e12')).toBe(true)
  })

  it('memberi label Bahasa Indonesia untuk tipe konten', () => {
    expect(getContentTypeMeta('slide').label).toBe('PDF')
    expect(getContentTypeMeta('text').label).toBe('Artikel')
    expect(getContentTypeMeta('unknown').label).toBe('Belum ada konten')
  })
})

describe('IconButton', () => {
  let container
  let root

  afterEach(() => {
    act(() => root.unmount())
    container.remove()
  })

  it('punya aria-label + tooltip dan memanggil onClick', () => {
    container = document.createElement('div')
    document.body.appendChild(container)
    root = createRoot(container)
    const onClick = vi.fn()
    act(() => root.render(<IconButton label="Hapus materi" onClick={onClick}>x</IconButton>))
    const btn = container.querySelector('button')
    expect(btn.getAttribute('aria-label')).toBe('Hapus materi')
    expect(container.textContent).toContain('Hapus materi')
    act(() => btn.click())
    expect(onClick).toHaveBeenCalledTimes(1)
  })
})
