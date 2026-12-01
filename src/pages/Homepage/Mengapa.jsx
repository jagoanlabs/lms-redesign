import React from 'react'
import { FiAward, FiClock, FiCheckCircle, FiUsers } from 'react-icons/fi'

const features = [
  {
    icon: (
      <span className="inline-block bg-pink-100 p-3 rounded-full mb-3" aria-hidden="true">
        <FiAward className="h-7 w-7 text-pink-500" />
      </span>
    ),
    title: 'Kursus Terbaik',
    desc: 'Akses ribuan kursus berkualitas tinggi dari para ahli di bidangnya.',
  },
  {
    icon: (
      <span className="inline-block bg-blue-100 p-3 rounded-full mb-3" aria-hidden="true">
        <FiClock className="h-7 w-7 text-blue-400" />
      </span>
    ),
    title: 'Belajar Fleksibel',
    desc: 'Pelajari kapan saja dan di mana saja sesuai kebutuhan Anda.',
  },
  {
    icon: (
      <span className="inline-block bg-green-100 p-3 rounded-full mb-3" aria-hidden="true">
        <FiCheckCircle className="h-7 w-7 text-green-400" />
      </span>
    ),
    title: 'Sertifikat Resmi',
    desc: 'Dapatkan sertifikat resmi yang diakui industri setelah menyelesaikan kursus.',
  },
  {
    icon: (
      <span className="inline-block bg-purple-100 p-3 rounded-full mb-3" aria-hidden="true">
        <FiUsers className="h-7 w-7 text-purple-400" />
      </span>
    ),
    title: 'Komunitas Aktif',
    desc: 'Gabung dengan ribuan pelajar lainnya dan dapatkan dukungan dari komunitas.',
  },
]

const Mengapa = () => {
  return (
    <section
      className="relative w-full py-20 px-4 md:px-10 lg:px-24 bg-white overflow-hidden"
      aria-labelledby="mengapa-heading"
    >
      {/* Background blur dekoratif */}
      <div
        className="pointer-events-none select-none absolute -top-24 -left-24 w-[350px] h-[350px] rounded-full bg-yellow-100 opacity-20 blur-[120px] z-0"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none select-none absolute bottom-[-80px] right-[-80px] w-[300px] h-[300px] rounded-full bg-pink-100 opacity-20 blur-[140px] z-0"
        aria-hidden="true"
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <h2
          id="mengapa-heading"
          className="text-2xl sm:text-3xl lg:text-4xl font-bold text-center text-gray-900 mb-3 sm:mb-4"
        >
          Mengapa Memilih Jagoan Academy?
        </h2>
        <p className="text-center text-gray-500 mb-8 sm:mb-10 lg:mb-12 max-w-2xl mx-auto text-sm sm:text-base">
          Platform kami dirancang untuk memberikan pengalaman belajar terbaik
          dengan berbagai keunggulan yang mendukung kesuksesan Anda.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {features.map((f, i) => (
            <div
              key={i}
              className="relative bg-white rounded-lg sm:rounded-xl shadow-lg p-4 sm:p-6 flex flex-col items-center text-center transition hover:shadow-2xl hover:-translate-y-1 hover:scale-[1.03] duration-300 group animate-fadeInUp"
              style={{ animationDelay: `${i * 100}ms` }}
              tabIndex={0}
              aria-label={f.title}
            >
              {/* Badge dihapus */}
              {f.icon}
              <h3 className="font-semibold text-base sm:text-lg mb-2 text-gray-900" aria-level="3">
                {f.title}
              </h3>
              <p className="text-gray-500 text-xs sm:text-sm">{f.desc}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  )
}

export default Mengapa
