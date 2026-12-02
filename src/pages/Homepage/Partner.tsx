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

const Partner: React.FC = () => {
  const [partners, setPartners] = useState<PartnerItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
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
  }, [])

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
      <div className="max-w-[1360px] mx-auto">
        <div className="text-left max-w-2xl mb-8 sm:mb-10">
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

        <div className="flex flex-wrap items-center gap-x-8 sm:gap-x-12 lg:gap-x-14 gap-y-6 sm:gap-y-8">
          {partners.map((item, idx) => (
            <div key={item.id || idx} className="flex items-center justify-start">
              <img
                src={
                  item.logo && item.logo.startsWith('http')
                    ? item.logo
                    : getAssetUrl(item.logo)
                }
                alt={item.name || 'Partner'}
                className="h-9 sm:h-11 w-auto max-w-[160px] object-contain grayscale opacity-75 hover:grayscale-0 hover:opacity-100 transition duration-200"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Partner
