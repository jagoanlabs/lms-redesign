import { useState, useEffect, useCallback } from 'react'
import { getMe } from '../utils/api/auth'
import { getAllBankAccounts } from '../utils/api/Bank'

export const useMentorCompleteness = () => {
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [profileCompletion, setProfileCompletion] = useState(null)
  const [hasBankAccount, setHasBankAccount] = useState(false)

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


  // Fetch data dan generate notifikasi
  const fetchCompletenessData = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)

      // Fetch profile data
      const profileResponse = await getMe()
      const profile = profileResponse?.data || profileResponse


      // Fetch bank accounts data
      let bankAccounts = []
      try {
        const bankResponse = await getAllBankAccounts()
        bankAccounts = bankResponse?.data || bankResponse || []
      } catch {
        // Bank accounts tidak wajib, jadi kita lanjutkan dengan array kosong
      }

      // Set profile completion data
      const profileCheck = checkProfileCompleteness(profile)
      setProfileCompletion(profileCheck)
      

      // Set bank account status
      const bankCheck = checkBankAccountCompleteness(bankAccounts)
      setHasBankAccount(bankCheck.hasBankAccount)

    } catch {
      setError('Gagal memeriksa kelengkapan data')
      
      // Fallback: set profile completion sebagai tidak lengkap jika API gagal
      setProfileCompletion({
        isComplete: false,
        missingFields: ['name', 'email', 'phone_number', 'address', 'date_of_birth', 'affiliate'],
        completionPercentage: 0
      })
    } finally {
      setLoading(false)
    }
  }, [])


  // Refresh data
  const refreshData = () => {
    fetchCompletenessData()
  }

  useEffect(() => {
    fetchCompletenessData()
  }, [fetchCompletenessData])

  return {
    loading,
    error,
    profileCompletion,
    hasBankAccount,
    refreshData
  }
}
