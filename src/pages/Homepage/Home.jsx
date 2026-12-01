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
    <div className="home-layout">
      <div className="home-content">
        <section id="home">
          <HeroSection />
        </section>
        <section id="about" className="mt-12 sm:mt-16">
          <Mengapa />
        </section>
        <section id="courses" className="mt-20 scroll-mt-22">
          <Courses />
        </section>
        <section className="mt-12 sm:mt-16">
          <Pengalaman />
        </section>
        <section className="mt-12 sm:mt-16">
          <FAQ />
        </section>
        <section className="mt-12 sm:mt-16">
          <Testimonial />
        </section>
        <section className="mt-12 sm:mt-16">
          <Partner />
        </section>
        <section className="mt-12 sm:mt-16">
          <Question />
        </section>   
      </div>
    </div>
  )
}
