import React, { useState, useEffect } from 'react'
import { getAllFAQ } from '../../utils/api/management'

const FAQ = () => {
  const [faqData, setFaqData] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [openIndex, setOpenIndex] = useState(null)

  useEffect(() => {
    const fetchFAQ = async () => {
      try {
        setLoading(true)
        const data = await getAllFAQ()
        setFaqData(data)
        setError(null)
      } catch (err) {
        setError(err.message)
      } finally {
        setLoading(false)
      }
    }

    fetchFAQ()
  }, [])

  const toggle = (idx) => {
    setOpenIndex(openIndex === idx ? null : idx)
  }

  // Pisahkan data menjadi dua kolom independen agar ekspansi satu item
  // tidak memaksa tinggi baris di kolom sebelahnya ikut bertambah.
  const splitData = faqData.map((item, idx) => ({ item, idx }))
  const leftColumn = splitData.filter(({ idx }) => idx % 2 === 0)
  const rightColumn = splitData.filter(({ idx }) => idx % 2 !== 0)

  if (loading) {
    return (
      <section id="faq" className="w-full py-8 sm:py-12 lg:py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Memuat data FAQ...</p>
          </div>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section id="faq" className="w-full py-8 sm:py-12 lg:py-16 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-red-600">Error: {error}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
            >
              Coba Lagi
            </button>
          </div>
        </div>
      </section>
    )
  }

  return (
    <section
      id="faq"
      className="w-full pt-12 pb-8 sm:pt-16 sm:pb-10 lg:pt-20 lg:pb-12 px-4 md:px-10 lg:px-24 bg-white"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-left sm:text-center text-gray-900 mb-3">
          Pertanyaan yang Sering Diajukan
        </h2>
        <p className="text-left sm:text-center text-gray-500 mb-5 sm:mb-6 lg:mb-8 max-w-2xl mx-auto text-sm sm:text-base">
          Temukan jawaban atas pertanyaan yang sering ditanyakan tentang Jagoan
          Academy.
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
          {/* Kolom Kiri */}
          <div className="space-y-3 sm:space-y-4 lg:space-y-5">
            {leftColumn.map(({ item, idx }) => (
              <div
                key={idx}
                className="bg-[#FFF5F9] rounded-lg sm:rounded-xl shadow pt-5 pb-4 px-4 sm:pt-6 sm:pb-5 sm:px-5 text-left"
              >
                <button
                  className="w-full flex justify-between items-center text-base sm:text-lg font-medium text-pink-600 focus:outline-none text-left"
                  onClick={() => toggle(idx)}
                >
                  {item.question}
                  <span
                    className={`ml-2 text-2xl inline-block transition-transform duration-500 ease-in-out`}
                    style={{
                      color: '#ec4899',
                      transition: 'color 0.3s, transform 0.5s',
                      transform:
                        openIndex === idx ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  >
                    {openIndex === idx ? '−' : '+'}
                  </span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-500 ease-in-out text-gray-600 text-base text-left ${openIndex === idx ? 'max-h-96 opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'}`}
                  style={{
                    transitionProperty: 'max-height, opacity',
                  }}
                >
                  <div className="py-1">{item.answer}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Kolom Kanan */}
          <div className="space-y-3 sm:space-y-4 lg:space-y-5">
            {rightColumn.map(({ item, idx }) => (
              <div
                key={idx}
                className="bg-[#FFF5F9] rounded-lg sm:rounded-xl shadow pt-5 pb-4 px-4 sm:pt-6 sm:pb-5 sm:px-5 text-left"
              >
                <button
                  className="w-full flex justify-between items-center text-base sm:text-lg font-medium text-pink-600 focus:outline-none text-left"
                  onClick={() => toggle(idx)}
                >
                  {item.question}
                  <span
                    className={`ml-2 text-2xl inline-block transition-transform duration-500 ease-in-out`}
                    style={{
                      color: '#ec4899',
                      transition: 'color 0.3s, transform 0.5s',
                      transform:
                        openIndex === idx ? 'rotate(180deg)' : 'rotate(0deg)',
                    }}
                  >
                    {openIndex === idx ? '−' : '+'}
                  </span>
                </button>
                <div
                  className={`overflow-hidden transition-all duration-500 ease-in-out text-gray-600 text-base text-left ${openIndex === idx ? 'max-h-96 opacity-100 mt-3' : 'max-h-0 opacity-0 mt-0'}`}
                  style={{
                    transitionProperty: 'max-height, opacity',
                  }}
                >
                  <div className="py-1">{item.answer}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

export default FAQ
