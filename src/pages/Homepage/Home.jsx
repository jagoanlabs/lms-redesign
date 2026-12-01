import React, { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import HeroSection from './HeroSection'
import Mengapa from './Mengapa'
import Courses from './Course/Courses'
import Pengalaman from './Pengalaman'
import FAQ from './FAQ'
import Testimonial from './Testimonial'
import Partner from './Partner'
import Question from './Question'

export const Home = () => {
  const location = useLocation()

  useEffect(() => {
    if (location.hash === '#courses') {
      const el = document.getElementById('courses')
      if (el) {
        // small timeout to ensure render complete when navigating from another route
        setTimeout(() => {
          el.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }, 0)
      }
    }
  }, [location])

  return (
    <div className="home-layout bg-white text-[#1A1F1A]">
      <div className="home-content">
        <section id="home">
          <HeroSection />
        </section>
        <section id="about" className="scroll-mt-20">
          <Mengapa />
        </section>
        <section id="courses" className="scroll-mt-22">
          <Courses />
        </section>
        <section>
          <Pengalaman />
        </section>
        <section>
          <FAQ />
        </section>
        <section>
          <Testimonial />
        </section>
        <section>
          <Partner />
        </section>
        <section>
          <Question />
        </section>
      </div>
    </div>
  )
}
