import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FaEye,
  FaEyeSlash,
  FaGraduationCap,
  FaLock,
  FaEnvelope,
  FaCheckCircle,
} from 'react-icons/fa'
import {
  requestResetPassword,
  verifyOtp,
  updatePasswordWithOtp,
} from '../../utils/api/auth'

const ForgetPass = () => {
  const navigate = useNavigate()

  // State untuk mengontrol tahap proses reset password
  const [step, setStep] = useState(1)

  // State untuk data form
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')

  // State untuk loading dan timer
  const [loading, setLoading] = useState(false)
  const [otpTimer, setOtpTimer] = useState(0)
  const [otpExpired, setOtpExpired] = useState(false)

  // State untuk mengontrol tampilan password
  const [showNewPassword, setShowNewPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  // State untuk validasi real-time
  const [errors, setErrors] = useState<Record<string, string>>({})

  // Effect untuk menyembunyikan navbar dan footer global
  useEffect(() => {
    const navbar = document.querySelector(
      'header, .navbar, #navbar, nav, [role="navigation"]',
    ) as (HTMLElement & { _originalStyle?: Record<string, string> }) | null
    const footer = document.querySelector('footer, .footer, #footer') as
      | (HTMLElement & { _originalStyle?: Record<string, string> })
      | null

    const hideElement = (
      el: (HTMLElement & { _originalStyle?: Record<string, string> }) | null,
    ) => {
      if (el) {
        el._originalStyle = {
          display: el.style.display,
          visibility: el.style.visibility,
          position: el.style.position,
        }
        el.style.display = 'none'
        el.style.visibility = 'hidden'
        el.style.position = 'absolute'
      }
    }

    const restoreElement = (
      el: (HTMLElement & { _originalStyle?: Record<string, string> }) | null,
    ) => {
      if (el && el._originalStyle) {
        el.style.display = el._originalStyle.display || ''
        el.style.visibility = el._originalStyle.visibility || ''
        el.style.position = el._originalStyle.position || ''
      }
    }

    hideElement(navbar)
    hideElement(footer)

    return () => {
      restoreElement(navbar)
      restoreElement(footer)
    }
  }, [])

  // Validasi email
  const validateEmail = (value: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(value)
  }

  // Handler untuk mengirim OTP ke email
  const handleSendOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validateEmail(email)) {
      setErrors({ email: 'Format email tidak valid' })
      return
    }

    setLoading(true)
    setErrors({})

    try {
      await requestResetPassword(email)
      setStep(2)
      setOtpTimer(300) // 5 menit
      setOtpExpired(false)
      setErrors({})
    } catch (error: unknown) {
      setErrors({
        email: error instanceof Error ? error.message : 'Email tidak ditemukan',
      })
    } finally {
      setLoading(false)
    }
  }

  // Handler untuk verifikasi OTP dengan improved UX
  const handleVerifyOtp = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (otpExpired) return
    if (otp.length < 4) {
      setErrors({ otp: 'Masukkan 4 digit kode OTP' })
      return
    }

    setLoading(true)
    setErrors({})
    try {
      await verifyOtp(email, otp)
      setStep(3)
    } catch (error: unknown) {
      setErrors({
        otp:
          error instanceof Error
            ? error.message
            : 'Kode OTP salah atau kadaluarsa!',
      })
    } finally {
      setLoading(false)
    }
  }

  // Validasi password dengan real-time feedback
  const validatePassword = (password: string, confirm: string) => {
    const newErrors: Record<string, string> = {}

    if (password.length < 8) {
      newErrors.password = 'Password minimal 8 karakter'
    }

    if (confirm && password !== confirm) {
      newErrors.confirmPassword = 'Konfirmasi password tidak sama'
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Handler untuk submit password baru
  const handleNewPassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()

    if (!validatePassword(newPassword, confirmPassword)) {
      return
    }

    setLoading(true)
    setErrors({})
    try {
      await updatePasswordWithOtp(email, otp, newPassword, confirmPassword)
      setTimeout(() => {
        navigate('/login')
      }, 1000)
    } catch (error: unknown) {
      setErrors({
        password:
          error instanceof Error ? error.message : 'Gagal reset password!',
      })
    } finally {
      setLoading(false)
    }
  }

  // Komponen untuk menampilkan stepper progress yang diperbaiki
  const renderStepper = () => (
    <div className="flex items-center justify-center mb-8 px-4">
      {/* Step 1 */}
      <div className="flex items-center">
        <div
          className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-all duration-300 ${
            step >= 1
              ? 'border-pink-500 bg-pink-500 text-white shadow-lg shadow-pink-500/25'
              : 'border-gray-300 bg-gray-100 text-gray-400'
          }`}
        >
          {step > 1 ? (
            <FaCheckCircle className="w-5 h-5" />
          ) : (
            <FaEnvelope className="w-4 h-4" />
          )}
        </div>
        <div className="ml-2 hidden sm:block">
          <p
            className={`text-xs font-medium ${step >= 1 ? 'text-pink-600' : 'text-gray-400'}`}
          >
            Email
          </p>
        </div>
      </div>

      {/* Connector */}
      <div
        className={`flex-1 h-1 mx-4 transition-all duration-500 ${
          step >= 2
            ? 'bg-gradient-to-r from-pink-500 to-rose-500'
            : 'bg-gray-200'
        }`}
      />

      {/* Step 2 */}
      <div className="flex items-center">
        <div
          className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-all duration-300 ${
            step >= 2
              ? 'border-pink-500 bg-pink-500 text-white shadow-lg shadow-pink-500/25'
              : 'border-gray-300 bg-gray-100 text-gray-400'
          }`}
        >
          {step > 2 ? (
            <FaCheckCircle className="w-5 h-5" />
          ) : (
            <FaLock className="w-4 h-4" />
          )}
        </div>
        <div className="ml-2 hidden sm:block">
          <p
            className={`text-xs font-medium ${step >= 2 ? 'text-pink-600' : 'text-gray-400'}`}
          >
            Verifikasi
          </p>
        </div>
      </div>

      {/* Connector */}
      <div
        className={`flex-1 h-1 mx-4 transition-all duration-500 ${
          step >= 3
            ? 'bg-gradient-to-r from-pink-500 to-rose-500'
            : 'bg-gray-200'
        }`}
      />

      {/* Step 3 */}
      <div className="flex items-center">
        <div
          className={`w-10 h-10 flex items-center justify-center rounded-full border-2 transition-all duration-300 ${
            step === 3
              ? 'border-pink-500 bg-pink-500 text-white shadow-lg shadow-pink-500/25'
              : 'border-gray-300 bg-gray-100 text-gray-400'
          }`}
        >
          <FaGraduationCap className="w-4 h-4" />
        </div>
        <div className="ml-2 hidden sm:block">
          <p
            className={`text-xs font-medium ${step === 3 ? 'text-pink-600' : 'text-gray-400'}`}
          >
            Password
          </p>
        </div>
      </div>
    </div>
  )

  // Effect untuk countdown timer OTP
  useEffect(() => {
    let interval: number | undefined
    if (step === 2 && otpTimer > 0 && !otpExpired) {
      interval = window.setInterval(() => {
        setOtpTimer((t) => {
          if (t <= 1) {
            setOtpExpired(true)
            if (interval !== undefined) window.clearInterval(interval)
            return 0
          }
          return t - 1
        })
      }, 1000)
    }
    return () => {
      if (interval !== undefined) window.clearInterval(interval)
    }
  }, [step, otpTimer, otpExpired])

  // Fungsi untuk format timer mm:ss
  const formatTimer = (s: number) => {
    const m = Math.floor(s / 60)
    const ss = s % 60
    return `${m.toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}`
  }

  // Handler untuk kirim ulang OTP
  const handleResendOtp = async () => {
    setOtp('')
    setOtpTimer(300)
    setOtpExpired(false)
    setLoading(true)
    setErrors({})
    try {
      await requestResetPassword(email)
    } catch (error: unknown) {
      setErrors({
        otp: error instanceof Error ? error.message : 'Gagal mengirim ulang OTP',
      })
    } finally {
      setLoading(false)
    }
  }

  // Improved OTP input handler
  const handleOtpChange = (index: number, value: string) => {
    const cleanValue = value.replace(/[^0-9]/g, '')
    if (cleanValue.length > 1) return

    const otpArray = otp.split('')
    otpArray[index] = cleanValue
    const newOtp = otpArray.join('')
    setOtp(newOtp)

    if (errors.otp) {
      setErrors({})
    }

    if (cleanValue && index < 3) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`)
      nextInput?.focus()
    }
  }

  // Handle paste for OTP
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault()
    const pasteData = e.clipboardData
      .getData('text')
      .replace(/[^0-9]/g, '')
      .slice(0, 4)
    if (pasteData.length === 4) {
      setOtp(pasteData)
      // Clear error when user pastes
      if (errors.otp) {
        setErrors({})
      }
      // Focus last input
      document.getElementById('otp-input-3')?.focus()
    }
  }

  return (
    <React.Fragment>

      {/* Background dengan gradient pink yang diperbaiki */}
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-pink-50 via-rose-50 to-pink-100 relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0 bg-grid-pattern"></div>
        </div>

        {/* Floating Elements dengan animasi yang diperbaiki */}
        <div className="absolute top-20 left-20 w-32 h-32 bg-gradient-to-r from-pink-400 to-rose-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float"></div>
        <div className="absolute top-40 right-20 w-32 h-32 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float animation-delay-2000"></div>
        <div className="absolute -bottom-8 left-40 w-32 h-32 bg-gradient-to-r from-rose-400 to-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-20 animate-float animation-delay-4000"></div>

        {/* Main Container dengan responsivitas yang diperbaiki */}
        <div className="relative z-10 w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white/95 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-xl border border-pink-200/50 p-6 sm:p-8 lg:p-10">
            {/* Header Section */}
            <div className="text-center mb-6 sm:mb-8">
              <div className="w-16 h-16 bg-gradient-to-r from-pink-500 to-rose-600 rounded-xl sm:rounded-2xl flex items-center justify-center mx-auto mb-4 sm:mb-6 shadow-lg">
                <FaLock className="w-7 h-7 sm:w-8 sm:h-8 text-white" />
              </div>

              <h1 className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-pink-600 to-rose-600 bg-clip-text text-transparent mb-2">
                Lupa Kata Sandi?
              </h1>
              <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                Kami akan membantu Anda mengatur ulang kata sandi dengan aman
              </p>
            </div>

            {/* Stepper Progress */}
            {renderStepper()}

            {/* Step 1: Input Email */}
            {step === 1 && (
              <div className="animate-slideIn">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <FaEnvelope className="w-6 h-6 text-pink-600" />
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed max-w-md mx-auto">
                    Masukkan email akun Anda, kami akan mengirimkan kode OTP ke
                    email Anda untuk verifikasi.
                  </p>
                </div>

                <form onSubmit={handleSendOtp} className="space-y-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Alamat Email
                    </label>
                    <input
                      id="email"
                      type="email"
                      placeholder="contoh@email.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value)
                        if (errors.email) setErrors({})
                      }}
                      className={`w-full px-4 py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 bg-white ${
                        errors.email
                          ? 'border-red-300 focus:ring-red-500'
                          : 'border-gray-300 focus:ring-pink-500 hover:border-gray-400'
                      }`}
                      required
                    />
                    {errors.email && (
                      <p className="text-sm text-red-600 flex items-center gap-1 animate-slideIn">
                        <span>⚠️</span> {errors.email}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || !email}
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:transform-none disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"
                          />
                        </svg>
                        Mengirim...
                      </span>
                    ) : (
                      'Kirim Kode OTP'
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Step 2: Input OTP dengan UX yang diperbaiki */}
            {step === 2 && (
              <div className="animate-slideIn">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <FaLock className="w-6 h-6 text-pink-600" />
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed max-w-md mx-auto">
                    Masukkan 4 digit kode OTP yang telah dikirim ke{' '}
                    <span className="font-semibold text-pink-600">{email}</span>
                  </p>
                </div>

                {/* Enhanced Timer Display */}
                <div className="flex items-center justify-between mb-6 p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-2 h-2 rounded-full animate-pulse ${otpExpired ? 'bg-red-500' : 'bg-green-500'}`}
                    ></div>
                    <span className="text-sm text-gray-600">
                      Waktu tersisa:{' '}
                      <span
                        className={`font-bold ${otpExpired ? 'text-red-500' : 'text-pink-600'}`}
                      >
                        {formatTimer(otpTimer)}
                      </span>
                    </span>
                  </div>
                  {otpExpired && (
                    <span className="text-sm text-red-500 font-semibold">
                      Expired
                    </span>
                  )}
                </div>

                <form onSubmit={handleVerifyOtp} className="space-y-6">
                  {/* Enhanced OTP Input Fields */}
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700 text-center">
                      Kode OTP
                    </label>
                    <div className="flex justify-center gap-2 sm:gap-3">
                      {[0, 1, 2, 3].map((i) => (
                        <input
                          key={i}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          value={otp[i] || ''}
                          onChange={(e) => handleOtpChange(i, e.target.value)}
                          onPaste={(e) => handleOtpPaste(e)}
                          onKeyDown={(e) => {
                            if (e.key === 'Backspace' && !otp[i] && i > 0) {
                              document
                                .getElementById(`otp-input-${i - 1}`)
                                ?.focus()
                            }
                          }}
                          id={`otp-input-${i}`}
                          disabled={otpExpired}
                          className={`w-12 h-12 sm:w-14 sm:h-14 text-center border-2 rounded-xl text-lg sm:text-xl font-bold tracking-widest focus:ring-2 focus:ring-pink-300 transition-all outline-none ${
                            otpExpired
                              ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                              : otp[i]
                                ? 'bg-pink-50 text-pink-600 border-pink-400 shadow-sm'
                                : 'bg-white text-pink-600 border-pink-300 hover:border-pink-400'
                          }`}
                          autoFocus={i === 0}
                        />
                      ))}
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      Anda dapat paste kode OTP langsung dari pesan
                    </p>
                    {errors.otp && (
                      <p className="text-sm text-red-600 flex items-center justify-center gap-1 animate-slideIn mt-2">
                        <span>⚠️</span> {errors.otp}
                      </p>
                    )}
                  </div>

                  <button
                    type="submit"
                    disabled={loading || otpExpired || otp.length < 4}
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:transform-none disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"
                          />
                        </svg>
                        Memverifikasi...
                      </span>
                    ) : (
                      'Verifikasi Kode OTP'
                    )}
                  </button>
                </form>

                {/* Enhanced Resend Button */}
                <div className="mt-6 text-center">
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={!otpExpired || loading}
                    className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg font-medium text-sm transition-all duration-200 ${
                      otpExpired && !loading
                        ? 'text-pink-600 hover:text-pink-700 hover:bg-pink-50 border border-pink-300 hover:border-pink-400'
                        : 'text-gray-400 cursor-not-allowed'
                    }`}
                  >
                    {loading ? (
                      <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8z"
                        />
                      </svg>
                    ) : (
                      '🔄'
                    )}
                    Kirim Ulang Kode OTP
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: New Password dengan validasi real-time */}
            {step === 3 && (
              <div className="animate-slideIn">
                <div className="text-center mb-6">
                  <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                    <FaGraduationCap className="w-6 h-6 text-green-600" />
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed max-w-md mx-auto">
                    Buat password baru yang aman untuk akun Anda.
                  </p>
                </div>

                <form onSubmit={handleNewPassword} className="space-y-6">
                  <div className="space-y-2">
                    <label
                      htmlFor="newPassword"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Password Baru
                    </label>
                    <div className="relative">
                      <input
                        id="newPassword"
                        type={showNewPassword ? 'text' : 'password'}
                        placeholder="Minimal 8 karakter"
                        value={newPassword}
                        onChange={(e) => {
                          setNewPassword(e.target.value)
                          validatePassword(e.target.value, confirmPassword)
                        }}
                        className={`w-full px-4 py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent pr-12 transition-all duration-200 bg-white ${
                          errors.password
                            ? 'border-red-300 focus:ring-red-500'
                            : 'border-gray-300 focus:ring-pink-500 hover:border-gray-400'
                        }`}
                        minLength={8}
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1"
                        onClick={() => setShowNewPassword((v) => !v)}
                        tabIndex={-1}
                      >
                        {showNewPassword ? (
                          <FaEyeSlash size={18} />
                        ) : (
                          <FaEye size={18} />
                        )}
                      </button>
                    </div>
                    {errors.password && (
                      <p className="text-sm text-red-600 flex items-center gap-1 animate-slideIn">
                        <span>⚠️</span> {errors.password}
                      </p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="confirmPassword"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Konfirmasi Password Baru
                    </label>
                    <div className="relative">
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? 'text' : 'password'}
                        placeholder="Ulangi password baru"
                        value={confirmPassword}
                        onChange={(e) => {
                          setConfirmPassword(e.target.value)
                          validatePassword(newPassword, e.target.value)
                        }}
                        className={`w-full px-4 py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent pr-12 transition-all duration-200 bg-white ${
                          errors.confirmPassword
                            ? 'border-red-300 focus:ring-red-500'
                            : 'border-gray-300 focus:ring-pink-500 hover:border-gray-400'
                        }`}
                        minLength={8}
                        required
                      />
                      <button
                        type="button"
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1"
                        onClick={() => setShowConfirmPassword((v) => !v)}
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? (
                          <FaEyeSlash size={18} />
                        ) : (
                          <FaEye size={18} />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <p className="text-sm text-red-600 flex items-center gap-1 animate-slideIn">
                        <span>⚠️</span> {errors.confirmPassword}
                      </p>
                    )}
                  </div>

                  {/* General error display */}
                  {errors.password && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <p className="text-sm text-red-600 flex items-center gap-1">
                        <span>⚠️</span> {errors.password}
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={
                      loading ||
                      !newPassword ||
                      !confirmPassword ||
                      Object.keys(errors).length > 0
                    }
                    className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-3.5 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:transform-none disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <span className="flex items-center justify-center gap-2">
                        <svg
                          className="animate-spin h-5 w-5"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                            fill="none"
                          />
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"
                          />
                        </svg>
                        Menyimpan...
                      </span>
                    ) : (
                      'Simpan Password Baru'
                    )}
                  </button>
                </form>
              </div>
            )}

            {/* Back button (optional) */}
            {step > 1 && (
              <div className="mt-6 text-center">
                <button
                  onClick={() => {
                    if (step === 3) setStep(2)
                    else if (step === 2) setStep(1)
                  }}
                  className="text-gray-500 hover:text-gray-700 text-sm font-medium hover:underline transition-colors duration-200"
                >
                  ← Kembali
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Enhanced CSS untuk animasi */}
      <style>{`
        @keyframes float {
          0%,
          100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(15px, -25px) scale(1.05);
          }
          66% {
            transform: translate(-10px, 10px) scale(0.95);
          }
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(10px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        .animate-float {
          animation: float 8s infinite ease-in-out;
        }

        .animation-delay-2000 {
          animation-delay: 2s;
        }

        .animation-delay-4000 {
          animation-delay: 4s;
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }

        .bg-grid-pattern {
          background-image:
            linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
          background-size: 20px 20px;
        }
      `}</style>
    </React.Fragment>
  )
}

export default ForgetPass
