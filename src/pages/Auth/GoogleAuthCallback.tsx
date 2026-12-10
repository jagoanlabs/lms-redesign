
import React, { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FaSpinner, FaCheckCircle, FaExclamationCircle } from 'react-icons/fa'
import { toast } from 'react-toastify'
import { Button } from '../../components/ui/button'
import { Card, CardContent } from '../../components/ui/card'
import { 
  processGoogleAuthCallback, 
  saveAuthData, 
  getDashboardRoute,
  clearAuthData
} from '../../utils/authHelper'
import { getMe } from "../../utils/api/auth";
import { googleErrorRedirect, GOOGLE_FAILED_MESSAGE } from './utils/googleAuthOutcome'
import { consumeAuthRedirect, resolvePostAuthTarget, safeRedirect } from '../../utils/checkoutRedirect'

const GoogleAuthCallback = () => {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [status, setStatus] = useState('processing') // processing, success, error
  const [message, setMessage] = useState('Memproses autentikasi Google...')
  
  // Tujuan setelah masuk: dari ?redirect atau yang disimpan sebelum berangkat ke Google
  // (URL balikan Google tidak membawanya). Dibaca sekali saja.
  const [redirectUrl] = useState<string | null>(
    () => safeRedirect(searchParams.get('redirect')) || consumeAuthRedirect(),
  )

  const handleGoogleCallback = React.useCallback(async () => {
    try {
      // Kegagalan yang bisa ditindaklanjuti (belum terdaftar, beda peran, batal)
      // langsung kembali ke halaman Masuk/Daftar dengan pesan di sana
      const followUp = googleErrorRedirect(searchParams)
      if (followUp) {
        navigate(followUp, { replace: true })
        return
      }

      const result = processGoogleAuthCallback(searchParams) as {
        success: boolean
        error?: string
        data?: any
      };

      if (!result.success) {
        // Tetap di halaman ini dengan tombol kembali; tidak dialihkan otomatis agar
        // pesan sempat dibaca
        setStatus('error');
        setMessage(GOOGLE_FAILED_MESSAGE);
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
      
      const mentorStatus = String(
        userData?.status ??
          userData?.data?.status ??
          userData?.user?.status ??
          '',
      ).toLowerCase();

      const isMentor =
        confirmedRole === 'mentor' ||
        confirmedEmail.includes('mentor');

      // Block only rejected mentors (pending mentors are allowed to log in)
      if (isMentor && mentorStatus === 'rejected') {
        setStatus('error');
        setMessage('Akun mentor Anda ditolak oleh admin. Silakan hubungi admin.');
        toast.error('Akun mentor ditolak');
        clearAuthData();

        const params = new URLSearchParams(searchParams);
        params.set('role', 'mentor');
        params.set('mentor_unapproved', 'true');

        setTimeout(() => {
          window.location.href = `/login?${params.toString()}`;
        }, 3000);
        return;
      }

      setStatus('success');
      const next = resolvePostAuthTarget(redirectUrl, confirmedRole, getDashboardRoute(result.data.role));
      if (next.blockedReason) {
        setMessage(`Berhasil masuk. ${next.blockedReason}`);
        toast.info(next.blockedReason);
      } else if (next.to.startsWith('/student/payment/')) {
        setMessage('Berhasil masuk. Melanjutkan ke pembayaran kursus...');
        toast.success('Berhasil masuk. Lanjutkan pembayaran Anda.');
      } else if (isMentor && mentorStatus === 'pending') {
        setMessage('Akun mentor Anda sedang menunggu persetujuan admin. Mengarahkan ke dashboard...');
        toast.info('Akun mentor menunggu persetujuan admin. Anda akan diberi tahu setelah disetujui.');
      } else {
        setMessage('Berhasil masuk. Mengarahkan ke dashboard...');
        toast.success('Berhasil masuk dengan Google');
      }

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
      setTimeout(() => {
        navigate(next.to, { replace: true });
      }, 1500);

    } catch (error) {
      console.error('Google Auth Callback Error:', error);
      setStatus('error');
      setMessage(GOOGLE_FAILED_MESSAGE);

      // CRITICAL: Clear auth data if anything fails to prevent stuck state
      clearAuthData();
    }
  }, [searchParams, navigate, redirectUrl])

  useEffect(() => {
    handleGoogleCallback();
  }, [handleGoogleCallback]);


  const getStatusIcon = () => {
    switch (status) {
      case 'processing':
        return <FaSpinner className="w-10 h-10 text-[#587B18] animate-spin" />
      case 'success':
        return <FaCheckCircle className="w-10 h-10 text-[#587B18]" />
      case 'error':
        return <FaExclamationCircle className="w-10 h-10 text-red-600" />
      default:
        return <FaSpinner className="w-10 h-10 text-[#587B18] animate-spin" />
    }
  }

  const getStatusColor = () => {
    switch (status) {
      case 'processing':
        return 'border-[#DDEADD]'
      case 'success':
        return 'border-[#587B18]/40'
      case 'error':
        return 'border-red-200'
      default:
        return 'border-[#DDEADD]'
    }
  }

  const getStatusTextColor = () => {
    switch (status) {
      case 'processing':
        return 'text-[#4A5A4A]'
      case 'success':
        return 'text-[#1A4602]'
      case 'error':
        return 'text-red-600'
      default:
        return 'text-[#4A5A4A]'
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F7FAF7] px-4">
      <div className="w-full max-w-md space-y-5">
        <Card className={`border ${getStatusColor()}`}>
          <CardContent className="p-8 text-center space-y-5">
            <div className="w-16 h-16 mx-auto rounded-full bg-[#F0F7E0] border border-[#DDEADD] flex items-center justify-center">
              {getStatusIcon()}
            </div>

            <div className="space-y-2">
              <h2 className="text-xl sm:text-2xl font-bold text-[#1A1F1A]">
                Autentikasi Google
              </h2>
              <p className={`text-sm sm:text-base ${getStatusTextColor()}`}>
                {message}
              </p>
            </div>

            {status === 'processing' && (
              <div className="w-full bg-[#F0F7E0] rounded-full h-2 overflow-hidden">
                <div className="bg-[#587B18] h-full rounded-full w-2/3 animate-pulse" />
              </div>
            )}

            {status === 'success' && (
              <div className="inline-flex items-center justify-center gap-2 text-[#1A4602] text-sm font-semibold">
                <FaCheckCircle className="w-4 h-4 text-[#587B18]" />
                <span>Autentikasi berhasil</span>
              </div>
            )}

            {status === 'error' && (
              <Button variant="primary" className="w-full" onClick={() => navigate('/login')}>
                Kembali ke Halaman Login
              </Button>
            )}
          </CardContent>
        </Card>

        <p className="text-center text-xs text-[#4A5A4A]">
          Butuh bantuan?{' '}
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="text-[#587B18] font-semibold hover:underline"
          >
            Kembali ke Login
          </button>
        </p>
      </div>
    </div>
  )
}

export default GoogleAuthCallback
