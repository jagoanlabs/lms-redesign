import React, { useEffect, useState, useCallback } from 'react'
import { User } from 'lucide-react'
import { getAllTestimonials } from '../../utils/api/management/testimoni'
import getAssetUrl from '../../utils/url/getAssetUrl'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import { Avatar, AvatarFallback, AvatarImage } from '../../components/ui/avatar'
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from '../../components/ui/carousel'

interface TestimonialItem {
  text: string
  name: string
  role: string
  avatar: string
  rating: string
  courseId?: number | string
}

interface CarouselApiLike {
  selectedScrollSnap: () => number
  scrollSnapList: () => unknown[]
  scrollTo: (index: number) => void
  scrollNext: () => void
}

const getInitials = (name?: string): string => {
  if (!name) return 'JA'
  return String(name)
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)
}

const getFallbackTestimonials = (): TestimonialItem[] => [
  {
    text: 'Learning at Digital Agtech Indonesia has been a game-changer for my career. The courses are well-structured and the instructors are incredibly knowledgeable.',
    name: 'Sarah Johnson',
    role: 'Software Developer',
    avatar: 'https://randomuser.me/api/portraits/women/44.jpg',
    rating: '5',
  },
  {
    text: 'The hands-on projects and industry-relevant content have prepared me well for my career. The platform is user-friendly.',
    name: 'James Brown',
    role: 'Web Developer',
    avatar: 'https://randomuser.me/api/portraits/men/32.jpg',
    rating: '5',
  },
  {
    text: 'The flexible learning schedule makes it easy for me to balance work and education. Highly recommend!',
    name: 'Michael Chen',
    role: 'UX Designer',
    avatar: 'https://randomuser.me/api/portraits/men/85.jpg',
    rating: '4',
  },
  {
    text: 'I love the practical projects and real-world case studies. The instructors are always available to help.',
    name: 'David Kim',
    role: 'Data Scientist',
    avatar: 'https://randomuser.me/api/portraits/men/65.jpg',
    rating: '5',
  },
  {
    text: 'Materi yang diajarkan sangat relevan dengan kebutuhan industri saat ini. Saya merasa lebih percaya diri setelah mengikuti kursus ini.',
    name: 'Ayu Lestari',
    role: 'Frontend Developer',
    avatar: 'https://randomuser.me/api/portraits/women/68.jpg',
    rating: '5',
  },
  {
    text: 'Instruktur sangat responsif dan selalu membantu jika ada kesulitan. Platformnya juga mudah digunakan.',
    name: 'Rizky Pratama',
    role: 'Backend Developer',
    avatar: 'https://randomuser.me/api/portraits/men/43.jpg',
    rating: '4',
  },
]

interface TestimonialProps {
  initialTestimonials?: any[]
}

const mapTestimonialItems = (apiItems: any[]): TestimonialItem[] => {
  const transformed: TestimonialItem[] = apiItems.map((item: any) => ({
    text: item.comment || '',
    name: item.participant || 'Student',
    role: item.organization || 'Student',
    avatar: item.profile && typeof item.profile === 'string' ? getAssetUrl(item.profile) : '',
    rating: String(item.rating ?? ''),
    courseId: item.course_id,
  }))
  return transformed.length > 0 ? transformed : getFallbackTestimonials()
}

