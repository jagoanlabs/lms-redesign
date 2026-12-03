import React, { useMemo, useRef, useState } from 'react'
import { AlertCircle, CheckCircle2, Pencil } from 'lucide-react'
import { toast } from 'react-toastify'
import { Button } from '../../../../components/ui/button'

export type ProfileFormData = Record<string, string | string[] | File | undefined | null>

interface ValidationRule {
  required?: boolean
  minLength?: number
  maxLength?: number
  type?: 'email' | 'url' | 'number' | 'array' | 'file'
  pattern?: RegExp
  min?: number
  max?: number
}

interface ProfileFormProps {
  form: ProfileFormData
  editMode: boolean
  userRole: string
  onChange: (nextForm: ProfileFormData) => void
  onSubmit: (e: React.FormEvent) => void
  onCancel: () => void
  onEdit: () => void
  updateLoading: boolean
  updateError: string | null
  updateSuccess: string | null
  isFormChanged: () => boolean
}

const FIELD_LABELS: Record<string, string> = {
  name: 'Nama Lengkap',
  email: 'Alamat Email',
  phone_number: 'Nomor Telepon',
  date_of_birth: 'Tanggal Lahir',
  address: 'Alamat',
  occupation: 'Pekerjaan/Pendidikan',
  organization: 'Organisasi',
  source_information: 'Sumber Informasi',
  affiliate: 'Afiliasi',
  job_role: 'Peran Pekerjaan',
  linkedin: 'LinkedIn',
  instagram: 'Instagram',
  youtube: 'YouTube',
  skill: 'Keterampilan',
  bio: 'Bio',
  experience: 'Pengalaman',
  contributions: 'Kontribusi',
  achievements: 'Pencapaian',
}

