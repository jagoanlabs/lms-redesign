import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { login as loginApi, getMe } from '../../../utils/api/auth'
import { persistAuthSession } from '../utils/authStorage'
import GoogleAuthButton from './GoogleAuthButton'
import AuthDivider from './AuthDivider'
import AuthNotice from './AuthNotice'
import type { GoogleNotice } from '../utils/googleAuthOutcome'
import type { LoginFormState } from '../../../types/auth'
import { toast } from 'react-toastify'
import { resolvePostAuthTarget, type PostAuthTarget } from '../../../utils/checkoutRedirect'

interface LoginFormProps {
  redirectUrl: string
  googleLoading: boolean
  onGoogleAuth: (e: React.MouseEvent<HTMLButtonElement>) => void
  onSwitchToRegister: () => void
  externalErrors: { email: string; password: string }
  setExternalErrors: React.Dispatch<
    React.SetStateAction<{ email: string; password: string }>
  >
  notice?: GoogleNotice | null
}

const LoginForm: React.FC<LoginFormProps> = ({
  redirectUrl,
  googleLoading,
  onGoogleAuth,
  onSwitchToRegister,
  externalErrors,
  setExternalErrors,
  notice,
}) => {
  const navigate = useNavigate()
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)
  const [target, setTarget] = useState<PostAuthTarget | null>(null)
  const [form, setForm] = useState<LoginFormState>({ email: '', password: '' })
  const [remember, setRemember] = useState(
    () => localStorage.getItem('rememberMeChecked') === 'true',
  )
  const [touched, setTouched] = useState({ email: false, password: false })

  const validateField = (name: keyof LoginFormState, value: string): boolean => {
    const newErrors = { ...externalErrors }

    if (name === 'email') {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!value) {
        newErrors.email = 'Alamat email harus diisi'
      } else if (!emailRegex.test(value)) {
        newErrors.email = 'Format email tidak valid'
      } else {
        newErrors.email = ''
      }
    } else if (name === 'password') {
      if (!value) {
        newErrors.password = 'Kata sandi wajib diisi'
      } else if (value.length < 6) {
        newErrors.password = 'Kata sandi minimal 6 karakter'
      } else {
        newErrors.password = ''
      }
    }

    setExternalErrors(newErrors)
    return !newErrors[name]
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const key = name as keyof LoginFormState
    setForm((s) => ({ ...s, [key]: value }))
    if (touched[key]) {
      validateField(key, value)
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    const key = name as keyof LoginFormState
    setTouched((s) => ({ ...s, [key]: true }))
    validateField(key, value)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setTouched({ email: true, password: true })

    const emailValid = validateField('email', form.email)
    const passwordValid = validateField('password', form.password)
    if (!emailValid || !passwordValid) return

    setLoading(true)

    try {
      const res: any = await loginApi({
        email: form.email,
        password: form.password,
        remember,
      })

      const token = res.token || res.data?.token
      const role = (res.role || res.data?.role || res.data?.user?.role || '')
        .toString()
        .toLowerCase()
      const name = res.name || res.data?.name || res.data?.user?.name || ''
      const email = res.email || res.data?.email || res.data?.user?.email || ''
      const mentor_id = res.id || res.data?.id || res.data?.user?.id || null
      const is_approved = res.is_approved ?? res.data?.is_approved ?? true

      if (!token) {
        throw new Error('Token tidak ditemukan dari response login')
      }

      let resolvedRole = role || 'participant'
      persistAuthSession({
        id: mentor_id,
        name,
        email,
        role: role || 'participant',
        token,
        is_approved,
      })

      try {
        const me = await getMe()
        const userDataFromMe = me?.data || me

        if (userDataFromMe) {
          let finalRole = role
          if (userDataFromMe.role) {
            const meRole = userDataFromMe.role.toString().toLowerCase()
            if (role !== 'mentor') {
              const validRoles = ['admin', 'mentor', 'participant']
              if (validRoles.includes(meRole)) {
                finalRole = meRole
              }
            }
          }

          persistAuthSession({
            id: userDataFromMe.id || mentor_id,
            name: userDataFromMe.name || name,
            email: userDataFromMe.email || email,
            role: finalRole || role || 'participant',
            token,
            is_approved,
          })
          resolvedRole = finalRole || resolvedRole
        }
      } catch {
        // Fallback to login response data if getMe fails
      }

      localStorage.setItem('rememberMeChecked', remember ? 'true' : 'false')
      // Tujuan menyesuaikan peran: mentor/admin tidak diteruskan ke halaman pembayaran peserta
      const next = resolvePostAuthTarget(redirectUrl, resolvedRole)
      if (next.blockedReason) toast.info(next.blockedReason)
      setTarget(next)
      setSuccess(true)

      setTimeout(() => {
        navigate(next.to, { replace: true })
      }, 1200)
    } catch (err: any) {
      let errorMessage = ''
      let errorType: 'general' | 'email' | 'password' = 'general'

      if (err?.response?.status === 401) {
        errorMessage =
          'Email atau kata sandi yang Anda masukkan tidak sesuai. Silakan periksa kembali.'
      } else if (err?.response?.status === 403) {
        errorMessage =
          err?.response?.data?.message ||
          'Akun Anda tidak diizinkan untuk login (status ditolak). Silakan hubungi admin.'
      } else if (err?.response?.status === 422) {
        if (err?.response?.data?.errors) {
          const fieldErrors = err.response.data.errors
          if (fieldErrors.email) {
            errorMessage = fieldErrors.email[0]
            errorType = 'email'
          } else if (fieldErrors.password) {
            errorMessage = fieldErrors.password[0]
            errorType = 'password'
          } else {
            errorMessage = Object.values(fieldErrors).flat().join(', ')
          }
        } else {
          errorMessage = 'Data yang dimasukkan tidak valid. Silakan periksa kembali.'
        }
      } else if (err?.response?.status === 404) {
        errorMessage =
          'Akun tidak ditemukan. Pastikan email yang Anda masukkan sudah terdaftar.'
      } else if (err?.response?.status === 429) {
        errorMessage =
          'Terlalu banyak percobaan login. Silakan tunggu beberapa menit sebelum mencoba lagi.'
      } else if (err?.response?.status >= 500) {
        errorMessage =
          'Terjadi kesalahan pada server. Silakan coba lagi dalam beberapa saat.'
      } else if (err?.message) {
        if (err.message.includes('password') || err.message.includes('kata sandi')) {
          errorType = 'password'
          errorMessage =
            'Kata sandi yang Anda masukkan tidak sesuai. Silakan coba lagi.'
        } else if (err.message.includes('email')) {
          errorType = 'email'
          errorMessage =
            'Email yang Anda masukkan tidak terdaftar atau tidak valid.'
        } else {
          errorMessage = err.message
        }
      } else {
        errorMessage =
          'Terjadi kesalahan yang tidak diketahui. Silakan coba lagi.'
      }

      if (errorType === 'password') {
        setExternalErrors((prev) => ({ ...prev, password: errorMessage, email: '' }))
      } else {
        setExternalErrors({ email: errorMessage, password: '' })
      }
    } finally {
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-8 text-center">
        <div className="w-16 h-16 bg-[#F0F7E0] border border-[#D6DFBD] rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle2 className="w-8 h-8 text-[#587B18]" />
        </div>
        <h2 className="text-2xl font-bold text-[#1A1F1A] mb-2">
          Login Berhasil!
        </h2>
        <p className="text-sm text-[#4A5A4A] mb-5">
          {target?.to.startsWith('/student/payment/')
            ? 'Anda sudah masuk. Kursus dan kupon pilihan Anda tetap tersimpan.'
            : 'Selamat datang kembali di Digital Agtech Indonesia.'}
        </p>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#587B18]">
          <Loader2 className="w-4 h-4 animate-spin" />
          {target?.label || 'Mengalihkan ke dashboard…'}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1A] tracking-tight">
          Selamat Datang
        </h1>
        <p className="text-sm text-[#4A5A4A] mt-1">
          Lanjutkan perjalanan belajarmu bersama kami
        </p>
      </div>

      {notice && <AuthNotice notice={notice} />}

      <GoogleAuthButton loading={googleLoading} onClick={onGoogleAuth} label="Masuk dengan Google" />

      <AuthDivider label="atau masuk dengan email" />

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label
            htmlFor="login-email"
            className="block text-[13px] font-semibold text-[#1A1F1A] mb-1.5"
          >
            Alamat Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              aria-invalid={!!(externalErrors.email && touched.email)}
              className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#7C8A7C] outline-none transition-all ${
                externalErrors.email
                  ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
              }`}
            />
          </div>
          {externalErrors.email && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{externalErrors.email}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="login-password"
            className="block text-[13px] font-semibold text-[#1A1F1A] mb-1.5"
          >
            Kata Sandi <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="login-password"
              name="password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Masukkan kata sandi"
              value={form.password}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              aria-invalid={!!(externalErrors.password && touched.password)}
              className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#7C8A7C] outline-none transition-all ${
                externalErrors.password
                  ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword((v) => !v)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] p-1 cursor-pointer"
              aria-label={showPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'}
              tabIndex={-1}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
          {externalErrors.password && (
            <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{externalErrors.password}</span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between pt-0.5 text-xs sm:text-sm">
          <label className="flex items-center gap-2 text-[#4A5A4A] select-none cursor-pointer">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="w-4 h-4 rounded border-[#DDEADD] accent-[#587B18] cursor-pointer"
            />
            <span>Ingat saya</span>
          </label>
          <Link
            to="/forget-password"
            className="text-[#587B18] font-medium hover:text-[#1A4602] hover:underline"
          >
            Lupa kata sandi?
          </Link>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 rounded-full bg-[#587B18] hover:bg-[#1A4602] disabled:bg-[#DDEADD] disabled:text-[#8E9B8E] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Masuk</span>
          )}
        </button>
      </form>

      <p className="text-center text-xs sm:text-sm text-[#4A5A4A] mt-4">
        Belum punya akun?{' '}
        <button
          type="button"
          onClick={onSwitchToRegister}
          className="font-semibold text-[#1A1F1A] hover:text-[#587B18] hover:underline cursor-pointer"
        >
          Daftar
        </button>
      </p>
    </>
  )
}

export default LoginForm
