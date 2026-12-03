import React, { useState } from 'react'
import { Copy, Share2 } from 'lucide-react'
import { toast } from 'react-toastify'
import PlanCourseLayout from '../../../components/PlanCourseLayout'
import { Button } from '../../../components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card'
import { Input } from '../../../components/ui/input'
import { Textarea } from '../../../components/ui/textarea'

const PLATFORMS = [
  { id: 'facebook', name: 'Facebook' },
  { id: 'twitter', name: 'Twitter / X' },
  { id: 'instagram', name: 'Instagram' },
  { id: 'linkedin', name: 'LinkedIn' },
  { id: 'youtube', name: 'YouTube' },
  { id: 'tiktok', name: 'TikTok' },
]

const Promotions: React.FC = () => {
  const [promotionType, setPromotionType] = useState('social')
  const [message, setMessage] = useState('')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])

  const courseUrl = `${window.location.origin}/courses`

  const togglePlatform = (id: string) => {
    setSelectedPlatforms((prev) =>
      prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id],
    )
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(courseUrl)
      toast.success('Tautan berhasil disalin!')
    } catch {
      toast.error('Gagal menyalin tautan.')
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    toast.success('Kampanye promosi berhasil dibuat!')
  }

  return (
    <PlanCourseLayout title="Promosi">
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
            Promosi Kursus
          </h2>
          <p className="text-sm text-[#4A5A4A] mt-1">
            Bagikan tautan kursus dan siapkan kampanye promosi Anda.
          </p>
        </div>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">Tautan Bagikan</CardTitle>
          </CardHeader>
          <CardContent className="pt-5 flex flex-col sm:flex-row gap-2">
            <Input
              readOnly
              value={courseUrl}
              className="border-[#DDEADD] bg-[#F7FAF7] text-[#4A5A4A]"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleCopy} className="gap-1.5 shrink-0">
              <Copy className="w-4 h-4 text-[#587B18]" />
              <span>Salin Tautan</span>
            </Button>
          </CardContent>
        </Card>

        <Card className="border-[#DDEADD] bg-white shadow-sm rounded-2xl">
          <CardHeader className="border-b border-[#DDEADD] pb-4">
            <CardTitle className="text-base text-[#1A1F1A]">Buat Kampanye Promosi</CardTitle>
          </CardHeader>
          <CardContent className="pt-5">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Tipe Promosi
                </label>
                <select
                  value={promotionType}
                  onChange={(e) => setPromotionType(e.target.value)}
                  className="w-full h-10 rounded-lg border border-[#DDEADD] bg-white px-3 text-sm text-[#1A1F1A] focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
                >
                  <option value="social">Media Sosial</option>
                  <option value="email">Email Blast</option>
                  <option value="community">Komunitas</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-2">
                  Platform Target
                </label>
                <div className="flex flex-wrap gap-2">
                  {PLATFORMS.map((p) => {
                    const active = selectedPlatforms.includes(p.id)
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => togglePlatform(p.id)}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#F0F7E0] border-[#587B18] text-[#1A4602]'
                            : 'bg-white border-[#DDEADD] text-[#4A5A4A] hover:bg-[#F7FAF7]'
                        }`}
                      >
                        {p.name}
                      </button>
                    )
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
                  Pesan Promosi
                </label>
                <Textarea
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Tulis ajakan menarik untuk calon peserta..."
                  className="border-[#DDEADD] focus-visible:ring-[#587B18]"
                />
              </div>

              <div className="flex justify-end">
                <Button type="submit" size="sm" className="gap-1.5">
                  <Share2 className="w-4 h-4" />
                  <span>Buat Kampanye</span>
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </PlanCourseLayout>
  )
}

export default Promotions
