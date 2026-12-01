import React from 'react';
import { FiCreditCard, FiHome, FiStar } from 'react-icons/fi'

const BankStats = ({ bankAccounts, banks }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 md:gap-6 mb-4 sm:mb-6 md:mb-8">
      {/* Total Accounts */}
      <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-gray-600 text-xs sm:text-sm font-medium truncate mb-2">
              Total Bank Account
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {bankAccounts.length}
            </p>
          </div>
          <div className="w-8 h-8 bg-pink-100 rounded-md flex items-center justify-center flex-shrink-0 ml-3">
            <FiCreditCard className="w-4 h-4 text-pink-600" />
          </div>
        </div>
      </div>

      {/* Available Banks */}
      <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-gray-600 text-xs sm:text-sm font-medium truncate mb-2">
              Bank Tersedia
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-gray-800">
              {banks.length}
            </p>
          </div>
          <div className="w-8 h-8 bg-blue-100 rounded-md flex items-center justify-center flex-shrink-0 ml-3">
            <FiHome className="w-4 h-4 text-blue-600" />
          </div>
        </div>
      </div>

      {/* Primary Account */}
      <div className="bg-white rounded-md border border-gray-200 p-4 sm:p-5 shadow-sm hover:shadow-md transition-all duration-300 sm:col-span-2 lg:col-span-1">
        <div className="flex items-center justify-between">
          <div className="flex-1 min-w-0">
            <p className="text-gray-600 text-xs sm:text-sm font-medium truncate mb-2">
              Akun Utama
            </p>
            <p className="text-lg sm:text-xl font-bold text-gray-800 truncate">
              {bankAccounts.length > 0 ? bankAccounts[0].bank_name : '-'}
            </p>
          </div>
          <div className="w-8 h-8 bg-green-100 rounded-md flex items-center justify-center flex-shrink-0 ml-3">
            <FiStar className="w-4 h-4 text-green-600" />
          </div>
        </div>
      </div>
    </div>
  )
}

export default BankStats