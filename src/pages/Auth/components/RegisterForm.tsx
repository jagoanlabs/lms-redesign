import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { resolvePostAuthTarget, type PostAuthTarget } from '../../../utils/checkoutRedirect'
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  CheckCircle2,
  Check,
  GraduationCap,
  Briefcase,
  Clock,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import { register as registerApi } from '../../../utils/api/auth'
import { persistAuthSession } from '../utils/authStorage'
import type { GoogleNotice } from '../utils/googleAuthOutcome'
import GoogleAuthButton from './GoogleAuthButton'
import AuthDivider from './AuthDivider'
import AuthNotice from './AuthNotice'
import PasswordStrengthIndicator from './PasswordStrengthIndicator'
import type { RegisterFormState } from '../../../types/auth'

type Role = 'participant' | 'mentor'

const ROLE_OPTIONS = [
  { value: 'participant', title: 'Belajar', hint: 'Sebagai peserta', Icon: GraduationCap },
  { value: 'mentor', title: 'Mengajar', hint: 'Sebagai mentor', Icon: Briefcase },
] as const satisfies ReadonlyArray<{ value: Role; title: string; hint: string; Icon: unknown }>

interface RegisterFormProps {
  role: Role
  onRoleChange: (role: Role) => void
  googleLoading: boolean
  onGoogleAuth: (e: React.MouseEvent<HTMLButtonElement>) => void
  onSwitchToLogin: () => void
  notice?: GoogleNotice | null
  initialEmail?: string
  /** Tujuan eksplisit (mis. pembayaran kursus); peserta baru langsung diteruskan ke sana. */
  redirectUrl?: string | null
}

const checkPasswordStrength = (password: string): number => {
  let strength = 0
  if (password.length >= 8) strength += 1
  if (/[a-z]/.test(password)) strength += 1
  if (/[A-Z]/.test(password)) strength += 1
  if (/[0-9]/.test(password)) strength += 1
  if (/[^A-Za-z0-9]/.test(password)) strength += 1
  return strength
}

