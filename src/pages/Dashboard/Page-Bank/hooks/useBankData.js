import { useState, useEffect } from 'react'
import { getAllBankAccounts, getAllBanks } from '../../../../utils/api/Bank'

export const useBankData = () => {
  const [bankAccounts, setBankAccounts] = useState([])
  const [banks, setBanks] = useState([])
  const [loading, setLoading] = useState(true)
  const [refreshKey, setRefreshKey] = useState(0)

  const loadData = async () => {
    try {
      setLoading(true)
      // Load bank accounts dari API
      const accountsResponse = await getAllBankAccounts()
      
      // Ambil data dari response API
      const bankAccountsData = accountsResponse?.data || []
      setBankAccounts(bankAccountsData)

      // Load banks untuk dropdown
      const banksResponse = await getAllBanks()

      // Ambil data dari response API
      const banksData = banksResponse?.data || []
      setBanks(banksData)
      setRefreshKey((prev) => prev + 1) // Force re-render
    } catch {

      // Set empty arrays jika API error
      setBankAccounts([])
      setBanks([])
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  // Event listener untuk sinkronisasi real-time dari Payment page
  useEffect(() => {
    const handleBankAccountAdded = (event) => {
      const newBankAccount = event.detail.bankAccount
      
      // Tambahkan bank account baru ke state
      setBankAccounts(prev => {
        // Cek apakah sudah ada untuk menghindari duplikasi
        const exists = prev.some(account => account.id === newBankAccount.id)
        if (!exists) {
          const updatedAccounts = [...prev, newBankAccount]
          return updatedAccounts
        }
        return prev
      })
      
      // Force re-render
      setRefreshKey(prev => prev + 1)
    }

    // Add event listener
    window.addEventListener('bankAccountAdded', handleBankAccountAdded)

    // Cleanup event listener
    return () => {
      window.removeEventListener('bankAccountAdded', handleBankAccountAdded)
    }
  }, [])

  // Fungsi untuk sinkronisasi manual dari API
  const syncFromAPI = () => {
    loadData()
  }

  return {
    bankAccounts,
    setBankAccounts,
    banks,
    setBanks,
    loading,
    loadData,
    refreshKey,
    syncFromAPI,
  }
}
