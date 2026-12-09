import React, { useEffect, useState } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { getAllCourses } from '../../utils/api/courses/courseApi'
import { getCourseCategories } from '../../utils/api/courses/categoryCourseApi'
import { getAllFAQ, getAllPartners } from '../../utils/api/management'
import { getAllTestimonials } from '../../utils/api/management/testimoni'
import {
  getLandingStats,
  getPublicSystemComponents,
  LandingStats,
  resolveSystemAssetUrl,
} from '../../utils/api/systemComponents/systemComponentApi'
import HeroSection, { HeroSlideItem } from './HeroSection'
import Mengapa from './Mengapa'
import Courses from './Course/Courses'
import Pengalaman from './Pengalaman'
import FAQ from './FAQ'
import Testimonial from './Testimonial'
import Partner from './Partner'
import Question from './Question'

interface LandingData {
  heroSlides: HeroSlideItem[]
  courses: any[]
  categories: any[]
  faqs: any[]
  testimonials: any[]
  partners: any[]
  landingStats: LandingStats | null
}

const RevealSection: React.FC<{
  id?: string
  className?: string
  children: React.ReactNode
}> = ({ id, className, children }) => (
  <motion.section
    id={id}
    className={className}
    initial={{ opacity: 0, y: 20 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true, amount: 0.12 }}
    transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
  >
    {children}
  </motion.section>
)

export const Home: React.FC = () => {
  const location = useLocation()
  const [loading, setLoading] = useState(true)
  const [data, setData] = useState<LandingData>({
    heroSlides: [],
    courses: [],
    categories: [],
    faqs: [],
    testimonials: [],
    partners: [],
    landingStats: null,
  })

  useEffect(() => {
    let active = true
    const loadLanding = async () => {
      const [sysRes, coursesRes, catsRes, faqRes, testiRes, partnersRes, statsRes] =
        await Promise.allSettled([
          getPublicSystemComponents('hero_image'),
          getAllCourses(),
          getCourseCategories(),
          getAllFAQ(),
          getAllTestimonials(),
          getAllPartners(),
          getLandingStats(),
        ])

      if (!active) return

      const heroSlides: HeroSlideItem[] =
        sysRes.status === 'fulfilled'
          ? sysRes.value
              .filter((item) => item.is_active && item.value)
              .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
              .map((item) => ({
                src: resolveSystemAssetUrl(item.value),
                title: item.title,
                subtitle: item.subtitle,
                description: item.description,
              }))
              .filter((s) => Boolean(s.src))
          : []

      const rawCourses =
        coursesRes.status === 'fulfilled'
          ? Array.isArray((coursesRes.value as any)?.data)
            ? (coursesRes.value as any).data
            : Array.isArray(coursesRes.value)
              ? coursesRes.value
              : []
          : []

      const rawCategories =
        catsRes.status === 'fulfilled' && Array.isArray(catsRes.value)
          ? catsRes.value
          : []

      const rawFaqs =
        faqRes.status === 'fulfilled' && Array.isArray(faqRes.value)
          ? faqRes.value
          : []

      const rawTestimonials =
        testiRes.status === 'fulfilled' && Array.isArray((testiRes.value as any)?.data)
          ? (testiRes.value as any).data
          : []

      const rawPartners =
        partnersRes.status === 'fulfilled' && Array.isArray(partnersRes.value)
          ? partnersRes.value
          : []

      const landingStats =
        statsRes.status === 'fulfilled' ? statsRes.value : null

      setData({
        heroSlides,
        courses: rawCourses,
        categories: rawCategories,
        faqs: rawFaqs,
        testimonials: rawTestimonials,
        partners: rawPartners,
        landingStats,
      })
      setLoading(false)
    }

    loadLanding()
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (!loading && location.hash === '#courses') {
      const el = document.getElementById('courses')
      if (el) {
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 0)
      }
    }
  }, [loading, location.hash])

  if (loading) {
    return (
      <div className="home-layout bg-white text-[#1A1F1A] min-h-screen animate-pulse">
        <div className="w-full min-h-[75vh] bg-[#F7FAF7] border-b border-[#DDEADD] flex items-center">
          <div className="w-full max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <div className="h-12 bg-[#DDEADD]/60 rounded-xl max-w-lg" />
            <div className="h-12 bg-[#F0F7E0] rounded-xl max-w-md" />
            <div className="h-5 bg-[#DDEADD]/50 rounded max-w-xl" />
            <div className="flex gap-3 pt-2">
              <div className="h-12 w-48 bg-[#587B18]/25 rounded-lg" />
              <div className="h-12 w-40 bg-[#F0F7E0] rounded-lg" />
            </div>
          </div>
        </div>
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="h-64 rounded-xl bg-[#F7FAF7] border border-[#DDEADD]" />
          ))}
        </div>
      </div>
    )
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="home-layout bg-white text-[#1A1F1A]">
        <div className="home-content">
          <section id="home">
            <HeroSection initialSlides={data.heroSlides} />
          </section>
          <RevealSection id="about" className="scroll-mt-20">
            <Mengapa />
          </RevealSection>
          <RevealSection id="courses" className="scroll-mt-22">
            <Courses
              initialCourses={data.courses}
              initialCategories={data.categories}
            />
          </RevealSection>
          <RevealSection>
            <Pengalaman initialStats={data.landingStats} />
          </RevealSection>
          <RevealSection>
            <FAQ initialFaqs={data.faqs} />
          </RevealSection>
          <RevealSection>
            <Testimonial initialTestimonials={data.testimonials} />
          </RevealSection>
          <RevealSection>
            <Partner initialPartners={data.partners} />
          </RevealSection>
          <RevealSection>
            <Question />
          </RevealSection>
        </div>
      </div>
    </MotionConfig>
  )
}