const RegisterForm: React.FC<RegisterFormProps> = ({
  role,
  onRoleChange,
  googleLoading,
  onGoogleAuth,
  onSwitchToLogin,
  notice,
  initialEmail = '',
  redirectUrl = null,
}) => {
  const navigate = useNavigate()
  const [continueTarget, setContinueTarget] = useState<PostAuthTarget | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [form, setForm] = useState<Omit<RegisterFormState, 'role'>>({
    name: '',
    email: initialEmail,
    password: '',
    confirm: '',
  })
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [touched, setTouched] = useState<Record<string, boolean>>({})
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  const validateField = (name: string, value: string): boolean => {
    const newErrors = { ...errors }

    switch (name) {
      case 'name':
        if (!value.trim()) {
          newErrors.name = 'Nama lengkap wajib diisi'
        } else if (value.trim().length < 2) {
          newErrors.name = 'Nama minimal 2 karakter'
        } else {
          delete newErrors.name
        }
        break
      case 'email': {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
        if (!value) {
          newErrors.email = 'Email wajib diisi'
        } else if (!emailRegex.test(value)) {
          newErrors.email = 'Format email tidak valid'
        } else {
          delete newErrors.email
        }
        break
      }
      case 'password':
        if (!value) {
          newErrors.password = 'Password wajib diisi'
        } else if (value.length < 8) {
          newErrors.password = 'Password minimal 8 karakter'
        } else {
          delete newErrors.password
        }
        setPasswordStrength(checkPasswordStrength(value))
        if (form.confirm) {
          if (value !== form.confirm) {
            newErrors.confirm = 'Pastikan kata sandi sama'
          } else {
            delete newErrors.confirm
          }
        }
        break
      case 'confirm':
        if (!value) {
          newErrors.confirm = 'Konfirmasi password wajib diisi'
        } else if (value !== form.password) {
          newErrors.confirm = 'Pastikan kata sandi sama'
        } else {
          delete newErrors.confirm
        }
        break
      default:
        break
    }

    setErrors(newErrors)
    return !newErrors[name]
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))

    if (errors[name]) {
      setErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }

    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value))
    }

    if (name === 'confirm' && form.password) {
      if (value !== form.password) {
        setErrors((prev) => ({ ...prev, confirm: 'Konfirmasi password tidak sama' }))
      } else {
        setErrors((prev) => {
          const next = { ...prev }
          delete next.confirm
          return next
        })
      }
    }

    if (touched[name]) {
      validateField(name, value)
    }
  }

  const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    validateField(name, value)
  }

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    const fields = ['name', 'email', 'password', 'confirm'] as const
    let isValid = true
    fields.forEach((field) => {
      setTouched((prev) => ({ ...prev, [field]: true }))
      if (!validateField(field, form[field])) {
        isValid = false
      }
    })
    if (!isValid) return

    setLoading(true)

    try {
      const res = await registerApi({
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        password: form.password,
        password_confirmation: form.confirm,
        role,
      })

      const token = res.token || res.data?.token
      const userRole = res.role || res.data?.role || role

      if (token) {
        persistAuthSession({
          id: null,
          name: form.name,
          email: form.email,
          role: userRole,
          token,
        })
      }

      // API register sudah mengembalikan token login: peserta yang datang dari alur beli kursus
      // langsung diteruskan (tanpa login ulang). Selain itu tetap ke tab Masuk seperti sebelumnya.
      const next =
        token && String(userRole).toLowerCase() === 'participant' && redirectUrl
          ? resolvePostAuthTarget(redirectUrl, userRole)
          : null
      setContinueTarget(next)
      setSuccess(true)
      setTimeout(() => {
        if (next) {
          navigate(next.to, { replace: true })
          return
        }
        setSuccess(false)
        onSwitchToLogin()
      }, next ? 1500 : 2000)
    } catch (err: any) {
      if (err?.response?.status === 422) {
        if (err?.response?.data?.errors) {
          const fieldErrors = err.response.data.errors
          Object.keys(fieldErrors).forEach((field) => {
            if (field === 'password_confirmation') {
              setErrors((prev) => ({
                ...prev,
                confirm: fieldErrors.password_confirmation[0],
              }))
            } else {
              setErrors((prev) => ({ ...prev, [field]: fieldErrors[field][0] }))
            }
          })
        } else {
          setErrors((prev) => ({
            ...prev,
            email: 'Data yang dimasukkan tidak valid. Silakan periksa kembali.',
          }))
        }
      } else if (err?.response?.status === 409) {
        setErrors((prev) => ({
          ...prev,
          email:
            'Email sudah terdaftar. Silakan gunakan email lain atau login jika sudah punya akun.',
        }))
      } else if (err?.response?.status >= 500) {
        setErrors((prev) => ({
          ...prev,
          email:
            'Terjadi kesalahan pada server. Silakan coba lagi dalam beberapa saat.',
        }))
      } else if (err?.message) {
        if (err.message.includes('email') || err.message.includes('Email')) {
          setErrors((prev) => ({ ...prev, email: err.message }))
        } else if (
          err.message.includes('password') ||
          err.message.includes('kata sandi')
        ) {
          setErrors((prev) => ({ ...prev, password: err.message }))
        } else if (err.message.includes('name') || err.message.includes('nama')) {
          setErrors((prev) => ({ ...prev, name: err.message }))
        } else {
          setErrors((prev) => ({ ...prev, email: err.message }))
        }
      } else {
        setErrors((prev) => ({
          ...prev,
          email: 'Terjadi kesalahan yang tidak diketahui. Silakan coba lagi.',
        }))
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
          Registrasi Berhasil!
        </h2>
        <p className="text-sm text-[#4A5A4A] mb-5">
          {continueTarget
            ? 'Akun Anda sudah dibuat dan Anda otomatis masuk.'
            : 'Akun Anda telah berhasil dibuat. Mengalihkan ke halaman login...'}
        </p>
        <div className="inline-flex items-center gap-2 text-xs font-medium text-[#587B18]">
          <Loader2 className="w-4 h-4 animate-spin" />
          {continueTarget ? continueTarget.label : 'Mengarahkan...'}
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="mb-5">
        <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1A] tracking-tight">
          Buat Akun Baru
        </h1>
        <p className="text-sm text-[#4A5A4A] mt-1">
          Mulai perjalanan belajar atau mengajar bersama kami
        </p>
      </div>

      {notice && <AuthNotice notice={notice} />}

      <fieldset className="mb-4">
        <legend className="block text-[13px] font-semibold text-[#1A1F1A] mb-2">
          Saya ingin
        </legend>
        <div className="grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Peran akun">
          {ROLE_OPTIONS.map(({ value, title, hint, Icon }) => {
            const selected = role === value
            return (
              <button
                key={value}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onRoleChange(value)}
                className={`relative flex items-center gap-2.5 rounded-xl border px-3 py-3 text-left transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-[#587B18]/40 ${
                  selected
                    ? 'border-[#587B18] bg-[#F0F7E0] ring-1 ring-[#587B18]'
                    : 'border-[#DDEADD] bg-white hover:border-[#587B18]/50 hover:bg-[#F7FAF7]'
                }`}
              >
                <span
                  className={`w-9 h-9 shrink-0 rounded-lg flex items-center justify-center ${
                    selected ? 'bg-[#587B18] text-white' : 'bg-[#F0F7E0] text-[#587B18]'
                  }`}
                >
                  <Icon className="w-[18px] h-[18px]" aria-hidden="true" />
                </span>
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-[#1A1F1A]">{title}</span>
                  <span className="block text-xs text-[#4A5A4A]">{hint}</span>
                </span>
                {selected && (
                  <Check className="w-4 h-4 text-[#587B18] absolute top-2 right-2" aria-hidden="true" />
                )}
              </button>
            )
          })}
        </div>
        {role === 'mentor' && (
          <p className="mt-2 text-xs text-[#4A5A4A] flex items-start gap-1.5">
            <Clock className="w-3.5 h-3.5 mt-px shrink-0 text-[#587B18]" aria-hidden="true" />
            Akun mentor perlu disetujui admin sebelum Anda bisa membuat kursus.
          </p>
        )}
      </fieldset>

      <GoogleAuthButton
        loading={googleLoading}
        onClick={onGoogleAuth}
        label={role === 'mentor' ? 'Daftar sebagai Mentor dengan Google' : 'Daftar dengan Google'}
      />

      <AuthDivider label="atau daftar dengan email" />

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label
            htmlFor="reg-name"
            className="block text-[13px] font-semibold text-[#1A1F1A] mb-1.5"
          >
            Nama Lengkap <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-name"
              type="text"
              name="name"
              autoComplete="name"
              placeholder="Masukkan nama lengkap"
              value={form.name}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#7C8A7C] outline-none transition-all ${
                errors.name && touched.name
                  ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
              }`}
            />
          </div>
          {errors.name && touched.name && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reg-email"
            className="block text-[13px] font-semibold text-[#1A1F1A] mb-1.5"
          >
            Alamat Email <span className="text-red-500">*</span>
          </label>
          <div className="relative">
            <Mail className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="reg-email"
              type="email"
              name="email"
              autoComplete="email"
              placeholder="nama@email.com"
              value={form.email}
              onChange={handleChange}
              onBlur={handleBlur}
              required
              className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#7C8A7C] outline-none transition-all ${
                errors.email && touched.email
                  ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                  : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
              }`}
            />
          </div>
          {errors.email && touched.email && (
            <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>{errors.email}</span>
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label
              htmlFor="reg-password"
              className="block text-[13px] font-semibold text-[#1A1F1A] mb-1.5"
            >
              Kata Sandi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                autoComplete="new-password"
                placeholder="Min. 8 karakter"
                value={form.password}
                onChange={handleChange}
                onBlur={handleBlur}
                minLength={8}
                required
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#7C8A7C] outline-none transition-all ${
                  errors.password && touched.password
                    ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                    : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] p-1 cursor-pointer"
                tabIndex={-1}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
            {errors.password && touched.password && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.password}</span>
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reg-confirm"
              className="block text-[13px] font-semibold text-[#1A1F1A] mb-1.5"
            >
              Konfirmasi <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="reg-confirm"
                type={showConfirm ? 'text' : 'password'}
                name="confirm"
                autoComplete="new-password"
                placeholder="Ulangi sandi"
                value={form.confirm}
                onChange={handleChange}
                onBlur={handleBlur}
                minLength={8}
                required
                className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#7C8A7C] outline-none transition-all ${
                  errors.confirm && touched.confirm
                    ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                    : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                }`}
              />
              <button
                type="button"
                onClick={() => setShowConfirm((v) => !v)}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] p-1 cursor-pointer"
                tabIndex={-1}
              >
                {showConfirm ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
              {form.confirm &&
                form.password === form.confirm &&
                !errors.confirm && (
                  <Check className="w-4 h-4 text-[#587B18] absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none" />
                )}
            </div>
            {errors.confirm && touched.confirm && (
              <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                <span>{errors.confirm}</span>
              </p>
            )}
          </div>
        </div>

        {form.password && <PasswordStrengthIndicator strength={passwordStrength} />}

        <button
          type="submit"
          disabled={loading || Object.keys(errors).length > 0}
          className="w-full py-3 rounded-full bg-[#587B18] hover:bg-[#1A4602] disabled:bg-[#DDEADD] disabled:text-[#8E9B8E] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Memproses...</span>
            </>
          ) : (
            <span>Buat Akun Sekarang</span>
          )}
        </button>
      </form>

      <p className="text-center text-xs sm:text-sm text-[#4A5A4A] mt-4">
        Sudah punya akun?{' '}
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="font-semibold text-[#1A1F1A] hover:text-[#587B18] hover:underline cursor-pointer"
        >
          Masuk
        </button>
      </p>
    </>
  )
}

export default RegisterForm
