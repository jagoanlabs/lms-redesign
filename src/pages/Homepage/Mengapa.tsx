import React from 'react'
import { FiAward, FiClock, FiCheckCircle, FiUsers, FiArrowRight } from 'react-icons/fi'
import type { IconType } from 'react-icons'
import { useNavigate } from 'react-router-dom'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'

interface FeatureItem {
  icon: IconType
  title: string
  desc: string
}

const features: FeatureItem[] = [
  {
    icon: FiAward,
    title: 'Kursus Terbaik',
    desc: 'Akses ribuan kursus berkualitas tinggi dari para ahli di bidangnya.',
  },
  {
    icon: FiClock,
    title: 'Belajar Fleksibel',
    desc: 'Pelajari kapan saja dan di mana saja sesuai kebutuhan Anda.',
  },
  {
    icon: FiCheckCircle,
    title: 'Sertifikat Resmi',
    desc: 'Dapatkan sertifikat resmi yang diakui industri setelah menyelesaikan kursus.',
  },
  {
    icon: FiUsers,
    title: 'Komunitas Aktif',
    desc: 'Gabung dengan ribuan pelajar lainnya dan dapatkan dukungan dari komunitas.',
  },
]

const Mengapa: React.FC = () => {
  const navigate = useNavigate()

  return (
    <section
      className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7FAF7]"
      aria-labelledby="mengapa-heading"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-center">
          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
            {features.map((f, i) => {
              const Icon = f.icon
              const isOlive = i === 0 || i === 3
              return (
                <div
                  key={f.title}
                  tabIndex={0}
                  aria-label={f.title}
                  className={`rounded-[20px] p-6 sm:p-7 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 ${
                    isOlive
                      ? 'bg-[#587B18] text-white shadow-[0_8px_24px_rgba(26,70,2,0.14)]'
                      : 'bg-white border border-[#DDEADD] text-[#1A1F1A] shadow-[0_4px_20px_rgba(26,70,2,0.06)]'
                  }`}
                >
                  <div className="mb-5">
                    <Icon
                      className={`h-6 w-6 ${
                        isOlive ? 'text-white' : 'text-[#1A1F1A]'
                      }`}
                      aria-hidden="true"
                    />
                  </div>
                  <div>
                    <h3
                      className={`font-bold text-lg sm:text-xl mb-2 ${
                        isOlive ? 'text-white' : 'text-[#1A1F1A]'
                      }`}
                    >
                      {f.title}
                    </h3>
                    <p
                      className={`text-xs sm:text-sm leading-relaxed ${
                        isOlive ? 'text-white/85' : 'text-[#4A5A4A]'
                      }`}
                    >
                      {f.desc}
                    </p>
                  </div>
                </div>
              )
            })}
          </div>

          <div className="lg:col-span-6 text-left">
            <Badge variant="eyebrow" className="mb-3">
              KEUNGGULAN
            </Badge>
            <h2
              id="mengapa-heading"
              className="text-2xl sm:text-3xl lg:text-[42px] font-bold text-[#1A1F1A] leading-[1.15] tracking-[-0.02em] mb-4"
            >
              Mengapa Memilih Digital Agtech Indonesia?
            </h2>
            <p className="text-[#4A5A4A] text-sm sm:text-base lg:text-[17px] leading-[1.7] max-w-xl mb-7">
              Platform kami dirancang untuk memberikan pengalaman belajar terbaik
              dengan berbagai keunggulan yang mendukung kesuksesan Anda.
            </p>
            <Button
              variant="primary"
              size="lg"
              onClick={() => navigate('/courses')}
            >
              Lihat Kursus
              <FiArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Mengapa
