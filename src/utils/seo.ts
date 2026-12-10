import { useEffect } from 'react'

/**
 * SEO di sisi klien: judul, deskripsi, canonical, Open Graph, robots, dan JSON-LD per halaman.
 *
 * Google menjalankan JavaScript, jadi tag yang diubah di sini ikut terindeks. Pratinjau
 * tautan di WhatsApp/Facebook tidak menjalankan JavaScript; untuk itu index.html sudah
 * berisi tag Open Graph bawaan.
 */

export const SITE_NAME = 'Digital Agtech Indonesia'
export const DEFAULT_DESCRIPTION =
  'Platform kursus online agrikultur digital: belajar dari mentor profesional, raih sertifikat, dan kembangkan karier di ekosistem Digital Agtech Indonesia.'
export const DEFAULT_IMAGE_PATH = '/og-image.jpg'

const MAX_DESCRIPTION = 160

/** Teks bebas (bisa berisi HTML) menjadi deskripsi meta satu baris, maksimal 160 karakter. */
export function toMetaDescription(raw?: string | null, fallback = DEFAULT_DESCRIPTION): string {
  const text = String(raw ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/\s+/g, ' ')
    .trim()
  if (!text) return fallback
  if (text.length <= MAX_DESCRIPTION) return text
  const cut = text.slice(0, MAX_DESCRIPTION - 1)
  const lastSpace = cut.lastIndexOf(' ')
  return `${(lastSpace > 100 ? cut.slice(0, lastSpace) : cut).replace(/[\s,.;:-]+$/, '')}…`
}

/** "Judul | Digital Agtech Indonesia"; judul yang sudah memuat nama situs dipakai apa adanya. */
export function buildTitle(title?: string | null): string {
  const t = String(title ?? '').trim()
  if (!t) return SITE_NAME
  if (t.includes(SITE_NAME)) return t
  return `${t} | ${SITE_NAME}`
}

/** URL absolut terhadap origin situs (gambar dari backend sudah absolut dibiarkan). */
export function absoluteUrl(pathOrUrl: string, origin: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl
  return `${origin.replace(/\/+$/, '')}/${pathOrUrl.replace(/^\/+/, '')}`
}

export interface SeoOptions {
  title?: string | null
  description?: string | null
  /** Path atau URL gambar pratinjau; default /og-image.jpg */
  image?: string | null
  /** Path canonical; default path halaman saat ini tanpa query */
  path?: string
  type?: 'website' | 'article' | 'profile'
  /** true untuk halaman yang tidak perlu muncul di Google (login, dashboard, 404) */
  noindex?: boolean
  jsonLd?: Record<string, unknown> | null
}

const JSON_LD_ID = 'seo-page-jsonld'

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href: string) {
  let el = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

/** Menerapkan tag SEO ke <head>. Dipisah dari hook agar bisa diuji. */
export function applySeo(opts: SeoOptions, loc: { origin: string; pathname: string }) {
  const title = buildTitle(opts.title)
  const description = toMetaDescription(opts.description)
  const url = absoluteUrl(opts.path ?? loc.pathname, loc.origin)
  const image = absoluteUrl(opts.image || DEFAULT_IMAGE_PATH, loc.origin)

  document.title = title
  setMeta('name', 'description', description)
  setMeta('name', 'robots', opts.noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large')
  setCanonical(url)

  setMeta('property', 'og:title', title)
  setMeta('property', 'og:description', description)
  setMeta('property', 'og:url', url)
  setMeta('property', 'og:image', image)
  setMeta('property', 'og:type', opts.type ?? 'website')
  setMeta('name', 'twitter:title', title)
  setMeta('name', 'twitter:description', description)
  setMeta('name', 'twitter:image', image)

  document.getElementById(JSON_LD_ID)?.remove()
  if (opts.jsonLd) {
    const script = document.createElement('script')
    script.type = 'application/ld+json'
    script.id = JSON_LD_ID
    script.textContent = JSON.stringify(opts.jsonLd)
    document.head.appendChild(script)
  }
}

/** Pasang di setiap halaman publik. Ikuti perubahan data (mis. kursus selesai dimuat). */
export function useSeo(opts: SeoOptions) {
  const key = JSON.stringify(opts)
  useEffect(() => {
    applySeo(opts, { origin: window.location.origin, pathname: window.location.pathname })
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key])
}

interface CourseLike {
  id?: string | number
  title?: string
  description?: string
  thumbnail?: string
  price?: number | string
  level?: string
  mentor?: { name?: string } | null
  category?: string | { name?: string } | null
}

/** JSON-LD schema.org/Course untuk halaman detail kursus. */
export function buildCourseJsonLd(course: CourseLike, url: string, image?: string) {
  const price = Number(course.price ?? 0)
  const category = typeof course.category === 'string' ? course.category : course.category?.name
  return {
    '@context': 'https://schema.org',
    '@type': 'Course',
    name: course.title,
    description: toMetaDescription(course.description, course.title ?? ''),
    url,
    ...(image ? { image } : {}),
    inLanguage: 'id',
    ...(category ? { about: category } : {}),
    ...(course.level ? { educationalLevel: course.level } : {}),
    provider: { '@type': 'Organization', name: SITE_NAME },
    ...(course.mentor?.name
      ? { instructor: { '@type': 'Person', name: course.mentor.name } }
      : {}),
    offers: {
      '@type': 'Offer',
      category: price > 0 ? 'Paid' : 'Free',
      price: Number.isFinite(price) ? price : 0,
      priceCurrency: 'IDR',
      availability: 'https://schema.org/InStock',
      url,
    },
    hasCourseInstance: {
      '@type': 'CourseInstance',
      courseMode: 'Online',
      courseWorkload: 'PT1H',
    },
  }
}
