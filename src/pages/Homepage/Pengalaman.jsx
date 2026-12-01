import React, { useEffect, useState } from 'react'

const useCountUp = (end, duration = 12000, isPercent = false) => {
  const [count, setCount] = useState(0)
  useEffect(() => {
    let start = 0
    const increment = end / (duration / 16)
    let raf
    const step = () => {
      start += increment
      if (start < end) {
        setCount(isPercent ? Math.round(start * 10) / 10 : Math.floor(start))
        raf = requestAnimationFrame(step)
      } else {
        setCount(end)
      }
    }
    raf = requestAnimationFrame(step)
    return () => cancelAnimationFrame(raf)
  }, [end, duration, isPercent])
  return count
}

const Pengalaman = () => {
  return (
    <section className="w-full py-20 px-4 md:px-10 lg:px-24 bg-black">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-white mb-3">
          Pengalaman Terbukti Kami
        </h2>
        <p className="text-center text-white mb-6 sm:mb-8 lg:mb-10 max-w-2xl mx-auto text-sm sm:text-base">
          Bergabunglah dengan ribuan pelajar yang telah meraih kesuksesan dan
          membangun karier impian bersama kami.
        </p>
        <div className="flex flex-col sm:flex-row justify-center gap-4 sm:gap-6 lg:gap-8">
          <div className="flex-1 bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8 text-center transition hover:shadow-2xl">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-pink-500 mb-2">
              {useCountUp(10000, 1200).toLocaleString('id-ID')}+
            </div>
            <div className="text-pink-500 text-base sm:text-lg font-semibold">
              Pelajar Terdaftar
            </div>
          </div>
          <div className="flex-1 bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8 text-center transition hover:shadow-2xl">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-pink-500 mb-2">
              {useCountUp(200, 1200)}+
            </div>
            <div className="text-pink-500 text-base sm:text-lg font-semibold">
              Kursus Tersedia
            </div>
          </div>
          <div className="flex-1 bg-white rounded-lg sm:rounded-xl shadow-lg p-6 sm:p-8 text-center transition hover:shadow-2xl">
            <div className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-pink-500 mb-2">
              {useCountUp(95, 3500, true)}%
            </div>
            <div className="text-pink-500 text-base sm:text-lg font-semibold">
              Tingkat Kepuasan
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Pengalaman
