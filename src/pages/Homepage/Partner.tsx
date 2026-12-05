import React, { useState, useEffect } from 'react'
import { getAllPartners } from '../../utils/api/management'
import getAssetUrl from '../../utils/url/getAssetUrl'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'

interface PartnerItem {
  id?: number | string
  name?: string
  logo?: string
}

interface PartnerProps {
  initialPartners?: PartnerItem[]
}

const Partner: React.FC<PartnerProps> = ({ initialPartners }) => {
  const hasPreloaded = initialPartners !== undefined
  const [partners, setPartners] = useState<PartnerItem[]>(() =>
    hasPreloaded && Array.isArray(initialPartners) ? initialPartners : [],
  )
  const [loading, setLoading] = useState(!hasPreloaded)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (hasPreloaded) return
    const fetchPartners = async () => {
      try {
        setLoading(true)
        const data = await getAllPartners()
        setPartners(Array.isArray(data) ? data : [])
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat partner')
      } finally {
        setLoading(false)
      }
    }

    fetchPartners()
  }, [hasPreloaded])

  if (loading) {
    return (
      <section
        id="partner"
        className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white"
      >
        <div className="max-w-[1360px] mx-auto text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#587B18] mx-auto" />
          <p className="mt-4 text-[#4A5A4A]">Memuat data partner...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section
        id="partner"
        className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white"
      >
        <div className="max-w-[1360px] mx-auto text-center">
          <p className="text-red-600 mb-4">Error: {error}</p>
          <Button variant="primary" onClick={() => window.location.reload()}>
            Coba Lagi
          </Button>
        </div>
      </section>
    )
  }

  return (
    <section
      id="partner"
      className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white"
    >
      <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        <div className="text-left lg:col-span-4">
          <Badge variant="eyebrow" className="mb-2">
            MITRA KAMI
          </Badge>
          <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#1A1F1A] leading-tight tracking-[-0.02em] mb-2">
            Partner Kami
          </h2>
          <p className="text-[#4A5A4A] text-sm sm:text-base leading-relaxed">
            Berikut adalah beberapa mitra yang mendukung program pembelajaran kami
          </p>
        </div>

        {partners.length > 0 && (
          <div className="lg:col-span-8 min-w-0 space-y-6 sm:space-y-8 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_8%,black_92%,transparent)]">
            {[
              {
                items:
                  partners.length > 1
                    ? partners.filter((_, i) => i % 2 === 0)
                    : partners,
                direction: 'left',
              },
              ...(partners.length > 1
                ? [
                    {
                      items: partners.filter((_, i) => i % 2 === 1),
                      direction: 'right',
                    },
                  ]
                : []),
            ].map((row, rowIdx) => {
              const repeatCount = Math.max(2, Math.ceil(6 / row.items.length))
              const halfTrack = Array.from({ length: repeatCount }, () => row.items).flat()
              const fullTrack = [...halfTrack, ...halfTrack]
              return (
                <div key={rowIdx} className="overflow-hidden">
                  <div
                    className={`flex w-max items-center hover:[animation-play-state:paused] ${
                      row.direction === 'left'
                        ? 'animate-marquee-left'
                        : 'animate-marquee-right'
                    }`}
                  >
                    {fullTrack.map((item, idx) => (
                      <div
                        key={`${rowIdx}-${item.id || 'p'}-${idx}`}
                        className="px-6 sm:px-8 shrink-0 flex items-center justify-center"
                      >
                        <img
                          src={
                            item.logo && item.logo.startsWith('http')
                              ? item.logo
                              : getAssetUrl(item.logo)
                          }
                          alt={item.name || 'Partner'}
                          className="h-12 sm:h-16 w-auto object-contain"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </section>
  )
}

export default Partner
