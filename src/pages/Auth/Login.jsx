import React, { useState, useEffect } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  FaEye,
  FaEyeSlash,
  FaGoogle,
  FaCheckCircle,
  FaHome,
} from "react-icons/fa";
import { login as loginApi, getMe, clearUserData } from "../../utils/api/auth";
import { API_BASE_URL } from "../../utils/api/config/baseApi";
import { usePageTransition } from "../../components/AnimatedPageContainer";
import "react-toastify/dist/ReactToastify.css";

const Login = () => {
  // Page transition hook
  const { direction, setPageDirection } = usePageTransition();
  
  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  // Form state
  const [form, setForm] = useState({ email: "", password: "" });
  const [remember, setRemember] = useState(
    () => localStorage.getItem("rememberMeChecked") === "true"
  );
  const [errors, setErrors] = useState({ email: "", password: "" });
  const [touched, setTouched] = useState({ email: false, password: false });

  const navigate = useNavigate();
  const LOCATION = useLocation();
  
  // Get redirect URL from query parameters
  const searchParams = new URLSearchParams(LOCATION.search);
  const redirectUrl = searchParams.get('redirect') || '/dashboard';

  // ---------------------------
  // Enhanced Validation
  // ---------------------------
  const validateField = (name, value) => {
    const newErrors = { ...errors };

    switch (name) {
      case "email": {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!value) {
          newErrors.email = "Alamat email harus diisi"
        } else if (!emailRegex.test(value)) {
          newErrors.email = "Format email tidak valid";
        } else {
          newErrors.email = "";
        }
        break;
      }
      case "password":
        if (!value) {
          newErrors.password = "Kata sandi wajib diisi";
        } else if (value.length < 6) {
          newErrors.password = "Kata sandi minimal 6 karakter";
        } else {
          newErrors.password = "";
        }
        break;
    }

    setErrors(newErrors);
    return !newErrors[name];
  };

  const validate = () => {
    const emailValid = validateField("email", form.email);
    const passwordValid = validateField("password", form.password);
    return emailValid && passwordValid;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((s) => ({ ...s, [name]: value }));

    // Real-time validation if field has been touched
    if (touched[name]) {
      validateField(name, value);
    }
  };

  const handleBlur = (e) => {
    const { name, value } = e.target;
    setTouched((s) => ({ ...s, [name]: true }));
    validateField(name, value);
  };

  // ---------------------------
  // Google OAuth dengan error handling yang lebih baik
  // ---------------------------
  const handleGoogleAuth = async (e) => {
    e.preventDefault();
    setGoogleLoading(true);

    try {
      // Cek apakah ada token yang tersimpan
      const existingToken =
        localStorage.getItem("token") || sessionStorage.getItem("token");

      if (existingToken) {
        navigate(redirectUrl);
        return;
      }

      const res = await fetch(`${API_BASE_URL}/auth/google`);

      if (!res.ok) {
        throw new Error(`Server error: ${res.status}`);
      }

      const json = await res.json();

      if (json.data && json.data.url) {
        localStorage.setItem("googleAuthUrl", json.data.url);
        window.location.href = json.data.url;
      } else {
        throw new Error("Gagal mendapatkan link Google Auth");
      }
    } catch {
      setGoogleLoading(false);
    }
  };

  // Enhanced Google OAuth callback handling (keberadaan token dari query string)
  useEffect(() => {
    const handleGoogleCallback = async () => {
      const urlParams = new URLSearchParams(window.location.search);
      const googleToken = urlParams.get("token");
      const googleRole = urlParams.get("role");
      const googleName = urlParams.get("name");
      const googleEmail = urlParams.get("email");
      const error = urlParams.get("error");
      const registrationSuccess = urlParams.get("registration_success");
      const mentorUnapproved = urlParams.get("mentor_unapproved");

      // Jika ada flag registration_success, tampilkan pesan untuk mentor BARU
      if (registrationSuccess === 'true' && googleRole === 'mentor') {
        setErrors({ 
          email: 'Pendaftaran berhasil! Akun mentor Anda sedang menunggu persetujuan admin. Silakan cek email Anda untuk informasi lebih lanjut.', 
          password: '' 
        });
        // Clean URL dari parameter
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      // Jika ada flag mentor_unapproved, tampilkan pesan untuk mentor yang SUDAH TERDAFTAR tapi belum diapprove
      if (mentorUnapproved === 'true' && googleRole === 'mentor') {
        setErrors({ 
          email: 'Akun mentor Anda belum disetujui oleh admin. Silakan menunggu persetujuan atau hubungi admin untuk informasi lebih lanjut.', 
          password: '' 
        });
        // Clean URL dari parameter
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      if (error) {
        window.history.replaceState({}, document.title, window.location.pathname);
        return;
      }

      if (googleToken) {
        setGoogleLoading(true);

        try {
          let finalRole = "participant";

          if (googleRole) {
            const validRoles = ["participant", "mentor", "admin"];
            if (validRoles.includes(googleRole.toLowerCase())) {
              finalRole = googleRole.toLowerCase();
            } else {
              finalRole =
                googleEmail && googleEmail.includes("mentor")
                  ? "mentor"
                  : "participant";
            }
          } else if (googleEmail) {
            finalRole =
              googleEmail.includes("mentor") || googleEmail.includes("admin")
                ? "mentor"
                : "participant";
          }

          // Clear semua data user lama terlebih dahulu
          clearUserData();
          
          console.log('DEBUG: Login.jsx processing Google Callback');
          console.log('DEBUG: Params:', { googleToken, googleRole, googleEmail });
          console.log('DEBUG: Determined finalRole:', finalRole);
          
          // Clear token lama sebelum menyimpan token baru
          localStorage.removeItem("token");
          sessionStorage.removeItem("token");

          // Simpan data user dari Google di KEDUA storage (sementara)
          localStorage.setItem("name", googleName || "");
          sessionStorage.setItem("name", googleName || "");
          localStorage.setItem("email", googleEmail || "");
          sessionStorage.setItem("email", googleEmail || "");
          localStorage.setItem("role", finalRole);
          sessionStorage.setItem("role", finalRole);

          // Simpan token sementara (kita akan tetap redirect sekarang — ini mengikuti alur sebelumnya)
          localStorage.setItem("token", googleToken);
          sessionStorage.setItem("token", googleToken);

          // Ambil data user terbaru dari API (jika tersedia)
          try {
            const me = await getMe();
            const userData = me?.data || me;
            
            console.log('DEBUG: Login.jsx getMe result:', userData);

            if (userData) {
              // Check approval status for mentors
              // 1. Try to get from userData (getMe response)
              // 2. Try to get from URL params
              // 3. Default to FALSE if missing (Assume unapproved for safety/new registrations)
              
              const urlParams = new URLSearchParams(window.location.search);
              const urlIsApproved = urlParams.get("is_approved");
              
              let isApprovedVal = 
                userData?.is_approved ?? 
                userData?.data?.is_approved ?? 
                userData?.user?.is_approved ?? 
                userData?.data?.user?.is_approved ?? 
                null;
              
              // If not in userData, check URL
              if (isApprovedVal === undefined || isApprovedVal === null) {
                if (urlIsApproved !== null) {
                  isApprovedVal = urlIsApproved;
                }
              }

              // Check if explicitly approved (true, 1, "1", "true")
              const isExplicitlyApproved = 
                isApprovedVal === true || 
                isApprovedVal === 1 || 
                isApprovedVal === "1" || 
                isApprovedVal === "true";

              const userRole = (userData.role || finalRole).toLowerCase();

              // If mentor AND NOT explicitly approved, block login
              if (userRole === 'mentor' && !isExplicitlyApproved) {
                // Clear auth data
                clearUserData();
                localStorage.removeItem("token");
                sessionStorage.removeItem("token");
                
                // Show error
                const errorMsg = 'Akun mentor Anda belum disetujui oleh admin. Silakan cek email anda untuk informasi lebih lanjut.';
                setErrors({ email: errorMsg, password: '' });
                
                // Clean URL
                window.history.replaceState({}, document.title, window.location.pathname);
                return; // Stop execution, stay on login page
              }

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

              const updatedGoogleUserData = {
                id: userData.id || null,
                name: userData.name || googleName || '',
                email: userData.email || googleEmail || '',
                role: userData.role || finalRole,
                token: googleToken
              };
              localStorage.setItem('user', JSON.stringify(updatedGoogleUserData));
            } else {
              // If userData is null but role is mentor, we cannot verify approval. Block login.
              if (finalRole === 'mentor') {
                 clearUserData();
                 localStorage.removeItem("token");
                 sessionStorage.removeItem("token");
                 
                 const errorMsg = 'Gagal memverifikasi status approval mentor. Silakan coba lagi.';
                 setErrors({ email: errorMsg, password: '' });
                 
                 window.history.replaceState({}, document.title, window.location.pathname);
                 return;
              }
            }
          } catch (err) {
            console.error("Error fetching user data:", err);
            
            // SAFETY CHECK: If mentor, we cannot allow login without verifying approval (which failed)
            if (finalRole === 'mentor') {
                 clearUserData();
                 localStorage.removeItem("token");
                 sessionStorage.removeItem("token");
                 
                 const errorMsg = 'Gagal memverifikasi status approval mentor. Silakan coba lagi.';
                 setErrors({ email: errorMsg, password: '' });
                 
                 window.history.replaceState({}, document.title, window.location.pathname);
                 return;
            }

            // fallback: simpan google data minimal (ONLY for non-mentors)
            const fallbackGoogleUserData = {
              id: null,
              name: googleName || '',
              email: googleEmail || '',
              role: finalRole,
              token: googleToken
            };
            localStorage.setItem('user', JSON.stringify(fallbackGoogleUserData));
          }

          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );

          setTimeout(() => {
            window.location.href = redirectUrl;
          }, 100);
        } catch {
          window.history.replaceState(
            {},
            document.title,
            window.location.pathname
          );
        } finally {
          setGoogleLoading(false);
        }
      }
    };

    handleGoogleCallback();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ---------------------------
  // Enhanced Email/password submit
  // ---------------------------
  const handleSubmit = async (e) => {
    e.preventDefault();

    // Mark all fields as touched for validation display
    setTouched({ email: true, password: true });

    if (!validate()) {
      return;
    }

    setLoading(true);

    try {
      const payload = { email: form.email, password: form.password, remember };
      const res = await loginApi(payload);

      // Normalize response
      const token = res.token || res.data?.token;
      const role = (res.role || res.data?.role || res.data?.user?.role || '').toString().toLowerCase();
      const name = res.name || res.data?.name || res.data?.user?.name;
      const email = res.email || res.data?.email || res.data?.user?.email;
      const mentor_id = res.id || res.data?.id || res.data?.user?.id;
      const is_approved = res.is_approved ?? res.data?.is_approved ?? true; // Default to true for backward compatibility

      // Check if user is a mentor and not approved
      if (role === 'mentor' && is_approved === false) {
        throw new Error('Akun mentor Anda belum disetujui oleh admin. Silakan cek email anda untuk informasi lebih lanjut.');
      }

      // =========================
      // Save user data to storage
      // =========================
      if (remember) {
        localStorage.setItem('token', token);
        localStorage.setItem('name', name);
        localStorage.setItem('email', email);
        localStorage.setItem('role', role);
        if (mentor_id) {
          localStorage.setItem('mentor_id', mentor_id);
        }
      } else {
        sessionStorage.setItem('token', token);
        sessionStorage.setItem('name', name);
        sessionStorage.setItem('email', email);
        sessionStorage.setItem('role', role);
        if (mentor_id) {
          sessionStorage.setItem('mentor_id', mentor_id);
        }
      }

      // =========================
      // Persist user data to storage
      // =========================
      if (!token) {
        throw new Error('Token tidak ditemukan dari response login');
      }

      // Clear semua data user lama terlebih dahulu
      clearUserData();
      
      // Clear token lama sebelum menyimpan token baru
      localStorage.removeItem("token");
      sessionStorage.removeItem("token");

      // Simpan token di KEDUA storage untuk konsistensi
      localStorage.setItem("token", token);
      sessionStorage.setItem("token", token);

      // Simpan data user lainnya - PRIORITASKAN ROLE DARI LOGIN RESPONSE
      if (role) {
        localStorage.setItem("role", role);
        sessionStorage.setItem("role", role);
      }
      if (name) {
        localStorage.setItem("name", name);
        sessionStorage.setItem("name", name);
      }
      if (email) {
        localStorage.setItem("email", email);
        sessionStorage.setItem("email", email);
      }
      if (mentor_id) {
        localStorage.setItem("mentor_id", mentor_id);
        sessionStorage.setItem("mentor_id", mentor_id);
      }

      // Simpan data user lengkap ke localStorage dengan role dari login response
      const userData = {
        id: mentor_id || null,
        name: name || '',
        email: email || '',
        role: role || 'participant', // PRIORITAS: role dari login response
        token: token,
        is_approved: is_approved
      };
      localStorage.setItem('user', JSON.stringify(userData));

      // Ambil data user terbaru dari API untuk update data lainnya (TAPI JANGAN TIMPA ROLE)
      try {
        const me = await getMe();
        const userDataFromMe = me?.data || me;
        
        if (userDataFromMe) {
          // Update data user lainnya, TAPI VALIDASI ROLE
          let finalRole = role; // Tetap gunakan role dari login response sebagai default
          
          // Validasi: jika role dari login adalah mentor, pastikan getMe() juga return mentor atau null
          // Jangan biarkan role berubah dari mentor ke admin atau sebaliknya
          if (userDataFromMe.role) {
            const meRole = userDataFromMe.role.toString().toLowerCase();
            // Jika role dari login adalah mentor, pastikan getMe() juga mentor
            if (role === 'mentor' && meRole === 'mentor') {
              finalRole = 'mentor';
            } else if (role === 'mentor' && meRole !== 'mentor') {
              // Jika role login adalah mentor tapi getMe() bukan mentor, tetap gunakan mentor dari login
              console.warn('Warning: Role mismatch. Login response says mentor but getMe() returns:', meRole);
              finalRole = role; // Tetap gunakan role dari login
            } else if (role !== 'mentor') {
              // Untuk role selain mentor, gunakan role dari getMe() jika valid
              const validRoles = ['admin', 'mentor', 'participant'];
              if (validRoles.includes(meRole)) {
                finalRole = meRole;
              }
            }
          }

          // Update name dan email dari getMe() jika tersedia
          if (userDataFromMe.name) {
            localStorage.setItem("name", userDataFromMe.name);
            sessionStorage.setItem("name", userDataFromMe.name);
          }
          if (userDataFromMe.email) {
            localStorage.setItem("email", userDataFromMe.email);
            sessionStorage.setItem("email", userDataFromMe.email);
          }
          
          // Update role HANYA jika validasi berhasil
          if (finalRole && finalRole !== role) {
            localStorage.setItem("role", finalRole);
            sessionStorage.setItem("role", finalRole);
          }

          if (userDataFromMe.id) {
            localStorage.setItem("mentor_id", userDataFromMe.id);
            sessionStorage.setItem("mentor_id", userDataFromMe.id);
          }

          // Update data user lengkap dengan validasi role
          const updatedUserData = {
            id: userDataFromMe.id || mentor_id || null,
            name: userDataFromMe.name || name || '',
            email: userDataFromMe.email || email || '',
            role: finalRole || role || 'participant', // Gunakan finalRole yang sudah divalidasi
            token: token,
            is_approved: is_approved
          };
          localStorage.setItem('user', JSON.stringify(updatedUserData));
        }
      } catch (error) {
        // Fallback to login response data if getMe fails
        console.warn('Failed to fetch user data from getMe(), using login response data:', error);
        // Role sudah tersimpan dari login response, jadi tidak perlu update lagi
      }

      localStorage.setItem("rememberMeChecked", remember ? "true" : "false");

      setSuccess(true)

      setTimeout(() => {
        navigate(redirectUrl);
      }, 1500);
    } catch (err) {

      // Enhanced error handling dengan notifikasi yang lebih profesional
      let errorMessage = ''
      let errorType = 'general'

      if (err?.response?.status === 401) {
        errorType = 'unauthorized'
        errorMessage = 'Email atau kata sandi yang Anda masukkan tidak sesuai. Silakan periksa kembali.'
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
        errorMessage = 'Akun tidak ditemukan. Pastikan email yang Anda masukkan sudah terdaftar.'
      } else if (err?.response?.status === 429) {
        errorType = 'rate_limit'
        errorMessage = 'Terlalu banyak percobaan login. Silakan tunggu beberapa menit sebelum mencoba lagi.'
      } else if (err?.response?.status >= 500) {
        errorType = 'server_error'
        errorMessage = 'Terjadi kesalahan pada server. Silakan coba lagi dalam beberapa saat.'
      } else if (err?.message) {
        // Handle custom error messages
        if (err.message.includes('password') || err.message.includes('kata sandi')) {
          errorType = 'password'
          errorMessage = 'Kata sandi yang Anda masukkan tidak sesuai. Silakan coba lagi.'
        } else if (err.message.includes('email')) {
          errorType = 'email'
          errorMessage = 'Email yang Anda masukkan tidak terdaftar atau tidak valid.'
        } else {
          errorMessage = err.message
        }
      } else {
        errorMessage = 'Terjadi kesalahan yang tidak diketahui. Silakan coba lagi.'
      }

      // Set specific field errors untuk UI
      if (errorType === 'email') {
        setErrors((prev) => ({ ...prev, email: errorMessage, password: '' }))
      } else if (errorType === 'password') {
        setErrors((prev) => ({ ...prev, password: errorMessage, email: '' }))
      } else {
        // Untuk error general, tampilkan di field email
        setErrors({ email: errorMessage, password: '' })
      }

      // Error sudah ditampilkan di field form, tidak perlu toast
    } finally {
      setLoading(false);
    }
  }


  // Enhanced navbar/footer hiding
  useEffect(() => {
    const navbar = document.querySelector(
      'header, .navbar, #navbar, nav, [role="navigation"]'
    );
    const footer = document.querySelector("footer, .footer, #footer");

    const hideElement = (el) => {
      if (el) {
        el._originalDisplay = el.style.display || "";
        el.style.display = "none";
      }
    };

    const restoreElement = (el) => {
      if (el) {
        el.style.display = el._originalDisplay || "";
      }
    };

    hideElement(navbar);
    hideElement(footer);

    return () => {
      restoreElement(navbar);
      restoreElement(footer);
    };
  }, []);

  // ---------------------------
  // Enhanced UI - Split Screen Layout
  // ---------------------------
  return (
        <Motion.div
      initial={{ 
        x: window.innerWidth <= 768 ? 0 : (direction === 'left' ? '100%' : '-100%'), 
        y: window.innerWidth <= 768 ? (direction === 'left' ? '100%' : '-100%') : 0,
        opacity: 1 
      }}
      animate={{ x: 0, y: 0, opacity: 1 }}
      exit={{ 
        x: window.innerWidth <= 768 ? 0 : (direction === 'left' ? '-100%' : '100%'), 
        y: window.innerWidth <= 768 ? (direction === 'left' ? '-100%' : '100%') : 0,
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
        {/* Left Side - Login Form */}
        <div className="w-full lg:w-1/2 bg-white flex items-center justify-center p-6 sm:p-8 md:p-10 lg:p-12 order-2 lg:order-1 min-h-screen lg:min-h-screen overflow-y-auto relative">
          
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
              className="mb-6 sm:mb-8"
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">
                Selamat Datang Kembali!
              </h1>
              <p className="text-sm sm:text-base text-gray-600">
                Masuk ke akun Anda untuk melanjutkan perjalanan belajar
              </p>
            </Motion.div>

            {success ? (
              <Motion.div 
                className="text-center py-8 sm:py-12"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
              >
                {/* Success Icon dengan efek modern */}
                <Motion.div 
                  className="relative mx-auto mb-6 sm:mb-8"
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.2, duration: 0.6, type: "spring", stiffness: 200 }}
                >
                  {/* Outer ring dengan gradient */}
                  <div className="w-20 h-20 sm:w-24 sm:h-24 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto relative overflow-hidden">
                    {/* Inner glow effect */}
                    <div className="absolute inset-0 bg-white/20 rounded-full animate-pulse"></div>
                    <FaCheckCircle className="w-10 h-10 sm:w-12 sm:h-12 text-white relative z-10" />
                  </div>
                  
                  {/* Floating particles effect */}
                  <div className="absolute -inset-2">
                    <div className="w-2 h-2 bg-green-400 rounded-full absolute top-0 right-4 animate-ping"></div>
                    <div className="w-1.5 h-1.5 bg-emerald-300 rounded-full absolute bottom-2 left-3 animate-ping" style={{ animationDelay: '0.5s' }}></div>
                    <div className="w-1 h-1 bg-green-300 rounded-full absolute top-3 left-0 animate-ping" style={{ animationDelay: '1s' }}></div>
                  </div>
                </Motion.div>
                
                {/* Success Message */}
                <Motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4, duration: 0.6 }}
                >
                  <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-3 sm:mb-4">
                    🎉 Login Berhasil!
                  </h2>
                  <p className="text-gray-600 text-sm sm:text-base mb-4 sm:mb-6 leading-relaxed">
                    Selamat datang kembali di <span className="font-semibold text-pink-600">Jagoan Academy</span>
                  </p>
                </Motion.div>
                
                {/* Progress indicator */}
                <Motion.div
                  className="max-w-xs mx-auto"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.6, duration: 0.6 }}
                >
                  <div className="bg-gray-100 rounded-full h-2 mb-3 overflow-hidden">
                    <Motion.div 
                      className="bg-gradient-to-r from-pink-500 to-rose-500 h-full rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: "100%" }}
                      transition={{ delay: 0.8, duration: 1.5, ease: "easeInOut" }}
                    />
                  </div>
                  <p className="text-xs sm:text-sm text-gray-500 flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4 text-pink-500" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                    </svg>
                    Mengalihkan ke dashboard...
                  </p>
                </Motion.div>
              </Motion.div>
            ) : (
              <>


                    {/* Login Form */}
                    <Motion.form 
                      onSubmit={handleSubmit} 
                      className="space-y-3 sm:space-y-4" 
                      noValidate
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                    >
                      {/* Email Field */}
                      <div className="space-y-2"> 
                        <input
                          id="email"
                          name="email"
                          type="email"
                          autoComplete="email"
                          placeholder="Email"
                          value={form.email}
                          onChange={handleChange}
                          onBlur={handleBlur}
                          className={`w-full px-3 sm:px-4 py-3 sm:py-3.5 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:border-transparent text-sm sm:text-base ${
                            errors.email && touched.email
                              ? "border-red-300 focus:ring-red-500"
                              : "border-gray-300 focus:ring-pink-500 hover:border-gray-400"
                          }`}
                          required
                          aria-invalid={!!(errors.email && touched.email)}
                          aria-describedby="email-error"
                        />
                        {errors.email && touched.email && (
                          <p
                            id="email-error"
                            className="text-xs text-red-600 flex items-center gap-1 animate-slideIn"
                          >
                            <span>⚠️</span> {errors.email}
                          </p>
                        )}
                      </div>

                      {/* Password Field */}
                      <div className="space-y-2">
                        <div className="relative">
                          <input
                            id="password"
                            name="password"
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            placeholder="Password"
                            value={form.password}
                            onChange={handleChange}
                            onBlur={handleBlur}
                            className={`w-full px-3 sm:px-4 py-3 sm:py-3.5 rounded-lg border transition-all duration-200 bg-gray-50 focus:outline-none focus:ring-2 focus:border-transparent pr-12 text-sm sm:text-base ${
                              errors.password && touched.password
                                ? "border-red-300 focus:ring-red-500"
                                : "border-gray-300 focus:ring-pink-500 hover:border-gray-400"
                            }`}
                            required
                            aria-invalid={!!(errors.password && touched.password)}
                            aria-describedby="password-error"
                          />
                          <button
                            type="button"
                            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 p-1 transition-colors duration-200"
                            onClick={() => setShowPassword((v) => !v)}
                            aria-label={
                              showPassword
                                ? "Sembunyikan kata sandi"
                                : "Tampilkan kata sandi"
                            }
                            tabIndex={-1}
                          >
                            {showPassword ? (
                              <FaEyeSlash size={18} />
                            ) : (
                              <FaEye size={18} />
                            )}
                          </button>
                        </div>
                        {errors.password && touched.password && (
                          <p
                            id="password-error"
                            className="text-xs text-red-600 flex items-center gap-1 animate-slideIn"
                          >
                            <span>⚠️</span> {errors.password}
                          </p>
                        )}
                      </div>

                      {/* Remember / Forgot */}
                      <div className="flex items-center justify-between pt-2">
                        <label className="flex items-center text-sm text-gray-600 select-none cursor-pointer">
                          <input
                            type="checkbox"
                            className="form-checkbox accent-pink-600 mr-2 w-4 h-4 rounded border-gray-300 focus:ring-pink-500"
                            checked={remember}
                            onChange={(e) => setRemember(e.target.checked)}
                          />
                          Ingat saya di perangkat ini
                        </label>
                        <Link
                          to="/forget-password"
                          className="text-pink-600 text-sm font-medium hover:text-pink-700 hover:underline transition-colors duration-200"
                        >
                          Lupa kata sandi?
                        </Link>
                      </div>

                      {/* Submit Button */}
                      <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-pink-500 to-rose-600 hover:from-pink-600 hover:to-rose-700 disabled:from-gray-300 disabled:to-gray-400 text-white font-semibold py-3 sm:py-3.5 rounded-lg shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 transition-all duration-200 disabled:transform-none disabled:cursor-not-allowed text-sm sm:text-base"
                      >
                        {loading ? (
                          <span className="inline-flex items-center justify-center gap-2">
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
                          "Masuk"
                        )}
                      </button>
                    </Motion.form>

                    {/* Google Login */}
                <Motion.button
                  onClick={handleGoogleAuth}
                  disabled={googleLoading}
                  className="w-full flex items-center justify-center gap-2 sm:gap-3 bg-white border-2 border-gray-200 hover:border-gray-300 hover:bg-gray-50 text-gray-800 font-medium py-3 sm:py-3.5 rounded-lg shadow-sm hover:shadow-md transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed mt-4 text-sm sm:text-base"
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
                  {googleLoading ? "Mengautentikasi..." : "Login dengan Google"}
                </Motion.button>

                {/* Mobile Register Link - Only visible on mobile */}
                <div className="lg:hidden mt-6 text-center">
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
                    <span>Belum punya akun?</span>
                    <Link
                      to="/register"
                      className="text-pink-600 hover:text-pink-700 font-semibold hover:underline transition-colors duration-200"
                      onClick={() => setPageDirection('right')}
                    >
                      Daftar di sini
                    </Link>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Right Side - Welcome */}
        <div className="hidden lg:flex w-full lg:w-1/2 bg-gradient-to-br from-pink-500 to-rose-600 relative overflow-hidden order-1 lg:order-2 min-h-screen items-center justify-center">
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
                className="text-lg sm:text-xl lg:text-4xl font-bold mb-2 sm:mb-3"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4 }}
              >
                Halo, Teman!
              </Motion.h2>
              <Motion.p 
                className="text-xs sm:text-sm lg:text-lg mb-3 sm:mb-4 lg:mb-8 opacity-90 leading-relaxed px-2"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Belum punya akun? Daftar sekarang dan mulai perjalanan belajar Anda
              </Motion.p>
              <Motion.div
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <Link
                  to="/register"
                  className="px-3 sm:px-6 lg:px-8 py-2 sm:py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-pink-600 transition-all duration-300 transform hover:scale-105 block text-xs sm:text-base"
                  onClick={() => setPageDirection('right')}
                >
                  DAFTAR
                </Link>
              </Motion.div>
            </Motion.div>


          </div>
        </div>

      {/* Enhanced Animations */}
      <style>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(20px) scale(0.95);
          }
          to {
            opacity: 1;
            transform: translateY(0) scale(1);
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

        @keyframes successGlow {
          0%, 100% {
            box-shadow: 0 0 20px rgba(34, 197, 94, 0.3);
          }
          50% {
            box-shadow: 0 0 30px rgba(34, 197, 94, 0.5);
          }
        }

        @keyframes progressFill {
          from {
            width: 0%;
          }
          to {
            width: 100%;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }

        .animate-slideIn {
          animation: slideIn 0.3s ease-out;
        }

        .animate-successGlow {
          animation: successGlow 2s ease-in-out infinite;
        }

        .animate-progressFill {
          animation: progressFill 1.5s ease-in-out;
        }

        /* Enhanced focus styles */
        .form-checkbox:focus {
          box-shadow: 0 0 0 3px rgba(236, 72, 153, 0.1);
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
  );
};

export default Login;
