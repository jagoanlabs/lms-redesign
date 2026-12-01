import React, { useEffect, useRef, useState, useCallback } from 'react'
import { getAllTestimonials } from '../../utils/api/management/testimoni'
import getAssetUrl from '../../utils/url/getAssetUrl'

const Testimonial = () => {
  const [testimonials, setTestimonials] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchTestimonials = useCallback(async () => {
    try {
      setLoading(true)
      // Fetch data dari API
      const response = await getAllTestimonials()
      const apiItems = Array.isArray(response?.data) ? response.data : []

      const toAbsoluteAvatar = (path) => {
        if (!path) return 'https://randomuser.me/api/portraits/lego/1.jpg'
        if (typeof path !== 'string') return 'https://randomuser.me/api/portraits/lego/1.jpg'
        return getAssetUrl(path)
      }

      const transformed = apiItems.map((item) => ({
        text: item.comment,
        name: item.participant,
        role: item.organization || 'Student',
        avatar: toAbsoluteAvatar(item.profile),
        rating: String(item.rating ?? ''),
        courseId: item.course_id,
      }))

      setTestimonials(transformed.length > 0 ? transformed : getFallbackTestimonials())
    } catch {
      setError('Gagal memuat testimoni')
      // Fallback ke data dummy jika API gagal
      setTestimonials(getFallbackTestimonials())
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchTestimonials()
  }, [fetchTestimonials])

  // Fallback data jika API gagal
  const getFallbackTestimonials = () => [
    {
      text: 'Learning at Jagoan Academy has been a game-changer for my career. The courses are well-structured and the instructors are incredibly knowledgeable.',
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

  if (loading) {
    return (
      <section
        id="testimonial"
        className="w-full py-4 sm:py-6 lg:py-10 bg-white"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center mb-2 sm:mb-3">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-2">
              What Our Students Say
            </h2>
            <p className="text-center text-gray-500 mb-3 sm:mb-4 max-w-2xl text-sm sm:text-base px-4 sm:px-0">
              Hear from our satisfied students about their learning experience
            </p>
          </div>

          {/* Loading skeleton */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
            {[...Array(6)].map((_, idx) => (
              <div
                key={idx}
                className="bg-gray-100 rounded-xl p-6 animate-pulse"
              >
                <div className="h-4 bg-gray-200 rounded mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                <div className="flex items-center mt-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-full"></div>
                  <div className="ml-3">
                    <div className="h-3 bg-gray-200 rounded w-20 mb-1"></div>
                    <div className="h-2 bg-gray-200 rounded w-16"></div>
                  </div>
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
        className="w-full py-4 sm:py-6 lg:py-10 bg-white"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center mb-2 sm:mb-3">
            <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-2">
              What Our Students Say
            </h2>
            <p className="text-center text-gray-500 mb-3 sm:mb-4 max-w-2xl text-sm sm:text-base px-4 sm:px-0">
              Hear from our satisfied students about their learning experience
            </p>
          </div>

          <div className="text-center py-8">
            <p className="text-red-500 mb-4">{error}</p>
            <button
              onClick={fetchTestimonials}
              className="bg-pink-600 text-white px-4 py-2 rounded-lg hover:bg-pink-700 transition-colors"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section id="testimonial" className="w-full py-4 sm:py-6 lg:py-10 bg-white">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center mb-2 sm:mb-3">
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-2">
            What Our Students Say
          </h2>
          <p className="text-center text-gray-500 mb-3 sm:mb-4 max-w-2xl text-sm sm:text-base px-4 sm:px-0">
            Hear from our satisfied students about their learning experience
          </p>
        </div>

        <div
          className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 overflow-hidden relative"
          style={{ height: '400px', position: 'relative' }}
        >
          <AutoScrollTestimonials testimonials={testimonials} />

          {/* Gradient overlay untuk efek fade atas dan bawah */}
          <div className="absolute inset-0 pointer-events-none z-10">
            {/* Gradient atas (gelap) */}
            <div className="w-full py-4 sm:py-8 px-2 sm:px-4 md:px-10 lg:px-24 bg-white"></div>
            {/* Gradient bawah (gelap) */}
            <div className="absolute bottom-0 left-0 right-0 h-16 sm:h-24 bg-gradient-to-t from-white via-white/80 to-transparent"></div>
          </div>
        </div>
      </div>
    </section>
  )
}

function AutoScrollTestimonials({ testimonials }) {
  const leftRef = useRef(null)
  const rightRef = useRef(null)

  // Ambil hanya 6 testimonials pertama dan bagi menjadi kiri-kanan
  const limitedTestimonials = testimonials.slice(0, 6)
  const leftItems = limitedTestimonials.filter((_, i) => i % 2 === 0) // 3 item untuk kiri (index 0,2,4)
  const rightItems = limitedTestimonials.filter((_, i) => i % 2 === 1) // 3 item untuk kanan (index 1,3,5)

  // Duplikasi sangat banyak untuk memastikan tidak ada gap sama sekali
  const leftItemsWithDuplication = [
    ...leftItems,
    ...leftItems,
    ...leftItems,
    ...leftItems,
    ...leftItems,
    ...leftItems,
    ...leftItems,
    ...leftItems,
  ]
  const rightItemsWithDuplication = [
    ...rightItems,
    ...rightItems,
    ...rightItems,
    ...rightItems,
    ...rightItems,
    ...rightItems,
    ...rightItems,
    ...rightItems,
  ]

  useEffect(() => {
    const left = leftRef.current
    const right = rightRef.current
    let leftPos = 0
    let rightPos = 0
    let leftHeight = 0
    let rightHeight = 0

    const leftSpeed = 0.16 // Kecepatan asli
    const rightSpeed = 0.1 // Kecepatan asli

    let leftFrame, rightFrame

    const updateHeights = () => {
      leftHeight = left?.scrollHeight / 8 || 0 // Dibagi 8 karena ada 8x duplikasi
      rightHeight = right?.scrollHeight / 8 || 0 // Dibagi 8 karena ada 8x duplikasi
    }

    const animateLeft = () => {
      if (left && leftHeight > 0) {
        leftPos -= leftSpeed
        if (Math.abs(leftPos) >= leftHeight) leftPos = 0
        left.style.transform = `translate3d(0, ${leftPos}px, 0)`
      }
      leftFrame = requestAnimationFrame(animateLeft)
    }

    const animateRight = () => {
      if (right && rightHeight > 0) {
        rightPos -= rightSpeed
        if (Math.abs(rightPos) >= rightHeight) rightPos = 0
        right.style.transform = `translate3d(0, ${rightPos}px, 0)`
      }
      rightFrame = requestAnimationFrame(animateRight)
    }

    updateHeights()
    animateLeft()
    animateRight()

    window.addEventListener('resize', updateHeights)

    return () => {
      cancelAnimationFrame(leftFrame)
      cancelAnimationFrame(rightFrame)
      window.removeEventListener('resize', updateHeights)
    }
  }, [testimonials.length])

  return (
    <>
      {/* Kolom kiri (atau satu-satunya di mobile) */}
      <div
        ref={leftRef}
        className="flex flex-col gap-4 sm:gap-6 will-change-transform pointer-events-none"
        style={{
          height: '100%',
          transform: 'translateY(-50px)', // Start dari atas sedikit untuk menutupi gap
        }}
      >
        {leftItemsWithDuplication.map((item, idx) => (
          <TestimonialCard key={idx} {...item} />
        ))}
      </div>

      {/* Kolom kanan (muncul hanya di lg ke atas) */}
      <div
        ref={rightRef}
        className="hidden lg:flex flex-col gap-4 sm:gap-6 will-change-transform pointer-events-none"
        style={{
          height: '100%',
          transform: 'translateY(-50px)', // Start dari atas sedikit untuk menutupi gap
        }}
      >
        {rightItemsWithDuplication.map((item, idx) => (
          <TestimonialCard key={idx} {...item} />
        ))}
      </div>
    </>
  )
}

function TestimonialCard({ text, name, role, avatar, rating }) {
  return (
    <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-5 sm:p-6 lg:p-7 flex flex-col justify-between min-h-[160px] sm:min-h-[180px] transition hover:shadow-2xl">
      <div>
        {/* Rating stars */}
        {rating && (
          <div className="flex items-center gap-1 mb-3">
            {[...Array(5)].map((_, i) => (
              <svg
                key={i}
                className={`w-4 h-4 ${
                  i < parseInt(rating)
                    ? 'text-yellow-400 fill-current'
                    : 'text-gray-300'
                }`}
                viewBox="0 0 20 20"
              >
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            ))}
            <span className="text-sm text-gray-500 ml-1">({rating}/5)</span>
          </div>
        )}

        <p className="text-gray-800 text-sm sm:text-base mb-4 sm:mb-6">
          {text}
        </p>
      </div>

      <div className="flex items-center gap-3 mt-auto">
        <img
          src={avatar}
          alt={name}
          className="w-8 h-8 sm:w-10 sm:h-10 rounded-full object-cover border border-gray-200"
          onError={(e) => {
            e.target.src = 'https://randomuser.me/api/portraits/lego/1.jpg'
          }}
        />
        <div>
          <div className="font-semibold text-gray-900 text-xs sm:text-sm">
            {name}
          </div>
          <div className="text-gray-400 text-xs">{role}</div>
        </div>
      </div>
    </div>
  )
}

export default Testimonial
