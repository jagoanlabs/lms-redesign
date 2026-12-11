import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, BadgeCheck, BookOpen, ChevronLeft, ChevronRight, Quote, Star } from 'lucide-react'
import { Badge } from '../../components/ui/badge'
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar'
import { Carousel, CarouselContent, CarouselItem } from '../../components/ui/carousel'
import { LONG_TESTIMONIAL, formatRating, initials, mapTestimonials, ratingSummary, type TestimonialItem } from './testimonialUtils'

interface CarouselApiLike {
  selectedScrollSnap: () => number
  scrollSnapList: () => unknown[]
  scrollTo: (index: number) => void
  scrollNext: () => void
  scrollPrev: () => void
  canScrollNext: () => boolean
  on: (event: string, cb: () => void) => void
  off: (event: string, cb: () => void) => void
}

const AUTOPLAY_MS = 6500
/** Kartu yang diputar di beranda; ringkasan rating tetap dihitung dari semua ulasan. */
const MAX_SLIDES = 12

const Stars: React.FC<{ value: number; size?: string }> = ({ value, size = 'h-4 w-4' }) => (
  <span className="inline-flex items-center gap-0.5" role="img" aria-label={`Rating ${formatRating(value)} dari 5`}>
    {[1, 2, 3, 4, 5].map((i) => {
      const fill = Math.max(0, Math.min(1, value - (i - 1)))
      return (
        <span key={i} className={`relative inline-block ${size}`}>
          <Star className={`absolute inset-0 ${size} text-[#DDEADD]`} fill="currentColor" strokeWidth={0} />
          <span className="absolute inset-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
            <Star className={`${size} text-amber-400`} fill="currentColor" strokeWidth={0} />
          </span>
        </span>
      )
    })}
  </span>
)

