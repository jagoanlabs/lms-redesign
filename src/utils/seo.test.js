import { afterEach, describe, expect, it } from 'vitest'
import {
  SITE_NAME,
  absoluteUrl,
  applySeo,
  buildCourseJsonLd,
  buildTitle,
  toMetaDescription,
} from './seo'

describe('toMetaDescription', () => {
  it('strips HTML and collapses whitespace', () => {
    expect(toMetaDescription('<p>Belajar&nbsp;<b>hidroponik</b>\n\n dasar</p>')).toBe(
      'Belajar hidroponik dasar',
    )
  })

  it('cuts long text at a word boundary within 160 chars', () => {
    const long = 'kata '.repeat(60)
    const out = toMetaDescription(long)
    expect(out.length).toBeLessThanOrEqual(160)
    expect(out.endsWith('…')).toBe(true)
    expect(out).not.toMatch(/\s…$/)
  })

  it('falls back when empty', () => {
    expect(toMetaDescription('  ', 'cadangan')).toBe('cadangan')
  })
})

describe('buildTitle / absoluteUrl', () => {
  it('appends the site name once', () => {
    expect(buildTitle('Kursus')).toBe(`Kursus | ${SITE_NAME}`)
    expect(buildTitle(SITE_NAME)).toBe(SITE_NAME)
    expect(buildTitle('')).toBe(SITE_NAME)
    expect(buildTitle(`${SITE_NAME} | Beranda`)).toBe(`${SITE_NAME} | Beranda`)
  })

  it('keeps absolute URLs and joins relative ones', () => {
    expect(absoluteUrl('https://cdn.test/a.png', 'https://situs.test')).toBe('https://cdn.test/a.png')
    expect(absoluteUrl('/og-image.jpg', 'https://situs.test/')).toBe('https://situs.test/og-image.jpg')
  })
})

describe('applySeo', () => {
  afterEach(() => {
    document.head.innerHTML = ''
  })

  const loc = { origin: 'https://situs.test', pathname: '/course/abc' }

  it('writes title, description, canonical, og tags and robots', () => {
    applySeo({ title: 'Hidroponik', description: 'Belajar hidroponik', path: '/courses/abc' }, loc)

    expect(document.title).toBe(`Hidroponik | ${SITE_NAME}`)
    expect(document.querySelector('meta[name="description"]').content).toBe('Belajar hidroponik')
    expect(document.querySelector('link[rel="canonical"]').href).toBe('https://situs.test/courses/abc')
    expect(document.querySelector('meta[property="og:image"]').content).toBe(
      'https://situs.test/og-image.jpg',
    )
    expect(document.querySelector('meta[name="robots"]').content).toContain('index')
  })

  it('marks private pages noindex and replaces (not stacks) JSON-LD', () => {
    applySeo({ title: 'A', jsonLd: { a: 1 } }, loc)
    applySeo({ title: 'B', noindex: true, jsonLd: { b: 2 } }, loc)

    expect(document.querySelector('meta[name="robots"]').content).toBe('noindex, nofollow')
    const scripts = document.querySelectorAll('script[type="application/ld+json"]')
    expect(scripts).toHaveLength(1)
    expect(JSON.parse(scripts[0].textContent)).toEqual({ b: 2 })
    expect(document.querySelectorAll('meta[name="description"]')).toHaveLength(1)
  })
})

describe('buildCourseJsonLd', () => {
  it('describes a paid course with mentor and IDR price', () => {
    const ld = buildCourseJsonLd(
      { title: 'Hidroponik', description: '<p>Dasar</p>', price: '150000', mentor: { name: 'Sari' } },
      'https://situs.test/courses/1',
      'https://situs.test/t.png',
    )
    expect(ld['@type']).toBe('Course')
    expect(ld.description).toBe('Dasar')
    expect(ld.instructor).toEqual({ '@type': 'Person', name: 'Sari' })
    expect(ld.offers).toMatchObject({ price: 150000, priceCurrency: 'IDR', category: 'Paid' })
  })

  it('marks free courses', () => {
    expect(buildCourseJsonLd({ title: 'Gratis', price: 0 }, 'u').offers.category).toBe('Free')
  })
})
