import React, { useEffect } from 'react'
import { MotionConfig, motion } from 'framer-motion'
import { useLocation } from 'react-router-dom'
import { useLandingData } from '../../hooks/queries/useLandingData'
import HeroSection from './HeroSection'
import Mengapa from './Mengapa'
import Courses from './Course/Courses'
import Pengalaman from './Pengalaman'
import FAQ from './FAQ'
import Testimonial from './Testimonial'
import Partner from './Partner'
import Question from './Question'
import { SITE_NAME, useSeo } from '../../utils/seo'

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
  // Data dari TanStack Query: tampil langsung dari cache saat kembali ke homepage
  const { data, loading } = useLandingData()
  useSeo({ title: `${SITE_NAME} | Kursus Online Agrikultur Digital`, path: '/' })

  useEffect(() => {
    // Datang dari halaman lain lewat /#about, /#faq, /#contact, dst.: scroll ke bagian itu
    // setelah konten beranda tampil (beri jeda agar tata letak sudah stabil)
    if (loading || !location.hash) return
    const id = decodeURIComponent(location.hash.slice(1))
    const timer = setTimeout(() => {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 150)
    return () => clearTimeout(timer)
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
          <RevealSection id="about">
            <Mengapa />
          </RevealSection>
          <RevealSection id="courses">
            <Courses />
          </RevealSection>
          <RevealSection>
            <Pengalaman initialStats={data.landingStats} />
          </RevealSection>
          <RevealSection>
            <FAQ initialFaqs={data.faqs} />
          </RevealSection>
          <RevealSection>
            <Testimonial initialTestimonials={data.testimonials} courses={data.courses} />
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