const TestimonialCard: React.FC<{ item: TestimonialItem; featured: boolean }> = ({ item, featured }) => {
  const [expanded, setExpanded] = useState(false)
  const long = item.text.length > LONG_TESTIMONIAL
  return (
    <figure className="relative flex h-full flex-col gap-5 overflow-hidden rounded-[20px] border border-[#DDEADD] bg-white p-6 shadow-[0_4px_20px_rgba(26,70,2,0.06)] transition-shadow hover:shadow-[0_10px_30px_rgba(26,70,2,0.10)] sm:p-8">
      <Quote aria-hidden="true" className="pointer-events-none absolute -right-2 -top-2 h-24 w-24 rotate-180 text-[#C9D829]/25" fill="currentColor" strokeWidth={0} />

      <div className="relative flex items-center gap-2">
        {item.rating > 0 && <Stars value={item.rating} />}
        {item.rating > 0 && <span className="text-xs font-semibold text-[#4A5A4A]">{item.rating}/5</span>}
      </div>

      <blockquote className="relative flex-1">
        <p
          className={`text-[#1A1F1A] leading-relaxed ${featured ? 'text-lg sm:text-xl font-medium' : 'text-[15px] sm:text-base'} ${
            long && !expanded ? 'line-clamp-5' : ''
          }`}
        >
          “{item.text}”
        </p>
        {long && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            aria-expanded={expanded}
            className="mt-2 text-sm font-semibold text-[#587B18] hover:text-[#1A4602]"
          >
            {expanded ? 'Tampilkan lebih sedikit' : 'Baca selengkapnya'}
          </button>
        )}
      </blockquote>

      {item.courseTitle && item.courseId && (
        <Link
          to={`/courses/${item.courseId}`}
          className="relative inline-flex w-fit max-w-full items-center gap-1.5 rounded-full border border-[#D6DFBD] bg-[#F4F7EA] px-3 py-1 text-xs font-semibold text-[#1A4602] hover:bg-[#F0F7E0]"
        >
          <BookOpen className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="truncate">{item.courseTitle}</span>
        </Link>
      )}

      <figcaption className="relative flex items-center gap-3 border-t border-[#EEF3EE] pt-4">
        <Avatar className="h-11 w-11 border-2 border-white ring-1 ring-[#DDEADD]">
          {item.avatar && <AvatarImage src={item.avatar} alt="" />}
          <AvatarFallback className="bg-[#F0F7E0] text-sm font-bold text-[#1A4602]">{initials(item.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-[#1A1F1A]">{item.name}</p>
          <p className="flex items-center gap-1 truncate text-xs text-[#4A5A4A]">
            <BadgeCheck className="h-3.5 w-3.5 flex-shrink-0 text-[#587B18]" aria-hidden="true" />
            <span className="truncate">{item.role}</span>
          </p>
        </div>
      </figcaption>
    </figure>
  )
}

interface TestimonialProps {
  initialTestimonials?: unknown[]
  courses?: unknown[]
}

const Testimonial: React.FC<TestimonialProps> = ({ initialTestimonials, courses }) => {
  // Data dimuat oleh Home lewat useLandingData (TanStack Query) dan diteruskan lewat props.
  // Hanya ulasan asli peserta yang ditampilkan — tanpa data contoh.
  const items = useMemo(
    () => mapTestimonials(Array.isArray(initialTestimonials) ? initialTestimonials : [], Array.isArray(courses) ? courses : []),
    [initialTestimonials, courses],
  )
  const summary = useMemo(() => ratingSummary(items), [items])
  const slides = useMemo(
    () => [...items].sort((a, b) => b.rating - a.rating).slice(0, MAX_SLIDES),
    [items],
  )
  const [api, setApi] = useState<CarouselApiLike | null>(null)
  const [selected, setSelected] = useState(0)
  const [snapCount, setSnapCount] = useState(0)
  const [paused, setPaused] = useState(false)
  const reduceMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches,
    [],
  )

  useEffect(() => {
    if (!api) return
    const sync = () => {
      setSelected(api.selectedScrollSnap())
      setSnapCount(api.scrollSnapList().length)
    }
    sync()
    api.on('select', sync)
    api.on('reInit', sync)
    return () => {
      api.off('select', sync)
      api.off('reInit', sync)
    }
  }, [api])

  useEffect(() => {
    if (!api || paused || reduceMotion || snapCount < 2) return
    const timer = window.setInterval(() => (api.canScrollNext() ? api.scrollNext() : api.scrollTo(0)), AUTOPLAY_MS)
    return () => window.clearInterval(timer)
  }, [api, paused, reduceMotion, snapCount])

  const go = useCallback((dir: 1 | -1) => {
    if (!api) return
    if (dir === 1) {
      if (api.canScrollNext()) api.scrollNext()
      else api.scrollTo(0)
    } else api.scrollPrev()
  }, [api])

  if (items.length === 0) return null

  const single = slides.length === 1
  const multi = snapCount > 1

  return (
    <section id="testimonial" aria-labelledby="testimonial-title" className="w-full bg-[#F7FAF7] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
      <div className="mx-auto grid max-w-[1360px] grid-cols-1 items-start gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Ringkasan */}
        <div className="space-y-6 lg:sticky lg:top-28 lg:col-span-4">
          <div className="space-y-2">
            <Badge variant="eyebrow" className="w-fit">
              TESTIMONI
            </Badge>
            <h2 id="testimonial-title" className="text-2xl font-bold leading-tight tracking-[-0.02em] text-[#1A1F1A] sm:text-3xl lg:text-[40px]">
              Kata Mereka yang Sudah Belajar
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-[#4A5A4A] sm:text-base">
              Ulasan langsung dari peserta yang menyelesaikan kursus di Digital Agtech Indonesia.
            </p>
          </div>

          {summary.total > 0 && (
            <div className="rounded-2xl border border-[#DDEADD] bg-white p-5">
              <div className="flex items-center gap-4">
                <p className="text-5xl font-bold leading-none tracking-tight text-[#1A1F1A]">{formatRating(summary.average)}</p>
                <div className="space-y-1">
                  <Stars value={summary.average} size="h-5 w-5" />
                  <p className="text-xs text-[#4A5A4A]">dari {summary.total} ulasan peserta</p>
                </div>
              </div>
              <ul className="mt-4 space-y-1.5" aria-label="Sebaran rating">
                {summary.counts.map(({ star, count }) => (
                  <li key={star} className="flex items-center gap-2 text-xs text-[#4A5A4A]">
                    <span className="w-3 text-right tabular-nums">{star}</span>
                    <Star className="h-3 w-3 text-amber-400" fill="currentColor" strokeWidth={0} aria-hidden="true" />
                    <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#EEF3EE]">
                      <span className="block h-full rounded-full bg-[#587B18]" style={{ width: `${(count / summary.total) * 100}%` }} />
                    </span>
                    <span className="w-6 text-right tabular-nums">{count}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            {multi && (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => go(-1)}
                  disabled={selected === 0}
                  aria-label="Testimoni sebelumnya"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[#DDEADD] bg-white text-[#1A4602] transition-colors hover:bg-[#F0F7E0] disabled:opacity-40"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => go(1)}
                  aria-label="Testimoni berikutnya"
                  className="inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#587B18] text-white transition-colors hover:bg-[#1A4602]"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
                <span className="ml-1 text-xs tabular-nums text-[#4A5A4A]" aria-live="polite">
                  {selected + 1} / {snapCount}
                </span>
              </div>
            )}
            <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#587B18] hover:text-[#1A4602]">
              Mulai belajar <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>

        {/* Kartu */}
        <div
          className="min-w-0 lg:col-span-8"
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocusCapture={() => setPaused(true)}
          onBlurCapture={() => setPaused(false)}
        >
          <Carousel setApi={setApi} opts={{ align: 'start' }} className="w-full" aria-roledescription="carousel" aria-label="Testimoni peserta">
            <CarouselContent>
              {slides.map((item, index) => (
                <CarouselItem key={`${item.name}-${index}`} className={single ? 'basis-full' : 'basis-full md:basis-1/2'} aria-roledescription="slide" aria-label={`${index + 1} dari ${slides.length}`}>
                  <TestimonialCard item={item} featured={single} />
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {multi && (
            <div className="mt-5 flex justify-center gap-1.5">
              {Array.from({ length: snapCount }, (_, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => api?.scrollTo(i)}
                  aria-label={`Ke testimoni ${i + 1}`}
                  aria-current={selected === i}
                  className={`h-2 rounded-full transition-all ${selected === i ? 'w-6 bg-[#587B18]' : 'w-2 bg-[#D6DFBD] hover:bg-[#587B18]/50'}`}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default Testimonial
