import React, { useState, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Home, ShoppingBag } from 'lucide-react'
import {
  consumeAuthRedirect,
  describeAuthRedirect,
  rememberAuthRedirect,
  resolvePostAuthTarget,
  safeRedirect,
} from '../../utils/checkoutRedirect'
import { getMe, clearUserData } from '../../utils/api/auth'
import { API_BASE_URL } from '../../utils/api/config/baseApi'
import { persistAuthSession } from './utils/authStorage'
import {
  getPublicSystemComponents,
  resolveSystemAssetUrl,
} from '../../utils/api/systemComponents/systemComponentApi'
import { toast } from 'react-toastify'
import LoginForm from './components/LoginForm'
import RegisterForm from './components/RegisterForm'
import { readGoogleNotice } from './utils/googleAuthOutcome'
import logoAgtech from '../../assets/logo/agtech-black.png'

const AUTH_HERO_IMAGE =
  'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80'
const DEFAULT_LOGIN_TITLE = 'Build. Learn. Grow.'
const DEFAULT_LOGIN_SUBTITLE =
  'Bergabung di ekosistem Digital Agtech Indonesia untuk belajar dari mentor profesional dan mengembangkan potensimu.'

interface AuthPageProps {
  initialMode?: 'login' | 'register'
}

const AuthPage: React.FC<AuthPageProps> = ({ initialMode = 'login' }) => {
  const navigate = useNavigate()
  const location = useLocation()

  const [mode, setMode] = useState<'login' | 'register'>(initialMode)
  const [pageLoading, setPageLoading] = useState(true)
  const [heroImgError, setHeroImgError] = useState(false)
  const [loginHeroUrl, setLoginHeroUrl] = useState<string>('')
  const [loginHeroTitle, setLoginHeroTitle] = useState<string>('')
  const [loginHeroSubtitle, setLoginHeroSubtitle] = useState<string>('')
  const [googleLoading, setGoogleLoading] = useState(false)
  const [loginErrors, setLoginErrors] = useState({ email: '', password: '' })
  const [regRole, setRegRole] = useState<'participant' | 'mentor'>('participant')
  // Pesan hasil login Google (?google_notice=...), dibaca sekali saat halaman dibuka
  const [googleNotice, setGoogleNotice] = useState(() => readGoogleNotice(location.search))

  useEffect(() => {
    setMode(initialMode)
  }, [initialMode])

  useEffect(() => {
    let active = true
    let timeoutId: ReturnType<typeof setTimeout> | null = null

    const finishWith = (url: string, title?: string | null, subtitle?: string | null) => {
      if (!active) return
      if (timeoutId) {
        clearTimeout(timeoutId)
        timeoutId = null
      }
      setLoginHeroUrl(url)
      setLoginHeroTitle(title?.trim() || DEFAULT_LOGIN_TITLE)
      setLoginHeroSubtitle(subtitle?.trim() || DEFAULT_LOGIN_SUBTITLE)
      setHeroImgError(false)
      setPageLoading(false)
    }

    getPublicSystemComponents('login_image')
      .then((list) => {
        if (!active) return
        const item = list.find((i) => i.is_active && i.value)
        const resolvedUrl = item?.value ? resolveSystemAssetUrl(item.value) : ''

        if (!resolvedUrl) {
          finishWith(AUTH_HERO_IMAGE, item?.title, item?.subtitle)
          return
        }

        // shortcut: 5s cap prevents permanent skeleton on stalled image hosts; make configurable if needed
        timeoutId = setTimeout(() => {
          finishWith(AUTH_HERO_IMAGE, item?.title, item?.subtitle)
        }, 5000)

        const img = new Image()
        img.onload = () => finishWith(resolvedUrl, item?.title, item?.subtitle)
        img.onerror = () => finishWith(AUTH_HERO_IMAGE, item?.title, item?.subtitle)
        img.src = resolvedUrl
      })
      .catch(() => {
        finishWith(AUTH_HERO_IMAGE, null, null)
      })

    return () => {
      active = false
      if (timeoutId) clearTimeout(timeoutId)
    }
  }, [])

  useEffect(() => {
    const selectedRole = localStorage.getItem('selectedRole')
    if (selectedRole === 'participant' || selectedRole === 'mentor') {
      setRegRole(selectedRole)
      localStorage.removeItem('selectedRole')
    }
  }, [])

  const switchMode = (nextMode: 'login' | 'register') => {
    setMode(nextMode)
    setGoogleNotice(null)
    // Bawa ?redirect=… agar tujuan (mis. pembayaran kursus) tidak hilang saat berpindah tab
    navigate(`${nextMode === 'login' ? '/login' : '/register'}${location.search}`, { replace: true })
  }

  // Hide global Navbar & Footer on Auth page
  useEffect(() => {
    const navbar = document.querySelector(
      'header, .navbar, #navbar, nav, [role="navigation"]',
    ) as HTMLElement | null
    const footer = document.querySelector('footer, .footer, #footer') as HTMLElement | null

    const hideElement = (el: HTMLElement | null) => {
      if (el) {
        el.dataset.originalDisplay = el.style.display || ''
        el.style.display = 'none'
      }
    }

    const restoreElement = (el: HTMLElement | null) => {
      if (el) {
        el.style.display = el.dataset.originalDisplay || ''
      }
    }

    hideElement(navbar)
    hideElement(footer)

    return () => {
      restoreElement(navbar)
      restoreElement(footer)
    }
  }, [])

  const searchParams = new URLSearchParams(location.search)
  const explicitRedirect = safeRedirect(searchParams.get('redirect'))
  const redirectUrl = explicitRedirect || '/dashboard'
  const redirectNotice = describeAuthRedirect(searchParams.get('redirect'))

  const handleGoogleAuth = async (e: React.MouseEvent<HTMLButtonElement>) => {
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
        googleUrl =
          regRole === 'mentor'
            ? `${API_BASE_URL}/auth/google/register/mentor`
            : `${API_BASE_URL}/auth/google/register/participant`
      }

      const res = await fetch(googleUrl)
      if (!res.ok) throw new Error(`Server error: ${res.status}`)

      const json = await res.json()
      if (json.data?.url) {
        localStorage.setItem('googleAuthUrl', json.data.url)
        rememberAuthRedirect(explicitRedirect)
        window.location.href = json.data.url
      } else {
        throw new Error('Gagal mendapatkan link Google Auth')
      }
    } catch {
      setGoogleLoading(false)
      toast.error('Login dengan Google sedang tidak tersedia. Silakan gunakan email dan kata sandi.')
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

      if (!googleToken) return

      setGoogleLoading(true)
      try {
        let finalRole = 'participant'
        if (googleRole) {
          const validRoles = ['participant', 'mentor', 'admin']
          finalRole = validRoles.includes(googleRole.toLowerCase())
            ? googleRole.toLowerCase()
            : googleEmail?.includes('mentor')
            ? 'mentor'
            : 'participant'
        } else if (
          googleEmail &&
          (googleEmail.includes('mentor') || googleEmail.includes('admin'))
        ) {
          finalRole = 'mentor'
        }

        persistAuthSession({
          id: null,
          name: googleName || '',
          email: googleEmail || '',
          role: finalRole,
          token: googleToken,
        })

        try {
          const me = await getMe()
          const userData = me?.data || me

          if (userData) {
            const mentorStatus = String(
              userData?.status ??
                userData?.data?.status ??
                userData?.user?.status ??
                '',
            ).toLowerCase()
            const userRole = (userData.role || finalRole).toLowerCase()

            if (mode === 'login' && userRole === 'mentor' && mentorStatus === 'rejected') {
              clearUserData()
              localStorage.removeItem('token')
              sessionStorage.removeItem('token')
              setLoginErrors({
                email:
                  'Akun mentor Anda ditolak oleh admin. Silakan hubungi admin untuk informasi lebih lanjut.',
                password: '',
              })
              window.history.replaceState({}, document.title, window.location.pathname)
              return
            }

            persistAuthSession({
              id: userData.id || null,
              name: userData.name || googleName || '',
              email: userData.email || googleEmail || '',
              role: userData.role || finalRole,
              token: googleToken,
            })
            finalRole = userRole
          } else if (mode === 'login' && finalRole === 'mentor') {
            clearUserData()
            localStorage.removeItem('token')
            sessionStorage.removeItem('token')
            setLoginErrors({
              email: 'Gagal memverifikasi status approval mentor. Silakan coba lagi.',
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
              email: 'Gagal memverifikasi status approval mentor. Silakan coba lagi.',
              password: '',
            })
            window.history.replaceState({}, document.title, window.location.pathname)
            return
          }
        }

        window.history.replaceState({}, document.title, window.location.pathname)
        // URL balikan Google tidak membawa ?redirect: pakai tujuan yang disimpan sebelum berangkat
        // (mis. pembayaran kursus). Peserta baru dari Google juga diteruskan ke sana.
        const storedRedirect = consumeAuthRedirect()
        const next =
          mode === 'login' || (storedRedirect && finalRole === 'participant')
            ? resolvePostAuthTarget(storedRedirect || explicitRedirect, finalRole)
            : resolvePostAuthTarget(null, finalRole)
        if (next.blockedReason) toast.info(next.blockedReason)
        else if (next.to.startsWith('/student/payment/')) toast.success('Berhasil masuk. Lanjutkan pembayaran Anda.')
        setTimeout(() => {
          window.location.href = next.to
        }, 100)
      } catch {
        window.history.replaceState({}, document.title, window.location.pathname)
      } finally {
        setGoogleLoading(false)
      }
    }

    handleGoogleCallback()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  if (pageLoading) {
    return (
      <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-white flex flex-col lg:flex-row animate-pulse">
        <div className="hidden lg:flex lg:w-1/2 lg:h-full bg-[#F0F7E0] p-10 xl:p-12 flex-col justify-end gap-3 shrink-0">
          <div className="h-11 w-3/4 rounded-xl bg-[#DDEADD]" />
          <div className="h-4 w-2/3 rounded bg-[#DDEADD]/80" />
          <div className="h-4 w-1/2 rounded bg-[#DDEADD]/60" />
        </div>
        <div className="w-full lg:w-1/2 lg:h-full flex flex-col items-center justify-center py-8 px-4 sm:px-8 lg:px-12">
          <div className="w-full max-w-[440px] space-y-6">
            <div className="flex items-center justify-between border-b border-[#DDEADD] pb-3">
              <div className="flex gap-6">
                <div className="h-5 w-14 rounded bg-[#DDEADD]" />
                <div className="h-5 w-16 rounded bg-[#F0F7E0]" />
              </div>
              <div className="h-8 w-8 rounded-full bg-[#F0F7E0]" />
            </div>
            <div className="space-y-4">
              <div className="h-11 w-full rounded-lg bg-[#F7FAF7] border border-[#DDEADD]" />
              <div className="h-11 w-full rounded-lg bg-[#F7FAF7] border border-[#DDEADD]" />
              <div className="h-11 w-full rounded-lg bg-[#DDEADD]" />
              <div className="h-11 w-full rounded-lg bg-[#F0F7E0]" />
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-white text-[#1A1F1A] flex flex-col lg:flex-row">
      {/* Left Side: Full-Height Fixed Visual Banner */}
      <div className="hidden lg:flex lg:w-1/2 lg:h-full relative overflow-hidden bg-gradient-to-br from-[#1A4602] via-[#587B18] to-[#081501] shrink-0">
        {!heroImgError && loginHeroUrl && (
          <img
            src={loginHeroUrl}
            alt="Belajar bersama di Digital Agtech Indonesia"
            onError={() => {
              if (loginHeroUrl !== AUTH_HERO_IMAGE) {
                setLoginHeroUrl(AUTH_HERO_IMAGE)
              } else {
                setHeroImgError(true)
              }
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#081501]/90 via-[#1A4602]/45 to-[#081501]/20" />

        <div className="relative z-10 mt-auto p-10 xl:p-12 text-white">
          <h2 className="text-4xl xl:text-5xl font-bold tracking-tight leading-tight">
            {(() => {
              const words = loginHeroTitle.trim().split(/\s+/)
              if (words.length === 3) {
                return (
                  <>
                    {words[0]} <span className="text-[#C9D829]">{words[1]}</span>{' '}
                    {words[2]}
                  </>
                )
              }
              return loginHeroTitle
            })()}
          </h2>
          <p className="text-white/85 text-base xl:text-lg max-w-md mt-3 leading-relaxed">
            {loginHeroSubtitle}
          </p>
        </div>
      </div>

      {/* Right Side: Scrollable Unified Auth Form */}
      <div className="w-full lg:w-1/2 lg:h-full lg:overflow-y-auto flex flex-col items-center py-8 px-4 sm:px-8 lg:px-12">
        <div className="w-full max-w-[440px] my-auto">
          <div className="flex items-center justify-between mb-6">
            <Link to="/" aria-label="Digital Agtech Indonesia, kembali ke beranda">
              <img src={logoAgtech} alt="Digital Agtech Indonesia" className="h-12 sm:h-14 w-auto object-contain" />
            </Link>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#587B18] hover:bg-[#F0F7E0] transition-colors"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              Beranda
            </Link>
          </div>

          <div className="flex items-center border-b border-[#DDEADD] mb-7">
            <div className="flex items-center gap-6" role="tablist" aria-label="Masuk atau daftar">
              {(['login', 'register'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  role="tab"
                  aria-selected={mode === tab}
                  onClick={() => switchMode(tab)}
                  className={`pb-3 text-[15px] font-semibold transition-colors border-b-2 -mb-px cursor-pointer ${
                    mode === tab
                      ? 'border-[#587B18] text-[#1A1F1A]'
                      : 'border-transparent text-[#6B786B] hover:text-[#1A1F1A]'
                  }`}
                >
                  {tab === 'login' ? 'Masuk' : 'Daftar'}
                </button>
              ))}
            </div>
          </div>

          {redirectNotice && !googleNotice && (
            <div role="status" className="mb-5 flex gap-2.5 rounded-xl border border-[#D6DFBD] bg-[#F0F7E0] px-3.5 py-3 text-[#1A4602]">
              <ShoppingBag className="w-4 h-4 mt-0.5 shrink-0" aria-hidden="true" />
              <div className="text-sm leading-snug">
                <p className="font-semibold">{redirectNotice.title}</p>
                <p className="mt-0.5 opacity-90">{redirectNotice.text}</p>
              </div>
            </div>
          )}

          {mode === 'login' ? (
            <LoginForm
              redirectUrl={redirectUrl}
              googleLoading={googleLoading}
              onGoogleAuth={handleGoogleAuth}
              onSwitchToRegister={() => switchMode('register')}
              externalErrors={loginErrors}
              setExternalErrors={setLoginErrors}
              notice={googleNotice}
            />
          ) : (
            <RegisterForm
              role={regRole}
              onRoleChange={setRegRole}
              googleLoading={googleLoading}
              onGoogleAuth={handleGoogleAuth}
              onSwitchToLogin={() => switchMode('login')}
              notice={googleNotice}
              initialEmail={googleNotice?.email}
              redirectUrl={explicitRedirect}
            />
          )}
        </div>
      </div>
    </div>
  )
}

export default AuthPage
