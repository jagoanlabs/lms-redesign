import React, { useEffect, useRef, useState } from 'react'
import { AlertTriangle, Camera, Mail, Shield } from 'lucide-react'
import DashboardLayout from '../../../components/DashboardLayout'
import { Badge } from '../../../components/ui/badge'
import { Button } from '../../../components/ui/button'
import { Card, CardContent } from '../../../components/ui/card'
import { resolveProfileImage } from '../../../utils/profileImageHelper'
import { useProfile } from './hooks/useProfile'
import ProfileForm, { type ProfileFormData } from './components/ProfileForm'

interface ProfileData {
  id?: number | string
  name?: string
  email?: string
  profile?: string
  role?: string
}

interface UseProfileReturn {
  profile: ProfileData | null
  loading: boolean
  error: string | null
  editMode: boolean
  form: ProfileFormData
  updateLoading: boolean
  updateError: string | null
  updateSuccess: string | null
  showCancelConfirm: boolean
  userRole: string
  handleChange: (nextForm: ProfileFormData) => void
  isFormChanged: () => boolean
  handleSubmit: (e: React.FormEvent) => void
  handleCancelEdit: () => void
  confirmCancelEdit: () => void
  handlePhotoChange: (file: File) => void
  setEditMode: (val: boolean) => void
  setShowCancelConfirm: (val: boolean) => void
}

const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrator',
  mentor: 'Mentor',
  participant: 'Peserta',
}

const Profile: React.FC = () => {
  const {
    profile,
    loading,
    error,
    editMode,
    form,
    updateLoading,
    updateError,
    updateSuccess,
    showCancelConfirm,
    userRole,
    handleChange,
    isFormChanged,
    handleSubmit,
    handleCancelEdit,
    confirmCancelEdit,
    handlePhotoChange,
    setEditMode,
    setShowCancelConfirm,
  } = useProfile() as UseProfileReturn

  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [imageFailed, setImageFailed] = useState(false)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const handlePreviewUpdate = (event: Event) => {
      const url = (event as CustomEvent)?.detail?.previewUrl
      setPreviewUrl(typeof url === 'string' && url.startsWith('blob:') ? url : null)
      setImageFailed(false)
    }

    window.addEventListener('profilePreviewUpdated', handlePreviewUpdate)
    return () => window.removeEventListener('profilePreviewUpdated', handlePreviewUpdate)
  }, [])

  useEffect(() => {
    if (!editMode && previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
  }, [editMode, previewUrl])

  useEffect(() => {
    setImageFailed(false)
  }, [profile?.profile])

  const resolvedAvatar = previewUrl || resolveProfileImage(profile)
  const initials = (profile?.name || 'U')
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
    .slice(0, 2)

  return (
    <DashboardLayout title="Profile">
      <div className="max-w-6xl mx-auto space-y-6">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-[#1A1F1A]">
            Profil Pengguna
          </h2>
          <p className="text-sm text-[#4A5A4A] mt-1">
            Kelola informasi identitas, kontak, dan foto profil akun Anda.
          </p>
        </div>

        {loading ? (
          <Card className="border-[#DDEADD] bg-white shadow-sm">
            <CardContent className="py-16 text-center">
              <div className="w-10 h-10 border-4 border-[#DDEADD] border-t-[#587B18] rounded-full animate-spin mx-auto mb-3" />
              <p className="text-sm text-[#4A5A4A]">Memuat data profil...</p>
            </CardContent>
          </Card>
        ) : error && !profile ? (
          <Card className="border-red-200 bg-red-50/50 shadow-sm">
            <CardContent className="py-10 text-center space-y-3">
              <AlertTriangle className="w-8 h-8 text-red-600 mx-auto" />
              <p className="text-sm font-medium text-red-800">{error}</p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => window.location.reload()}
              >
                Muat Ulang
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Kolom Kiri: Ringkasan Profil & Foto */}
            <Card className="lg:col-span-4 border-[#DDEADD] bg-white shadow-sm">
              <CardContent className="p-6 flex flex-col items-center text-center">
                <div className="relative mb-4">
                  <div className="w-28 h-28 rounded-full border-2 border-[#DDEADD] bg-[#F0F7E0] overflow-hidden flex items-center justify-center">
                    {resolvedAvatar && !imageFailed ? (
                      <img
                        src={resolvedAvatar}
                        alt={profile?.name || 'Profile'}
                        onError={() => setImageFailed(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-2xl font-bold text-[#1A4602]">
                        {initials || 'U'}
                      </span>
                    )}
                  </div>

                  {editMode && (
                    <>
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/jpeg,image/jpg,image/png"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0]
                          if (file) handlePhotoChange(file)
                        }}
                      />
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        title="Ganti foto profil"
                        className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-[#587B18] hover:bg-[#1A4602] text-white border-2 border-white shadow-sm flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <Camera className="w-4 h-4" />
                      </button>
                    </>
                  )}
                </div>

                <h3 className="text-lg font-bold text-[#1A1F1A]">
                  {profile?.name || 'Pengguna'}
                </h3>

                <Badge variant="chip" className="mt-2 gap-1">
                  <Shield className="w-3 h-3 text-[#587B18]" />
                  <span>{ROLE_LABELS[userRole] || 'Pengguna'}</span>
                </Badge>

                <div className="mt-4 pt-4 border-t border-[#DDEADD] w-full flex items-center justify-center gap-2 text-xs text-[#4A5A4A]">
                  <Mail className="w-3.5 h-3.5 text-[#587B18] shrink-0" />
                  <span className="truncate">{profile?.email || 'user@example.com'}</span>
                </div>
              </CardContent>
            </Card>

            {/* Kolom Kanan: Form Detail Profil */}
            <Card className="lg:col-span-8 border-[#DDEADD] bg-white shadow-sm">
              <CardContent className="p-6">
                <ProfileForm
                  form={form}
                  editMode={editMode}
                  userRole={userRole}
                  onChange={handleChange}
                  onSubmit={handleSubmit}
                  onCancel={handleCancelEdit}
                  onEdit={() => setEditMode(true)}
                  updateLoading={updateLoading}
                  updateError={updateError}
                  updateSuccess={updateSuccess}
                  isFormChanged={isFormChanged}
                />
              </CardContent>
            </Card>
          </div>
        )}
      </div>

      {/* Modal Konfirmasi Batal Edit */}
      {showCancelConfirm && (
        <div className="fixed inset-0 z-50 bg-black/40 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white border border-[#DDEADD] rounded-xl shadow-xl max-w-sm w-full p-5 space-y-4">
            <div>
              <h3 className="text-base font-semibold text-[#1A1F1A]">
                Batalkan Perubahan?
              </h3>
              <p className="text-xs text-[#4A5A4A] mt-1 leading-relaxed">
                Perubahan yang belum disimpan akan hilang. Anda yakin ingin membatalkan?
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setShowCancelConfirm(false)}
              >
                Lanjut Edit
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                onClick={confirmCancelEdit}
              >
                Ya, Batalkan
              </Button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  )
}

export default Profile
