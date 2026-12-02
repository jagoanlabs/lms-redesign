
import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FaGoogle, FaSpinner, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { 
  processGoogleAuthCallback, 
  saveAuthData, 
  getDashboardRoute,
  clearAuthData
} from '../../utils/authHelper'
import { getMe } from "../../utils/api/auth";

const GoogleAuthCallback = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('processing') // processing, success, error
  const [message, setMessage] = useState('Memproses autentikasi Google...')
  
  // Get redirect URL from query parameters
  const redirectUrl = searchParams.get('redirect')

  const handleGoogleCallback = React.useCallback(async () => {
    try {
      const result = processGoogleAuthCallback(searchParams) as {
        success: boolean
        error?: string
        data?: any
      };

      if (!result.success) {
        setStatus('error');
        setMessage(result.error || 'Autentikasi gagal');
        toast.error(result.error || 'Autentikasi gagal');

        setTimeout(() => {
          navigate('/login');
        }, 3000);
        return;
      }

      // 1. Clear any existing auth data to start fresh
      clearAuthData();

      // 3. Save token TEMPORARILY to allow getMe() to work
      // We will clear this if it turns out to be a mentor
      const saved = saveAuthData(result.data, true);

      if (!saved) {
        setStatus('error');
        setMessage('Gagal menyimpan data autentikasi');
        toast.error('Gagal menyimpan data autentikasi');
        setTimeout(() => navigate('/login'), 3000);
        return;
      }

      const me = await getMe();
      const userData = me?.data || me;

      // CRITICAL: Extract role from multiple possible locations in response
      const confirmedRole = (
        userData?.role || 
        userData?.data?.role || 
        result.data.role || 
        ''
      ).toLowerCase();
      
      const confirmedEmail = (
        userData?.email || 
        userData?.data?.email || 
        result.data.email || 
        ''
      ).toLowerCase();
      
      // Extract is_approved from multiple possible locations
      let isApprovedVal = 
        userData?.is_approved ?? 
        userData?.data?.is_approved ?? 
        userData?.user?.is_approved ??
        userData?.data?.user?.is_approved ??
        null;

      // Fallback: Check URL parameters if not found in user data
      if (isApprovedVal === null || isApprovedVal === undefined) {
        const urlIsApproved = searchParams.get('is_approved');
        if (urlIsApproved !== null && urlIsApproved !== undefined) {
          isApprovedVal = urlIsApproved;
        }
      }
      
      // STRICT CHECK: Only these values are considered "approved"
      const isExplicitlyApproved = 
        isApprovedVal === true || 
        isApprovedVal === 1 || 
        isApprovedVal === '1' || 
        isApprovedVal === 'true';
      
      // Check if this is a mentor (by role OR email)
      const isMentor = 
        confirmedRole === 'mentor' || 
        confirmedEmail.includes('mentor');
      
      // BLOCK ALL MENTORS who are not explicitly approved
      if (isMentor && !isExplicitlyApproved) {
        // Determine if new registration or existing login
        const isNewRegistration = isApprovedVal === null || isApprovedVal === undefined;
        
        if (isNewRegistration) {
          // NEW REGISTRATION
          setStatus('success');
          setMessage('Pendaftaran berhasil! Akun mentor Anda sedang menunggu persetujuan admin.');
          toast.success('Pendaftaran mentor berhasil!');
        } else {
          // EXISTING MENTOR - NOT APPROVED
          setStatus('error');
          setMessage('Akun mentor Anda belum disetujui oleh admin. Silakan menunggu persetujuan.');
          toast.warning('Akun belum disetujui');
        }
        
        // Clear all auth data
        clearAuthData();
        
        const params = new URLSearchParams(searchParams);
        if (!params.get('role')) params.set('role', 'mentor');
        
        if (isNewRegistration) {
          params.set('registration_success', 'true');
        } else {
          params.set('mentor_unapproved', 'true');
        }
        
        setTimeout(() => {
          window.location.href = `/login?${params.toString()}`;
        }, 3000);
        return;
      }

      setStatus('success');
      setMessage('Login berhasil! Mengarahkan ke dashboard...');
      toast.success('Login dengan Google berhasil!');

      if (userData) {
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


      }
      // Use redirect URL if available, otherwise use dashboard route based on role
      const finalRedirectUrl = redirectUrl || getDashboardRoute(result.data.role);

      setTimeout(() => {
        navigate(finalRedirectUrl);
      }, 1500);

    } catch (error) {
      console.error('Google Auth Callback Error:', error);
      setStatus('error');
      setMessage('Terjadi kesalahan. Silakan coba lagi.');
      toast.error('Terjadi kesalahan saat memproses autentikasi');
      
      // CRITICAL: Clear auth data if anything fails to prevent stuck state
      clearAuthData();

      setTimeout(() => {
        navigate('/login');
      }, 3000);
    }
  }, [searchParams, navigate, redirectUrl])

  useEffect(() => {
    handleGoogleCallback();
  }, [handleGoogleCallback]);


  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <FaSpinner className="w-12 h-12 text-blue-500 animate-spin" />
      case 'success':
        return <FaCheckCircle className="w-12 h-12 text-green-500" />
      case 'error':
        return <FaExclamationCircle className="w-12 h-12 text-red-500" />
      default:
        return <FaGoogle className="w-12 h-12 text-gray-500" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'bg-blue-50 border-blue-200'
      case 'success':
        return 'bg-green-50 border-green-200'
      case 'error':
        return 'bg-red-50 border-red-200'
      default:
        return 'bg-gray-50 border-gray-200'
    }
  }

  const getStatusTextColor = () => {
    switch (status) {
      case 'processing':
        return 'text-gray-600'
      case 'success':
        return 'text-green-600'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Background decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float animation-delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-300 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-float animation-delay-4000"></div>
      </div>

      {/* Main content */}
      <div className="relative z-10 w-full max-w-md px-4 sm:px-6">
        <div className={`bg-white rounded-2xl shadow-xl p-6 sm:p-8 border-2 transition-all duration-500 ${getStatusColor()}`}>
          {/* Google logo and icon */}
          <div className="flex justify-center mb-6">
            <div className="relative">
              <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-lg opacity-30"></div>
              <div className="relative bg-white rounded-full p-4 shadow-lg">
                {getStatusIcon()}
              </div>
            </div>
          </div>

          {/* Title */}
          <h2 className="text-xl sm:text-2xl font-bold text-center text-gray-900 mb-2">
            Autentikasi Google
          </h2>

          {/* Message */}
          <p className={`text-center text-sm sm:text-base mb-6 transition-all duration-300 ${getStatusTextColor()}`}>
            {message}
          </p>

          {/* Progress bar for processing state */}
          {status === 'processing' && (
            <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
              <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-full rounded-full animate-progress"></div>
            </div>
          )}

          {/* Additional info for success state */}
          {status === 'success' && (
            <div className="flex items-center justify-center space-x-2 text-green-600">
              <FaCheckCircle className="w-5 h-5" />
              <span className="text-sm font-medium">Autentikasi berhasil</span>
            </div>
          )}

          {/* Link back to login for error state */}
          {status === 'error' && (
            <div className="text-center mt-4">
              <button
                onClick={() => navigate('/login')}
                className="text-blue-600 hover:text-blue-700 text-sm font-medium hover:underline transition-colors"
              >
                Kembali ke halaman login
              </button>
            </div>
          )}
        </div>

        {/* Footer info */}
        <div className="text-center mt-6">
          <p className="text-gray-500 text-xs sm:text-sm">
            Mengalami masalah? {' '}
            <a 
              href="/help-center" 
              className="text-blue-600 hover:text-blue-700 hover:underline transition-colors"
            >
              Hubungi bantuan
            </a>
          </p>
        </div>
      </div>

      {/* Inline styles for animations */}
      <style>{`
        @keyframes float {
          0%, 100% {
            transform: translate(0px, 0px) scale(1);
          }
          33% {
            transform: translate(15px, -25px) scale(1.05);
          }
          66% {
            transform: translate(-10px, 10px) scale(0.95);
          }
        }

        @keyframes progress {
          0% {
            width: 0%;
          }
          100% {
            width: 100%;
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

        .animate-progress {
          animation: progress 2s ease-in-out infinite;
        }

        /* Mobile optimizations */
        @media (max-width: 640px) {
          .animate-float {
            animation-duration: 10s;
          }
        }
      `}</style>
    </div>
  )
}

export default GoogleAuthCallback
