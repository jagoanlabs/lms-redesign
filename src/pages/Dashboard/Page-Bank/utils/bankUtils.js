// Filter bank accounts berdasarkan search term dan filter
export const filterBankAccounts = (bankAccounts, searchTerm, filter) => {
  return bankAccounts.filter((account) => {
    const matchesFilter = filter === 'all' || account.bank_name === filter
    const matchesSearch =
      account.bank_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.account_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      account.account_number.includes(searchTerm)
    return matchesFilter && matchesSearch
  })
}

// Get unique bank names for filter
export const getBankNames = (bankAccounts) => {
  return [...new Set(bankAccounts.map((account) => account.bank_name))]
}

// Copy account number to clipboard
export const copyAccountNumber = (accountNumber) => {
  navigator.clipboard.writeText(accountNumber)
}
