import React, { useState } from 'react'
import emailjs from '@emailjs/browser'
import { ToastContainer, toast } from 'react-toastify'
import 'react-toastify/dist/ReactToastify.css'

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
    <section className="mt-12 sm:mt-16">
      <div
        className="relative overflow-hidden px-6 pt-10 pb-12 sm:px-10 sm:pt-14 sm:pb-16 text-white"
        style={{
          backgroundColor: '#363535',
          backgroundImage:
            'linear-gradient(180deg, rgba(0,0,0,0) 0%, rgba(20,24,34,0.55) 100%),\n             radial-gradient(700px 350px at 70% 18%, rgba(255,255,255,0.08), rgba(255,255,255,0.00) 60%),\n             radial-gradient(500px 250px at 12% 75%, rgba(255,255,255,0.05), rgba(255,255,255,0.00) 58%),\n             linear-gradient(90deg, #1a1f2c 0%, #23263B 100%)',
        }}
      >
        <div className="mx-auto w-full max-w-2xl">
          <div className="flex flex-col items-center justify-center gap-1">
            <h2 className="text-center text-4xl font-bold text-[#ff2d85] sm:text-4xl">
              Mari Diskusi dan Berkolaborasi
            </h2>
            <p className="mt-3 text-center text-base text-gray-200">
              Have question in mind? Come tell us what you need!
            </p>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <input
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Name"
                  className="mt-1 w-full border-b border-gray-300 bg-transparent px-0 py-3.5 text-xl font-semibold text-white placeholder-gray-500 placeholder:text-lg outline-none focus:border-pink-500"
                  required
                />
              </div>

              <div>
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="Email"
                  className="mt-1 w-full border-b border-gray-400 bg-transparent px-0 py-3.5 text-xl font-semibold text-white placeholder-gray-500 placeholder:text-lg outline-none focus:border-pink-500"
                  required
                />
              </div>

              <div>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Phone"
                  className="mt-1 w-full border-b border-gray-300 bg-transparent px-0 py-3.5 text-xl font-semibold text-white placeholder-gray-500 placeholder:text-lg outline-none focus:border-pink-500"
                />
              </div>

              <div className="sm:col-span-2">
                <textarea
                  name="message"
                  value={form.message}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Message"
                  className="mt-1 w-full border-b border-gray-400 bg-transparent px-0 py-3.5 text-xl font-semibold text-white placeholder-gray-500 placeholder:text-lg outline-none focus:border-pink-500"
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
                className={`text-sm ${
                  status.type === 'success' ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {status.msg}
              </p>
            )}

            <div className="pt-4 max-w-md mx-auto w-full">
              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md bg-[#ff2d85] px-6 py-3 font-medium text-white transition hover:bg-[#ff4c98] disabled:opacity-60"
              >
                {loading ? 'Submitting...' : 'Submit'}
              </button>
            </div>
          </form>
        </div>

        {/* Background handled via inline gradients above for precise color match */}
        <ToastContainer position="bottom-right" autoClose={3000} hideProgressBar theme="dark" />
      </div>
    </section>
  )
}

export default Question