import aciar from '../assets/logo/partners/aciar.webp'
import kementan from '../assets/logo/partners/kementan.webp'
import brawijaya from '../assets/logo/partners/brawijaya.webp'
import beanstalk from '../assets/logo/partners/beanstalk.webp'

// Tinggi per logo disamakan secara optis: logo teks lebar (Beanstalk) dibuat sedikit lebih
// pendek agar tidak tampak lebih besar dari logo berlambang
const PARTNERS = [
  { name: 'ACIAR, Australian Centre for International Agricultural Research', src: aciar, h: 'h-7 sm:h-9' },
  { name: 'Kementerian Pertanian', src: kementan, h: 'h-7 sm:h-9' },
  { name: 'Universitas Brawijaya', src: brawijaya, h: 'h-7 sm:h-9' },
  { name: 'Beanstalk', src: beanstalk, h: 'h-5 sm:h-6' },
]

/**
 * Strip mitra di atas navbar. Melipat saat halaman di-scroll supaya navbar tetap ringkas.
 */
const PartnerStrip = ({ collapsed = false }) => (
  <div
    className={[
      'bg-[#F4F7F0] border-b border-[#DDEADD] overflow-hidden transition-[max-height,opacity] duration-300 ease-out',
      collapsed ? 'max-h-0 opacity-0 border-b-0' : 'max-h-24 opacity-100',
    ].join(' ')}
    aria-hidden={collapsed || undefined}
  >
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-1.5 flex items-center justify-center gap-x-4 sm:gap-x-6 gap-y-1 flex-wrap">
      <span className="text-[11px] sm:text-xs text-[#4A5A4A] whitespace-nowrap">
        Collaborative Initiative by
      </span>
      <ul className="flex items-center gap-3 sm:gap-6" aria-label="Mitra kolaborasi">
        {PARTNERS.map((p) => (
          <li key={p.name} className="flex items-center">
            <img
              src={p.src}
              alt={p.name}
              title={p.name}
              className={`${p.h} w-auto object-contain`}
              loading="eager"
              decoding="async"
            />
          </li>
        ))}
      </ul>
    </div>
  </div>
)

export default PartnerStrip
