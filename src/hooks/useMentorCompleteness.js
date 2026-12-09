import { useMe } from './queries/account'
import { useBankAccounts } from './queries/masterData'

const ALL_REQUIRED_MISSING = {
  isComplete: false,
  missingFields: ['name', 'email', 'phone_number', 'address', 'date_of_birth', 'affiliate'],
  completionPercentage: 0,
}

export const useMentorCompleteness = () => {
  // Profil dan rekening dari TanStack Query (rekening berbagi cache dengan halaman Bank)
  const meQuery = useMe()
  const bankQuery = useBankAccounts()

  // Cek kelengkapan profile - Hanya field wajib (yang ada tanda * di form)
  const checkProfileCompleteness = (profile) => {
    if (!profile) {
      return {
        isComplete: false,
        missingFields: ['name', 'email', 'phone_number', 'address', 'date_of_birth', 'affiliate'],
        completionPercentage: 0
      }
    }

    // Field wajib untuk mentor berdasarkan form (yang ada tanda * di form profile)
    // Hanya field yang required: true di validationRules untuk role mentor
    const requiredFields = [
      'name',           // Nama Lengkap * (required: true)
      'email',          // Email * (required: true)
      'phone_number',   // Nomor Telepon * (required: true)
      'address',        // Alamat * (required: true)
      'date_of_birth',  // Tanggal Lahir * (required: true)
      'affiliate'       // Afiliasi * (required: true)
    ]

    const missingFields = requiredFields.filter(field => {
      const value = profile[field]
      
      // Cek apakah value ada dan tidak kosong
      if (value !== null && value !== undefined && value !== '') {
        if (typeof value === 'string') {
          // Untuk string, cek apakah tidak hanya spasi
          return value.trim() === ''
        } else {
          // Untuk non-string (number, boolean, dll), anggap valid
          return false
        }
      }
      
      return true // Field kosong = missing
    })

    const completionPercentage = Math.round(((requiredFields.length - missingFields.length) / requiredFields.length) * 100)
    const isComplete = missingFields.length === 0 && completionPercentage === 100


    return {
      isComplete,
      missingFields,
      completionPercentage
    }
  }

  // Cek kelengkapan akun bank
  const checkBankAccountCompleteness = (bankAccounts) => {
    return {
      hasBankAccount: bankAccounts && bankAccounts.length > 0,
      bankAccountCount: bankAccounts ? bankAccounts.length : 0
    }
  }


  const loading = meQuery.isPending || bankQuery.isPending
  const error = meQuery.isError ? 'Gagal memeriksa kelengkapan data' : null
  // Bila profil gagal dimuat, anggap belum lengkap (sama seperti sebelumnya)
  const profileCompletion = loading
    ? null
    : meQuery.isError
      ? ALL_REQUIRED_MISSING
      : checkProfileCompleteness(meQuery.data)
  // Rekening tidak wajib: bila gagal dimuat, dianggap belum ada
  const hasBankAccount = checkBankAccountCompleteness(bankQuery.data ?? []).hasBankAccount

  const refreshData = () => {
    meQuery.refetch()
    bankQuery.refetch()
  }

  return {
    loading,
    error,
    profileCompletion,
    hasBankAccount,
    refreshData
  }
}
