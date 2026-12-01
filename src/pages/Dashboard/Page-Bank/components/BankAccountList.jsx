import React from 'react';
import { FiSearch, FiCreditCard, FiCopy, FiEdit2, FiTrash2 } from 'react-icons/fi'
import BankAccountCard from './BankAccountCard'

const BankAccountList = ({
  filteredAccounts,
  searchTerm,
  setSearchTerm,
  filter,
  setFilter,
  bankNames,
  onCopyAccount,
  onDeleteAccount,
  onEditAccount,
}) => {
  return (
    <div className="bg-white rounded-md border border-gray-200 p-3 sm:p-4 md:p-6">
      {/* Search and Filter - Layout seperti gambar */}
      <div className="mb-4 sm:mb-6">
        <div className="bg-gray-50 rounded-md p-4">
          <div className="flex flex-col gap-3">
            {/* Search Bar */}
            <div className="relative">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Cari bank account..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm bg-white"
              />
            </div>
            
            {/* Filter Dropdown */}
            <div className="relative w-full sm:w-48">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full px-3 py-2.5 pr-8 border border-gray-300 rounded-md focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-colors text-sm appearance-none bg-white"
              >
                <option value="all">Semua Bank</option>
                {bankNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
              <div className="absolute inset-y-0 right-3 flex items-center pointer-events-none">
                <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results Summary - Mobile Responsive */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 sm:mb-6 pb-3 sm:pb-4 border-b border-gray-200 gap-2">
        <div className="text-gray-600 text-xs sm:text-sm">
          Menampilkan <span className="font-semibold text-gray-900">{filteredAccounts.length}</span> bank account
        </div>
        {searchTerm && (
          <button
            onClick={() => setSearchTerm('')}
            className="text-xs sm:text-sm text-pink-600 hover:text-pink-700 font-medium self-start sm:self-auto"
          >
            Reset
          </button>
        )}
      </div>

      {/* Bank Accounts List - Table like admin */}
      {filteredAccounts.length === 0 ? (
        <div className="text-center py-8 sm:py-12">
          <div className="w-12 h-12 sm:w-16 sm:h-16 bg-gray-100 rounded-md flex items-center justify-center mx-auto mb-3 sm:mb-4">
            <FiCreditCard className="w-6 h-6 sm:w-8 sm:h-8 text-gray-400" />
          </div>
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-2">
            Tidak ada bank account
          </h3>
          <p className="text-xs sm:text-sm text-gray-600">
            Belum ada akun bank yang ditambahkan
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto -mx-4 sm:mx-0">
          <div className="min-w-full inline-block align-middle">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    No
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px]">
                    Bank
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[100px]">
                    Atas Nama
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[120px]">
                    No. Rekening
                  </th>
                  <th className="px-3 sm:px-4 md:px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider min-w-[80px]">
                    Aksi
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredAccounts.map((account, index) => (
                  <tr key={account.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-900">
                      {index + 1}
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm font-medium text-gray-900">
                      <div className="truncate max-w-[80px] sm:max-w-none" title={account.bank_name}>
                        {account.bank_name}
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-700">
                      <div className="truncate max-w-[100px] sm:max-w-none" title={account.account_name}>
                        {account.account_name}
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-xs sm:text-sm text-gray-700">
                      <div className="flex items-center gap-1 sm:gap-2">
                        <span className="font-mono text-xs sm:text-sm truncate max-w-[100px] sm:max-w-none">
                          {account.account_number}
                        </span>
                        <button
                          onClick={() => onCopyAccount && onCopyAccount(account.account_number)}
                          className="p-1 sm:p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded cursor-pointer flex-shrink-0"
                          title="Copy nomor rekening"
                        >
                          <FiCopy className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </td>
                    <td className="px-3 sm:px-4 md:px-6 py-3 sm:py-4 whitespace-nowrap text-right text-xs sm:text-sm font-medium">
                      <div className="flex items-center justify-end gap-0.5 sm:gap-1">
                        <button
                          onClick={() => onEditAccount && onEditAccount(account)}
                          className="p-1.5 sm:p-2 text-gray-400 hover:text-pink-600 hover:bg-pink-50 rounded-md transition-colors cursor-pointer"
                          title="Edit akun bank"
                        >
                          <FiEdit2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                        <button
                          onClick={() => onDeleteAccount && onDeleteAccount(account)}
                          className="p-1.5 sm:p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors cursor-pointer"
                          title="Hapus akun bank"
                        >
                          <FiTrash2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

export default BankAccountList
