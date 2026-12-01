import React, { useState } from 'react'
import emailjs from '@emailjs/browser'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'
import { FiArrowRight, FiMail, FiMessageSquare, FiUsers } from 'react-icons/fi'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Badge } from '../../components/ui/badge'

const Question = () => {
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: '',
  })
  const [loading, setLoading] = useState(false)
  const [status, setStatus] = useState({ type: '', msg: '' })
  const [botTrap, setBotTrap] = useState('') // honeypot

  // simple validators
  const validateEmail = (val) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(val).toLowerCase())
  const validatePhone = (val) =>
    !val || /^(\+?\d{7,15}|0\d{7,14})$/.test(String(val).replace(/\s|-/g, ''))

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((p) => ({ ...p, [name]: value }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    // honeypot: jika diisi bot, abaikan.
    if (botTrap) {
      return
    }

    // validations
    if (!form.name.trim()) {
      toast.error('Nama wajib diisi')
      return
    }
    if (!validateEmail(form.email)) {
      toast.error('Email tidak valid')
      return
    }
    if (!validatePhone(form.phone)) {
      toast.error('Nomor telepon tidak valid')
      return
    }
    if (!form.message.trim()) {
      toast.error('Pesan wajib diisi')
      return
    }
    setLoading(true)
    setStatus({ type: '', msg: '' })
    try {
      const winCfg = typeof window !== 'undefined' ? window.__EMAILJS__ || {} : {}
      const SERVICE_ID = import.meta?.env?.VITE_EMAILJS_SERVICE_ID || winCfg.serviceId
      const TEMPLATE_ID = import.meta?.env?.VITE_EMAILJS_TEMPLATE_ID || winCfg.templateId
      const PUBLIC_KEY = import.meta?.env?.VITE_EMAILJS_PUBLIC_KEY || winCfg.publicKey
      const TO_EMAIL =
        import.meta?.env?.VITE_EMAIL_TO || 'jagoanlabs@gmail.com'

      if (import.meta?.env?.MODE === 'development') {
        // debug only: lihat nilai env yang terbaca
        // console.log('EmailJS ENV (dev)', {
        //   SERVICE_ID,
        //   TEMPLATE_ID,
        //   PUBLIC_KEY,
        //   TO_EMAIL: import.meta?.env?.VITE_EMAIL_TO,
        // })
      }

      if (!SERVICE_ID || !TEMPLATE_ID || !PUBLIC_KEY) {
        const missing = [
          !SERVICE_ID && 'VITE_EMAILJS_SERVICE_ID',
          !TEMPLATE_ID && 'VITE_EMAILJS_TEMPLATE_ID',
          !PUBLIC_KEY && 'VITE_EMAILJS_PUBLIC_KEY',
        ]
          .filter(Boolean)
          .join(', ')
        const err = new Error('EMAIL_CONFIG_MISSING')
        err.details = missing
        throw err
      }

      await emailjs.send(
        SERVICE_ID,
        TEMPLATE_ID,
        {
          from_name: form.name,
          from_email: form.email,
          phone: form.phone,
          message: form.message,
          to_email: TO_EMAIL,
        },
        {
          publicKey: PUBLIC_KEY,
        }
      )
      toast.success('Pesan berhasil terkirim', {
        icon: (
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            style={{ filter: 'drop-shadow(0 0 4px rgba(247, 161, 204, 0.6))' }}
            aria-hidden="true"
          >
            <circle
              cx="12"
              cy="12"
              r="9"
              fill="rgba(206, 83, 144, 0.15)"
              stroke="#ff6fa3"
              strokeWidth="2"
            />
            <path
              d="M7 12.5l3 3 7-7"
              stroke="#ff2d85"
              strokeWidth="2.5"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        ),
      })
      setForm({ name: '', email: '', phone: '', message: '' })
    } catch (err) {
      if (err?.message === 'EMAIL_CONFIG_MISSING') {
        setStatus({
          type: 'error',
          msg:
            `Konfigurasi Email belum diatur. Missing: ${err?.details || 'vars'}. Tambahkan ke .env lalu restart dev server.`,
        })
        // Fallback: gunakan mailto agar user tetap bisa mengirim pesan tanpa backend
        try {
          const mailto = `mailto:${import.meta?.env?.VITE_EMAIL_TO || ''}` +
            `?subject=${encodeURIComponent('Pertanyaan dari ' + form.name)}` +
            `&body=${encodeURIComponent(
              `Nama   : ${form.name}\nEmail  : ${form.email}\nTelepon: ${form.phone}\n\nPesan:\n${form.message}`
            )}`
          window.location.href = mailto
          toast.info('Konfigurasi EmailJS belum diatur. Membuka aplikasi email Anda...')
        } catch {
          toast.error('Konfigurasi EmailJS belum diatur di .env')
        }
      } else {
        setStatus({ type: 'error', msg: 'Gagal mengirim. Coba lagi nanti.' })
        toast.error('Gagal mengirim. Coba lagi nanti')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <section
      id="contact"
      className="w-full py-16 lg:py-24 px-4 sm:px-6 lg:px-8 bg-[#F7FAF7]"
    >
      <div className="max-w-[1360px] mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          {/* Kiri: Header & info kolaborasi (tanpa card) */}
          <div className="lg:col-span-5 text-left space-y-6">
            <div className="space-y-3">
              <Badge variant="eyebrow">HUBUNGI KAMI</Badge>
              <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-bold text-[#1A1F1A] leading-[1.12] tracking-[-0.02em]">
                Mari Diskusi dan Berkolaborasi
              </h2>
              <p className="text-sm sm:text-base lg:text-[17px] text-[#4A5A4A] leading-[1.7] max-w-md">
                Have question in mind? Come tell us what you need!
              </p>
            </div>

            <div className="pt-2 space-y-5">
              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18] shrink-0">
                  <FiMessageSquare className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-semibold text-sm sm:text-base text-[#1A1F1A]">
                    Konsultasi Program & Kursus
                  </p>
                  <p className="text-xs sm:text-sm text-[#4A5A4A]">
                    Tanyakan rekomendasi kelas atau alur belajar yang sesuai kebutuhan Anda.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18] shrink-0">
                  <FiUsers className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-semibold text-sm sm:text-base text-[#1A1F1A]">
                    Kolaborasi & Kemitraan
                  </p>
                  <p className="text-xs sm:text-sm text-[#4A5A4A]">
                    Terbuka untuk kerja sama institusi, komunitas, dan program pelatihan.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-3.5">
                <span className="w-10 h-10 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18] shrink-0">
                  <FiMail className="w-5 h-5" />
                </span>
                <div>
                  <p className="font-semibold text-sm sm:text-base text-[#1A1F1A]">
                    Dukungan Langsung
                  </p>
                  <p className="text-xs sm:text-sm text-[#4A5A4A]">
                    Pesan Anda akan langsung diteruskan ke tim Jagoan Academy.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Kanan: Form langsung di atas section (tanpa card) */}
          <div className="lg:col-span-7">
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="question-name"
                    className="block text-xs font-bold uppercase tracking-[0.08em] text-[#1A4602]"
                  >
                    Name
                  </label>
                  <Input
                    id="question-name"
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Name"
                    className="h-12 bg-white border-[#DDEADD] text-[#1A1F1A]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="question-email"
                    className="block text-xs font-bold uppercase tracking-[0.08em] text-[#1A4602]"
                  >
                    Email
                  </label>
                  <Input
                    id="question-email"
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Email"
                    className="h-12 bg-white border-[#DDEADD] text-[#1A1F1A]"
                    required
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="question-phone"
                    className="block text-xs font-bold uppercase tracking-[0.08em] text-[#1A4602]"
                  >
                    Phone
                  </label>
                  <Input
                    id="question-phone"
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Phone"
                    className="h-12 bg-white border-[#DDEADD] text-[#1A1F1A]"
                  />
                </div>

                <div className="sm:col-span-2 space-y-1.5">
                  <label
                    htmlFor="question-message"
                    className="block text-xs font-bold uppercase tracking-[0.08em] text-[#1A4602]"
                  >
                    Message
                  </label>
                  <Textarea
                    id="question-message"
                    name="message"
                    value={form.message}
                    onChange={handleChange}
                    rows={4}
                    placeholder="Message"
                    className="bg-white border-[#DDEADD] text-[#1A1F1A]"
                    required
                  />
                </div>

                {/* Honeypot field (hidden) */}
                <input
                  type="text"
                  name="website"
                  value={botTrap}
                  onChange={(e) => setBotTrap(e.target.value)}
                  className="hidden"
                  tabIndex={-1}
                  autoComplete="off"
                />
              </div>

              {status.msg && (
                <p
                  className={`text-sm font-medium ${
                    status.type === 'success' ? 'text-[#587B18]' : 'text-red-600'
                  }`}
                >
                  {status.msg}
                </p>
              )}

              <div className="pt-2 flex justify-start">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={loading}
                  className="w-full sm:w-auto min-w-[200px]"
                >
                  {loading ? 'Submitting...' : 'Submit'}
                  {!loading && <FiArrowRight className="w-4 h-4" />}
                </Button>
              </div>
            </form>
          </div>
        </div>

        <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar />
      </div>
    </section>
  )
}

export default Question