const Testimonial: React.FC<TestimonialProps> = ({ initialTestimonials }) => {
  const hasPreloaded = initialTestimonials !== undefined
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(() =>
    hasPreloaded ? mapTestimonialItems(Array.isArray(initialTestimonials) ? initialTestimonials : []) : [],
  )
  const [loading, setLoading] = useState(!hasPreloaded)
  const [error, setError] = useState<string | null>(null)
  const [api, setApi] = useState<CarouselApiLike | null>(null)
  const [current, setCurrent] = useState(0)

  const fetchTestimonials = useCallback(async () => {
    try {
      setLoading(true)
      const response = await getAllTestimonials()
      const apiItems = Array.isArray(response?.data) ? response.data : []
      setTestimonials(mapTestimonialItems(apiItems))
    } catch {
      setError('Gagal memuat testimoni')
      setTestimonials(getFallbackTestimonials())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!hasPreloaded) fetchTestimonials()
  }, [hasPreloaded, fetchTestimonials])

  useEffect(() => {
    if (!api) return
    const timer = setTimeout(() => {
      if (api.selectedScrollSnap() + 1 === api.scrollSnapList().length) {
        setCurrent(0)
        api.scrollTo(0)
      } else {
        api.scrollNext()
        setCurrent((c) => c + 1)
      }
    }, 4000)
    return () => clearTimeout(timer)
  }, [api, current])

  if (loading) {
    return (
      <section
        id="testimonial"
        className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7FAF7]"
      >
        <div className="max-w-[1360px] mx-auto">
          <div className="flex flex-col gap-3 mb-10 text-left">
            <Badge variant="eyebrow" className="w-fit">
              TESTIMONI
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-[40px] font-bold text-[#1A1F1A] tracking-tight lg:max-w-xl">
              What Our Students Say
            </h2>
            <p className="text-[#4A5A4A] max-w-2xl text-sm sm:text-base">
              Hear from our satisfied students about their learning experience
            </p>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {[...Array(2)].map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#DDEADD] rounded-[20px] p-6 min-h-[240px] animate-pulse flex flex-col justify-between"
              >
                <div className="w-8 h-8 rounded-full bg-[#F0F7E0]" />
                <div className="space-y-2">
                  <div className="h-4 bg-[#F0F7E0] rounded w-3/4" />
                  <div className="h-4 bg-[#F0F7E0] rounded w-1/2" />
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 bg-[#F0F7E0] rounded-full" />
                  <div className="h-3 bg-[#F0F7E0] rounded w-24" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (error && testimonials.length === 0) {
    return (
      <section
        id="testimonial"
        className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7FAF7]"
      >
        <div className="max-w-[1360px] mx-auto text-center py-8">
          <p className="text-red-500 mb-4">{error}</p>
          <Button variant="primary" onClick={fetchTestimonials}>
            Coba Lagi
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      id="testimonial"
      className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7FAF7]"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="flex flex-col gap-10">
          <div className="flex flex-col gap-2 text-left">
            <Badge variant="eyebrow" className="w-fit">
              TESTIMONI
            </Badge>
            <h2 className="text-3xl md:text-4xl lg:text-[42px] font-bold tracking-tight lg:max-w-xl text-[#1A1F1A]">
              What Our Students Say
            </h2>
            <p className="text-[#4A5A4A] max-w-xl text-sm sm:text-base">
              Hear from our satisfied students about their learning experience
            </p>
          </div>

          <Carousel setApi={setApi} className="w-full">
            <CarouselContent>
              {testimonials.map((item, index) => (
                <CarouselItem className="md:basis-1/2" key={index}>
                  <div className="bg-white border border-[#DDEADD] rounded-[20px] h-full p-6 sm:p-8 min-h-[240px] sm:min-h-[260px] shadow-[0_4px_20px_rgba(26,70,2,0.06)] flex justify-between flex-col gap-6">
                    <div className="flex items-center justify-between">
                      <User className="w-7 h-7 stroke-[1.5] text-[#587B18]" />
                      {item.rating && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F7EA] border border-[#D6DFBD] px-3 py-1 text-xs font-semibold text-[#1A4602]">
                          ★ {item.rating}/5
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col gap-5">
                      <p className="text-[#1A1F1A] text-sm sm:text-base leading-relaxed">
                        {item.text}
                      </p>

                      <div className="flex flex-row gap-2.5 text-sm items-center pt-3 border-t border-[#DDEADD]/60">
                        <span className="text-[#4A5A4A]">By</span>
                        <Avatar className="h-7 w-7 border border-[#DDEADD]">
                          <AvatarImage src={item.avatar} alt={item.name} />
                          <AvatarFallback>{getInitials(item.name)}</AvatarFallback>
                        </Avatar>
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="font-semibold text-[#1A1F1A]">
                            {item.name}
                          </span>
                          <span className="text-xs text-[#4A5A4A]">
                            · {item.role}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </div>
    </section>
  )
}

export default Testimonial
