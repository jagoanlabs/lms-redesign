import React, { useEffect, useState } from 'react'
import { FiUsers, FiBookOpen, FiAward } from 'react-icons/fi'
import { Badge } from '../../components/ui/badge'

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
  const students = useCountUp(10000, 1200)
  const courses = useCountUp(200, 1200)
  const satisfaction = useCountUp(95, 3500, true)

  return (
    <section className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7FAF7]">
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left intro */}
          <div className="lg:col-span-5 text-left">
            <Badge variant="eyebrow" className="mb-2">
              PENGALAMAN KAMI
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#1A1F1A] leading-tight tracking-[-0.02em] mb-4">
              Pengalaman Terbukti Kami
            </h2>
            <p className="text-[#4A5A4A] text-sm sm:text-base leading-relaxed">
              Bergabunglah dengan ribuan pelajar yang telah meraih kesuksesan dan
              membangun karier impian bersama kami.
            </p>
          </div>

          {/* Right alternating stat cards (design.md §6.11) */}
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5">
            <div className="rounded-[20px] bg-[#587B18] text-white p-6 sm:p-7 shadow-[0_4px_20px_rgba(26,70,2,0.08)] flex flex-col justify-between">
              <span className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center mb-4">
                <FiUsers className="w-5 h-5 text-white" />
              </span>
              <div>
                <div className="text-3xl sm:text-4xl font-bold tracking-tight mb-1">
                  {students.toLocaleString('id-ID')}+
                </div>
                <div className="text-white/85 text-xs sm:text-sm font-semibold uppercase tracking-wider">
                  Pelajar Terdaftar
                </div>
              </div>
            </div>

            <div className="rounded-[20px] bg-white border border-[#DDEADD] text-[#1A4602] p-6 sm:p-7 shadow-[0_4px_20px_rgba(26,70,2,0.06)] flex flex-col justify-between">
              <span className="w-10 h-10 rounded-lg bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center mb-4">
                <FiBookOpen className="w-5 h-5 text-[#587B18]" />
              </span>
              <div>
                <div className="text-3xl sm:text-4xl font-bold tracking-tight mb-1">
                  {courses}+
                </div>
                <div className="text-[#4A5A4A] text-xs sm:text-sm font-semibold uppercase tracking-wider">
                  Kursus Tersedia
                </div>
              </div>
            </div>

            <div className="rounded-[20px] bg-[#587B18] text-white p-6 sm:p-7 shadow-[0_4px_20px_rgba(26,70,2,0.08)] flex flex-col justify-between">
              <span className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center mb-4">
                <FiAward className="w-5 h-5 text-white" />
              </span>
              <div>
                <div className="text-3xl sm:text-4xl font-bold tracking-tight mb-1">
                  {satisfaction}%
                </div>
                <div className="text-white/85 text-xs sm:text-sm font-semibold uppercase tracking-wider">
                  Tingkat Kepuasan
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Pengalaman
