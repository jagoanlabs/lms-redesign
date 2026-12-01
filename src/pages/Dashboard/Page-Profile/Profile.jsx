import React, { useState, useEffect } from 'react'
import SidebarResponsive from '../../../components/Sidebar'
import DashboardHeader from '../../../components/DashboardHeader'
import { useSidebar } from '../../../hooks/useSidebar'
import { useProfile } from './hooks/useProfile'
import { BASE_URL } from '../../../utils/api/config/baseApi'
import { resolveProfileImage } from '../../../utils/profileImageHelper'
import ProfileImageTest from '../../../components/ProfileImageTest'
import UrlTest from '../../../components/UrlTest'
import {
  ProfileHeader,
  ProfileForm,
  ProfileLoading,
  ProfileError,
  ProfileCancelModal,
  ErrorModal,
  NotificationModal,
} from './components'

const Profile = () => {
  const { isCollapsed } = useSidebar()
  const {
    // State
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

    // Handlers
    handleChange,
    isFormChanged,
    handleSubmit,
    handleCancelEdit,
    confirmCancelEdit,
    handlePhotoChange,
    setEditMode,
    setShowCancelConfirm,
  } = useProfile()

  // State untuk error modal
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  
  // State untuk memaksa re-render foto profile
  const [profileImageKey, setProfileImageKey] = useState(0)
  
  // State untuk mengontrol tampilan gambar
  const [showFallbackAvatar, setShowFallbackAvatar] = useState(true)
  const [previewUrl, setPreviewUrl] = useState(null) // State untuk preview gambar

  // Handle error dengan modal
  useEffect(() => {
    if (error) {
      setErrorMessage(error)
      setShowErrorModal(true)
    }
  }, [error])

  // Listen for preview updates
  useEffect(() => {
    const handlePreviewUpdate = (event) => {
      const { previewUrl } = event.detail
      
      // Only set preview URL if it's a valid blob URL
      if (previewUrl && previewUrl.startsWith('blob:')) {
        setPreviewUrl(previewUrl)
        
        // Force re-render setelah set preview URL
        setTimeout(() => {
          setProfileImageKey(prev => prev + 1)
        }, 50)
      } else {
        setPreviewUrl(null)
      }
    }

    window.addEventListener('profilePreviewUpdated', handlePreviewUpdate)
    
    return () => {
      window.removeEventListener('profilePreviewUpdated', handlePreviewUpdate)
    }
  }, [])

  // Clear preview URL when edit mode changes
  useEffect(() => {
    if (!editMode && previewUrl) {
      URL.revokeObjectURL(previewUrl)
      setPreviewUrl(null)
    }
  }, [editMode, previewUrl])

  // Cleanup preview URL on unmount
  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  // Update profile image key ketika profile berubah
  useEffect(() => {
    // Reset states untuk image loading
    setShowFallbackAvatar(false)
    setProfileImageKey(prev => prev + 1)
    
    // Force re-render setelah delay kecil
    setTimeout(() => {
      setProfileImageKey(prev => prev + 1)
    }, 100)
  }, [profile?.profile])

  const handleErrorModalOk = () => {
    setShowErrorModal(false)
    setErrorMessage('')
  }

  // Loading state
  if (loading) {
    return <ProfileLoading />
  }

  // Error state - tidak perlu return ProfileError karena sudah ditangani dengan modal

  // No profile data
  if (!profile) return null

  // Hitung persentase kelengkapan profil berdasarkan field mandatory
  const computeProfileCompleteness = () => {
    let required = []

    if (userRole === 'participant') {
      required = [
        'name',
        'email',
        'phone_number',
        'date_of_birth',
        'address',
        'occupation',
        'organization',
        'source_information',
      ]
    } else if (userRole === 'mentor') {
      required = [
        'name',
        'email',
        'phone_number',
        'date_of_birth',
        'address',
        'affiliate',
      ]
    } else if (userRole === 'admin') {
      required = [
        'email',
        'phone_number',
        'date_of_birth',
        'address',
      ]
    } else {
      // Default fallback
      required = ['email', 'phone_number', 'date_of_birth', 'address']
    }

    const total = required.length
    const filled = required.reduce((acc, key) => {
      const value = profile?.[key]
      const isFilled = value !== undefined && value !== null && String(value).trim() !== ''
      return acc + (isFilled ? 1 : 0)
    }, 0)

    const percent = Math.round((filled / Math.max(total, 1)) * 100)
    return { percent, filled, total }
  }

  const { percent: completenessPercent } = computeProfileCompleteness()

  return (
    <div className="flex min-h-screen" style={{ backgroundColor: '#f4f6f8' }}>
      <SidebarResponsive />
      <div className={`flex-1 flex flex-col transition-all duration-300 ${isCollapsed ? 'md:ml-16' : 'md:ml-64'}`}>
        <DashboardHeader />
        <div className="flex-1 p-4 sm:p-6 lg:p-8">
            <div className="w-full max-w-7xl mx-auto">
              {/* Page Header */}
              <div className="mb-6">
                <h1 className="text-xl font-semibold text-gray-900">
                  Profil Pengguna
                </h1>
                <p className="text-sm text-gray-600">
                  Kelola informasi profil dan data pribadi Anda
                </p>
              </div>

              {/* Progress Kelengkapan Profil */}
              <div className="mb-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">Kelengkapan Profil</span>
                  <span className="text-sm font-medium text-gray-900">{completenessPercent}%</span>
                </div>
                <div className="w-full h-3 rounded-full bg-gray-200 overflow-hidden">
                  <div
                    className="h-3 rounded-full transition-all duration-500"
                    style={{ width: `${completenessPercent}%`, background: 'linear-gradient(90deg, #ec4899 0%, #f472b6 100%)' }}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={completenessPercent}
                    role="progressbar"
                    aria-label="Kelengkapan Profil"
                  />
                </div>
              </div>

              {/* Debug Test Component - Uncomment untuk debug */}
              {/* <div className="mb-4 space-y-4">
                <ProfileImageTest profile={profile} />
                <UrlTest url={resolveProfileImage(profile)} />
              </div> */}

              {/* Content Area */}
              <div className="flex flex-col lg:flex-row gap-6">
                {/* Left Sidebar - Profile Info Cards */}
                <div className="w-full lg:w-auto lg:max-w-md space-y-6 flex flex-col">
                  {/* Profile Photo Card */}
                  <div className="bg-white rounded-lg p-6 w-full">
                    <div className="flex flex-col items-center text-center">
                        {/* Profile Photo */}
                        <div className="relative mb-4">
                        <div 
                          key={`profile-container-${profileImageKey}`}
                          className="w-20 h-20 rounded-full flex items-center justify-center"
                          style={{
                            overflow: 'hidden',
                            position: 'relative'
                          }}
                        >
                            {(() => {
                              // Prioritize preview URL if available (saat edit)
                              if (previewUrl && previewUrl.startsWith('blob:')) {
                                return (
                                  <img
                                    key={`profile-preview-${profileImageKey}`}
                                    src={previewUrl}
                                    alt="Profile Preview"
                                    className="w-full h-full rounded-full object-cover"
                                    onLoad={() => {
                                      // Preview image loaded successfully
                                    }}
                                    onError={() => {
                                      // Preview image failed to load
                                    }}
                                  />
                                )
                              }
                              
                              // Gunakan utility function untuk konsistensi
                              const imageUrl = resolveProfileImage(profile)
                              
                              // Always try to render image if URL exists, regardless of state
                              if (imageUrl && imageUrl.length > 0) {
                                return (
                                  <>
                                    <img
                                      key={`profile-${profileImageKey}`}
                                      src={imageUrl}
                                      alt="Profile"
                                      className="w-full h-full rounded-full object-cover"
                                      onLoad={() => {
                                        setShowFallbackAvatar(false)
                                      }}
                                      onError={() => {
                                        setShowFallbackAvatar(true)
                                      }}
                                    />
                                    {/* Fallback avatar - only show if image fails to load */}
                                    {showFallbackAvatar && (
                                      <div 
                                        className="w-full h-full rounded-full flex items-center justify-center text-white text-2xl font-semibold absolute inset-0"
                                        style={{ 
                                          background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)',
                                          zIndex: 1
                                        }}
                                      >
                                        {profile?.name?.charAt(0).toUpperCase() || 'U'}
                                      </div>
                                    )}
                                  </>
                                )
                              }
                              
                              // Fallback avatar - no image URL
                              return (
                                <div 
                                  className="w-full h-full rounded-full flex items-center justify-center text-white text-2xl font-semibold"
                                  style={{ 
                                    background: 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)'
                                  }}
                                >
                                  {profile?.name?.charAt(0).toUpperCase() || 'U'}
                                </div>
                              )
                            })()}
                          </div>
                        
                          {editMode && (
                            <>
                              <input
                                id="profile-photo-input"
                                className="hidden"
                                type="file"
                                accept="image/jpeg,image/jpg,image/png"
                                onChange={(e) => {
                                  const file = e.target.files?.[0];
                                  if (file) {
                                    handlePhotoChange(file);
                                  }
                                }}
                              />
                              <button
                                type="button"
                                onClick={() => document.getElementById('profile-photo-input').click()}
                                className="absolute -bottom-1 -right-1 bg-pink-600 hover:bg-pink-700 rounded-full p-2 transition-colors duration-200 cursor-pointer"
                                style={{ zIndex: 20 }}
                              >
                                <svg className="w-4 h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                                  <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                                </svg>
                              </button>
                            </>
                          )}
                      </div>

                      {/* Profile Info */}
                      <h1 className="text-xl font-bold text-gray-900 mb-1">{profile?.name || 'Pengguna'}</h1>
                        <p className="text-pink-600 text-sm font-medium mb-1">
                          {userRole === 'admin' ? 'Administrator' : 
                           userRole === 'mentor' ? 'Mentor' : 
                           userRole === 'participant' ? 'Peserta' : 'Pengguna'}
                        </p>
                      <p className="text-gray-900 text-sm">{profile?.email || 'user@example.com'}</p>
                    </div>
                  </div>

                    {/* Personal Information Card */}
                    <div className="bg-white rounded-lg p-6 w-full">
                    <h3 className="text-base font-semibold text-gray-900 mb-4">
                      Informasi Pribadi
                    </h3>
                      <div className="space-y-3">
                        <div className="break-words">
                          <span className="text-sm text-gray-900">Nama Lengkap: </span>
                          <span className="text-sm text-gray-900">{profile?.name || '-'}</span>
                        </div>
                        <div className="break-words">
                          <span className="text-sm text-gray-900">Email: </span>
                          <span className="text-sm text-gray-900">{profile?.email || '-'}</span>
                        </div>
                        <div className="break-words">
                          <span className="text-sm text-gray-900">Telepon: </span>
                          <span className="text-sm text-gray-900">{profile?.phone_number || '-'}</span>
                        </div>
                        <div className="break-words">
                          <span className="text-sm text-gray-900">Tanggal Lahir: </span>
                          <span className="text-sm text-gray-900">{profile?.date_of_birth || '-'}</span>
                        </div>
                        <div className="break-words">
                          <span className="text-sm text-gray-900">Alamat: </span>
                          <span className="text-sm text-gray-900">{profile?.address || '-'}</span>
                        </div>
                      </div>
                  </div>

                    {/* Professional Information Card */}
                    {(userRole === 'mentor' || userRole === 'participant') && (
                      <div className="bg-white rounded-lg p-6 w-full">
                      <h3 className="text-base font-semibold text-gray-900 mb-4">
                        Informasi Profesional
                      </h3>
                        <div className="space-y-3">
                          {userRole === 'participant' && (
                            <>
                              <div className="break-words">
                                <span className="text-sm text-gray-900">Pekerjaan: </span>
                                <span className="text-sm text-gray-900">{profile?.occupation || '-'}</span>
                              </div>
                              <div className="break-words">
                                <span className="text-sm text-gray-900">Organisasi: </span>
                                <span className="text-sm text-gray-900">{profile?.organization || '-'}</span>
                              </div>
                              <div className="break-words">
                                <span className="text-sm text-gray-900">Sumber Informasi: </span>
                                <span className="text-sm text-gray-900">{profile?.source_information || '-'}</span>
                              </div>
                            </>
                          )}
                          {userRole === 'mentor' && (
                            <>
                              <div className="break-words">
                                <span className="text-sm text-gray-900">Afiliasi: </span>
                                <span className="text-sm text-gray-900">{profile?.affiliate || '-'}</span>
                              </div>
                              <div className="break-words">
                                <span className="text-sm text-gray-900">Peran Pekerjaan: </span>
                                <span className="text-sm text-gray-900">{profile?.job_role || '-'}</span>
                              </div>
                              <div className="break-words">
                                <span className="text-sm text-gray-900">Pengalaman: </span>
                                <span className="text-sm text-gray-900">{profile?.experience ? `${profile.experience} tahun` : '-'}</span>
                              </div>
                            </>
                          )}
                        </div>
                    </div>
                  )}

                    {/* Social Media Card */}
                    <div className="bg-white rounded-lg p-6 w-full">
                    <h3 className="text-base font-semibold text-gray-900 mb-4">
                      Media Sosial
                    </h3>
                      <div className="space-y-3">
                        <div className="break-words">
                          <span className="text-sm text-gray-900">LinkedIn: </span>
                          <span className="text-sm text-gray-900">{profile?.linkedin || '-'}</span>
                        </div>
                        <div className="break-words">
                          <span className="text-sm text-gray-900">Instagram: </span>
                          <span className="text-sm text-gray-900">{profile?.instagram || '-'}</span>
                        </div>
                        {userRole === 'mentor' && (
                          <div className="break-words">
                            <span className="text-sm text-gray-900">YouTube: </span>
                            <span className="text-sm text-gray-900">{profile?.youtube || '-'}</span>
                          </div>
                        )}
                      </div>
                  </div>
                </div>

                {/* Right Sidebar - Edit Form Card */}
                <div className="w-full lg:flex-1">
                  <div className="bg-white rounded-lg p-6">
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
                  </div>
                </div>
            </div>
          </div>
        </div>
      </div>

      <ProfileCancelModal
        isOpen={showCancelConfirm}
        onConfirm={confirmCancelEdit}
        onCancel={() => setShowCancelConfirm(false)}
      />
      
      {/* Success Modal */}
      <NotificationModal
        isOpen={!!updateSuccess}
        onOk={() => window.location.reload()}
        title="Berhasil!"
        message={typeof updateSuccess === 'string' ? updateSuccess : 'Profile berhasil diperbarui!'}
        type="success"
        autoHide={true}
        autoHideDelay={1500}
      />
      
      {/* Error Modal */}
      <NotificationModal
        isOpen={showErrorModal}
        onOk={handleErrorModalOk}
        title="Gagal Memuat Profile"
        message={errorMessage}
        type="error"
        autoHide={false}
      />
    </div>
  )
}

export default Profile
