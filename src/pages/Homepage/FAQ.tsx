import React, { useState, useEffect } from 'react'
import { getAllFAQ } from '../../utils/api/management'
import { Badge } from '../../components/ui/badge'
import { Button } from '../../components/ui/button'
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '../../components/ui/accordion'

interface FaqItem {
  id?: number | string
  question: string
  answer: string
}

interface FAQProps {
  initialFaqs?: FaqItem[]
}

const FAQ: React.FC<FAQProps> = ({ initialFaqs }) => {
  const hasPreloaded = initialFaqs !== undefined
  const [faqData, setFaqData] = useState<FaqItem[]>(() =>
    hasPreloaded && Array.isArray(initialFaqs) ? initialFaqs : [],
  )
  const [loading, setLoading] = useState(!hasPreloaded)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (hasPreloaded) return
    const fetchFAQ = async () => {
      try {
        setLoading(true)
        const data = await getAllFAQ()
        setFaqData(Array.isArray(data) ? data : [])
        setError(null)
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Gagal memuat data FAQ')
      } finally {
        setLoading(false)
      }
    }

    fetchFAQ()
  }, [hasPreloaded])

  if (loading) {
    return (
      <section id="faq" className="w-full py-16 lg:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-[#587B18] mx-auto" />
          <p className="mt-4 text-[#4A5A4A]">Memuat data FAQ...</p>
        </div>
      </section>
    )
  }

  if (error) {
    return (
      <section id="faq" className="w-full py-16 lg:py-24 bg-white">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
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
      id="faq"
      className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-white scroll-mt-20"
    >
      <div className="mx-auto w-full max-w-[1360px]">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start">
          <div className="lg:col-span-5 text-left space-y-2 lg:sticky lg:top-28">
            <Badge variant="eyebrow" className="mb-1">
              FAQ
            </Badge>
            <h2 className="text-2xl sm:text-3xl lg:text-[40px] font-bold text-[#1A1F1A] leading-tight tracking-[-0.02em]">
              Pertanyaan yang Sering Diajukan
            </h2>
            <p className="text-[#4A5A4A] max-w-md text-sm sm:text-base leading-relaxed">
              Temukan jawaban atas pertanyaan yang sering ditanyakan tentang
              Digital Agtech Indonesia.
            </p>
          </div>

          <div className="lg:col-span-7">
            <Accordion
              type="single"
              collapsible
              className="w-full space-y-3"
              defaultValue={faqData.length > 0 ? 'item-0' : undefined}
            >
              {faqData.map((item, idx) => (
                <AccordionItem
                  value={`item-${idx}`}
                  key={item.id ?? idx}
                  className="border-0 rounded-2xl bg-[#F7FAF7]/70 px-2 transition-colors hover:bg-[#F7FAF7]"
                >
                  <AccordionTrigger className="px-4 py-4 text-[15px] sm:text-base font-semibold leading-6 text-[#1A4602] hover:text-[#587B18] hover:no-underline text-left">
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-[#4A5A4A] text-sm sm:text-base leading-relaxed pb-4 px-4">
                    {item.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </div>
      </div>
    </section>
  )
}

export default FAQ
