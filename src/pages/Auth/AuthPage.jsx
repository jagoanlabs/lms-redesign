import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Mail,
  Lock,
  User,
  Eye,
  EyeOff,
  Home,
  CheckCircle2,
  Check,
  GraduationCap,
  Briefcase,
  ChevronRight,
  AlertCircle,
  Loader2,
} from 'lucide-react'
import {
  login as loginApi,
  register as registerApi,
  getMe,
  clearUserData,
} from '../../utils/api/auth'
import { API_BASE_URL } from '../../utils/api/config/baseApi'

const AUTH_HERO_IMAGE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80'

const PasswordStrengthIndicator = ({ strength }) => {
  const getStrengthText = () => {
    switch (strength) {
      case 0:
      case 1:
        return 'Sangat Lemah'
      case 2:
        return 'Lemah'
      case 3:
        return 'Sedang'
      case 4:
        return 'Kuat'
      case 5:
        return 'Sangat Kuat'
      default:
        return ''
    }
  }

  const getStrengthColor = () => {
    switch (strength) {
      case 0:
      case 1:
        return 'bg-red-400'
      case 2:
        return 'bg-orange-400'
      case 3:
        return 'bg-amber-400'
      case 4:
        return 'bg-[#587B18]'
      case 5:
        return 'bg-[#1A4602]'
      default:
        return 'bg-[#DDEADD]'
    }
  }

  return (
    <div className="mt-2">
      <div className="flex items-center gap-2.5">
        <div className="flex-1 bg-[#F0F7E0] rounded-full h-1.5 overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-300 ${getStrengthColor()}`}
            style={{ width: `${(strength / 5) * 100}%` }}
          />
        </div>
        <span className="text-xs text-[#4A5A4A] font-medium whitespace-nowrap">
          {getStrengthText()}
        </span>
      </div>
    </div>
  )
}

