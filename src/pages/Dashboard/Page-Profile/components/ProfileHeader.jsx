import React, { useEffect, useState, useCallback, useMemo } from 'react'
import getAssetUrl from '../../../../utils/url/getAssetUrl'

const ProfileHeader = ({
  profile,
  form,
  editMode,
  onEditClick,
  userRole,
  onPhotoChange,
  recentUploadUrl,
}) => {
  const [userName, setUserName] = useState('')
  const [profilePic, setProfilePic] = useState('')
  const [previewPic, setPreviewPic] = useState('')
  const [recentUpload, setRecentUpload] = useState(null)
  const [imageLoadError, setImageLoadError] = useState(false)
  const [_forceRefresh, _setForceRefresh] = useState(0)
  const [_isUpdating, _setIsUpdating] = useState(false)

  // Ambil foto profil jika ada
  useEffect(() => {
    let picUrl = ''


    // Cek dan clear blob URL dari profile data
    if (profile?.profile && typeof profile.profile === 'string' && profile.profile.startsWith('blob:')) {
      setProfilePic(null)
      return
    }

    if (profile?.profile) {
      // Profile data processing
    }

    // Cek struktur data profile sesuai Postman
    if (
      profile?.profile &&
      Array.isArray(profile.profile) &&
      profile.profile.length > 0
    ) {
      // Ambil foto dari array profile (sesuai Postman)
      const profileImage = profile.profile.find(
        (item) => item.type === 'profile',
      )
      if (profileImage && profileImage.path) {
        // Cek apakah path adalah blob URL
        if (profileImage.path.startsWith('blob:')) {
          picUrl = ''
        } else {
          // Gunakan helper getAssetUrl untuk membangun URL asset
          picUrl = getAssetUrl(profileImage.path)
        }
      } else {
        // No profile image found in array
      }
    } else if (profile?.profile_photo) {
      // Fallback untuk struktur lama - gunakan helper getAssetUrl
      if (profile.profile_photo.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.profile_photo)
      }
    } else if (profile?.profile && typeof profile.profile === 'string') {
      // Cek apakah URL adalah blob URL - jika ya, ignore
      if (profile.profile.startsWith('blob:')) {
        picUrl = ''
      } else {
        // Jika profile adalah string (URL langsung) - gunakan helper getAssetUrl
        picUrl = getAssetUrl(profile.profile)

        // Cek apakah URL valid (tidak template/default)
        if (
          profile.profile.includes('template/') ||
          profile.profile.includes('default/')
        ) {
          picUrl = '' // Reset URL untuk menampilkan icon default
        }
      }
    } else if (
      profile?.profile &&
      typeof profile.profile === 'object' &&
      profile.profile.path
    ) {
      // Jika profile adalah object dengan path
      if (profile.profile.path.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.profile.path)
      }
    } else if (profile?.photo) {
      // Cek field photo - gunakan cara yang sama seperti DetailCourse
      if (profile.photo.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.photo)
      }
    } else if (profile?.avatar) {
      // Cek field avatar - gunakan cara yang sama seperti DetailCourse
      if (profile.avatar.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.avatar)
      }
    } else if (profile?.image) {
      // Cek field image - gunakan cara yang sama seperti DetailCourse
      if (profile.image.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.image)
      }
    } else if (profile?.picture) {
      // Cek field picture - gunakan cara yang sama seperti DetailCourse
      if (profile.picture.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.picture)
      }
    } else if (profile?.profile_image) {
      // Cek field profile_image - gunakan cara yang sama seperti DetailCourse
      if (profile.profile_image.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.profile_image)
      }
    } else if (profile?.profile_picture) {
      // Cek field profile_picture - gunakan cara yang sama seperti DetailCourse
      if (profile.profile_picture.startsWith('blob:')) {
        picUrl = ''
      } else {
        picUrl = getAssetUrl(profile.profile_picture)
      }
    } else if (
      profile?.files &&
      Array.isArray(profile.files) &&
      profile.files.length > 0
    ) {
      // Cek field files array
      const profileFile = profile.files.find(
        (file) => file.type === 'profile' || file.field === 'profile',
      )
      if (profileFile && profileFile.path) {
        // Cek apakah path adalah blob URL
        if (profileFile.path.startsWith('blob:')) {
          picUrl = ''
        } else {
          picUrl = getAssetUrl(profileFile.path)
        }
      }
    } else if (
      profile?.images &&
      Array.isArray(profile.images) &&
      profile.images.length > 0
    ) {
      // Cek field images array
      const profileImage = profile.images.find(
        (img) => img.type === 'profile' || img.field === 'profile',
      )
      if (profileImage && profileImage.path) {
        // Cek apakah path adalah blob URL
        if (profileImage.path.startsWith('blob:')) {
          picUrl = ''
        } else {
          picUrl = getAssetUrl(profileImage.path)
        }
      }
    } else {
      // No profile data available
    }

    
    // Pastikan tidak ada blob URL yang masuk ke state
    if (picUrl && picUrl.startsWith('blob:')) {
      setProfilePic(null)
    } else {
      setProfilePic(picUrl)
    }
    
    setImageLoadError(false) // Reset error state when profile changes
    
    // Clear recentUpload jika profile dari server sudah tersedia
    // Ini memastikan kita tidak menggunakan URL blob yang sudah expired
    if (profile?.profile) {
      if (recentUpload && recentUpload.startsWith('blob:')) {
        setRecentUpload(null)
      }
      
      // Log profile data untuk debug
      
      // Log state setelah update untuk memastikan  akurat
    }
  }, [profile])

  // Handle preview foto yang baru diupload
  useEffect(() => {
    
    if (form.profile && form.profile instanceof File) {
      const previewUrl = URL.createObjectURL(form.profile)
      
      // Set preview pic untuk file yang baru dipilih
      setPreviewPic(previewUrl)

      // Cleanup preview URL when component unmounts or file changes
      return () => {
        if (previewUrl) {
          URL.revokeObjectURL(previewUrl)
        }
      }
    } else if (form.profile && typeof form.profile === 'string' && form.profile.startsWith('blob:')) {
      // Jika form.profile berubah menjadi blob URL (yang tidak seharusnya), ignore
    } else if (form.profile && typeof form.profile === 'string' && !form.profile.startsWith('blob:')) {
      // Jika form.profile berubah menjadi URL dari server, clear preview
      // TAPI tunggu sebentar untuk memastikan update sudah selesai
      setTimeout(() => {
        setPreviewPic('')
      }, 1000)
    } else {
      setPreviewPic('')
    }
    
    
  }, [form.profile])

  // Handle recent upload URL
  useEffect(() => {
    if (recentUploadUrl) {
      
      // JANGAN gunakan blob URL sama sekali - langsung clear
      if (recentUploadUrl.startsWith('blob:')) {
        setRecentUpload(null)
        return
      }
      
      // Hanya gunakan URL dari API response yang valid
      if (recentUploadUrl && !recentUploadUrl.startsWith('blob:')) {
        setRecentUpload(recentUploadUrl)
        
        // Update profilePic langsung dengan foto baru
        const newPhotoUrl = getAssetUrl(recentUploadUrl)
        setProfilePic(newPhotoUrl)
        
        // Force refresh untuk memastikan foto baru langsung ditampilkan
        setTimeout(() => {
          // Trigger re-render dengan mengupdate state
          setRecentUpload(prev => prev)
          setProfilePic(prev => prev)
        }, 100)
        
       
        
        // Clear setelah delay yang lebih lama
        const timer = setTimeout(() => {
          setRecentUpload(null)
        }, 10000)
        return () => clearTimeout(timer)
      }
    }
  }, [recentUploadUrl])

  // Handle profile update untuk memastikan foto baru langsung ditampilkan
  useEffect(() => {
    if (profile?.profile) {
      
      // Jika profile.profile adalah URL yang valid (bukan blob), update profilePic langsung
      if (typeof profile.profile === 'string' && !profile.profile.startsWith('blob:')) {
        const newPhotoUrl = getAssetUrl(profile.profile)
        
        // Update profilePic langsung untuk memastikan foto baru tampil
        setProfilePic(newPhotoUrl)
        
        // Clear preview pic karena sudah ada foto baru dari server
        if (previewPic) {
          setPreviewPic('')
        }
        
        // Clear recentUpload jika ada
        if (recentUpload) {
          setRecentUpload(null)
        }
        
        // Force refresh untuk memastikan foto baru langsung ditampilkan
        setTimeout(() => {
          setProfilePic(prev => prev) // Trigger re-render
        }, 100)
        
       
      }
    }
  }, [profile?.profile])

  // Cleanup preview URL when component unmounts
  useEffect(() => {
    return () => {
      if (previewPic) {
        URL.revokeObjectURL(previewPic)
      }
    }
  }, [previewPic])

  // Ambil nama user dari localStorage atau data profile
  const getUserName = useCallback(() => {
    // Coba ambil dari localStorage terlebih dahulu (sesuai dengan Login.jsx)
    const storedName = localStorage.getItem('name')
    if (storedName) {
      return storedName
    }

    // Jika tidak ada di localStorage, ambil dari data profile
    if (profile?.name) {
      return profile.name
    }

    // Jika tidak ada di form (saat edit)
    if (form?.name) {
      return form.name
    }

    // Fallback ke nama dari localStorage yang lain
    const storedUser = localStorage.getItem('user')
    if (storedUser) {
      try {
        const userData = JSON.parse(storedUser)
        return userData.name || 'User'
      } catch {
        return 'User'
      }
    }

    // Fallback terakhir berdasarkan role
    const currentRole =
      localStorage.getItem('role') || sessionStorage.getItem('role') || userRole
    switch (currentRole) {
      case 'admin':
        return 'Administrator'
      case 'mentor':
        return 'Mentor'
      case 'participant':
        return 'Participant'
      default:
        return 'User'
    }
  }, [profile, form, userRole])

  // Update nama user setiap kali profile atau form berubah
  useEffect(() => {
    const name = getUserName()
    setUserName(name)
  }, [getUserName])

  const getRoleDisplay = () => {
    const currentRole =
      localStorage.getItem('role') || sessionStorage.getItem('role') || userRole
    switch (currentRole) {
      case 'admin':
        return 'Administrator'
      case 'mentor':
        return 'Mentor'
      case 'participant':
        return 'Participant'
      default:
        return 'User'
    }
  }

  const getRoleTitle = () => {
    return userName
  }

  // Fungsi untuk menentukan gambar mana yang harus ditampilkan
  const getCurrentImageSource = () => {
    // Hitung current image source terlebih dahulu
    let currentSource = null
    
    // PRIORITAS 1: Recent upload dari API response (bukan blob URL) - FOTO BARU
    if (recentUpload && !recentUpload.startsWith('blob:')) {
      currentSource = recentUpload
    }
    // PRIORITAS 2: Preview pic saat edit mode (file baru dipilih)
    else if (form.profile && form.profile instanceof File && previewPic) {
      currentSource = previewPic
    }
    // PRIORITAS 3: Profile pic dari server (URL yang valid dan persisten)
    else if (profilePic && !imageLoadError && !profilePic.startsWith('blob:')) {
      currentSource = profilePic
    }
    // PRIORITAS 4: Cek langsung dari profile.profile jika profilePic belum terupdate
    else if (profile?.profile && typeof profile.profile === 'string' && !profile.profile.startsWith('blob:')) {
      currentSource = getAssetUrl(profile.profile)
    }
    
    // Log yang akurat sesuai dengan source yang sebenarnya digunakan
    
    // Log detail untuk setiap source yang tersedia
    if (form.profile && form.profile instanceof File && previewPic) {
      // Using previewPic (edit mode)
    } else if (profilePic && !imageLoadError && !profilePic.startsWith('blob:')) {
      // Using profilePic from server
    } else if (recentUpload && !form.profile && !profilePic && !recentUpload.startsWith('blob:')) {
      // Using recentUpload as fallback
    } else if (profile?.profile && typeof profile.profile === 'string' && !profile.profile.startsWith('blob:')) {
      // Using direct profile.profile URL as fallback
    } else {
      // No image source available
    }
    
    return currentSource
  }

  // Handle image load error
  const handleImageError = () => {
    
    // Jika yang error adalah previewPic (blob URL), jangan set imageLoadError
    // karena ini bisa menyebabkan preview tidak tampil
    if (currentImageSrc && currentImageSrc.startsWith('blob:')) {
      return
    }
    
    setImageLoadError(true)
    
    // Clear recentUpload jika image error (kemungkinan URL blob yang expired)
    if (recentUpload && recentUpload.startsWith('blob:')) {
      setRecentUpload(null)
    }
  }

  // Handle image load success
  const handleImageLoad = () => {
    setImageLoadError(false)
  }

  // Gunakan useMemo untuk optimize getCurrentImageSource
  const currentImageSrc = useMemo(() => {
    const source = getCurrentImageSource()
    return source
  }, [form.profile, previewPic, recentUpload, profilePic, profile?.profile])


  return (
    <div className="bg-white p-4 sm:p-6 border-b border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 sm:gap-4">
          {/* Profile Photo - Mobile Responsive */}
          <div className="relative">
            <div 
              className="w-20 h-20 sm:w-24 sm:h-24 rounded-full flex items-center justify-center overflow-hidden border-2 border-gray-200"
              style={{ 
                background: !currentImageSrc ? 'linear-gradient(135deg, #ec4899 0%, #f472b6 100%)' : 'transparent'
              }}
            >
              {currentImageSrc && (
                <img
                  src={currentImageSrc}
                  alt="Profile"
                  className="w-full h-full rounded-full object-cover"
                  onError={handleImageError}
                  onLoad={handleImageLoad}
                  key={`profile-img-${Date.now()}-${currentImageSrc}`}
                />
              )}
              {!currentImageSrc && (
                <div className="text-white text-lg sm:text-xl font-semibold">
                  {getUserName().charAt(0).toUpperCase()}
                </div>
              )}
            </div>
            
            {editMode && (
              <>
                <input
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  type="file"
                  accept="image/jpeg,image/jpg,image/png"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      onPhotoChange(file);
                    }
                  }}
                  key={`file-input-${editMode}-${currentImageSrc}`}
                />
                <div className="absolute -bottom-1 -right-1 bg-pink-600 rounded-full p-1.5 sm:p-2 shadow-sm border-2 border-white">
                  <svg className="w-3 h-3 sm:w-4 sm:h-4 text-white" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
                  </svg>
                </div>
              </>
            )}
          </div>

          {/* Profile Info - Mobile Responsive */}
          <div className="min-w-0 flex-1">
            <h1 className="text-lg sm:text-xl font-semibold text-gray-900 truncate">{getRoleTitle()}</h1>
            <p className="text-xs sm:text-sm text-gray-600">{getRoleDisplay()}</p>
          </div>
        </div>

        {/* Edit Button - Mobile Responsive */}
        {!editMode && (
          <button
            onClick={onEditClick}
            className="w-full sm:w-auto bg-pink-600 hover:bg-pink-700 text-white px-3 sm:px-4 py-2 rounded-md flex items-center justify-center gap-2 transition-colors text-xs sm:text-sm font-medium"
          >
            <svg className="w-3 h-3 sm:w-4 sm:h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
            <span className="hidden xs:inline">Edit Profil</span>
            <span className="xs:hidden">Edit</span>
          </button>
        )}
      </div>
    </div>
  )
}

export default ProfileHeader