const ProfileForm: React.FC<ProfileFormProps> = ({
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
  const [errors, setErrors] = useState<Record<string, string>>({})
  const fieldRefs = useRef<Record<string, HTMLElement | null>>({})

  const validationRules = useMemo<Record<string, ValidationRule>>(
    () => ({
      name: {
        required: userRole === 'participant' || userRole === 'mentor',
        minLength: 2,
        maxLength: 100,
      },
      email: {
        required: true,
        type: 'email',
      },
      phone_number: {
        required: true,
        pattern: /^(\+62|62|0)8[0-9]{8,11}$/,
      },
      date_of_birth: { required: true },
      address: { required: true, minLength: 10, maxLength: 500 },
      occupation: { required: userRole === 'participant', maxLength: 100 },
      organization: { required: userRole === 'participant', maxLength: 100 },
      source_information: { required: userRole === 'participant', maxLength: 100 },
      affiliate: { required: userRole === 'mentor', maxLength: 100 },
      linkedin: { type: 'url' },
      instagram: { type: 'url' },
      youtube: { type: 'url' },
      skill: { type: 'array' },
      job_role: { maxLength: 100 },
      bio: { maxLength: 1000 },
      experience: { type: 'number', min: 0, max: 50 },
      contributions: { type: 'array' },
      achievements: { type: 'array' },
      profile: { type: 'file' },
    }),
    [userRole],
  )

  const validateField = (name: string, value: ProfileFormData[string]): string => {
    const rule = validationRules[name]
    if (!rule) return ''

    if (rule.type === 'file' && value instanceof File) {
      const allowed = ['image/jpeg', 'image/jpg', 'image/png']
      if (!allowed.includes(value.type)) {
        return 'Tipe file tidak didukung. Gunakan JPG, JPEG, atau PNG.'
      }
      if (value.size > 2 * 1024 * 1024) {
        return 'Ukuran file terlalu besar. Maksimal 2MB.'
      }
      return ''
    }

    if (value instanceof File) return ''

    const text = Array.isArray(value) ? value.join(', ') : String(value ?? '').trim()
    const label = FIELD_LABELS[name] || name

    if (rule.required && !text) return `${label} wajib diisi`
    if (!text) return ''

    if (rule.minLength && text.length < rule.minLength) {
      return `${label} minimal ${rule.minLength} karakter`
    }
    if (rule.maxLength && text.length > rule.maxLength) {
      return `${label} maksimal ${rule.maxLength} karakter`
    }
    if (rule.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      return 'Format email tidak valid'
    }
    if (rule.pattern && !rule.pattern.test(text)) {
      return 'Format nomor telepon tidak valid (contoh: 08123456789)'
    }
    if (rule.type === 'url' && !/^https?:\/\/.+/i.test(text)) {
      return 'URL harus diawali http:// atau https://'
    }
    if (rule.type === 'number') {
      const num = Number(text)
      if (Number.isNaN(num)) return `${label} harus berupa angka`
      if (rule.min !== undefined && num < rule.min) return `${label} minimal ${rule.min}`
      if (rule.max !== undefined && num > rule.max) return `${label} maksimal ${rule.max}`
    }

    return ''
  }

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target
    const nextVal = name === 'experience' ? value.replace(/[^0-9]/g, '') : value
    onChange({ ...form, [name]: nextVal })

    if (errors[name]) {
      setErrors((prev) => {
        const copy = { ...prev }
        delete copy[name]
        return copy
      })
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const nextErrors: Record<string, string> = {}
    let firstInvalidField: string | null = null

    for (const fieldName of Object.keys(validationRules)) {
      const rule = validationRules[fieldName]
      if (form[fieldName] !== undefined || rule?.required) {
        const err = validateField(fieldName, form[fieldName])
        if (err) {
          nextErrors[fieldName] = err
          if (!firstInvalidField && rule?.required) {
            firstInvalidField = fieldName
          }
        }
      }
    }

    setErrors(nextErrors)

    if (firstInvalidField) {
      toast.error('Lengkapi semua field wajib yang ditandai *')
      fieldRefs.current[firstInvalidField]?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      })
      return
    }

    onSubmit(e)
  }

  const getFieldValue = (name: string): string => {
    const val = form[name]
    if (Array.isArray(val)) return val.join(', ')
    if (val instanceof File || val === null || val === undefined) return ''
    return String(val)
  }

  const renderField = (
    name: string,
    label: string,
    type: React.HTMLInputTypeAttribute = 'text',
    placeholder = '',
    extraProps?: React.InputHTMLAttributes<HTMLInputElement>,
  ) => {
    const isRequired = Boolean(validationRules[name]?.required)
    const errorMsg = errors[name]

    return (
      <div
        key={name}
        ref={(el) => {
          fieldRefs.current[name] = el
        }}
      >
        <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
        <input
          type={type}
          name={name}
          value={getFieldValue(name)}
          onChange={handleChange}
          disabled={!editMode}
          placeholder={editMode ? placeholder : ''}
          className={`w-full h-10 px-3 rounded-lg border text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/60 focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18] disabled:bg-[#F7FAF7] disabled:text-[#4A5A4A] transition-colors ${
            errorMsg ? 'border-red-300 bg-red-50/40' : 'border-[#DDEADD] bg-white'
          }`}
          {...extraProps}
        />
        {errorMsg && <p className="mt-1 text-xs text-red-600">{errorMsg}</p>}
      </div>
    )
  }

  const renderTextarea = (
    name: string,
    label: string,
    rows = 3,
    placeholder = '',
  ) => {
    const isRequired = Boolean(validationRules[name]?.required)
    const errorMsg = errors[name]
    const value = getFieldValue(name)

    return (
      <div
        key={name}
        ref={(el) => {
          fieldRefs.current[name] = el
        }}
        className="lg:col-span-2"
      >
        <label className="block text-xs font-medium text-[#1A1F1A] mb-1.5">
          {label}
          {isRequired && <span className="text-red-500 ml-1">*</span>}
        </label>
        <textarea
          name={name}
          value={value}
          onChange={handleChange}
          disabled={!editMode}
          rows={rows}
          placeholder={editMode ? placeholder : ''}
          className={`w-full px-3 py-2 rounded-lg border text-sm text-[#1A1F1A] placeholder:text-[#4A5A4A]/60 focus:outline-none focus:ring-2 focus:ring-[#587B18]/30 focus:border-[#587B18] disabled:bg-[#F7FAF7] disabled:text-[#4A5A4A] transition-colors resize-none ${
            errorMsg ? 'border-red-300 bg-red-50/40' : 'border-[#DDEADD] bg-white'
          }`}
        />
        {errorMsg && <p className="mt-1 text-xs text-red-600">{errorMsg}</p>}
        {name === 'address' && editMode && value && (
          <p className="mt-1 text-[11px] text-[#4A5A4A]">
            {value.length} karakter (minimal {validationRules.address?.minLength || 10} karakter)
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3 border-b border-[#DDEADD] pb-4">
        <div>
          <h3 className="text-base font-semibold text-[#1A1F1A]">Informasi Pribadi</h3>
          <p className="text-xs text-[#4A5A4A] mt-0.5">
            Perbarui informasi pribadi dan detail profesional Anda.
          </p>
        </div>
        {!editMode && (
          <Button type="button" variant="outline" size="sm" onClick={onEdit} className="gap-1.5">
            <Pencil className="w-3.5 h-3.5 text-[#587B18]" />
            <span>Ubah</span>
          </Button>
        )}
      </div>

      {updateSuccess && (
        <div className="rounded-lg border border-[#DDEADD] bg-[#F0F7E0] px-4 py-3 text-xs font-medium text-[#1A4602] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-[#587B18] shrink-0" />
          <span>{updateSuccess}</span>
        </div>
      )}

      {updateError && (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs font-medium text-red-700 flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{updateError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {userRole === 'admin' && (
          <div className="space-y-4">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
              Informasi Admin
            </h4>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {renderField('email', 'Email', 'email', 'contoh@email.com')}
              {renderField('phone_number', 'Nomor Telepon', 'tel', '08123456789')}
              {renderField('date_of_birth', 'Tanggal Lahir', 'date')}
              {renderTextarea('address', 'Alamat', 3, 'Masukkan alamat lengkap Anda')}
            </div>
          </div>
        )}

        {userRole === 'mentor' && (
          <>
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
                Informasi Dasar
              </h4>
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

            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
                Media Sosial & Keterampilan
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderField('linkedin', 'LinkedIn', 'url', 'https://linkedin.com/in/username')}
                {renderField('instagram', 'Instagram', 'url', 'https://instagram.com/username')}
                {renderField('youtube', 'YouTube', 'url', 'https://youtube.com/@channel')}
                {renderField('skill', 'Keterampilan', 'text', 'Pisahkan dengan koma (contoh: React, Node.js)')}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
                Informasi Profesional
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderTextarea('bio', 'Bio', 4, 'Ceritakan tentang diri Anda dan keahlian Anda')}
                {renderField('experience', 'Pengalaman (Tahun)', 'number', '0-50', { min: 0, max: 50 })}
                {renderField('contributions', 'Kontribusi', 'text', 'Pisahkan dengan koma')}
                {renderField('achievements', 'Pencapaian', 'text', 'Pisahkan dengan koma')}
              </div>
            </div>
          </>
        )}

        {userRole !== 'admin' && userRole !== 'mentor' && (
          <>
            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
                Informasi Dasar
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderField('name', 'Nama Lengkap', 'text', 'Masukkan nama lengkap Anda')}
                {renderField('email', 'Alamat Email', 'email', 'contoh@email.com')}
                {renderField('phone_number', 'Nomor Telepon', 'tel', '08123456789')}
                {renderField('date_of_birth', 'Tanggal Lahir', 'date')}
                {renderTextarea('address', 'Alamat', 3, 'Masukkan alamat lengkap Anda')}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
                Pendidikan & Pekerjaan
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderField('occupation', 'Pekerjaan/Pendidikan Saat Ini', 'text', 'contoh: Mahasiswa / Developer')}
                {renderField('organization', 'Organisasi', 'text', 'contoh: Universitas / Perusahaan')}
                {renderField('source_information', 'Bagaimana Anda mengetahui platform ini?', 'text', 'Media sosial, teman, dll.')}
              </div>
            </div>

            <div className="space-y-4">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[#587B18]">
                Media Sosial
              </h4>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {renderField('linkedin', 'LinkedIn', 'url', 'https://linkedin.com/in/username')}
                {renderField('instagram', 'Instagram', 'url', 'https://instagram.com/username')}
              </div>
            </div>
          </>
        )}

        {editMode && (
          <div className="flex justify-end gap-2.5 pt-4 border-t border-[#DDEADD]">
            <Button type="button" variant="outline" size="sm" onClick={onCancel}>
              Batal
            </Button>
            <Button type="submit" size="sm" disabled={updateLoading || !isFormChanged()}>
              {updateLoading ? 'Menyimpan...' : 'Simpan Perubahan'}
            </Button>
          </div>
        )}
      </form>
    </div>
  )
}

export default ProfileForm