const AuthPage = ({ initialMode = 'login' }) => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState(initialMode)
  const [heroImgError, setHeroImgError] = useState(false)

  // Sync mode if route changes externally (/login <-> /register)
  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  const switchMode = (nextMode) => {
    setMode(nextMode)
    navigate(nextMode === 'login' ? '/login' : '/register', { replace: true })
  }

  // Hide global Navbar & Footer on Auth page
  useEffect(() => {
    const navbar = document.querySelector(
      'header, .navbar, #navbar, nav, [role="navigation"]',
    )
    const footer = document.querySelector('footer, .footer, #footer')

    const hideElement = (el) => {
      if (el) {
        el._originalDisplay = el.style.display || ''
        el.style.display = 'none'
      }
    }

    const restoreElement = (el) => {
      if (el) {
        el.style.display = el._originalDisplay || ''
      }
    }

    hideElement(navbar)
    hideElement(footer)

    return () => {
      restoreElement(navbar)
      restoreElement(footer)
    }
  }, [])

  // Redirect URL for login
  const searchParams = new URLSearchParams(location.search)
  const redirectUrl = searchParams.get('redirect') || '/dashboard'

  // ==========================
  // LOGIN STATE & HANDLERS
  // ==========================
  const [showLoginPassword, setShowLoginPassword] = useState(false)
  const [loginLoading, setLoginLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [loginSuccess, setLoginSuccess] = useState(false)
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [remember, setRemember] = useState(
    () => localStorage.getItem('rememberMeChecked') === 'true',
  )
  const [loginErrors, setLoginErrors] = useState({ email: '', password: '' })
  const [loginTouched, setLoginTouched] = useState({ email: false, password: false })

  const validateLoginField = (name, value) => {
    const newErrors = { ...loginErrors }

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

    setLoginErrors(newErrors)
    return !newErrors[name]
  }

  const handleLoginChange = (e) => {
    const { name, value } = e.target
    setLoginForm((s) => ({ ...s, [name]: value }))
    if (loginTouched[name]) {
      validateLoginField(name, value)
    }
  }

  const handleLoginBlur = (e) => {
    const { name, value } = e.target
    setLoginTouched((s) => ({ ...s, [name]: true }))
    validateLoginField(name, value)
  }

  const handleLoginSubmit = async (e) => {
    e.preventDefault()
    setLoginTouched({ email: true, password: true })

    const emailValid = validateLoginField('email', loginForm.email)
    const passwordValid = validateLoginField('password', loginForm.password)
    if (!emailValid || !passwordValid) return

    setLoginLoading(true)

    try {
      const payload = {
        email: loginForm.email,
        password: loginForm.password,
        remember,
      }
      const res = await loginApi(payload)

      const token = res.token || res.data?.token
      const role = (res.role || res.data?.role || res.data?.user?.role || '')
        .toString()
        .toLowerCase()
      const name = res.name || res.data?.name || res.data?.user?.name
      const email = res.email || res.data?.email || res.data?.user?.email
      const mentor_id = res.id || res.data?.id || res.data?.user?.id
      const is_approved = res.is_approved ?? res.data?.is_approved ?? true

      if (role === 'mentor' && is_approved === false) {
        throw new Error(
          'Akun mentor Anda belum disetujui oleh admin. Silakan cek email anda untuk informasi lebih lanjut.',
        )
      }

      if (!token) {
        throw new Error('Token tidak ditemukan dari response login')
      }

      clearUserData()
      localStorage.removeItem('token')
      sessionStorage.removeItem('token')

      localStorage.setItem('token', token)
      sessionStorage.setItem('token', token)
      if (role) {
        localStorage.setItem('role', role)
        sessionStorage.setItem('role', role)
      }
      if (name) {
        localStorage.setItem('name', name)
        sessionStorage.setItem('name', name)
      }
      if (email) {
        localStorage.setItem('email', email)
        sessionStorage.setItem('email', email)
      }
      if (mentor_id) {
        localStorage.setItem('mentor_id', mentor_id)
        sessionStorage.setItem('mentor_id', mentor_id)
      }

      const userData = {
        id: mentor_id || null,
        name: name || '',
        email: email || '',
        role: role || 'participant',
        token,
        is_approved,
      }
      localStorage.setItem('user', JSON.stringify(userData))

      try {
        const me = await getMe()
        const userDataFromMe = me?.data || me

        if (userDataFromMe) {
          let finalRole = role
          if (userDataFromMe.role) {
            const meRole = userDataFromMe.role.toString().toLowerCase()
            if (role === 'mentor' && meRole === 'mentor') {
              finalRole = 'mentor'
            } else if (role === 'mentor' && meRole !== 'mentor') {
              finalRole = role
            } else if (role !== 'mentor') {
              const validRoles = ['admin', 'mentor', 'participant']
              if (validRoles.includes(meRole)) {
                finalRole = meRole
              }
            }
          }

          if (userDataFromMe.name) {
            localStorage.setItem('name', userDataFromMe.name)
            sessionStorage.setItem('name', userDataFromMe.name)
          }
          if (userDataFromMe.email) {
            localStorage.setItem('email', userDataFromMe.email)
            sessionStorage.setItem('email', userDataFromMe.email)
          }
          if (finalRole && finalRole !== role) {
            localStorage.setItem('role', finalRole)
            sessionStorage.setItem('role', finalRole)
          }
          if (userDataFromMe.id) {
            localStorage.setItem('mentor_id', userDataFromMe.id)
            sessionStorage.setItem('mentor_id', userDataFromMe.id)
          }

          localStorage.setItem(
            'user',
            JSON.stringify({
              id: userDataFromMe.id || mentor_id || null,
              name: userDataFromMe.name || name || '',
              email: userDataFromMe.email || email || '',
              role: finalRole || role || 'participant',
              token,
              is_approved,
            }),
          )
        }
      } catch {
        // Fallback to login response data if getMe fails
      }

      localStorage.setItem('rememberMeChecked', remember ? 'true' : 'false')
      setLoginSuccess(true)

      setTimeout(() => {
        navigate(redirectUrl)
      }, 1500)
    } catch (err) {
      let errorMessage = ''
      let errorType = 'general'

      if (err?.response?.status === 401) {
        errorType = 'unauthorized'
        errorMessage =
          'Email atau kata sandi yang Anda masukkan tidak sesuai. Silakan periksa kembali.'
      } else if (err?.response?.status === 422) {
        errorType = 'validation'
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
        errorType = 'not_found'
        errorMessage =
          'Akun tidak ditemukan. Pastikan email yang Anda masukkan sudah terdaftar.'
      } else if (err?.response?.status === 429) {
        errorType = 'rate_limit'
        errorMessage =
          'Terlalu banyak percobaan login. Silakan tunggu beberapa menit sebelum mencoba lagi.'
      } else if (err?.response?.status >= 500) {
        errorType = 'server_error'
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

      if (errorType === 'email') {
        setLoginErrors((prev) => ({ ...prev, email: errorMessage, password: '' }))
      } else if (errorType === 'password') {
        setLoginErrors((prev) => ({ ...prev, password: errorMessage, email: '' }))
      } else {
        setLoginErrors({ email: errorMessage, password: '' })
      }
    } finally {
      setLoginLoading(false)
    }
  }

  // ==========================
  // REGISTER STATE & HANDLERS
  // ==========================
  const [showRegPassword, setShowRegPassword] = useState(false)
  const [showRegConfirm, setShowRegConfirm] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)
  const [regForm, setRegForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'participant',
  })
  const [regErrors, setRegErrors] = useState({})
  const [regTouched, setRegTouched] = useState({})
  const [passwordStrength, setPasswordStrength] = useState(0)
  const [regSuccess, setRegSuccess] = useState(false)
  const [regLoading, setRegLoading] = useState(false)

  useEffect(() => {
    const selectedRole = localStorage.getItem('selectedRole')
    if (selectedRole) {
      setRegForm((prev) => ({ ...prev, role: selectedRole }))
      localStorage.removeItem('selectedRole')
    }
  }, [])

  const checkPasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength += 1
    if (/[a-z]/.test(password)) strength += 1
    if (/[A-Z]/.test(password)) strength += 1
    if (/[0-9]/.test(password)) strength += 1
    if (/[^A-Za-z0-9]/.test(password)) strength += 1
    return strength
  }

  const validateRegField = (name, value) => {
    const newErrors = { ...regErrors }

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
        if (regForm.confirm) {
          if (value !== regForm.confirm) {
            newErrors.confirm = 'Pastikan kata sandi sama'
          } else {
            delete newErrors.confirm
          }
        }
        break
      case 'confirm':
        if (!value) {
          newErrors.confirm = 'Konfirmasi password wajib diisi'
        } else if (value !== regForm.password) {
          newErrors.confirm = 'Pastikan kata sandi sama'
        } else {
          delete newErrors.confirm
        }
        break
      default:
        break
    }

    setRegErrors(newErrors)
    return !newErrors[name]
  }

  const handleRegChange = (e) => {
    const { name, value } = e.target
    setRegForm((prev) => ({ ...prev, [name]: value }))

    if (regErrors[name]) {
      setRegErrors((prev) => {
        const next = { ...prev }
        delete next[name]
        return next
      })
    }

    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value))
    }

    if (name === 'confirm' && regForm.password) {
      if (value !== regForm.password) {
        setRegErrors((prev) => ({ ...prev, confirm: 'Konfirmasi password tidak sama' }))
      } else {
        setRegErrors((prev) => {
          const next = { ...prev }
          delete next.confirm
          return next
        })
      }
    }

    if (regTouched[name]) {
      validateRegField(name, value)
    }
  }

  const handleRegBlur = (e) => {
    const { name, value } = e.target
    setRegTouched((prev) => ({ ...prev, [name]: true }))
    validateRegField(name, value)
  }

  const handleRegSubmit = async (e) => {
    e.preventDefault()

    const fields = ['name', 'email', 'password', 'confirm']
    let isValid = true
    fields.forEach((field) => {
      setRegTouched((prev) => ({ ...prev, [field]: true }))
      if (!validateRegField(field, regForm[field])) {
        isValid = false
      }
    })
    if (!isValid) return

    setRegLoading(true)

    try {
      const requestData = {
        name: regForm.name.trim(),
        email: regForm.email.toLowerCase().trim(),
        password: regForm.password,
        password_confirmation: regForm.confirm,
        role: regForm.role,
      }

      const res = await registerApi(requestData)
      const token = res.token || res.data?.token
      const role = res.role || res.data?.role || regForm.role

      if (token) {
        clearUserData()
        localStorage.removeItem('token')
        sessionStorage.removeItem('token')

        localStorage.setItem('token', token)
        sessionStorage.setItem('token', token)
        localStorage.setItem('role', role)
        sessionStorage.setItem('role', role)
        localStorage.setItem('name', regForm.name)
        sessionStorage.setItem('name', regForm.name)
        localStorage.setItem('email', regForm.email)
        sessionStorage.setItem('email', regForm.email)
      }

      setRegSuccess(true)
      setTimeout(() => {
        setRegSuccess(false)
        switchMode('login')
      }, 2000)
    } catch (err) {
      if (err?.response?.status === 422) {
        if (err?.response?.data?.errors) {
          const fieldErrors = err.response.data.errors
          Object.keys(fieldErrors).forEach((field) => {
            if (field === 'name') {
              setRegErrors((prev) => ({ ...prev, name: fieldErrors.name[0] }))
            } else if (field === 'email') {
              setRegErrors((prev) => ({ ...prev, email: fieldErrors.email[0] }))
            } else if (field === 'password') {
              setRegErrors((prev) => ({ ...prev, password: fieldErrors.password[0] }))
            } else if (field === 'password_confirmation') {
              setRegErrors((prev) => ({
                ...prev,
                confirm: fieldErrors.password_confirmation[0],
              }))
            } else if (field === 'role') {
              setRegErrors((prev) => ({ ...prev, role: fieldErrors.role[0] }))
            }
          })
        } else {
          setRegErrors((prev) => ({
            ...prev,
            email: 'Data yang dimasukkan tidak valid. Silakan periksa kembali.',
          }))
        }
      } else if (err?.response?.status === 409) {
        setRegErrors((prev) => ({
          ...prev,
          email:
            'Email sudah terdaftar. Silakan gunakan email lain atau login jika sudah punya akun.',
        }))
      } else if (err?.response?.status >= 500) {
        setRegErrors((prev) => ({
          ...prev,
          email:
            'Terjadi kesalahan pada server. Silakan coba lagi dalam beberapa saat.',
        }))
      } else if (err?.message) {
        if (err.message.includes('email') || err.message.includes('Email')) {
          setRegErrors((prev) => ({ ...prev, email: err.message }))
        } else if (err.message.includes('password') || err.message.includes('kata sandi')) {
          setRegErrors((prev) => ({ ...prev, password: err.message }))
        } else if (err.message.includes('name') || err.message.includes('nama')) {
          setRegErrors((prev) => ({ ...prev, name: err.message }))
        } else {
          setRegErrors((prev) => ({ ...prev, email: err.message }))
        }
      } else {
        setRegErrors((prev) => ({
          ...prev,
          email: 'Terjadi kesalahan yang tidak diketahui. Silakan coba lagi.',
        }))
      }
    } finally {
      setRegLoading(false)
    }
  }

  // ==========================
  // GOOGLE OAUTH (SHARED)
  // ==========================
  const handleGoogleAuth = async (e) => {
    e.preventDefault()
    setGoogleLoading(true)

    try {
      const existingToken =
        localStorage.getItem('token') || sessionStorage.getItem('token')

      if (existingToken) {
        navigate(mode === 'login' ? redirectUrl : '/dashboard')
        return
      }

      let googleUrl = `${API_BASE_URL}/auth/google`
      if (mode === 'register') {
        const role = regForm.role || 'participant'
        if (role === 'mentor') {
          googleUrl = `${API_BASE_URL}/auth/google/register/mentor`
        } else if (role === 'participant') {
          googleUrl = `${API_BASE_URL}/auth/google/register/participant`
        }
      }

      const res = await fetch(googleUrl)
      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`)
      }

      const json = await res.json()
      if (json.data && json.data.url) {
        localStorage.setItem('googleAuthUrl', json.data.url)
        window.location.href = json.data.url
      } else {
        throw new Error('Gagal mendapatkan link Google Auth')
      }
    } catch {
      setGoogleLoading(false)
    }
  }

  useEffect(() => {
    const handleGoogleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search)
      const googleToken = urlParams.get('token')
      const googleRole = urlParams.get('role')
      const googleName = urlParams.get('name')
      const googleEmail = urlParams.get('email')
      const error = urlParams.get('error')
      const registrationSuccess = urlParams.get('registration_success')
      const mentorUnapproved = urlParams.get('mentor_unapproved')

      if (registrationSuccess === 'true' && googleRole === 'mentor') {
        setLoginErrors({
          email:
            'Pendaftaran berhasil! Akun mentor Anda sedang menunggu persetujuan admin. Silakan cek email Anda untuk informasi lebih lanjut.',
          password: '',
        })
        window.history.replaceState({}, document.title, window.location.pathname)
        return
      }

      if (mentorUnapproved === 'true' && googleRole === 'mentor') {
        setLoginErrors({
          email:
            'Akun mentor Anda belum disetujui oleh admin. Silakan menunggu persetujuan atau hubungi admin untuk informasi lebih lanjut.',
          password: '',
        })
        window.history.replaceState({}, document.title, window.location.pathname)
        return
      }

      if (error) {
        window.history.replaceState({}, document.title, window.location.pathname)
        return
      }

      if (googleToken) {
        setGoogleLoading(true)

        try {
          let finalRole = 'participant'
          if (googleRole) {
            const validRoles = ['participant', 'mentor', 'admin']
            if (validRoles.includes(googleRole.toLowerCase())) {
              finalRole = googleRole.toLowerCase()
            } else {
              finalRole =
                googleEmail && googleEmail.includes('mentor')
                  ? 'mentor'
                  : 'participant'
            }
          } else if (googleEmail) {
            finalRole =
              googleEmail.includes('mentor') || googleEmail.includes('admin')
                ? 'mentor'
                : 'participant'
          }

          clearUserData()
          localStorage.removeItem('token')
          sessionStorage.removeItem('token')

          localStorage.setItem('name', googleName || '')
          sessionStorage.setItem('name', googleName || '')
          localStorage.setItem('email', googleEmail || '')
          sessionStorage.setItem('email', googleEmail || '')
          localStorage.setItem('role', finalRole)
          sessionStorage.setItem('role', finalRole)
          localStorage.setItem('token', googleToken)
          sessionStorage.setItem('token', googleToken)

          try {
            const me = await getMe()
            const userData = me?.data || me

            if (userData) {
              const urlIsApproved = urlParams.get('is_approved')
              let isApprovedVal =
                userData?.is_approved ??
                userData?.data?.is_approved ??
                userData?.user?.is_approved ??
                userData?.data?.user?.is_approved ??
                null

              if (isApprovedVal === undefined || isApprovedVal === null) {
                if (urlIsApproved !== null) {
                  isApprovedVal = urlIsApproved
                }
              }

              const isExplicitlyApproved =
                isApprovedVal === true ||
                isApprovedVal === 1 ||
                isApprovedVal === '1' ||
                isApprovedVal === 'true'

              const userRole = (userData.role || finalRole).toLowerCase()

              if (mode === 'login' && userRole === 'mentor' && !isExplicitlyApproved) {
                clearUserData()
                localStorage.removeItem('token')
                sessionStorage.removeItem('token')
                setLoginErrors({
                  email:
                    'Akun mentor Anda belum disetujui oleh admin. Silakan cek email anda untuk informasi lebih lanjut.',
                  password: '',
                })
                window.history.replaceState({}, document.title, window.location.pathname)
                return
              }

              if (userData.name) {
                localStorage.setItem('name', userData.name)
                sessionStorage.setItem('name', userData.name)
              }
              if (userData.email) {
                localStorage.setItem('email', userData.email)
                sessionStorage.setItem('email', userData.email)
              }
              if (userData.role) {
                localStorage.setItem('role', userData.role)
                sessionStorage.setItem('role', userData.role)
              }
              if (userData.id) {
                localStorage.setItem('mentor_id', userData.id)
                sessionStorage.setItem('mentor_id', userData.id)
              }

              localStorage.setItem(
                'user',
                JSON.stringify({
                  id: userData.id || null,
                  name: userData.name || googleName || '',
                  email: userData.email || googleEmail || '',
                  role: userData.role || finalRole,
                  token: googleToken,
                }),
              )
            } else if (mode === 'login' && finalRole === 'mentor') {
              clearUserData()
              localStorage.removeItem('token')
              sessionStorage.removeItem('token')
              setLoginErrors({
                email:
                  'Gagal memverifikasi status approval mentor. Silakan coba lagi.',
                password: '',
              })
              window.history.replaceState({}, document.title, window.location.pathname)
              return
            }
          } catch {
            if (mode === 'login' && finalRole === 'mentor') {
              clearUserData()
              localStorage.removeItem('token')
              sessionStorage.removeItem('token')
              setLoginErrors({
                email:
                  'Gagal memverifikasi status approval mentor. Silakan coba lagi.',
                password: '',
              })
              window.history.replaceState({}, document.title, window.location.pathname)
              return
            }

            localStorage.setItem(
              'user',
              JSON.stringify({
                id: null,
                name: googleName || '',
                email: googleEmail || '',
                role: finalRole,
                token: googleToken,
              }),
            )
          }

          window.history.replaceState({}, document.title, window.location.pathname)
          setTimeout(() => {
            window.location.href = mode === 'login' ? redirectUrl : '/dashboard'
          }, 100)
        } catch {
          window.history.replaceState({}, document.title, window.location.pathname)
        } finally {
          setGoogleLoading(false)
        }
      }
    }

    handleGoogleCallback()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-white text-[#1A1F1A] flex flex-col lg:flex-row">
      {/* Left Side: Full-Height Fixed Visual Banner */}
      <div className="hidden lg:flex lg:w-1/2 lg:h-full relative overflow-hidden bg-gradient-to-br from-[#1A4602] via-[#587B18] to-[#081501] shrink-0">
        {!heroImgError && (
          <img
            src={AUTH_HERO_IMAGE}
            alt="Belajar bersama di Jagoan Academy"
            onError={() => setHeroImgError(true)}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#081501]/90 via-[#1A4602]/45 to-[#081501]/20" />

        <div className="relative z-10 mt-auto p-10 xl:p-12 text-white">
          <h2 className="text-4xl xl:text-5xl font-bold tracking-tight leading-tight">
            Build. <span className="text-[#C9D829]">Learn.</span> Grow.
          </h2>
          <p className="text-white/85 text-base xl:text-lg max-w-md mt-3 leading-relaxed">
            Bergabung di ekosistem Jagoan Academy untuk belajar dari mentor profesional dan mengembangkan potensimu.
          </p>
        </div>
      </div>

      {/* Right Side: Scrollable Unified Auth Form */}
      <div className="w-full lg:w-1/2 lg:h-full lg:overflow-y-auto flex flex-col items-center py-8 px-4 sm:px-8 lg:px-12">
        <div className="w-full max-w-[440px] my-auto">
          {/* Top Tab Switcher + Home Link */}
          <div className="flex items-center justify-between border-b border-[#DDEADD] mb-7">
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
                  mode === 'login'
                    ? 'border-[#587B18] text-[#1A1F1A]'
                    : 'border-transparent text-[#8E9B8E] hover:text-[#4A5A4A]'
                }`}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => switchMode('register')}
                className={`pb-3 text-sm font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
                  mode === 'register'
                    ? 'border-[#587B18] text-[#1A1F1A]'
                    : 'border-transparent text-[#8E9B8E] hover:text-[#4A5A4A]'
                }`}
              >
                Register
              </button>
            </div>

            <Link
              to="/"
              aria-label="Kembali ke Beranda"
              title="Kembali ke Beranda"
              className="p-2 -mr-2 mb-1 rounded-full text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
            >
              <Home className="w-5 h-5" />
            </Link>
          </div>

          {/* ===================== LOGIN VIEW ===================== */}
          {mode === 'login' ? (
            loginSuccess ? (
              <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-8 text-center">
                <div className="w-16 h-16 bg-[#F0F7E0] border border-[#D6DFBD] rounded-full flex items-center justify-center mx-auto mb-4">
                  <CheckCircle2 className="w-8 h-8 text-[#587B18]" />
                </div>
                <h2 className="text-2xl font-bold text-[#1A1F1A] mb-2">
                  Login Berhasil!
                </h2>
                <p className="text-sm text-[#4A5A4A] mb-5">
                  Selamat datang kembali di Jagoan Academy.
                </p>
                <div className="inline-flex items-center gap-2 text-xs font-medium text-[#587B18]">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Mengalihkan ke dashboard...
                </div>
              </div>
            ) : (
              <>
                <div className="mb-6">
                  <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1A] tracking-tight">
                    Selamat Datang
                  </h1>
                  <p className="text-sm text-[#4A5A4A] mt-1">
                    Lanjutkan perjalanan belajarmu bersama kami
                  </p>
                </div>

                <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                  {/* Email */}
                  <div>
                    <label
                      htmlFor="login-email"
                      className="block text-xs font-semibold text-[#1A1F1A] mb-1.5"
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
                        value={loginForm.email}
                        onChange={handleLoginChange}
                        onBlur={handleLoginBlur}
                        required
                        aria-invalid={!!(loginErrors.email && loginTouched.email)}
                        className={`w-full pl-10 pr-4 py-3 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] outline-none transition-all ${
                          loginErrors.email
                            ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                            : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                        }`}
                      />
                    </div>
                    {loginErrors.email && (
                      <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{loginErrors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Password */}
                  <div>
                    <label
                      htmlFor="login-password"
                      className="block text-xs font-semibold text-[#1A1F1A] mb-1.5"
                    >
                      Kata Sandi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="login-password"
                        name="password"
                        type={showLoginPassword ? 'text' : 'password'}
                        autoComplete="current-password"
                        placeholder="Masukkan kata sandi"
                        value={loginForm.password}
                        onChange={handleLoginChange}
                        onBlur={handleLoginBlur}
                        required
                        aria-invalid={!!(loginErrors.password && loginTouched.password)}
                        className={`w-full pl-10 pr-11 py-3 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] outline-none transition-all ${
                          loginErrors.password
                            ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                            : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowLoginPassword((v) => !v)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] p-1 cursor-pointer"
                        aria-label={
                          showLoginPassword ? 'Sembunyikan kata sandi' : 'Tampilkan kata sandi'
                        }
                        tabIndex={-1}
                      >
                        {showLoginPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {loginErrors.password && (
                      <p className="mt-1.5 text-xs text-red-600 flex items-center gap-1.5">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{loginErrors.password}</span>
                      </p>
                    )}
                  </div>

                  {/* Remember & Forgot */}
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

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3 rounded-full bg-[#587B18] hover:bg-[#1A4602] disabled:bg-[#DDEADD] disabled:text-[#8E9B8E] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {loginLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Memproses...</span>
                      </>
                    ) : (
                      <span>Masuk</span>
                    )}
                  </button>
                </form>

                {/* Switch to Register */}
                <p className="text-center text-xs sm:text-sm text-[#4A5A4A] mt-4">
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => switchMode('register')}
                    className="font-semibold text-[#1A1F1A] hover:text-[#587B18] hover:underline cursor-pointer"
                  >
                    Daftar
                  </button>
                </p>

                {/* Divider */}
                <div className="relative my-5">
                  <div className="absolute inset-0 flex items-center">
                    <div className="w-full border-t border-[#DDEADD]" />
                  </div>
                  <div className="relative flex justify-center text-xs">
                    <span className="px-3 bg-white text-[#8E9B8E] font-medium uppercase">
                      atau
                    </span>
                  </div>
                </div>

                {/* Google Button */}
                <button
                  type="button"
                  onClick={handleGoogleAuth}
                  disabled={googleLoading}
                  className="w-full py-3 rounded-full bg-white border border-[#DDEADD] hover:bg-[#F7FAF7] hover:border-[#587B18]/40 text-[#1A1F1A] font-medium text-sm flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
                >
                  {googleLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin text-[#587B18]" />
                  ) : (
                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                      <path
                        fill="#4285F4"
                        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                      />
                    </svg>
                  )}
                  <span>
                    {googleLoading ? 'Mengautentikasi...' : 'Lanjutkan dengan Google'}
                  </span>
                </button>
              </>
            )
          ) : /* ===================== REGISTER VIEW ===================== */
          regSuccess ? (
            <div className="bg-[#F7FAF7] border border-[#DDEADD] rounded-[20px] p-8 text-center">
              <div className="w-16 h-16 bg-[#F0F7E0] border border-[#D6DFBD] rounded-full flex items-center justify-center mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8 text-[#587B18]" />
              </div>
              <h2 className="text-2xl font-bold text-[#1A1F1A] mb-2">
                Registrasi Berhasil!
              </h2>
              <p className="text-sm text-[#4A5A4A] mb-5">
                Akun Anda telah berhasil dibuat. Mengalihkan ke halaman login...
              </p>
              <div className="inline-flex items-center gap-2 text-xs font-medium text-[#587B18]">
                <Loader2 className="w-4 h-4 animate-spin" />
                Mengarahkan...
              </div>
            </div>
          ) : (
            <>
              <div className="mb-5">
                <h1 className="text-2xl sm:text-3xl font-bold text-[#1A1F1A] tracking-tight">
                  Buat Akun Baru
                </h1>
                <p className="text-sm text-[#4A5A4A] mt-1">
                  Mulai perjalanan belajar atau mengajar bersama kami
                </p>
              </div>

              <form onSubmit={handleRegSubmit} className="space-y-3.5" noValidate>
                {/* Role Pill Selector */}
                <div>
                  <label className="block text-xs font-semibold text-[#1A1F1A] mb-1.5">
                    Daftar Sebagai
                  </label>
                  <button
                    type="button"
                    onClick={() => setShowRoleModal(true)}
                    className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border border-[#DDEADD] bg-[#F7FAF7] hover:bg-[#F0F7E0]/60 hover:border-[#587B18]/40 transition-colors text-left cursor-pointer"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18]">
                        {regForm.role === 'participant' ? (
                          <GraduationCap className="w-4 h-4" />
                        ) : (
                          <Briefcase className="w-4 h-4" />
                        )}
                      </div>
                      <div>
                        <div className="text-sm font-semibold text-[#1A1F1A]">
                          {regForm.role === 'participant' ? 'Participant' : 'Mentor'}
                        </div>
                        <div className="text-[11px] text-[#4A5A4A]">
                          {regForm.role === 'participant'
                            ? 'Belajar dari berbagai kursus berkualitas'
                            : 'Buat dan ajarkan kursus Anda'}
                        </div>
                      </div>
                    </div>
                    <span className="text-xs font-semibold text-[#587B18] flex items-center gap-0.5">
                      Ubah <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                </div>

                {/* Name */}
                <div>
                  <label
                    htmlFor="reg-name"
                    className="block text-xs font-semibold text-[#1A1F1A] mb-1.5"
                  >
                    Nama Lengkap <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-name"
                      type="text"
                      name="name"
                      placeholder="Masukkan nama lengkap"
                      value={regForm.name}
                      onChange={handleRegChange}
                      onBlur={handleRegBlur}
                      required
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] outline-none transition-all ${
                        regErrors.name && regTouched.name
                          ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                          : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                      }`}
                    />
                  </div>
                  {regErrors.name && regTouched.name && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{regErrors.name}</span>
                    </p>
                  )}
                </div>

                {/* Email */}
                <div>
                  <label
                    htmlFor="reg-email"
                    className="block text-xs font-semibold text-[#1A1F1A] mb-1.5"
                  >
                    Alamat Email <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="reg-email"
                      type="email"
                      name="email"
                      placeholder="nama@email.com"
                      value={regForm.email}
                      onChange={handleRegChange}
                      onBlur={handleRegBlur}
                      required
                      className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] outline-none transition-all ${
                        regErrors.email && regTouched.email
                          ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                          : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                      }`}
                    />
                  </div>
                  {regErrors.email && regTouched.email && (
                    <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                      <span>{regErrors.email}</span>
                    </p>
                  )}
                </div>

                {/* Password & Confirm */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="reg-password"
                      className="block text-xs font-semibold text-[#1A1F1A] mb-1.5"
                    >
                      Kata Sandi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-password"
                        type={showRegPassword ? 'text' : 'password'}
                        name="password"
                        placeholder="Min. 8 karakter"
                        value={regForm.password}
                        onChange={handleRegChange}
                        onBlur={handleRegBlur}
                        minLength={8}
                        required
                        className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] outline-none transition-all ${
                          regErrors.password && regTouched.password
                            ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                            : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegPassword((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] p-1 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showRegPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                    {regErrors.password && regTouched.password && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{regErrors.password}</span>
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="reg-confirm"
                      className="block text-xs font-semibold text-[#1A1F1A] mb-1.5"
                    >
                      Konfirmasi <span className="text-red-500">*</span>
                    </label>
                    <div className="relative">
                      <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="reg-confirm"
                        type={showRegConfirm ? 'text' : 'password'}
                        name="confirm"
                        placeholder="Ulangi sandi"
                        value={regForm.confirm}
                        onChange={handleRegChange}
                        onBlur={handleRegBlur}
                        minLength={8}
                        required
                        className={`w-full pl-10 pr-10 py-2.5 rounded-xl border text-sm text-[#1A1F1A] placeholder:text-[#8E9B8E] outline-none transition-all ${
                          regErrors.confirm && regTouched.confirm
                            ? 'bg-red-50/40 border-red-300 focus:border-red-500 focus:ring-2 focus:ring-red-500/15'
                            : 'bg-[#F7FAF7] border-[#DDEADD] focus:bg-[#F0F7E0]/60 focus:border-[#587B18] focus:ring-2 focus:ring-[#587B18]/15'
                        }`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowRegConfirm((v) => !v)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A] p-1 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showRegConfirm ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                      {regForm.confirm &&
                        regForm.password === regForm.confirm &&
                        !regErrors.confirm && (
                          <Check className="w-4 h-4 text-[#587B18] absolute right-9 top-1/2 -translate-y-1/2 pointer-events-none" />
                        )}
                    </div>
                    {regErrors.confirm && regTouched.confirm && (
                      <p className="mt-1 text-xs text-red-600 flex items-center gap-1">
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{regErrors.confirm}</span>
                      </p>
                    )}
                  </div>
                </div>

                {regForm.password && (
                  <PasswordStrengthIndicator strength={passwordStrength} />
                )}

                <button
                  type="submit"
                  disabled={regLoading || Object.keys(regErrors).length > 0}
                  className="w-full py-3 rounded-full bg-[#587B18] hover:bg-[#1A4602] disabled:bg-[#DDEADD] disabled:text-[#8E9B8E] text-white font-semibold text-sm sm:text-base transition-colors cursor-pointer disabled:cursor-not-allowed flex items-center justify-center gap-2 mt-1"
                >
                  {regLoading ? (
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
                  onClick={() => switchMode('login')}
                  className="font-semibold text-[#1A1F1A] hover:text-[#587B18] hover:underline cursor-pointer"
                >
                  Masuk
                </button>
              </p>

              <div className="relative my-4">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#DDEADD]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="px-3 bg-white text-[#8E9B8E] font-medium uppercase">
                    atau
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={googleLoading}
                className="w-full py-3 rounded-full bg-white border border-[#DDEADD] hover:bg-[#F7FAF7] hover:border-[#587B18]/40 text-[#1A1F1A] font-medium text-sm flex items-center justify-center gap-2.5 transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {googleLoading ? (
                  <Loader2 className="w-4 h-4 animate-spin text-[#587B18]" />
                ) : (
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                )}
                <span>
                  {googleLoading ? 'Mengautentikasi...' : 'Lanjutkan dengan Google'}
                </span>
              </button>
            </>
          )}
        </div>
      </div>

      {/* Role Selection Modal (Register) */}
      {showRoleModal && (
        <div className="fixed inset-0 bg-[#081501]/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-[20px] shadow-xl max-w-md w-full p-6">
            <div className="text-center mb-5">
              <h3 className="text-xl font-bold text-[#1A1F1A]">
                Pilih Peran Anda
              </h3>
              <p className="text-sm text-[#4A5A4A] mt-1">
                Tentukan tujuan Anda bergabung di Jagoan Academy
              </p>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={() => {
                  setRegForm((prev) => ({ ...prev, role: 'participant' }))
                  setShowRoleModal(false)
                }}
                className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                  regForm.role === 'participant'
                    ? 'border-[#587B18] bg-[#F0F7E0]/60'
                    : 'border-[#DDEADD] hover:border-[#587B18]/40 hover:bg-[#F7FAF7]'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18] shrink-0">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[#1A1F1A] text-sm sm:text-base">
                    Participant
                  </div>
                  <div className="text-xs text-[#4A5A4A]">
                    Belajar dari berbagai kursus dan materi berkualitas
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8E9B8E]" />
              </button>

              <button
                type="button"
                onClick={() => {
                  setRegForm((prev) => ({ ...prev, role: 'mentor' }))
                  setShowRoleModal(false)
                }}
                className={`w-full p-4 rounded-xl border text-left transition-all flex items-center gap-3.5 cursor-pointer ${
                  regForm.role === 'mentor'
                    ? 'border-[#587B18] bg-[#F0F7E0]/60'
                    : 'border-[#DDEADD] hover:border-[#587B18]/40 hover:bg-[#F7FAF7]'
                }`}
              >
                <div className="w-11 h-11 rounded-xl bg-[#F0F7E0] border border-[#D6DFBD] flex items-center justify-center text-[#587B18] shrink-0">
                  <Briefcase className="w-5 h-5" />
                </div>
                <div className="flex-1">
                  <div className="font-bold text-[#1A1F1A] text-sm sm:text-base">
                    Mentor
                  </div>
                  <div className="text-xs text-[#4A5A4A]">
                    Buat dan ajarkan kursus untuk membantu orang lain belajar
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#8E9B8E]" />
              </button>
            </div>

            <div className="mt-5 text-center">
              <button
                type="button"
                onClick={() => setShowRoleModal(false)}
                className="text-sm font-medium text-[#4A5A4A] hover:text-[#1A1F1A] hover:underline cursor-pointer"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AuthPage
