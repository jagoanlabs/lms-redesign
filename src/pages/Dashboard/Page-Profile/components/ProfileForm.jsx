import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import NotificationModal from './NotificationModal'

const ProfileForm = ({
  form,
  editMode,
  userRole,
  onChange,
  onSubmit,
  onCancel,
  onEdit,
  updateLoading,
  updateError,
  updateSuccess,
  isFormChanged,
}) => {
  const [errors, setErrors] = useState({})
  const [showErrors, setShowErrors] = useState(false)
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const fieldRefs = useRef({})
  const validationTimeoutRef = useRef({})

  // Field validation rules - Updated untuk memenuhi persyaratan validasi berdasarkan role
  const validationRules = useMemo(() => ({
    // Field wajib berdasarkan role
    name: { required: userRole === 'participant' || userRole === 'mentor', minLength: 2, maxLength: 100 },
    email: { required: userRole === 'admin' || userRole === 'participant' || userRole === 'mentor', type: 'email' },
    phone_number: { required: userRole === 'admin' || userRole === 'participant' || userRole === 'mentor', pattern: /^(\+62|62|0)8[0-9][0-9]{7,10}$/ },
    date_of_birth: { required: userRole === 'admin' || userRole === 'participant' || userRole === 'mentor' },
    address: { required: userRole === 'admin' || userRole === 'participant' || userRole === 'mentor', minLength: 10, maxLength: 500 },
    
    // Field wajib khusus untuk student (participant)
    occupation: { required: userRole === 'participant', maxLength: 100 },
    organization: { required: userRole === 'participant', maxLength: 100 },
    source_information: { required: userRole === 'participant', maxLength: 100 },
    
    // Field wajib khusus untuk mentor
    affiliate: { required: userRole === 'mentor', maxLength: 100 },
    
    // Field opsional untuk semua role
    linkedin: { type: 'url', required: false },
    instagram: { type: 'url', required: false },
    youtube: { type: 'url', required: false },
    skill: { type: 'array', required: false },
    job_role: { required: false, maxLength: 100 },
    bio: { required: false, maxLength: 1000 },
    experience: { required: false, type: 'number', min: 0, max: 50 },
    contributions: { type: 'array', required: false },
    achievements: { type: 'array', required: false },
    profile: { type: 'file', required: false }
  }), [userRole])

  // Validation functions
  const validateField = (name, value) => {
    const rules = validationRules[name]
    if (!rules) return ''

    // Handle file validation
    if (rules.type === 'file' && value instanceof File) {
      const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png']
      const maxSize = 2 * 1024 * 1024 // 2MB

      if (!allowedTypes.includes(value.type)) {
        return 'Tipe file tidak didukung. Gunakan JPG, JPEG, atau PNG.'
      }

      if (value.size > maxSize) {
        return 'Ukuran file terlalu besar. Maksimal 2MB.'
      }

      return '' // File validation passed
    }

    // Skip file validation for non-file fields
    if (value instanceof File) return ''

    // Pastikan value adalah string sebelum memanggil .trim()
    const stringValue = value ? String(value) : ''
    const trimmedValue = stringValue.trim()

    // Validasi field yang required
    if (rules.required && (!trimmedValue || trimmedValue === '')) {
      return `${getFieldLabel(name)} wajib diisi`
    }

    // Jika field tidak required dan kosong, skip validasi
    if (!rules.required && (!trimmedValue || trimmedValue === '')) {
      return ''
    }

    if (trimmedValue && trimmedValue !== '') {
      if (rules.minLength && trimmedValue.length < rules.minLength) {
        return `${getFieldLabel(name)} minimal ${rules.minLength} karakter`
      }

      if (rules.maxLength && trimmedValue.length > rules.maxLength) {
        return `${getFieldLabel(name)} maksimal ${rules.maxLength} karakter`
      }

      if (rules.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
        return 'Format email tidak valid'
      }

      if (rules.type === 'url' && trimmedValue && !/^https?:\/\/.+/.test(trimmedValue)) {
        return 'URL harus dimulai dengan http:// atau https://'
      }

      if (rules.pattern && !rules.pattern.test(trimmedValue)) {
        return 'Format nomor telepon tidak valid'
      }

      if (rules.type === 'number') {
        const numValue = parseFloat(trimmedValue)
        if (isNaN(numValue)) {
          return `${getFieldLabel(name)} harus berupa angka`
        }
        if (rules.min !== undefined && numValue < rules.min) {
          return `${getFieldLabel(name)} minimal ${rules.min}`
        }
        if (rules.max !== undefined && numValue > rules.max) {
          return `${getFieldLabel(name)} maksimal ${rules.max}`
        }
      }
    }

    return ''
  }

  const getFieldLabel = (name) => {
    const labels = {
      name: 'Nama Lengkap',
      email: 'Alamat Email',
      phone_number: 'Nomor Telepon',
      date_of_birth: 'Tanggal Lahir',
      address: 'Alamat',
      occupation: 'Pekerjaan/Pendidikan Saat Ini',
      organization: 'Afiliasi',
      source_information: 'Sumber Informasi',
      linkedin: 'LinkedIn',
      instagram: 'Instagram',
      youtube: 'YouTube',
      skill: 'Keterampilan',
      job_role: 'Peran Pekerjaan',
      bio: 'Bio',
      experience: 'Pengalaman',
      contributions: 'Kontribusi',
      achievements: 'Pencapaian',
      affiliate: 'Afiliasi',
      profile: 'Foto Profil'
    }
    return labels[name] || name
  }

  const isFieldRequired = (name) => {
    return validationRules[name]?.required || false
  }

  // Debounced validation function for real-time feedback
  const debouncedValidation = useCallback((fieldName, value) => {
    // Clear existing timeout for this field
    if (validationTimeoutRef.current[fieldName]) {
      clearTimeout(validationTimeoutRef.current[fieldName])
    }

    // Set new timeout for validation
    validationTimeoutRef.current[fieldName] = setTimeout(() => {
      const newErrors = { ...errors }
      
      // Clear existing error first
      if (newErrors[fieldName]) {
        delete newErrors[fieldName]
      }
      
      // Check minimum length requirement
      const rules = validationRules[fieldName]
      if (rules && rules.minLength && value.trim().length > 0 && value.trim().length < rules.minLength) {
        newErrors[fieldName] = `${getFieldLabel(fieldName)} minimal ${rules.minLength} karakter`
      }
      
      setErrors(newErrors)
    }, 300) // 300ms delay
  }, [errors, validationRules])

  // Cleanup timeouts on unmount
  useEffect(() => {
    const timeouts = validationTimeoutRef.current
    return () => {
      Object.values(timeouts).forEach(timeout => {
        if (timeout) clearTimeout(timeout)
      })
    }
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    
    // Handle numeric input for experience field
    if (name === 'experience') {
      // Only allow numbers and empty string
      const numericValue = value.replace(/[^0-9]/g, '')
      onChange({ ...form, [name]: numericValue })
    } else {
      onChange({ ...form, [name]: value })
    }

    // Real-time validation for address field with debounce
    if (name === 'address') {
      debouncedValidation(name, value)
    } else {
      // Clear error for other fields when user starts typing
      if (errors[name]) {
        const newErrors = { ...errors }
        delete newErrors[name]
        setErrors(newErrors)
      }
    }
  }

  const validateForm = () => {
    const newErrors = {}
    let hasRequiredErrors = false
    
    // Validate all form fields including file
    Object.keys(validationRules).forEach(fieldName => {
      if (form[fieldName] !== undefined || validationRules[fieldName]?.required) {
        const error = validateField(fieldName, form[fieldName])
        if (error) {
          newErrors[fieldName] = error
          // Cek apakah error ini dari field yang required
          if (validationRules[fieldName]?.required) {
            hasRequiredErrors = true
          }
        }
      }
    })
    
    setErrors(newErrors)
    setShowErrors(true)
    
    
    // Hanya return false jika ada error di field yang required
    return !hasRequiredErrors
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    console.log('🚀 ProfileForm handleSubmit called')
    console.log('🔍 updateLoading state:', updateLoading)
    
    const isValid = validateForm()
    console.log('🔍 Form validation result:', isValid)
    console.log('🔍 Form data:', form)
    
    if (isValid) {
      console.log('✅ Form is valid, calling onSubmit')
      onSubmit(e)
    } else {
      console.log('❌ Form validation failed, showing validation modal')
      setShowValidationModal(true)
    }
  }

  const handleValidationOk = () => {
    // Scroll ke field error pertama
    const firstErrorField = Object.keys(errors).find(field => validationRules[field]?.required)
    if (firstErrorField && fieldRefs.current[firstErrorField]) {
      fieldRefs.current[firstErrorField].scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      })
    }
    setShowValidationModal(false)
  }

  // Clear errors when form data changes
  useEffect(() => {
    if (updateSuccess) {
      setErrors({})
      setShowErrors(false)
      
      // Scroll ke atas untuk melihat notif sukses
      setTimeout(() => {
        window.scrollTo({
          top: 0,
          behavior: 'smooth'
        })
      }, 100)
    }
  }, [updateSuccess])

  // Clear errors when switching edit mode
  useEffect(() => {
    if (!editMode) {
      setErrors({})
      setShowErrors(false)
    }
  }, [editMode])

  // Handle updateError dengan modal
  useEffect(() => {
    if (updateError) {
      setErrorMessage(updateError)
      setShowErrorModal(true)
    }
  }, [updateError])

  // Monitor updateLoading state changes
  useEffect(() => {
    console.log('🔄 updateLoading state changed:', updateLoading)
  }, [updateLoading])

  const handleErrorModalOk = () => {
    setShowErrorModal(false)
    setErrorMessage('')
  }

  const handleKeyPress = (e) => {
    // Prevent non-numeric input for experience field
    if (e.target.name === 'experience') {
      const char = String.fromCharCode(e.which)
      if (!/[0-9]/.test(char) && e.which !== 8 && e.which !== 9 && e.which !== 27 && e.which !== 13 && e.which !== 46) {
        e.preventDefault()
      }
    }
  }

  const renderField = (name, label, type = 'text', placeholder = '', additionalProps = {}) => {
    const isRequired = isFieldRequired(name)
    const hasError = errors[name] && showErrors
    const fieldValue = form[name] || ''

    return (
      <div ref={el => fieldRefs.current[name] = el}>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
        {type === 'select' ? (
          <select
            name={name}
            value={fieldValue}
            onChange={handleChange}
            disabled={!editMode}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors text-sm ${
              hasError 
                ? 'border-red-300 bg-red-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            {...additionalProps}
          >
            {additionalProps.children}
          </select>
        ) : (
          <input
            type={type}
            name={name}
            value={fieldValue}
            onChange={handleChange}
            onKeyPress={handleKeyPress}
            disabled={!editMode}
            placeholder={editMode ? placeholder : ''}
            className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors text-sm ${
              hasError 
                ? 'border-red-300 bg-red-50' 
                : 'border-gray-300 hover:border-gray-400'
            }`}
            {...additionalProps}
          />
        )}
        {hasError && (
          <p className="mt-1 text-xs text-red-600 flex items-center">
            <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {errors[name]}
          </p>
        )}
      </div>
    )
  }

  const renderTextarea = (name, label, rows = 3, placeholder = '') => {
    const isRequired = isFieldRequired(name)
    const hasError = errors[name] && (showErrors || name === 'address') // Show real-time validation for address
    const fieldValue = form[name] || ''

    return (
      <div ref={el => fieldRefs.current[name] = el} className="lg:col-span-2">
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
        <textarea
          name={name}
          value={fieldValue}
          onChange={handleChange}
          disabled={!editMode}
          rows={rows}
          placeholder={editMode ? placeholder : ''}
          className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-pink-500 focus:border-transparent disabled:bg-gray-50 disabled:text-gray-500 transition-colors resize-none text-sm ${
            hasError 
              ? 'border-red-300 bg-red-50' 
              : 'border-gray-300 hover:border-gray-400'
          }`}
        />
        {hasError && (
          <p className="mt-1 text-xs text-red-600 flex items-center">
            <svg className="w-3 h-3 mr-1 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
            </svg>
            {errors[name]}
          </p>
        )}
        {/* Real-time character count for address field */}
        {name === 'address' && editMode && fieldValue && (
          <p className="mt-1 text-xs text-gray-500">
            {fieldValue.length} karakter (minimal {validationRules[name]?.minLength || 10} karakter)
          </p>
        )}
      </div>
    )
  }

  const renderParticipantForm = () => (
    <div className="space-y-6">
      {/* Basic Information Section */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Informasi Dasar
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderField('name', 'Nama Lengkap', 'text', 'Masukkan nama lengkap Anda')}
          {renderField('email', 'Alamat Email', 'email', 'contoh@email.com')}
          {renderField('phone_number', 'Nomor Telepon', 'tel', '08123456789')}
          {renderField('date_of_birth', 'Tanggal Lahir', 'date')}
          {renderTextarea('address', 'Alamat', 3, 'Masukkan alamat lengkap Anda')}
        </div>
      </div>

      {/* Education & Work Section */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Pendidikan & Pekerjaan
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderField('occupation', 'Pekerjaan/Pendidikan Saat Ini', 'text', 'contoh: Software Developer / Mahasiswa')}
          {renderField('organization', 'Organisasi', 'text', 'contoh: Perusahaan ABC / Universitas XYZ')}
          {renderField('source_information', 'Bagaimana Anda mengetahui platform ini?', 'text', 'Bagaimana Anda menemukan platform ini?')}
        </div>
      </div>

      {/* Social Media Section */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Media Sosial
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderField('linkedin', 'LinkedIn', 'url', 'https://linkedin.com/in/username')}
          {renderField('instagram', 'Instagram', 'url', 'https://instagram.com/username')}
        </div>
        <p className="text-xs text-gray-500 mt-4">
          * Field yang ditandai dengan bintang merah wajib diisi untuk pengguna Student
        </p>
      </div>
    </div>
  )

  const renderAdminForm = () => (
    <div className="space-y-6">
      <h3 className="text-base font-semibold text-gray-900 mb-4">
        Informasi Admin
      </h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {renderField('email', 'Email', 'email', 'contoh@email.com')}
        {renderField('phone_number', 'Nomor Telepon', 'tel', '08123456789')}
        {renderField('date_of_birth', 'Tanggal Lahir', 'date')}
        {renderTextarea('address', 'Alamat', 3, 'Masukkan alamat lengkap Anda')}
      </div>
    </div>
  )

  const renderMentorForm = () => (
    <div className="space-y-6">
      {/* Basic Information Section */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Informasi Dasar
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderField('name', 'Nama Lengkap', 'text', 'Masukkan nama lengkap Anda')}
          {renderField('email', 'Email', 'email', 'contoh@email.com')}
          {renderField('phone_number', 'Nomor Telepon', 'tel', '08123456789')}
          {renderField('date_of_birth', 'Tanggal Lahir', 'date')}
          {renderTextarea('address', 'Alamat', 3, 'Masukkan alamat lengkap Anda')}
          {renderField('affiliate', 'Afiliasi', 'text', 'contoh: Poliwangi')}
          {renderField('job_role', 'Peran Pekerjaan', 'text', 'contoh: Senior Frontend Developer')}
        </div>
      </div>

      {/* Social Media & Skills Section */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Media Sosial & Keterampilan
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderField('linkedin', 'LinkedIn', 'url', 'https://linkedin.com/in/username')}
          {renderField('instagram', 'Instagram', 'url', 'https://instagram.com/username')}
          {renderField('youtube', 'YouTube', 'url', 'https://youtube.com/@channel')}
          {renderField('skill', 'Keterampilan', 'text', 'Pisahkan dengan koma (contoh: React, JavaScript, Node.js)')}
        </div>
      </div>

      {/* Professional Information Section */}
      <div>
        <h3 className="text-base font-semibold text-gray-900 mb-4">
          Informasi Profesional
        </h3>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {renderTextarea('bio', 'Bio', 4, 'Ceritakan tentang diri Anda dan keahlian Anda')}
          {renderField('experience', 'Pengalaman (Tahun)', 'number', 'Masukkan tahun pengalaman (0-50)', { min: 0, max: 50, step: 1 })}
          {renderField('contributions', 'Kontribusi', 'text', 'Pisahkan dengan koma (contoh: Open Source, Mengajar, Mentoring)')}
          {renderField('achievements', 'Pencapaian', 'text', 'Pisahkan dengan koma (contoh: Best Developer 2023, MVP Award)')}
        </div>
      </div>
    </div>
  )

  const renderForm = () => {
    switch (userRole) {
      case 'admin':
        return renderAdminForm()
      case 'mentor':
        return renderMentorForm()
      case 'participant':
        return renderParticipantForm()
      default:
        return renderParticipantForm()
    }
  }

  // Hitung jumlah field wajib yang belum valid
  const getRequiredErrorCount = () => {
    return Object.keys(errors).filter(field => 
      errors[field] && validationRules[field]?.required
    ).length
  }

  // Hitung total field wajib
  const getTotalRequiredFields = () => {
    return Object.keys(validationRules).filter(field => 
      validationRules[field]?.required
    ).length
  }

  return (
    <>
      {/* Validation Error Modal */}
      <NotificationModal
        isOpen={showValidationModal}
        onOk={handleValidationOk}
        title="Validasi Form Gagal"
        message={`Ada ${getRequiredErrorCount()} dari ${getTotalRequiredFields()} data wajib yang belum valid. Silakan cek dan lengkapi semua field yang ditandai dengan bintang merah (*).`}
        type="error"
        autoHide={false}
        userRole={userRole}
        showRequiredFields={true}
      />
      
      {/* Update Error Modal */}
      <NotificationModal
        isOpen={showErrorModal}
        onOk={handleErrorModalOk}
        title="Gagal Memperbarui Profile"
        message={errorMessage}
        type="error"
        autoHide={false}
      />
      
      <div className="space-y-4">
        {/* Form Header */}
        <div className="flex items-center justify-between border-b border-gray-200 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Informasi Pribadi</h2>
            <p className="text-sm text-gray-600 mt-1">
              Perbarui informasi pribadi dan detail profesional Anda
            </p>
          </div>
          {!editMode && onEdit && (
            <button
              type="button"
              onClick={onEdit}
              className="text-sm text-gray-600 hover:text-gray-800 flex items-center gap-1 px-3 py-1 rounded-md hover:bg-gray-50"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              Ubah
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {renderForm()}
          
          {/* Action Buttons */}
          {editMode && (
            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
              <button
                type="button"
                onClick={onCancel}
                className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50 transition-colors text-sm"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={updateLoading || !isFormChanged()}
                className="px-4 py-2 bg-pink-600 text-white rounded-md hover:bg-pink-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors flex items-center gap-2 text-sm"
                onClick={() => {
                  console.log('🔍 Save button clicked')
                  console.log('🔍 updateLoading:', updateLoading)
                  console.log('🔍 isFormChanged():', isFormChanged())
                  console.log('🔍 Button disabled:', updateLoading || !isFormChanged())
                  console.log('🔍 Form data at button click:', form)
                }}
              >
                {updateLoading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Menyimpan...</span>
                  </>
                ) : (
                  <span>Simpan Perubahan</span>
                )}
              </button>
            </div>
          )}
        </form>
      </div>
    </>
  )
}

export default ProfileForm