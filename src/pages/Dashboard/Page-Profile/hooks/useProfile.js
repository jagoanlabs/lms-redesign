import { useState, useEffect, useRef } from 'react'
import {
  getMe,
  updateProfileParticipant,
  updateProfileMentor,
} from '../../../../utils/api/auth'

export const useProfile = () => {
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [editMode, setEditMode] = useState(false)
  const [form, setForm] = useState({})
  const [updateLoading, setUpdateLoading] = useState(false)
  const [updateError, setUpdateError] = useState(null)
  const [updateSuccess, setUpdateSuccess] = useState(null)
  const [highlight, setHighlight] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [recentUploadUrl, setRecentUploadUrl] = useState(null)
  const cardRef = useRef(null)
  const initialForm = useRef({})
  const userRole =
    localStorage.getItem('role') ||
    sessionStorage.getItem('role') ||
    'participant'

  // Cleanup recentUploadUrl when component unmounts
  useEffect(() => {
    return () => {
      if (recentUploadUrl) {
        URL.revokeObjectURL(recentUploadUrl)
      }
    }
  }, [recentUploadUrl])

  const fetchProfile = async () => {
    setLoading(true)
    setError(null)
    try {
      // Cek token dari localStorage dan sessionStorage
      const token =
        localStorage.getItem('token') || sessionStorage.getItem('token')

      if (!token) {
        // Jika tidak ada token, coba ambil data dari localStorage sebagai fallback
        const storedUser = localStorage.getItem('user')
        const storedName = localStorage.getItem('name')
        const storedRole = localStorage.getItem('role')

        if (storedUser) {
          try {
            const userData = JSON.parse(storedUser)

            // Buat data profile dari localStorage
            const fallbackData = {
              id: userData.id || 1,
              name: storedName || userData.name || 'User',
              email: userData.email || '',
              phone_number: userData.phone_number || '',
              date_of_birth: userData.date_of_birth || '',
              address: userData.address || '',
              occupation: userData.occupation || '',
              organization: userData.organization || '',
              source_information: userData.source_information || '',
              linkedin: userData.linkedin || '',
              instagram: userData.instagram || '',
              youtube: userData.youtube || '',
              affiliate: userData.affiliate || '',
              skill: userData.skill || [],
              job_role: userData.job_role || '',
              bio: userData.bio || '',
              experience: userData.experience || '',
              contributions: userData.contributions || [],
              achievements: userData.achievements || [],
            }

            setProfile(fallbackData)

            // Set form data berdasarkan role
            let formData = {}
            if (storedRole === 'participant') {
              formData = {
                name: fallbackData.name || '',
                email: fallbackData.email || '',
                phone_number: fallbackData.phone_number || '',
                date_of_birth: fallbackData.date_of_birth
                  ? fallbackData.date_of_birth.slice(0, 10)
                  : '',
                address: fallbackData.address || '',
                occupation: fallbackData.occupation || '',
                organization: fallbackData.organization || '',
                source_information: fallbackData.source_information || '',
                linkedin: fallbackData.linkedin || '',
                instagram: fallbackData.instagram || '',
              }
            } else if (storedRole === 'admin') {
              formData = {
                email: fallbackData.email || '',
                phone_number: fallbackData.phone_number || '',
                date_of_birth: fallbackData.date_of_birth
                  ? fallbackData.date_of_birth.slice(0, 10)
                  : '',
                address: fallbackData.address || '',
              }
            } else {
              formData = {
                name: fallbackData.name || '',
                email: fallbackData.email || '',
                phone_number: fallbackData.phone_number || '',
                date_of_birth: fallbackData.date_of_birth
                  ? fallbackData.date_of_birth.slice(0, 10)
                  : '',
                address: fallbackData.address || '',
                linkedin: fallbackData.linkedin || '',
                instagram: fallbackData.instagram || '',
                youtube: fallbackData.youtube || '',
                affiliate: fallbackData.affiliate || '',
                skill: Array.isArray(fallbackData.skill)
                  ? fallbackData.skill.join(', ')
                  : '',
                job_role: fallbackData.job_role || '',
                bio: fallbackData.bio || '',
                experience: fallbackData.experience || '',
                contributions: Array.isArray(fallbackData.contributions)
                  ? fallbackData.contributions.join(', ')
                  : '',
                achievements: Array.isArray(fallbackData.achievements)
                  ? fallbackData.achievements.join(', ')
                  : '',
              }
            }

            setForm(formData)
            initialForm.current = formData
            return
          } catch {
            // Error parsing stored user data
          }
        }

        throw new Error('Anda belum login')
      }

      let response = await getMe()

      // Ambil data dari response sesuai struktur API
      let data = response.data || response
      
      // Clean data untuk memastikan hanya ada 1 foto profile
      if (data && data.profile) {
        // Handle different profile data structures
        let profileData = data.profile
        
        // If profile is an array (from API response), take the first one
        if (Array.isArray(profileData) && profileData.length > 0) {
          profileData = profileData[0]
        }
        
        // If profile is an object with path property, use it
        if (profileData && typeof profileData === 'object' && profileData.path) {
          profileData = profileData.path
        }
        
        const cleanData = {
          ...data,
          profile: profileData
        }
        data = cleanData
      }
      
      // Update profile state dengan data baru
      setProfile(data)
      
      // Force refresh UI untuk memastikan foto baru langsung ditampilkan
      setTimeout(() => {
        // Trigger re-render dengan mengupdate profile state lagi
        setProfile(prev => ({ ...prev }))
      }, 100)

      // Form data berdasarkan role
      let formData = {}
      if (userRole === 'participant') {
        formData = {
          name: data.name || '',
          email: data.email || '',
          phone_number: data.phone_number || '',
          date_of_birth: data.date_of_birth
            ? data.date_of_birth.slice(0, 10)
            : '',
          address: data.address || '',
          occupation: data.occupation || '',
          organization: data.organization || '',
          source_information: data.source_information || '',
          linkedin: data.linkedin || '',
          instagram: data.instagram || '',
        }
      } else if (userRole === 'admin') {
        // Admin - hanya email, no hp, tanggal lahir, alamat
        formData = {
          email: data.email || '',
          phone_number: data.phone_number || '',
          date_of_birth: data.date_of_birth
            ? data.date_of_birth.slice(0, 10)
            : '',
          address: data.address || '',
        }
      } else {
        // Mentor
        formData = {
          name: data.name || '',
          email: data.email || '',
          phone_number: data.phone_number || '',
          date_of_birth: data.date_of_birth
            ? data.date_of_birth.slice(0, 10)
            : '',
          address: data.address || '',
          linkedin: data.linkedin || '',
          instagram: data.instagram || '',
          youtube: data.youtube || '',
          affiliate: data.affiliate || '',
          skill: Array.isArray(data.skill) ? data.skill.join(', ') : '',
          job_role: data.job_role || '',
          bio: data.bio || '',
          experience: data.experience || '',
          contributions: Array.isArray(data.contributions)
            ? data.contributions.join(', ')
            : '',
          achievements: Array.isArray(data.achievements)
            ? data.achievements.join(', ')
            : '',
        }
      }

      setForm(formData)
      initialForm.current = formData
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (newForm) => {
    setForm(newForm)
  }

  const isFormChanged = () => {
    return JSON.stringify(form) !== JSON.stringify(initialForm.current)
  }

  const validateFormData = (updateData, userRole) => {

    const errors = []

    // Validasi berdasarkan role
    if (userRole === 'mentor') {
      if (!updateData.name || !updateData.name.trim()) {
        errors.push('Nama Lengkap wajib diisi')
      }
      if (!updateData.email || !updateData.email.trim()) {
        errors.push('Alamat Email wajib diisi')
      }
      if (!updateData.phone_number || !updateData.phone_number.trim()) {
        errors.push('Nomor Telepon wajib diisi')
      }
      if (!updateData.date_of_birth || !updateData.date_of_birth.trim()) {
        errors.push('Tanggal Lahir wajib diisi')
      }
      if (!updateData.address || !updateData.address.trim()) {
        errors.push('Alamat wajib diisi')
      }
      if (!updateData.affiliate || !updateData.affiliate.trim()) {
        errors.push('Afiliasi wajib diisi')
      }
    } else if (userRole === 'participant') {
      // Validasi ketat untuk student sesuai persyaratan
      if (!updateData.name || !updateData.name.trim()) {
        errors.push('Nama Lengkap wajib diisi')
      }
      if (!updateData.email || !updateData.email.trim()) {
        errors.push('Alamat Email wajib diisi')
      }
      if (!updateData.phone_number || !updateData.phone_number.trim()) {
        errors.push('Nomor Telepon wajib diisi')
      }
      if (!updateData.date_of_birth || !updateData.date_of_birth.trim()) {
        errors.push('Tanggal Lahir wajib diisi')
      }
      if (!updateData.address || !updateData.address.trim()) {
        errors.push('Alamat wajib diisi')
      }
      if (!updateData.occupation || !updateData.occupation.trim()) {
        errors.push('Pekerjaan/Pendidikan Saat Ini wajib diisi')
      }
      if (!updateData.organization || !updateData.organization.trim()) {
        errors.push('Afiliasi wajib diisi')
      }
      if (!updateData.source_information || !updateData.source_information.trim()) {
        errors.push('Sumber Informasi wajib diisi')
      }
    } else if (userRole === 'admin') {
      if (!updateData.email || !updateData.email.trim()) {
        errors.push('Alamat Email wajib diisi')
      }
      if (!updateData.phone_number || !updateData.phone_number.trim()) {
        errors.push('Nomor Telepon wajib diisi')
      }
      if (!updateData.date_of_birth || !updateData.date_of_birth.trim()) {
        errors.push('Tanggal Lahir wajib diisi')
      }
      if (!updateData.address || !updateData.address.trim()) {
        errors.push('Alamat wajib diisi')
      }
    }

    // Validasi field experience khusus untuk mentor
    if (userRole === 'mentor' && updateData.experience !== undefined && updateData.experience !== null && updateData.experience !== '') {
      const experienceValue = String(updateData.experience).trim()
      if (experienceValue) {
        const numValue = parseInt(experienceValue, 10)
        if (isNaN(numValue)) {
          errors.push('Field Experience harus berupa angka')
        } else if (numValue < 0) {
          errors.push('Field Experience tidak boleh kurang dari 0')
        } else if (numValue > 50) {
          errors.push('Field Experience tidak boleh lebih dari 50 tahun')
        }
      }
    }

    // Validasi file jika ada
    if (updateData.profile && updateData.profile instanceof File) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']
      const maxSize = 2 * 1024 * 1024 // 2MB

      if (!allowedTypes.includes(updateData.profile.type)) {
        errors.push('Tipe file tidak didukung. Gunakan JPG, JPEG, atau PNG.')
      }

      if (updateData.profile.size > maxSize) {
        errors.push('Ukuran file terlalu besar. Maksimal 2MB.')
      }

    }

    return errors
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    console.log('🚀 Starting profile update...')
    setUpdateLoading(true)
    setUpdateError(null)
    setUpdateSuccess(null)

    // Fallback timeout untuk memastikan loading state tidak stuck
    const loadingTimeout = setTimeout(() => {
      console.log('⏰ Loading timeout reached, forcing reset')
      setUpdateLoading(false)
    }, 120000) // 2 menit timeout

    try {

      // Convert form data back to API format
      let updateData = { ...form }

      // Convert comma-separated strings back to arrays for mentor
      if (userRole === 'mentor') {
        // Hanya kirim field wajib dan field yang ada isinya
        updateData = {
          name: form.name || '',
          email: form.email || '',
          phone_number: form.phone_number || '',
          date_of_birth: form.date_of_birth || '',
          address: form.address || '',
          affiliate: form.affiliate || '',
        }

        // Hanya tambahkan field opsional jika ada isinya dan dalam format yang benar
        // Jika field kosong, jangan kirim ke server (akan menghapus field tersebut)
        if (form.linkedin && typeof form.linkedin === 'string' && form.linkedin.trim()) {
          const linkedinValue = form.linkedin.trim()
          // Pastikan LinkedIn dalam format URL yang valid atau skip
          if (linkedinValue.startsWith('http://') || linkedinValue.startsWith('https://')) {
            updateData.linkedin = linkedinValue
          } else if (linkedinValue.length > 0) {
            // Jika tidak ada protocol, tambahkan https://linkedin.com/in/
            updateData.linkedin = `https://linkedin.com/in/${linkedinValue}`
          }
        } else {
          // Jika field kosong, kirim null untuk menghapus field
          updateData.linkedin = null
        }
        
        if (form.instagram && typeof form.instagram === 'string' && form.instagram.trim()) {
          const instagramValue = form.instagram.trim()
          // Pastikan Instagram dalam format URL yang valid atau skip
          if (instagramValue.startsWith('http://') || instagramValue.startsWith('https://')) {
            updateData.instagram = instagramValue
          } else if (instagramValue.length > 0) {
            // Jika tidak ada protocol, tambahkan https://instagram.com/
            updateData.instagram = `https://instagram.com/${instagramValue}`
          }
        } else {
          updateData.instagram = null
        }
        
        if (form.youtube && typeof form.youtube === 'string' && form.youtube.trim()) {
          updateData.youtube = form.youtube.trim()
        } else {
          updateData.youtube = null
        }
        
        if (form.skill && typeof form.skill === 'string' && form.skill.trim()) {
          updateData.skill = form.skill
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s)
        } else {
          updateData.skill = null
        }
        
        if (form.job_role && typeof form.job_role === 'string' && form.job_role.trim()) {
          updateData.job_role = form.job_role.trim()
        } else {
          updateData.job_role = null
        }
        
        if (form.bio && typeof form.bio === 'string' && form.bio.trim()) {
          updateData.bio = form.bio.trim()
        } else {
          updateData.bio = null
        }
        
        if (form.experience && (typeof form.experience === 'string' || typeof form.experience === 'number')) {
          const experienceValue = String(form.experience).trim()
          if (experienceValue && !isNaN(experienceValue)) {
            updateData.experience = parseInt(experienceValue, 10)
          } else {
            updateData.experience = null
          }
        } else {
          updateData.experience = null
        }
        
        if (form.contributions && typeof form.contributions === 'string' && form.contributions.trim()) {
          updateData.contributions = form.contributions
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s)
        } else {
          updateData.contributions = null
        }
        
        if (form.achievements && typeof form.achievements === 'string' && form.achievements.trim()) {
          updateData.achievements = form.achievements
            .split(',')
            .map((s) => s.trim())
            .filter((s) => s)
        } else {
          updateData.achievements = null
        }
      } else if (userRole === 'participant') {
        // Untuk participant, hanya kirim field yang diperlukan
        updateData = {
          name: form.name || '',
          email: form.email || '',
          phone_number: form.phone_number || '',
          date_of_birth: form.date_of_birth || '',
          address: form.address || '',
          occupation: form.occupation || '',
          organization: form.organization || '',
          source_information: form.source_information || '',
        }

        // Hanya tambahkan LinkedIn dan Instagram jika ada isinya dan dalam format URL yang benar
        if (form.linkedin && typeof form.linkedin === 'string' && form.linkedin.trim()) {
          const linkedinValue = form.linkedin.trim()
          // Pastikan LinkedIn dalam format URL yang valid atau skip
          if (linkedinValue.startsWith('http://') || linkedinValue.startsWith('https://')) {
            updateData.linkedin = linkedinValue
          } else if (linkedinValue.length > 0) {
            // Jika tidak ada protocol, tambahkan https://linkedin.com/in/
            updateData.linkedin = `https://linkedin.com/in/${linkedinValue}`
          }
        }
        if (form.instagram && typeof form.instagram === 'string' && form.instagram.trim()) {
          const instagramValue = form.instagram.trim()
          // Pastikan Instagram dalam format URL yang valid atau skip
          if (instagramValue.startsWith('http://') || instagramValue.startsWith('https://')) {
            updateData.instagram = instagramValue
          } else if (instagramValue.length > 0) {
            // Jika tidak ada protocol, tambahkan https://instagram.com/
            updateData.instagram = `https://instagram.com/${instagramValue}`
          }
        }
      } else if (userRole === 'admin') {
        // Untuk admin, batasi field yang dikirim
        updateData = {
          email: form.email || '',
          phone_number: form.phone_number || '',
          date_of_birth: form.date_of_birth || '',
          address: form.address || '',
        }
      }

      // Handle file upload for all roles (profile photo)
      if (form.profile instanceof File) {
        updateData.profile = form.profile
      }

      // Validasi data sebelum dikirim
      const validationErrors = validateFormData(updateData, userRole)
      if (validationErrors.length > 0) {
        throw new Error(validationErrors.join(', '))
      }



      // Get token for API calls
      const token =
        localStorage.getItem('token') || sessionStorage.getItem('token')

      if (!token) {
        // Jika tidak ada token, simpan data ke localStorage saja

        // Simpan data ke localStorage
        const userData = {
          ...updateData,
          id: profile?.id || 1,
          name: updateData.name || profile?.name || 'User',
          email: updateData.email || profile?.email || '',
        }

        // Jika ada foto profil, simpan informasi file (tidak bisa simpan File object di localStorage)
        if (updateData.profile instanceof File) {
          userData.profile_info = {
            name: updateData.profile.name,
            size: updateData.profile.size,
            type: updateData.profile.type,
            lastModified: updateData.profile.lastModified,
          }
        }

        localStorage.setItem('user', JSON.stringify(userData))
        if (updateData.name) localStorage.setItem('name', updateData.name)

        setUpdateSuccess('Profile berhasil diperbarui! (Data disimpan lokal)')
        if (updateData.profile instanceof File) {
          setUpdateSuccess(
            'Profile dan foto profil berhasil diperbarui! (Data disimpan lokal)',
          )
        }
        
        // Update profile state dengan data yang sudah di-update
        setProfile(userData)
        
        // Update form state dengan data yang sudah di-update (termasuk field yang dihapus)
        let updatedFormData = {}
        if (userRole === 'mentor') {
          updatedFormData = {
            name: userData.name || '',
            email: userData.email || '',
            phone_number: userData.phone_number || '',
            date_of_birth: userData.date_of_birth
              ? userData.date_of_birth.slice(0, 10)
              : '',
            address: userData.address || '',
            linkedin: userData.linkedin || '',
            instagram: userData.instagram || '',
            youtube: userData.youtube || '',
            affiliate: userData.affiliate || '',
            skill: Array.isArray(userData.skill) ? userData.skill.join(', ') : '',
            job_role: userData.job_role || '',
            bio: userData.bio || '',
            experience: userData.experience || '',
            contributions: Array.isArray(userData.contributions)
              ? userData.contributions.join(', ')
              : '',
            achievements: Array.isArray(userData.achievements)
              ? userData.achievements.join(', ')
              : '',
          }
        } else if (userRole === 'participant') {
          updatedFormData = {
            name: userData.name || '',
            email: userData.email || '',
            phone_number: userData.phone_number || '',
            date_of_birth: userData.date_of_birth
              ? userData.date_of_birth.slice(0, 10)
              : '',
            address: userData.address || '',
            occupation: userData.occupation || '',
            organization: userData.organization || '',
            source_information: userData.source_information || '',
            linkedin: userData.linkedin || '',
            instagram: userData.instagram || '',
          }
        } else if (userRole === 'admin') {
          updatedFormData = {
            email: userData.email || '',
            phone_number: userData.phone_number || '',
            date_of_birth: userData.date_of_birth
              ? userData.date_of_birth.slice(0, 10)
              : '',
            address: userData.address || '',
          }
        }
        
        // Update form state dengan data yang sudah di-update
        setForm(updatedFormData)
        initialForm.current = updatedFormData
        setEditMode(false)

        // Highlight success
        setTimeout(() => {
          setHighlight(true)
          cardRef.current?.scrollIntoView({
            behavior: 'smooth',
            block: 'center',
          })
          setTimeout(() => setHighlight(false), 1200)
        }, 200)

        return
      }

      // Call appropriate API based on role
      let result
      console.log('📡 Calling API for role:', userRole)
      console.log('📡 Update data:', updateData)

      try {
        if (userRole === 'mentor') {
          console.log('📡 Calling updateProfileMentor...')
          result = await updateProfileMentor(updateData)
          console.log('✅ updateProfileMentor success:', result)
        } else {
          // Untuk participant dan admin, gunakan updateProfileParticipant
          
          // Jika ada file profile, buat FormData
          if (updateData.profile instanceof File) {
            console.log('📡 Creating FormData for file upload...')
            const formData = new FormData()
            
            // Tambahkan semua field ke FormData
            Object.keys(updateData).forEach((key) => {
              if (updateData[key] !== undefined && updateData[key] !== null) {
                if (updateData[key] instanceof File) {
                  // Pastikan file valid sebelum ditambahkan
                  formData.append(key, updateData[key], updateData[key].name)
                } else {
                  formData.append(key, String(updateData[key]))
                }
              }
            })

            console.log('📡 Calling updateProfileParticipant with FormData...')
            result = await updateProfileParticipant(formData)
            console.log('✅ updateProfileParticipant (FormData) success:', result)
          } else {
            console.log('📡 Calling updateProfileParticipant with JSON data...')
            result = await updateProfileParticipant(updateData)
            console.log('✅ updateProfileParticipant (JSON) success:', result)
          }
        }
      } catch (apiError) {
        console.error('❌ API call failed:', apiError)
        throw apiError // Re-throw untuk ditangani oleh catch block utama
      }


      console.log('🎉 Setting success message...')
      setUpdateSuccess('Profile berhasil diperbarui!')
      if (updateData.profile instanceof File) {
        // Cek apakah API mengembalikan URL foto
        let hasPhotoUrl = false
        if (result.data && result.data.profile) {
          hasPhotoUrl = true
        } else if (result.data && result.data.data && result.data.data.profile) {
          hasPhotoUrl = true
        }
        
        if (hasPhotoUrl) {
          setUpdateSuccess('Profile dan foto profil berhasil diperbarui!')
        } else {
          setUpdateSuccess('Profile berhasil diperbarui! (Foto akan di-refresh dalam beberapa saat)')
        }
      }

      // Set recent upload URL - HANYA gunakan URL dari API response
      let profileData = null
        
      // Cek struktur response
      if (result.data) {
        profileData = result.data
        if (result.data.data && typeof result.data.data === 'object') {
          profileData = result.data.data
        }
      }
      
      if (profileData && profileData.profile) {
        // Handle different profile data structures from API response
        let profileUrl = profileData.profile
        
        // If profile is an array (from API response), take the first one
        if (Array.isArray(profileUrl) && profileUrl.length > 0) {
          profileUrl = profileUrl[0]
        }
        
        // If profile is an object with path property, use it
        if (profileUrl && typeof profileUrl === 'object' && profileUrl.path) {
          profileUrl = profileUrl.path
        }
        
        // Convert path to full URL if needed
        if (profileUrl && typeof profileUrl === 'string') {
          if (!profileUrl.startsWith('http')) {
            // Convert path to full URL
            const baseUrl = import.meta.env.VITE_BACKEND_URL || 'https://api.jagoanacademy.com'
            profileUrl = `${baseUrl}/storage/${profileUrl.replace(/^\//, '')}`
          }
        }
        
        // Set recent upload URL hanya jika valid (bukan blob)
        if (profileUrl && typeof profileUrl === 'string' && !profileUrl.startsWith('blob:')) {
          setRecentUploadUrl(profileUrl)
          
          // Force immediate update untuk memastikan foto baru langsung digunakan
          setTimeout(() => {
            setRecentUploadUrl(prev => prev)
          }, 50)
        } else {
          setRecentUploadUrl(null)
        }
        
        // Update profileData dengan URL yang sudah dikonversi
        profileData = {
          ...profileData,
          profile: profileUrl
        }
      } else {
        setRecentUploadUrl(null)
      }
      

      // Update profile state dengan data yang sudah di-update
      if (result.data) {
        // Cek apakah response memiliki struktur nested
        let profileData = result.data
        if (result.data.data && typeof result.data.data === 'object') {
          profileData = result.data.data
        }
        
        // Update profile state dengan data baru dari response
        setProfile(profileData)
        
        // Force refresh profile data setelah update untuk memastikan foto baru ditampilkan
        setTimeout(() => {
          fetchProfile()
        }, 1000)
        
        // Update form state dengan data yang sudah di-update (termasuk field yang dihapus)
        let updatedFormData = {}
        if (userRole === 'mentor') {
          updatedFormData = {
            name: profileData.name || '',
            email: profileData.email || '',
            phone_number: profileData.phone_number || '',
            date_of_birth: profileData.date_of_birth
              ? profileData.date_of_birth.slice(0, 10)
              : '',
            address: profileData.address || '',
            linkedin: profileData.linkedin || '',
            instagram: profileData.instagram || '',
            youtube: profileData.youtube || '',
            affiliate: profileData.affiliate || '',
            skill: Array.isArray(profileData.skill) ? profileData.skill.join(', ') : '',
            job_role: profileData.job_role || '',
            bio: profileData.bio || '',
            experience: profileData.experience || '',
            contributions: Array.isArray(profileData.contributions)
              ? profileData.contributions.join(', ')
              : '',
            achievements: Array.isArray(profileData.achievements)
              ? profileData.achievements.join(', ')
              : '',
          }
        } else if (userRole === 'participant') {
          updatedFormData = {
            name: profileData.name || '',
            email: profileData.email || '',
            phone_number: profileData.phone_number || '',
            date_of_birth: profileData.date_of_birth
              ? profileData.date_of_birth.slice(0, 10)
              : '',
            address: profileData.address || '',
            occupation: profileData.occupation || '',
            organization: profileData.organization || '',
            source_information: profileData.source_information || '',
            linkedin: profileData.linkedin || '',
            instagram: profileData.instagram || '',
          }
        } else if (userRole === 'admin') {
          updatedFormData = {
            email: profileData.email || '',
            phone_number: profileData.phone_number || '',
            date_of_birth: profileData.date_of_birth
              ? profileData.date_of_birth.slice(0, 10)
              : '',
            address: profileData.address || '',
          }
        }
        
        
        // Update form state dengan data yang sudah di-update
        setForm(updatedFormData)
        initialForm.current = updatedFormData
        
        // Update profile state juga
        setProfile(profileData)
        
        // Force re-render untuk memastikan UI terupdate
        setTimeout(() => {
          setForm(prev => ({ ...prev }))
        }, 100)
      }

      // Clear recent upload setelah delay yang cukup
      setTimeout(() => {
        setRecentUploadUrl(null)
      }, 5000)

      console.log('🔄 Setting editMode to false...')
      setEditMode(false)

      // Highlight success
      setTimeout(() => {
        setHighlight(true)
        cardRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        })
        setTimeout(() => setHighlight(false), 1200)
      }, 200)

      // Update form state langsung dengan data yang dikirim untuk memastikan field kosong hilang
      setTimeout(() => {
        if (userRole === 'mentor') {
          setForm(prev => ({
            ...prev,
            linkedin: updateData.linkedin || '',
            instagram: updateData.instagram || '',
            youtube: updateData.youtube || '',
            skill: updateData.skill ? updateData.skill.join(', ') : '',
            job_role: updateData.job_role || '',
            bio: updateData.bio || '',
            experience: updateData.experience || '',
            contributions: updateData.contributions ? updateData.contributions.join(', ') : '',
            achievements: updateData.achievements ? updateData.achievements.join(', ') : '',
          }))
        }
      }, 500)

    } catch (err) {
      console.error('❌ Error updating profile:', err)
      setUpdateError(err.message)
      setTimeout(() => setUpdateError(null), 5000)
      
      // Pastikan loading state di-reset segera saat error
      console.log('🔄 Resetting updateLoading to false due to error')
      setUpdateLoading(false)
    } finally {
      // Clear timeout
      clearTimeout(loadingTimeout)
      
      // Pastikan loading state selalu di-reset (backup)
      console.log('🔄 Finally block: Resetting updateLoading to false')
      setUpdateLoading(false)
      
      // Dispatch custom event untuk mengupdate navbar dengan data yang sudah dibersihkan
      // Tambahkan delay kecil untuk memastikan navbar siap menerima event
      setTimeout(() => {
        // Pastikan kita menggunakan data yang benar untuk event
        const eventData = {
          name: profile?.name || 'User',
          email: profile?.email || '',
          role: userRole,
          profile: profile?.profile || null
        }
        
        const profileUpdateEvent = new CustomEvent('profileUpdated', {
          detail: eventData
        })
        window.dispatchEvent(profileUpdateEvent)
        
        // Juga update localStorage untuk konsistensi
        if (eventData.name) {
          localStorage.setItem('name', eventData.name)
        }
        if (eventData.role) {
          localStorage.setItem('role', eventData.role)
        }
        if (eventData.profile) {
          // Simpan profile URL ke localStorage untuk navbar
          const userData = JSON.parse(localStorage.getItem('user') || '{}')
          userData.profile = eventData.profile
          localStorage.setItem('user', JSON.stringify(userData))
        }
      }, 100)
    }
  }

  const handleCancelEdit = () => {
    if (isFormChanged()) {
      setShowCancelConfirm(true)
    } else {
      setEditMode(false)
    }
  }

  const confirmCancelEdit = () => {
    setEditMode(false)
    setShowCancelConfirm(false)
    setForm(initialForm.current)
  }

  const handlePhotoChange = (file) => {
    
    if (file) {
      // Enhanced validation

      // Validate file size (max 2MB)
      if (file.size > 2 * 1024 * 1024) {
        setUpdateError('Ukuran file terlalu besar. Maksimal 2MB.')
        setTimeout(() => setUpdateError(null), 3000)
        return
      }

      // Validate file type
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']
      if (!allowedTypes.includes(file.type)) {
        setUpdateError('Tipe file tidak didukung. Gunakan JPG, JPEG, atau PNG.')
        setTimeout(() => setUpdateError(null), 3000)
        return
      }

      // Validate file is not empty
      if (file.size === 0) {
        setUpdateError('File kosong atau rusak.')
        setTimeout(() => setUpdateError(null), 3000)
        return
      }

      // Validate file is actually a File object
      if (!(file instanceof File)) {
        setUpdateError('Invalid file object.')
        setTimeout(() => setUpdateError(null), 3000)
        return
      }

      // Validate file by creating a preview to check if it's a valid image
      const reader = new FileReader()
      reader.onload = (e) => {
        const img = new Image()
        img.onload = () => {
          if (img.naturalWidth === 0 || img.naturalHeight === 0) {
            setUpdateError('File gambar rusak atau tidak valid. Silakan pilih file lain.')
            setTimeout(() => setUpdateError(null), 3000)
            return
          }
          setForm({ ...form, profile: file })
          
          // Create preview URL untuk ditampilkan saat edit
          const previewUrl = URL.createObjectURL(file)
          
          // Validate preview URL
          if (previewUrl && previewUrl.startsWith('blob:')) {
            // Set recent upload URL untuk fallback
            setRecentUploadUrl(previewUrl)
            
            // Dispatch event untuk update preview di Profile component
            const previewUpdateEvent = new CustomEvent('profilePreviewUpdated', {
              detail: { previewUrl }
            })
            window.dispatchEvent(previewUpdateEvent)
          }
        }
        img.onerror = () => {
          setUpdateError('File bukan gambar yang valid. Silakan pilih file JPG, JPEG, atau PNG.')
          setTimeout(() => setUpdateError(null), 3000)
        }
        img.src = e.target.result
      }
      reader.onerror = () => {
        setUpdateError('Gagal membaca file. Silakan pilih file lain.')
        setTimeout(() => setUpdateError(null), 3000)
      }
      reader.readAsDataURL(file)
    }
  }

  // Initialize
  useEffect(() => {
    // Cek apakah user sudah login
    const token =
      localStorage.getItem('token') || sessionStorage.getItem('token')
    const storedUser = localStorage.getItem('user')

    if (!token && !storedUser) {
      // Jika tidak ada token dan tidak ada data user, redirect ke login
      setError('Anda belum login')
      setLoading(false)
      return
    }

    fetchProfile()
    // eslint-disable-next-line
  }, [])

  return {
    // State
    profile,
    loading,
    error,
    editMode,
    form,
    updateLoading,
    updateError,
    updateSuccess,
    highlight,
    showCancelConfirm,
    recentUploadUrl,
    cardRef,
    userRole,

    // Handlers
    fetchProfile,
    handleChange,
    isFormChanged,
    handleSubmit,
    handleCancelEdit,
    confirmCancelEdit,
    handlePhotoChange,
    setEditMode,
    setShowCancelConfirm,
  }
}