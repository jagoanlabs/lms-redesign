import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion as Motion } from 'framer-motion'
import {
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaGraduationCap,
  FaUserTie,
  FaCheckCircle,
  FaCheck,
  FaHome, // <-- 1. Ikon Home diimpor di sini
} from 'react-icons/fa'


import { register as registerApi, getMe, clearUserData } from '../../utils/api/auth'
import { API_BASE_URL } from '../../utils/api/config/baseApi'
import { usePageTransition } from '../../components/AnimatedPageContainer'


const Register = () => {
  // Page transition hook
  const { direction, setPageDirection } = usePageTransition()
  
  // State untuk mengontrol tampilan password
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [showRoleModal, setShowRoleModal] = useState(false)

  // Enhanced form state with validation
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
    role: 'participant',
  })

  // Enhanced validation states
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [passwordStrength, setPasswordStrength] = useState(0)

  const navigate = useNavigate()

  // State untuk status registrasi berhasil
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)

  // Password strength checker
  const checkPasswordStrength = (password) => {
    let strength = 0
    if (password.length >= 8) strength += 1
    if (/[a-z]/.test(password)) strength += 1
    if (/[A-Z]/.test(password)) strength += 1
    if (/[0-9]/.test(password)) strength += 1
    if (/[^A-Za-z0-9]/.test(password)) strength += 1
    return strength
  }

  // Enhanced field validation
  const validateField = (name, value) => {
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

        // Update password strength secara real-time
        setPasswordStrength(checkPasswordStrength(value))

        // Revalidate confirm password if it exists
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
    }

    setErrors(newErrors)
    return !newErrors[name]
  }

  // Enhanced form change handler dengan real-time validation
  const handleChange = (e) => {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))

    // Clear error saat user mulai mengetik
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }

    // Real-time validation untuk password strength
    if (name === 'password') {
      setPasswordStrength(checkPasswordStrength(value))
    }

    // Real-time validation untuk confirm password
    if (name === 'confirm' && form.password) {
      if (value !== form.password) {
        setErrors(prev => ({ ...prev, confirm: 'Konfirmasi password tidak sama' }))
      } else {
        setErrors(prev => ({ ...prev, confirm: '' }))
      }
    }

    // Real-time validation if field has been touched
    if (touched[name]) {
      validateField(name, value)
    }
  }

  // Enhanced blur handler
  const handleBlur = (e) => {
    const { name, value } = e.target
    setTouched((prev) => ({ ...prev, [name]: true }))
    validateField(name, value)
  }

  // Effect untuk mengambil role yang dipilih
  useEffect(() => {
    const selectedRole = localStorage.getItem('selectedRole')
    if (selectedRole) {
      setForm((prev) => ({ ...prev, role: selectedRole }))
      localStorage.removeItem('selectedRole')
    }
  }, [])

  // Enhanced Google OAuth handler
  const handleGoogleAuth = async (e) => {
    e.preventDefault();
    setGoogleLoading(true);

    try {
      const existingToken =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (existingToken) {
        setTimeout(() => {
          navigate("/dashboard");
        }, 1000);
        return;
      }

      // Ambil role dari form state
      const role = form.role || "participant";
      let googleUrl = `${API_BASE_URL}/auth/google`;
      if (role === "mentor") {
        googleUrl = `${API_BASE_URL}/auth/google/register/mentor`;
      } else if (role === "participant") {
        googleUrl = `${API_BASE_URL}/auth/google/register/participant`;
      }

      const res = await fetch(googleUrl);

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const json = await res.json();

      if (json.data && json.data.url) {
        localStorage.setItem("googleAuthUrl", json.data.url);
        window.location.href = json.data.url;
      } else {

        throw new Error('Gagal mendapatkan link Google Auth')
      }
    } catch {
      // Handle Google auth error silently
    } finally {
      setGoogleLoading(false)
    }
  }

  // Enhanced Google OAuth callback
  useEffect(() => {
    const handleGoogleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search)
      const googleToken = urlParams.get('token')
      const googleRole = urlParams.get('role')
      const googleName = urlParams.get('name')
      const googleEmail = urlParams.get('email')
      const error = urlParams.get('error')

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

          // Clear semua data user lama terlebih dahulu
          clearUserData();
          
          // Clear token lama sebelum menyimpan token baru
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");

          // Simpan data user dari Google di KEDUA storage
          localStorage.setItem('token', googleToken)
          sessionStorage.setItem('token', googleToken)
          localStorage.setItem('role', finalRole)
          sessionStorage.setItem('role', finalRole)
          if (googleName) {
            localStorage.setItem('name', googleName)
            sessionStorage.setItem('name', googleName)
          }
          if (googleEmail) {
            localStorage.setItem('email', googleEmail)
            sessionStorage.setItem('email', googleEmail)
          }

          // Simpan data user lengkap dari Google Auth
          const googleUserData = {
            id: null, // Will be updated after API call
            name: googleName || '',
            email: googleEmail || '',
            role: finalRole,
            token: googleToken
          };
          localStorage.setItem('user', JSON.stringify(googleUserData));
          
          // Data user tersimpan

          // Selalu ambil data user terbaru dari API untuk memastikan data akurat
          try {
            const me = await getMe();
            const userData = me?.data || me;
            
            if (userData) {
              // Update data user dengan data terbaru dari API
              if (userData.name) {
                localStorage.setItem("name", userData.name);
                sessionStorage.setItem("name", userData.name);
              }
              if (userData.email) {
                localStorage.setItem("email", userData.email);
                sessionStorage.setItem("email", userData.email);
              }
              if (userData.role) {
                localStorage.setItem("role", userData.role);
                sessionStorage.setItem("role", userData.role);
              }
              if (userData.id) {
                localStorage.setItem("mentor_id", userData.id);
                sessionStorage.setItem("mentor_id", userData.id);
              }

              // Update data user lengkap dengan data terbaru dari API
              const updatedGoogleUserData = {
                id: userData.id || null,
                name: userData.name || googleName || '',
                email: userData.email || googleEmail || '',
                role: userData.role || finalRole,
                token: googleToken
              };
              localStorage.setItem('user', JSON.stringify(updatedGoogleUserData));
              
              // Data user terupdate dari API
            }
          } catch {
            // Fallback to Google data if getMe fails
            
            // Update data user lengkap dengan data Google sebagai fallback
            const fallbackGoogleUserData = {
              id: null,
              name: googleName || '',
              email: googleEmail || '',
              role: finalRole,
              token: googleToken
            };
            localStorage.setItem('user', JSON.stringify(fallbackGoogleUserData));
            
            // Menggunakan data Google sebagai fallback
          }

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          )

          setTimeout(() => {
            window.location.href = '/dashboard'
          }, 100)
        } catch {
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname,
          )
        } finally {
          setGoogleLoading(false)
        }
      }
    };

    handleGoogleCallback();
  }, [])

  // Enhanced form validation
  const validateForm = () => {
    const fields = ['name', 'email', 'password', 'confirm']
    let isValid = true

    fields.forEach((field) => {
      setTouched((prev) => ({ ...prev, [field]: true }))
      if (!validateField(field, form[field])) {
        isValid = false
      }
    })

    return isValid
  }

  // Enhanced submit handler
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      return
    }

    setLoading(true)

    try {
      const requestData = {
        name: form.name.trim(),
        email: form.email.toLowerCase().trim(),
        password: form.password,
        password_confirmation: form.confirm,
        role: form.role,
      }

      const res = await registerApi(requestData)

      const token = res.token || (res.data && res.data.token)
      const role = res.role || (res.data && res.data.role) || form.role

      if (token) {
        // Clear semua data user lama terlebih dahulu
        clearUserData();
        
        // Clear token lama sebelum menyimpan token baru
        localStorage.removeItem("token");
        sessionStorage.removeItem("token");

        // Simpan token di KEDUA storage untuk konsistensi
        localStorage.setItem('token', token)
        sessionStorage.setItem('token', token)
        localStorage.setItem('role', role)
        sessionStorage.setItem('role', role)
        localStorage.setItem('name', form.name)
        sessionStorage.setItem('name', form.name)
        localStorage.setItem('email', form.email)
        sessionStorage.setItem('email', form.email)
      }

      setSuccess(true)
      setTimeout(() => {
        navigate('/login')
      }, 2000)
    } catch (err) {

      // Enhanced error handling dengan validasi field
      if (err?.response?.status === 422) {
        if (err?.response?.data?.errors) {
          const fieldErrors = err.response.data.errors
          // Set field-specific errors
          Object.keys(fieldErrors).forEach(field => {
            if (field === 'name') {
              setErrors(prev => ({ ...prev, name: fieldErrors.name[0] }))
            } else if (field === 'email') {
              setErrors(prev => ({ ...prev, email: fieldErrors.email[0] }))
            } else if (field === 'password') {
              setErrors(prev => ({ ...prev, password: fieldErrors.password[0] }))
            } else if (field === 'password_confirmation') {
              setErrors(prev => ({ ...prev, confirm: fieldErrors.password_confirmation[0] }))
            } else if (field === 'role') {
              setErrors(prev => ({ ...prev, role: fieldErrors.role[0] }))
            }
          })
        } else {
          setErrors(prev => ({ ...prev, email: 'Data yang dimasukkan tidak valid. Silakan periksa kembali.' }))
        }
      } else if (err?.response?.status === 409) {
        // Set error di field email untuk menampilkan di bawah field
        setErrors(prev => ({ ...prev, email: 'Email sudah terdaftar. Silakan gunakan email lain atau login jika sudah punya akun.' }))
      } else if (err?.response?.status >= 500) {
        setErrors(prev => ({ ...prev, email: 'Terjadi kesalahan pada server. Silakan coba lagi dalam beberapa saat.' }))
      } else if (err?.message) {
        // Handle custom error messages
        if (err.message.includes('email') || err.message.includes('Email')) {
          setErrors(prev => ({ ...prev, email: err.message }))
        } else if (err.message.includes('password') || err.message.includes('kata sandi')) {
          setErrors(prev => ({ ...prev, password: err.message }))
        } else if (err.message.includes('name') || err.message.includes('nama')) {
          setErrors(prev => ({ ...prev, name: err.message }))
        } else {
          setErrors(prev => ({ ...prev, email: err.message }))
        }
      } else {
        setErrors(prev => ({ ...prev, email: 'Terjadi kesalahan yang tidak diketahui. Silakan coba lagi.' }))
      }

      // Error sudah ditampilkan di field form, tidak perlu toast
    } finally {
      setLoading(false)
    }
  }


  // Role display helper
  const getRoleDisplay = () => {
    return form.role === 'participant' ? 'Participant' : 'Mentor'
  }

  // Password strength component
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
          return 'bg-yellow-400'
        case 4:
          return 'bg-green-400'
        case 5:
          return 'bg-green-500'
        default:
          return 'bg-gray-200'
      }
    }

    return (
      <div className="mt-2">
        <div className="flex items-center gap-2 mb-1">
          <div className="flex-1 bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${getStrengthColor()}`}
              style={{ width: `${(strength / 5) * 100}%` }}
            />
          </div>
          <span className="text-xs text-gray-600 font-medium">
            {getStrengthText()}
          </span>
        </div>
      </div>
    )
  }

  // Enhanced navbar/footer hiding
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

  return (
       <Motion.div
      initial={{ 
        x: window.innerWidth <= 768 ? 0 : (direction === 'right' ? '-100%' : '100%'), 
        y: window.innerWidth <= 768 ? (direction === 'right' ? '-100%' : '100%') : 0,
        opacity: 1 
      }}
      animate={{ x: 0, y: 0, opacity: 1 }}
      exit={{ 
        x: window.innerWidth <= 768 ? 0 : (direction === 'right' ? '100%' : '-100%'), 
        y: window.innerWidth <= 768 ? (direction === 'right' ? '100%' : '-100%') : 0,
        opacity: 1 
      }}
      transition={{
        type: "tween",
        ease: "easeInOut",
        duration: 0.7
      }}
      className="min-h-screen"
    >


      {/* Split Screen Container */}
      <div className="min-h-screen flex flex-col lg:flex-row">
         {/* Left Side - Welcome */}
         <div className="hidden lg:flex w-full lg:w-1/2 bg-gradient-to-br from-pink-500 to-rose-600 relative overflow-hidden order-1 lg:order-1 min-h-screen items-center justify-center">
           {/* Background Pattern */}
           <div className="absolute inset-0 opacity-10">
             <div className="absolute top-10 left-10 w-20 h-20 bg-white rounded-lg transform rotate-45"></div>
             <div className="absolute top-32 right-20 w-16 h-16 bg-white rounded-full"></div>
             <div className="absolute bottom-20 left-20 w-24 h-24 bg-white transform rotate-12"></div>
             <div className="absolute bottom-32 right-32 w-12 h-12 bg-white rounded-lg"></div>
           </div>

           {/* Accent Shape */}
           <div className="absolute top-0 right-0 w-32 h-32 bg-pink-400 rounded-bl-full opacity-80"></div>

           {/* Content */}
                    <Motion.div 
              className="relative z-10 flex flex-col items-center justify-center text-center text-white px-4 sm:px-8 lg:px-12"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, duration: 0.8 }}
            >
              <Motion.h2 
                className="text-base sm:text-lg lg:text-4xl font-bold mb-1 sm:mb-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Mulai Perjalanan Belajar!
              </Motion.h2>
              <Motion.p 
                className="text-xs sm:text-sm lg:text-lg mb-2 sm:mb-3 lg:mb-8 opacity-90 leading-relaxed px-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Bergabung dengan ribuan pelajar lainnya dan raih kesuksesan bersama kami
              </Motion.p>
              <Motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/login"
                  className="px-2 sm:px-6 lg:px-8 py-1.5 sm:py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-pink-600 transition-all duration-300 transform hover:scale-105 block text-xs sm:text-base"
                  onClick={() => setPageDirection('left')}
                >
                  MASUK
                </Link>
              </Motion.div>
            </Motion.div>
         </div>

         {/* Right Side - Registration Form */}
         <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-6 sm:p-8 md:p-10 lg:p-12 order-2 lg:order-2 min-h-screen lg:min-h-screen overflow-y-auto relative">
          
          {/* 2. Tombol Home ditambahkan di sini */}
          <Link
            to="/"
            className="absolute top-8 left-8 text-gray-400 hover:text-pink-600 transition-colors duration-300"
            aria-label="Kembali ke Beranda"
          >
            <FaHome size={24} />
          </Link>
          
           <div className="w-full max-w-md mx-auto py-4 sm:py-0">
                                   {/* Logo */}
             <Motion.div 
               className="flex items-center gap-3 mb-6 sm:mb-8"
               initial={{ opacity: 0, y: -20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.1 }}
             >
               
             </Motion.div>


             {/* Header */}
             <Motion.div 
               className="mb-4 sm:mb-6 lg:mb-8"
               initial={{ opacity: 0, y: -20 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.15 }}
             >
               <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-1 sm:mb-2">
                 Bergabung dengan Jagoan Academy
               </h1>
             </Motion.div>
            {success ? (
               <div className="text-center py-8">
                 <div className="w-16 h-16 bg-green-500/90 rounded-full flex items-center justify-center mx-auto mb-4 animate-bounce">
                   <FaCheckCircle className="w-8 h-8 text-white" />
                 </div>
                 <h2 className="text-xl font-semibold text-gray-900 mb-1">
                   Selamat! Akun Berhasil Dibuat
                 </h2>
                 <p className="text-gray-600 text-sm">
                   Akun Anda telah berhasil dibuat dan siap digunakan.
                 </p>
                 <p className="text-sm text-gray-500">
                   Mengalihkan ke halaman login dalam beberapa detik...
                 </p>
               </div>
            ) : (
               <>

                     {/* Enhanced Role Display */}
               <div className="mb-3 sm:mb-4 lg:mb-6 p-2 sm:p-3 lg:p-4 bg-gradient-to-r from-pink-50 to-rose-50 rounded-xl border border-pink-200">
                 <div className="flex items-center justify-center gap-2 sm:gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      form.role === 'participant'
                        ? 'bg-blue-100'
                        : 'bg-pink-100'
                    }`}
                  >
                    {form.role === 'participant' ? (
                      <FaGraduationCap className="w-4 h-4 text-blue-600" />
                    ) : (
                      <FaUserTie className="w-4 h-4 text-pink-600" />
                    )}
                   </div>
                           <span className="text-xs sm:text-sm font-medium text-gray-700">
                     Jenis Akun:{' '}
                     <span className={`${form.role === 'participant' ? 'text-blue-600' : 'text-pink-600'} font-semibold`}>
                       {getRoleDisplay()}
                     </span>
                   </span>
                   <button
                     type="button"
                     onClick={() => setShowRoleModal(true)}
                     className="text-xs text-gray-500 hover:text-gray-700 hover:underline"
                   >
                     Ubah
                   </button>
                 </div>
               </div>

               {/* Enhanced Form - Responsive grid layout */}
                     <Motion.form 
                       onSubmit={handleSubmit} 
                       className="space-y-3 sm:space-y-4 lg:space-y-5"
                       initial={{ opacity: 0, y: 20 }}
                       animate={{ opacity: 1, y: 0 }}
                       transition={{ delay: 0.2 }}
                     >
                       {/* Full width fields for mobile, 2 columns for larger screens */}
                       <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                         {/* Name Field */}
                         <div className="space-y-2">
                               <label
                           htmlFor="name"
                           className="block text-xs sm:text-sm font-medium text-gray-700"
                         >
                           Nama Lengkap
                         </label>
                           <input
                             id="name"
                             type="text"
                             name="name"
                             placeholder="Masukkan nama lengkap"
                             value={form.name}
                             onChange={handleChange}
                             onBlur={handleBlur}
                                     className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 lg:py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 bg-white text-sm placeholder:text-sm ${
                               errors.name && touched.name
                                 ? 'border-red-300 focus:ring-red-500'
                                 : 'border-gray-300 focus:ring-pink-500 hover:border-gray-400'
                             }`}
                             required
                           />
                           {errors.name && touched.name && (
                             <p className="text-xs text-red-600 flex items-center gap-1 animate-slideIn">
                               <span>⚠️</span> {errors.name}
                             </p>
                           )}
                         </div>

                         {/* Email Field */}
                         <div className="space-y-2">
                               <label
                           htmlFor="email"
                           className="block text-xs sm:text-sm font-medium text-gray-700"
                         >
                           Alamat Email
                         </label>
                           <input
                             id="email"
                             type="email"
                             name="email"
                             placeholder="contoh@email.com"
                             value={form.email}
                             onChange={handleChange}
                             onBlur={handleBlur}
                                     className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 lg:py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent transition-all duration-200 bg-white text-sm placeholder:text-sm ${
                               errors.email && touched.email
                                 ? 'border-red-300 focus:ring-red-500'
                                 : 'border-gray-300 focus:ring-red-500 hover:border-gray-400'
                             }`}
                             required
                           />
                           {errors.email && touched.email && (
                             <p className="text-xs text-red-600 flex items-center gap-1 animate-slideIn">
                               <span>⚠️</span> {errors.email}
                             </p>
                           )}
                         </div>
                       </div>

                           <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4 lg:gap-5">
                         {/* Password Field with Strength Indicator */}
                         <div className="space-y-2">
                               <label
                           htmlFor="password"
                           className="block text-xs sm:text-sm font-medium text-gray-700"
                         >
                           Kata Sandi
                         </label>
                           <div className="relative">
                             <input
                               id="password"
                               type={showPassword ? 'text' : 'password'}
                               name="password"
                               placeholder="Minimal 8 karakter"
                               value={form.password}
                               onChange={handleChange}
                               onBlur={handleBlur}
                                       className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 lg:py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent pr-12 transition-all duration-200 bg-white text-sm placeholder:text-sm ${
                                 errors.password && touched.password
                                   ? 'border-red-300 focus:ring-red-500'
                                   : 'border-gray-300 focus:ring-pink-500 hover:border-gray-400'
                               }`}
                               minLength={8}
                               required
                             />
                             <button
                               type="button"
                               className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1"
                               onClick={() => setShowPassword((v) => !v)}
                               tabIndex={-1}
                             >
                               {showPassword ? (
                                 <FaEyeSlash size={18} />
                               ) : (
                                 <FaEye size={18} />
                               )}
                             </button>
                           </div>
                           {form.password && (
                             <PasswordStrengthIndicator
                               strength={passwordStrength}
                             />
                           )}
                           {errors.password && touched.password && (
                             <p className="text-xs text-red-600 flex items-center gap-1 animate-slideIn">
                               <span>⚠️</span> {errors.password}
                             </p>
                           )}
                         </div>

                         {/* Confirm Password Field */}
                         <div className="space-y-2">
                               <label
                           htmlFor="confirm"
                           className="block text-xs sm:text-sm font-medium text-gray-700"
                         >
                           Konfirmasi Kata Sandi
                         </label>
                           <div className="relative">
                             <input
                               id="confirm"
                               type={showConfirm ? 'text' : 'password'}
                               name="confirm"
                               placeholder="Ulangi kata sandi"
                               value={form.confirm}
                               onChange={handleChange}
                               onBlur={handleBlur}
                                       className={`w-full px-3 sm:px-4 py-2.5 sm:py-3 lg:py-3.5 border rounded-xl focus:outline-none focus:ring-2 focus:border-transparent pr-12 transition-all duration-200 bg-white text-sm placeholder:text-sm ${
                                 errors.confirm && touched.confirm
                                   ? 'border-red-300 focus:ring-red-500'
                                   : form.confirm && form.password === form.confirm
                                     ? 'border-green-300 focus:ring-green-500'
                                     : 'border-gray-300 focus:ring-pink-500 hover:border-gray-400'
                               }`}
                               minLength={8}
                               required
                             />
                             <button
                               type="button"
                               className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200 p-1"
                               onClick={() => setShowConfirm((v) => !v)}
                               tabIndex={-1}
                             >
                               {showConfirm ? (
                                 <FaEyeSlash size={18} />
                               ) : (
                                 <FaEye size={18} />
                               )}
                             </button>
                             {form.confirm &&
                               form.password === form.confirm &&
                               !errors.confirm && (
                                 <div className="absolute right-12 top-1/2 -translate-y-1/2 text-green-500">
                                   <FaCheck size={16} />
                                 </div>
                               )}
                           </div>
                           {errors.confirm && touched.confirm && (
                             <p className="text-xs text-red-600 flex items-center gap-1 animate-slideIn">
                               <span>⚠️</span> {errors.confirm}
                             </p>
                           )}
                         </div>
                       </div>

                       {/* Enhanced Register Button */}
                       <button
                         type="submit"
                         disabled={loading || Object.keys(errors).length > 0}
                         className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-2.5 sm:py-3 lg:py-3.5 rounded-xl shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:transform-none disabled:cursor-not-allowed text-sm sm:text-base"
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
                             Memproses...
                           </span>
                         ) : (
                           'Buat Akun Sekarang'
                         )}
                       </button>
                     </Motion.form>

                     {/* Divider */}
                           <div className="relative my-3 sm:my-4 lg:my-6">
                 <div className="absolute inset-0 flex items-center">
                   <div className="w-full border-t border-gray-300"></div>
                 </div>
                 <div className="relative flex justify-center text-xs sm:text-sm">
                   <span className="px-3 bg-white text-gray-500">atau</span>
                 </div>
               </div>

               {/* Enhanced Google Register Button */}
                           <Motion.button
                     onClick={handleGoogleAuth}
                     disabled={googleLoading}
                     className="w-full flex items-center justify-center gap-2 sm:gap-3 bg-white border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-700 font-medium py-2.5 sm:py-3 lg:py-3.5 rounded-xl shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed text-sm sm:text-base"
                     whileHover={{ scale: 1.02 }}
                     whileTap={{ scale: 0.98 }}
                   >
                     {googleLoading ? (
                       <svg
                         className="animate-spin h-5 w-5 text-gray-500"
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
                     ) : (
                       <svg className="w-5 h-5" viewBox="0 0 24 24">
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
                     {googleLoading
                       ? 'Mengautentikasi...'
                       : 'Daftar dengan Google'}
                   </Motion.button>

               {/* Mobile Login Link - Only visible on mobile */}
               <div className="lg:hidden mt-6 text-center">
                 <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                   <span>Sudah punya akun?</span>
                   <Link
                     to="/login"
                     className="text-pink-600 hover:text-pink-700 font-semibold hover:underline transition-colors duration-200"
                     onClick={() => setPageDirection('left')}
                   >
                     Masuk di sini
                   </Link>
                 </div>
               </div>

               </>
            )}
           </div>
         </div>
       </div>

      {/* Modal Pilih Role (reuse dari Login, tapi menetapkan role di form) */}
      {showRoleModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white rounded-2xl shadow-2xl p-6 sm:p-8 w-full max-w-md mx-auto relative animate-slideUp modal-content">
            {/* Close button */}
            <button
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 p-2 rounded-full hover:bg-gray-100 transition-colors duration-200"
              onClick={() => setShowRoleModal(false)}
              aria-label="Tutup"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="text-center mb-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-2">Pilih Jenis Akun</h2>
              <p className="text-gray-600 text-sm">Pilih peran yang paling sesuai dengan tujuan belajar Anda</p>
            </div>

            <div className="space-y-3">
              {/* Participant Option */}
              <button
                onClick={() => {
                  setForm((prev) => ({ ...prev, role: 'participant' }))
                  setShowRoleModal(false)
                }}
                className="w-full p-4 sm:p-5 border-2 border-gray-200 rounded-xl hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 text-left group hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FaGraduationCap className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors text-base sm:text-lg mb-1">Participant</h3>
                    <p className="text-sm text-gray-600">Belajar dari berbagai kursus dan materi berkualitas</p>
                  </div>
                  <div className="text-gray-300 group-hover:text-blue-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>

              {/* Mentor Option */}
              <button
                onClick={() => {
                  setForm((prev) => ({ ...prev, role: 'mentor' }))
                  setShowRoleModal(false)
                }}
                className="w-full p-4 sm:p-5 border-2 border-gray-200 rounded-xl hover:border-pink-300 hover:bg-pink-50 transition-all duration-200 text-left group hover:shadow-md"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-pink-500 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FaUserTie className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-bold text-gray-900 group-hover:text-pink-600 transition-colors text-base sm:text-lg mb-1">Mentor</h3>
                    <p className="text-sm text-gray-600">Buat dan ajarkan kursus untuk membantu orang lain belajar</p>
                  </div>
                  <div className="text-gray-300 group-hover:text-pink-500 transition-colors">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </div>
                </div>
              </button>
            </div>

            <div className="mt-6 text-center">
              <button
                onClick={() => setShowRoleModal(false)}
                className="text-gray-500 hover:text-gray-700 text-sm font-medium hover:underline transition-colors duration-200"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}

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
            transform: translateX(-10px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        @keyframes slideInRight {
          from {
            opacity: 0;
            transform: translateX(100%);
          }
          to {
            opacity: 1;
            transform: translateX(0);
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

        .animate-slideInRight {
          animation: slideInRight 0.4s ease-out forwards;
        }

        .bg-grid-pattern {
          background-image:
            linear-gradient(rgba(0, 0, 0, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0, 0, 0, 0.05) 1px, transparent 1px);
          background-size: 20px 20px;
        }


        /* Mobile responsive adjustments */
        @media (max-width: 768px) {
          .min-h-screen {
            min-height: 100vh;
          }
          
          .w-full.lg\\:w-1\\/2 {
            width: 100%;
          }
        }

        /* Small screen adjustments */
        @media (max-width: 480px) {
          .px-4 {
            padding-left: 1rem;
            padding-right: 1rem;
          }
          
          .py-3 {
            padding-top: 0.75rem;
            padding-bottom: 0.75rem;
          }
        }

        /* Prevent blink and ensure smooth transitions */
        .min-h-screen {
          will-change: transform;
          backface-visibility: hidden;
          transform-style: preserve-3d;
        }

        /* Smooth page transitions */
        * {
          transition-property: transform, opacity;
          transition-timing-function: ease-in-out;
        }

        /* Prevent flash during page load */
        body {
          overflow-x: hidden;
        }

        @keyframes slideDown {
          from {
            opacity: 0;
            transform: translateY(-100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Mobile slide animations */
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes slideDownMobile {
          from {
            opacity: 0;
            transform: translateY(-100%);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Mobile responsive animations */
        @media (max-width: 768px) {
          .mobile-slide-up {
            animation: slideUp 0.7s ease-in-out;
          }
          
          .mobile-slide-down {
            animation: slideDownMobile 0.7s ease-in-out;
          }
          
          /* Ensure form is fully visible on mobile */
          .min-h-screen {
            min-height: 100vh;
            max-height: 100vh;
          }
          
          /* Better spacing for mobile forms */
          .overflow-y-auto {
            -webkit-overflow-scrolling: touch;
          }
          
          /* Mobile full screen optimization */
          @media (max-width: 1024px) {
            .min-h-screen {
              min-height: 100vh;
              height: 100vh;
            }
          }
        }
      `}</style>
    </Motion.div>
  )
}

export default Register