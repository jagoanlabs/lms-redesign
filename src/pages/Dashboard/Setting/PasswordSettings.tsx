import React, { useState } from 'react'
import { CheckCircle2, Eye, EyeOff, Lock, ShieldCheck } from 'lucide-react'
import { toast } from 'react-toastify'
import { Button } from '../../../components/ui/button'

interface PasswordSettingsProps {
  oldPassword: string
  setOldPassword: (val: string) => void
  newPassword: string
  setNewPassword: (val: string) => void
  confirmPassword: string
  setConfirmPassword: (val: string) => void
  passwordLoading: boolean
  passwordSuccess: string | null
  passwordError: string | null
  onUpdatePassword: (e: React.FormEvent) => void
}

const getPasswordStrength = (password: string) => {
  if (!password) return { score: 0, label: '', barClass: 'bg-gray-200', textClass: 'text-[#4A5A4A]' }

  let score = 0
  if (password.length >= 6) score++
  if (password.length >= 8) score++
  if (/[a-z]/.test(password)) score++
  if (/[A-Z]/.test(password)) score++
  if (/[0-9]/.test(password)) score++
  if (/[^A-Za-z0-9]/.test(password)) score++

  if (score <= 2) {
    return { score, label: 'Lemah', barClass: 'bg-red-500', textClass: 'text-red-600' }
  }
  if (score <= 4) {
    return { score, label: 'Sedang', barClass: 'bg-amber-500', textClass: 'text-amber-600' }
  }
  return { score, label: 'Kuat', barClass: 'bg-[#587B18]', textClass: 'text-[#1A4602]' }
}

const PasswordSettings: React.FC<PasswordSettingsProps> = ({
  oldPassword,
  setOldPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  passwordLoading,
  passwordSuccess,
  passwordError,
  onUpdatePassword,
}) => {
  const [showOld, setShowOld] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const strength = getPasswordStrength(newPassword)

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error('Password baru minimal 6 karakter')
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error('Konfirmasi password tidak cocok')
      return
    }
    onUpdatePassword(e)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5 max-w-xl">
      {passwordSuccess && (
        <div className="rounded-lg border border-[#DDEADD] bg-[#F0F7E0] px-4 py-3 text-xs font-medium text-[#1A4602] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#587B18] shrink-0" />
          <span>{passwordSuccess}</span>
        </div>
      )}

      {passwordError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700">
          {passwordError}
        </div>
      )}

      {[
        {
          id: 'old-password',
          label: 'Password Saat Ini',
          value: oldPassword,
          onChange: setOldPassword,
          show: showOld,
          toggleShow: () => setShowOld((v) => !v),
          placeholder: 'Masukkan password saat ini',
        },
        {
          id: 'new-password',
          label: 'Password Baru',
          value: newPassword,
          onChange: setNewPassword,
          show: showNew,
          toggleShow: () => setShowNew((v) => !v),
          placeholder: 'Minimal 6 karakter',
        },
        {
          id: 'confirm-password',
          label: 'Konfirmasi Password Baru',
          value: confirmPassword,
          onChange: setConfirmPassword,
          show: showConfirm,
          toggleShow: () => setShowConfirm((v) => !v),
          placeholder: 'Ulangi password baru',
        },
      ].map((field) => (
        <div key={field.id}>
          <label
            htmlFor={field.id}
            className="block text-xs font-medium text-[#1A1F1A] mb-1.5"
          >
            {field.label}
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-[#4A5A4A] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id={field.id}
              type={field.show ? 'text' : 'password'}
              required
              value={field.value}
              onChange={(e) => field.onChange(e.target.value)}
              placeholder={field.placeholder}
              className="w-full h-10 pl-9 pr-10 rounded-lg border border-[#DDEADD] bg-white text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/60 focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18]"
            />
            <button
              type="button"
              onClick={field.toggleShow}
              aria-label={field.show ? 'Sembunyikan password' : 'Tampilkan password'}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[#4A5A4A] hover:text-[#1A1F1A]"
            >
              {field.show ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>

          {field.id === 'new-password' && newPassword && (
            <div className="mt-2 space-y-1">
              <div className="h-1.5 w-full rounded-full bg-[#F7FAF7] border border-[#DDEADD] overflow-hidden">
                <div
                  className={`h-full transition-all duration-300 ${strength.barClass}`}
                  style={{ width: `${Math.min(100, (strength.score / 6) * 100)}%` }}
                />
              </div>
              <p className={`text-[11px] font-medium ${strength.textClass}`}>
                Kekuatan password: {strength.label}
              </p>
            </div>
          )}
        </div>
      ))}

      <div className="rounded-lg bg-[#F7FAF7] border border-[#DDEADD] p-3.5 flex items-start gap-2.5">
        <ShieldCheck className="w-4 h-4 text-[#587B18] shrink-0 mt-0.5" />
        <p className="text-xs text-[#4A5A4A] leading-relaxed">
          Gunakan minimal 8 karakter dengan kombinasi huruf besar, huruf kecil, dan angka untuk keamanan akun yang lebih baik.
        </p>
      </div>

      <div className="pt-1">
        <Button type="submit" disabled={passwordLoading} className="min-w-[150px]">
          {passwordLoading ? 'Menyimpan...' : 'Update Password'}
        </Button>
      </div>
    </form>
  )
}

export default PasswordSettings
