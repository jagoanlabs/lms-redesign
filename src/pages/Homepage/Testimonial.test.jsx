import { act } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import Testimonial from './Testimonial'

vi.mock('../../components/ui/carousel', () => ({
  Carousel: ({ children }) => <div>{children}</div>,
  CarouselContent: ({ children }) => <div>{children}</div>,
  CarouselItem: ({ children, className }) => <div data-slide className={className}>{children}</div>,
}))

globalThis.IS_REACT_ACT_ENVIRONMENT = true
let container
let root

beforeEach(() => {
  container = document.createElement('div')
  document.body.appendChild(container)
  root = createRoot(container)
})
afterEach(() => {
  act(() => root.unmount())
  container.remove()
})

const renderIt = (props) => act(() => root.render(<MemoryRouter><Testimonial {...props} /></MemoryRouter>))

describe('Testimonial', () => {
  it('tidak tampil tanpa ulasan asli (tanpa data contoh)', () => {
    renderIt({ initialTestimonials: [] })
    expect(container.innerHTML).toBe('')
  })

  it('satu ulasan tampil penuh dengan ringkasan, kursus & baca selengkapnya', () => {
    renderIt({
      initialTestimonials: [{ comment: 'Materi sangat praktis. '.repeat(15), participant: 'Nguyễn Văn Minh', rating: 5, course_id: 'c1' }],
      courses: [{ id: 'c1', title: 'Budidaya Hidroponik' }],
    })
    expect(container.querySelector('h2').textContent).toBe('Kata Mereka yang Sudah Belajar')
    expect(container.textContent).toContain('dari 1 ulasan peserta')
    expect(container.querySelector('[data-slide]').className).toContain('basis-full')
    expect(container.querySelector('a[href="/courses/c1"]').textContent).toContain('Budidaya Hidroponik')
    const toggle = [...container.querySelectorAll('button')].find((b) => b.textContent === 'Baca selengkapnya')
    act(() => toggle.click())
    expect(toggle.textContent).toBe('Tampilkan lebih sedikit')
  })
})
